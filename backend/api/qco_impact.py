"""
BIS Mitra - QCO Impact & Multi-Rule Decision API Endpoints
"""
import json
from typing import Optional, Dict, Any
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from backend.agent.qco_impact_engine import (
    analyze_qco_impact,
    format_qco_impact_response,
    format_multi_rule_decision,
    QcoAnalysisResult,
    DiffTag,
    DecisionStatus,
    QcoImpactEngine,
)
from backend.observability.logging import get_logger

router = APIRouter(prefix="/qco-impact", tags=["QCO Impact"])
logger = get_logger(__name__)

# Simple in-memory store for decision context (decision_id -> original request params)
_decision_context_store: Dict[str, Dict[str, Any]] = {}


class QcoImpactRequest(BaseModel):
    product_description: str = Field(..., min_length=5, max_length=500, description="Product description (e.g., 'mineral water manufacturing unit')")
    new_qco_notification: str = Field(..., min_length=3, max_length=100, description="New/amended QCO Gazette notification number")
    old_qco_notification: Optional[str] = Field(None, max_length=100, description="Previous QCO Gazette notification (optional)")


class UserDecisionRequest(BaseModel):
    decision_id: str = Field(..., description="Decision ID from multi-rule response")
    selected_rules: list[str] = Field(..., min_length=1, description="Selected rule IDs (e.g., ['SCHEME_I', 'SCHEME_II']")
    # Optional: re-send original params if not using stored context
    product_description: Optional[str] = None
    new_qco_notification: Optional[str] = None
    old_qco_notification: Optional[str] = None


@router.post("/analyze")
async def qco_impact_analyze(request: QcoImpactRequest):
    """
    Analyze QCO impact for a product.

    Returns either:
    - Full impact analysis (if single rule applies)
    - Multi-rule comparison + decision payload (if multiple rules apply)
    """
    try:
        logger.info("QCO impact analysis requested",
                   product=request.product_description[:100],
                   new_qco=request.new_qco_notification,
                   old_qco=request.old_qco_notification)

        result: QcoAnalysisResult = await analyze_qco_impact(
            product_description=request.product_description,
            new_qco_notification=request.new_qco_notification,
            old_qco_notification=request.old_qco_notification,
        )

        if result.error:
            raise HTTPException(status_code=404, detail=result.error)

        if result.decision_required and result.multi_rule_decision:
            # Store context for decision endpoint
            decision_id = result.multi_rule_decision.decision_payload["decision_id"]
            _decision_context_store[decision_id] = {
                "product_description": request.product_description,
                "new_qco_notification": request.new_qco_notification,
                "old_qco_notification": request.old_qco_notification,
            }

            # Multi-rule scenario - return comparison + decision payload
            formatted = format_multi_rule_decision(result.multi_rule_decision)
            return {
                "decision_required": True,
                "product_description": request.product_description,
                "formatted_response": formatted,
                "decision_payload": result.multi_rule_decision.decision_payload,
                "comparison_matrix": [
                    {
                        "dimension": row.dimension,
                        "values": row.values,
                        "recommendation": row.recommendation,
                    }
                    for row in result.multi_rule_decision.comparison_matrix
                ],
                "applicable_rules": result.multi_rule_decision.applicable_rules,
                "default_recommendation": result.multi_rule_decision.default_recommendation,
            }

        elif result.impact:
            # Single rule - full impact analysis
            formatted = format_qco_impact_response(result.impact)
            return {
                "decision_required": False,
                "product_description": request.product_description,
                "formatted_response": formatted,
                "impact": _impact_to_dict(result.impact),
            }

        else:
            raise HTTPException(status_code=500, detail="No impact analysis generated")

    except HTTPException:
        raise
    except Exception as e:
        logger.error("QCO impact analysis failed", error=str(e), exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to analyze QCO impact")


@router.post("/decision")
async def qco_user_decision(request: UserDecisionRequest):
    """
    Process user's rule selection decision and return the chosen rule(s)'
    impact payload directly in the same shape as single-rule response.

    Re-runs analysis filtered to selected rules - no placeholder,
    ready for frontend/workbook consumption.
    """
    try:
        # Retrieve original context from store or request
        context = _decision_context_store.get(request.decision_id, {})

        product_description = request.product_description or context.get("product_description")
        new_qco_notification = request.new_qco_notification or context.get("new_qco_notification")
        old_qco_notification = request.old_qco_notification or context.get("old_qco_notification")

        if not product_description or not new_qco_notification:
            raise HTTPException(
                status_code=400,
                detail="Missing original analysis context. Provide product_description and new_qco_notification in request or ensure decision_id matches a recent analysis."
            )

        logger.info("QCO user decision received",
                   decision_id=request.decision_id,
                   selected_rules=request.selected_rules)

        # Run analysis with selected rules filter
        engine = QcoImpactEngine()
        result = await engine.analyze_qco_change_with_rules(
            product_description=product_description,
            new_qco_notification=new_qco_notification,
            old_qco_notification=old_qco_notification,
            selected_rules=request.selected_rules,
        )

        if result.error:
            raise HTTPException(status_code=404, detail=result.error)

        if result.impact:
            # Return full impact payload for selected rule(s) - same shape as single-rule response
            return {
                "decision_required": False,
                "decision_id": request.decision_id,
                "selected_rules": request.selected_rules,
                "product_description": product_description,
                "formatted_response": format_qco_impact_response(result.impact),
                "impact": _impact_to_dict(result.impact),
                "workbook_suggestion": {
                    "create_workbook": True,
                    "product_description": product_description,
                    "prefill_sections": ["regulatory", "timeline", "testing"],
                },
            }
        else:
            raise HTTPException(status_code=500, detail="No impact generated for selected rules")

    except HTTPException:
        raise
    except Exception as e:
        logger.error("QCO user decision failed", error=str(e), exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to process decision")


def _impact_to_dict(impact) -> dict:
    """Convert QcoImpact to serializable dict."""
    return {
        "qco_notification": impact.qco_notification,
        "affected_products_standards": [
            {
                "product_category": ap.product_category,
                "product_description": ap.product_description,
                "is_code": ap.is_code,
                "is_title": ap.is_title,
                "scheme": ap.scheme,
                "gazette_notification": ap.gazette_notification,
                "mandatory": ap.mandatory,
                "hsn_code": ap.hsn_code,
                "effective_date": str(ap.effective_date) if ap.effective_date else None,
            }
            for ap in impact.affected_products_standards
        ],
        "clause_diffs": [
            {
                "clause_ref": cd.clause_ref,
                "old_requirement": cd.old_requirement,
                "new_requirement": cd.new_requirement,
                "status_tag": cd.status_tag.value,
                "impact_category": cd.impact_category,
                "severity": cd.severity,
            }
            for cd in impact.clause_diffs
        ],
        "certification_testing_effect": {
            "certification_steps_affected": impact.certification_testing_effect.certification_steps_affected,
            "testing_scope_delta": impact.certification_testing_effect.testing_scope_delta,
            "lab_requirements_changed": impact.certification_testing_effect.lab_requirements_changed,
            "factory_inspection_impact": impact.certification_testing_effect.factory_inspection_impact,
            "timeline_delta_days": impact.certification_testing_effect.timeline_delta_days,
            "cost_delta_inr_range": impact.certification_testing_effect.cost_delta_inr_range,
        },
        "manufacturer_brief": {
            "summary": impact.manufacturer_brief.summary,
            "key_changes": impact.manufacturer_brief.key_changes,
            "immediate_actions": impact.manufacturer_brief.immediate_actions,
            "risk_level": impact.manufacturer_brief.risk_level,
            "compliance_deadline": impact.manufacturer_brief.compliance_deadline,
        },
    }


@router.get("/tags")
async def get_diff_tags():
    """Get available diff status tags."""
    return {
        "tags": [
            {"value": tag.value, "label": tag.value.title(), "description": _get_tag_description(tag)}
            for tag in DiffTag
        ]
    }


@router.get("/decision-statuses")
async def get_decision_statuses():
    """Get available decision statuses."""
    return {
        "statuses": [
            {"value": status.value, "label": status.value.title()}
            for status in DecisionStatus
        ]
    }


def _get_tag_description(tag: DiffTag) -> str:
    descriptions = {
        DiffTag.NEW: "New requirement introduced in the amended QCO",
        DiffTag.CHANGED: "Existing requirement modified in the amended QCO",
        DiffTag.REMOVED: "Requirement removed in the amended QCO",
        DiffTag.UNCLEAR: "Cannot determine status - requires verification with BIS Gazette",
    }
    return descriptions.get(tag, "")