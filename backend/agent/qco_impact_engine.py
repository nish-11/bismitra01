"""
BIS Mitra - QCO Impact & Multi-Rule Decision Engine

Features:
1. Given a selected product and new/amended QCO(s): identify affected products/standards;
   compare old vs. new requirements citing clauses; tag each diff `new | changed | removed | unclear`;
   explain certification & testing effects; output a short manufacturer impact brief.
2. When a product maps to multiple rules/QCOs, return a side-by-side comparison matrix plus
   a structured user-decision payload so the user picks which rule(s) to apply.
"""
import re
import json
from typing import List, Dict, Any, Optional, Tuple
from dataclasses import dataclass, field
from enum import Enum
from datetime import date
from backend.structured_db.database import get_session, QcoRepository, QcoProduct, SchemeType
from backend.vector_store.client import get_qdrant_client
from backend.vector_store.embeddings import get_dense_embedder
from backend.config import settings
from backend.observability.logging import get_logger
from qdrant_client import models

logger = get_logger(__name__)

DENSE_VECTOR_NAME = "dense"


class DiffTag(str, Enum):
    """Tags for requirement differences."""
    NEW = "new"
    CHANGED = "changed"
    REMOVED = "removed"
    UNCLEAR = "unclear"


class DecisionStatus(str, Enum):
    """User decision status for multi-rule scenarios."""
    PENDING = "pending"
    SELECTED = "selected"
    REJECTED = "rejected"


@dataclass
class AffectedProductStandard:
    """Represents an affected product and its IS standard."""
    product_category: str
    product_description: str
    is_code: str
    is_title: str
    scheme: str
    gazette_notification: str
    mandatory: bool
    hsn_code: Optional[str] = None
    effective_date: Optional[date] = None


@dataclass
class ClauseDiff:
    """Clause-level diff with explicit citation and status tag."""
    clause_ref: str  # e.g., "IS 14543 Clause 4.2"
    old_requirement: str
    new_requirement: str
    status_tag: DiffTag  # new | changed | removed | unclear
    impact_category: str  # certification | testing | documentation | timeline | cost
    severity: str  # high | medium | low


@dataclass
class CertificationTestingEffect:
    """Certification and testing impact analysis."""
    certification_steps_affected: List[str]
    testing_scope_delta: List[str]  # new tests, modified tests, removed tests
    lab_requirements_changed: bool
    factory_inspection_impact: str
    timeline_delta_days: int
    cost_delta_inr_range: str


@dataclass
class ManufacturerImpactBrief:
    """Executive manufacturer impact brief."""
    summary: str
    key_changes: List[str]
    immediate_actions: List[str]
    risk_level: str  # high | medium | low
    compliance_deadline: Optional[str] = None


@dataclass
class QcoImpact:
    """Impact analysis for a QCO change."""
    qco_notification: str
    affected_products_standards: List[AffectedProductStandard]
    clause_diffs: List[ClauseDiff]
    certification_testing_effect: CertificationTestingEffect
    manufacturer_brief: ManufacturerImpactBrief


@dataclass
class RuleComparisonRow:
    """Single row in a rule comparison matrix."""
    dimension: str
    values: Dict[str, str]  # rule_id -> value
    recommendation: Optional[str] = None


@dataclass
class MultiRuleDecision:
    """Structured payload for user decision on multiple applicable rules."""
    product_description: str
    applicable_rules: List[Dict[str, Any]]
    comparison_matrix: List[RuleComparisonRow]
    decision_payload: Dict[str, Any]
    default_recommendation: str


@dataclass
class QcoAnalysisResult:
    """Result of QCO impact analysis."""
    impact: Optional[QcoImpact] = None
    multi_rule_decision: Optional[MultiRuleDecision] = None
    decision_required: bool = False
    error: Optional[str] = None


class QcoImpactEngine:
    """
    Analyzes QCO changes and multi-rule scenarios for manufacturers.
    """

    def __init__(self):
        self.client = get_qdrant_client()
        self.embedder = get_dense_embedder()

    async def analyze_qco_change(
        self,
        product_description: str,
        new_qco_notification: str,
        old_qco_notification: Optional[str] = None,
    ) -> QcoAnalysisResult:
        """
        Analyze impact of a new/amended QCO on a product.

        Args:
            product_description: Description of the product (e.g., "mineral water manufacturing unit")
            new_qco_notification: Gazette notification number of new/amended QCO
            old_qco_notification: Gazette notification of previous QCO (optional)
        """
        return await self.analyze_qco_change_with_rules(
            product_description=product_description,
            new_qco_notification=new_qco_notification,
            old_qco_notification=old_qco_notification,
            selected_rules=None,  # None means all applicable rules
        )

    async def analyze_qco_change_with_rules(
        self,
        product_description: str,
        new_qco_notification: str,
        old_qco_notification: Optional[str] = None,
        selected_rules: Optional[List[str]] = None,
    ) -> QcoAnalysisResult:
        """
        Analyze impact with optional rule filtering.

        Args:
            product_description: Description of the product
            new_qco_notification: Gazette notification number of new/amended QCO
            old_qco_notification: Gazette notification of previous QCO (optional)
            selected_rules: List of rule IDs (e.g., ["SCHEME_I", "SCHEME_II"]) to filter to.
                          If None, uses all applicable rules (original behavior).
        """
        try:
            async with get_session() as session:
                repo = QcoRepository(session)

                # Find products matching description
                products = await repo.find_by_product_description(product_description, limit=20)

                if not products:
                    return QcoAnalysisResult(error=f"No QCO products found for: {product_description}")

                # Filter by new QCO notification if provided
                relevant_products = products
                if new_qco_notification:
                    relevant_products = [p for p in products if new_qco_notification in (p.gazette_notification or "")]

                if not relevant_products:
                    return QcoAnalysisResult(error=f"No products found under QCO: {new_qco_notification}")

                # Filter by selected rules if provided
                if selected_rules:
                    # Convert rule IDs to SchemeType enum
                    selected_schemes = set()
                    for rule_id in selected_rules:
                        try:
                            selected_schemes.add(SchemeType(rule_id))
                        except ValueError:
                            logger.warning(f"Unknown rule ID: {rule_id}")

                    relevant_products = [p for p in relevant_products if p.scheme in selected_schemes]

                    if not relevant_products:
                        return QcoAnalysisResult(error=f"No products found for selected rules: {selected_rules}")

                # Check if multiple rules (schemes) apply after filtering
                schemes = set(p.scheme for p in relevant_products)

                if len(schemes) > 1:
                    # Multi-rule scenario - return comparison + decision payload
                    multi_rule = await self._build_multi_rule_decision(product_description, relevant_products)
                    return QcoAnalysisResult(
                        multi_rule_decision=multi_rule,
                        decision_required=True,
                    )

                # Single rule - full impact analysis
                product = relevant_products[0]
                impact = await self._analyze_product_qco_impact(
                    product, new_qco_notification, old_qco_notification
                )
                return QcoAnalysisResult(impact=impact)

        except Exception as e:
            logger.error("QCO impact analysis failed", error=str(e))
            return QcoAnalysisResult(error=str(e))

    async def _analyze_product_qco_impact(
        self,
        product: QcoProduct,
        new_notification: str,
        old_notification: Optional[str] = None,
    ) -> QcoImpact:
        """Analyze impact for a single product under QCO change."""
        # Get standard details from vector DB for each IS code
        standard_details = {}
        for is_code in product.applicable_is_codes:
            details = await self._get_standard_clauses(is_code)
            standard_details[is_code] = details

        # 1. Build affected products & standards list
        affected = self._build_affected_products_standards(product, standard_details)

        # 2. Compare old vs new requirements with clause citations
        clause_diffs = self._compare_requirements_with_citations(
            standard_details,
            old_notification,
            new_notification,
        )

        # 3. Certification & testing effect
        cert_test_effect = self._assess_certification_testing_effect(
            clause_diffs, product.scheme, standard_details
        )

        # 4. Manufacturer impact brief
        brief = self._generate_manufacturer_brief(
            product, clause_diffs, cert_test_effect, new_notification
        )

        return QcoImpact(
            qco_notification=new_notification,
            affected_products_standards=affected,
            clause_diffs=clause_diffs,
            certification_testing_effect=cert_test_effect,
            manufacturer_brief=brief,
        )

    def _build_affected_products_standards(
        self,
        product: QcoProduct,
        standard_details: Dict[str, Any],
    ) -> List[AffectedProductStandard]:
        """Build list of affected products and standards."""
        affected = []
        for is_code in product.applicable_is_codes:
            details = standard_details.get(is_code, {})
            affected.append(AffectedProductStandard(
                product_category=product.product_category,
                product_description=product.product_description,
                is_code=is_code,
                is_title=details.get("title", is_code),
                scheme=product.scheme.value.replace("_", "-"),
                gazette_notification=product.gazette_notification or "Not specified",
                mandatory=product.mandatory,
                hsn_code=product.hsn_code,
                effective_date=product.effective_date,
            ))
        return affected

    async def _get_standard_clauses(self, is_code: str) -> Dict[str, Any]:
        """Retrieve standard clauses from vector DB."""
        query_vector = self.embedder.encode(is_code).tolist()
        results = self.client.search(
            collection_name=settings.qdrant_collection_standards,
            query_vector=models.NamedVector(name=DENSE_VECTOR_NAME, vector=query_vector),
            limit=10,
            with_payload=True,
        )

        clauses = {}
        for r in results:
            payload = r.payload
            clause_no = payload.get("clause_no", "General")
            text = payload.get("text", "")
            clauses[clause_no] = text

        return {
            "is_code": is_code,
            "clauses": clauses,
            "title": results[0].payload.get("doc_title", is_code) if results else is_code,
        }

    def _compare_requirements_with_citations(
        self,
        standard_details: Dict[str, Any],
        old_notification: Optional[str],
        new_notification: str,
    ) -> List[ClauseDiff]:
        """Compare old vs new requirements, tagging each diff with explicit clause citations."""
        diffs = []

        for is_code, details in standard_details.items():
            clauses = details.get("clauses", {})

            for clause_no, clause_text in clauses.items():
                req_type = self._classify_requirement(clause_text)
                severity = self._assess_severity(req_type, clause_text)
                clause_ref = f"{is_code} Clause {clause_no}"

                if old_notification:
                    # Compare old vs new - in production, this would fetch actual Gazette texts
                    # For now, we simulate by checking if clause existed in old standard version
                    old_text = f"[Per {old_notification}] {clause_text[:300]}"
                    new_text = f"[Per {new_notification}] {clause_text[:300]}"

                    # Heuristic: if clause has "amendment" or "revised" keywords, tag as changed
                    if any(kw in clause_text.lower() for kw in ["amend", "revised", "updated", "modified", "new"]):
                        tag = DiffTag.CHANGED
                    else:
                        tag = DiffTag.UNCLEAR  # Cannot verify without actual old Gazette text
                else:
                    # New QCO - all requirements are 'new'
                    old_text = "Not previously mandated under QCO"
                    new_text = clause_text[:300]
                    tag = DiffTag.NEW

                diffs.append(ClauseDiff(
                    clause_ref=clause_ref,
                    old_requirement=old_text,
                    new_requirement=new_text,
                    status_tag=tag,
                    impact_category=req_type,
                    severity=severity,
                ))

        return diffs

    def _classify_requirement(self, clause_text: str) -> str:
        """Classify requirement type from clause text."""
        text = clause_text.lower()
        if any(kw in text for kw in ['test', 'testing', 'laboratory', 'sample', 'method', 'parameter', 'analysis']):
            return "testing"
        elif any(kw in text for kw in ['certif', 'license', 'mark', 'scheme', 'application', 'grant', 'approval']):
            return "certification"
        elif any(kw in text for kw in ['document', 'record', 'manual', 'procedure', 'quality plan', 'qms', 'iso 9001']):
            return "documentation"
        elif any(kw in text for kw in ['timeline', 'period', 'duration', 'validity', 'renewal', 'days', 'months', 'deadline']):
            return "timeline"
        elif any(kw in text for kw in ['fee', 'cost', 'charge', 'payment', 'expense', 'marking fee', 'license fee']):
            return "cost"
        return "general"

    def _assess_severity(self, req_type: str, clause_text: str) -> str:
        """Assess severity of requirement change."""
        text = clause_text.lower()
        if req_type in ["testing", "certification"] and any(kw in text for kw in ['mandatory', 'shall', 'must', 'critical', 'essential']):
            return "high"
        elif req_type in ["timeline", "cost"]:
            return "medium"
        return "low"

    def _assess_certification_testing_effect(
        self,
        diffs: List[ClauseDiff],
        scheme: SchemeType,
        standard_details: Dict[str, Any],
    ) -> CertificationTestingEffect:
        """Assess effect on certification process and testing."""
        cert_diffs = [d for d in diffs if d.impact_category == "certification"]
        test_diffs = [d for d in diffs if d.impact_category == "testing"]
        doc_diffs = [d for d in diffs if d.impact_category == "documentation"]

        # Certification steps affected
        cert_steps = []
        if cert_diffs:
            cert_steps.append("Application form & documentation update")
        if test_diffs:
            cert_steps.append("Test report submission (updated scope)")
        if doc_diffs:
            cert_steps.append("Quality manual/QMS documentation revision")
        if scheme == SchemeType.SCHEME_I:
            cert_steps.append("Factory inspection readiness (new clauses)")

        # Testing scope delta
        new_tests = [d.clause_ref for d in test_diffs if d.status_tag == DiffTag.NEW]
        changed_tests = [d.clause_ref for d in test_diffs if d.status_tag == DiffTag.CHANGED]
        removed_tests = [d.clause_ref for d in test_diffs if d.status_tag == DiffTag.REMOVED]

        testing_delta = []
        if new_tests:
            testing_delta.append(f"New tests: {', '.join(new_tests[:3])}")
        if changed_tests:
            testing_delta.append(f"Modified tests: {', '.join(changed_tests[:3])}")
        if removed_tests:
            testing_delta.append(f"Removed tests: {', '.join(removed_tests[:3])}")

        # Lab requirements
        lab_changed = len(test_diffs) > 0

        # Factory inspection impact
        if scheme == SchemeType.SCHEME_I and (cert_diffs or test_diffs):
            factory_impact = "Factory inspection must cover new/changed clauses; update inspection checklist"
        elif scheme == SchemeType.SCHEME_II:
            factory_impact = "No factory inspection (CRS); lab test report suffices"
        else:
            factory_impact = "Review scheme-specific inspection requirements"

        # Timeline delta
        high_severity = sum(1 for d in diffs if d.severity == "high")
        if high_severity >= 3:
            timeline_delta = 60
        elif high_severity >= 1:
            timeline_delta = 30
        elif len(diffs) > 5:
            timeline_delta = 15
        else:
            timeline_delta = 7

        # Cost delta
        new_test_count = len(new_tests)
        if new_test_count > 0:
            cost_delta = f"₹{new_test_count * 15000:,} - ₹{new_test_count * 50000:,} (additional lab testing)"
        else:
            cost_delta = "₹0 - ₹25,000 (documentation/review only)"

        return CertificationTestingEffect(
            certification_steps_affected=cert_steps,
            testing_scope_delta=testing_delta,
            lab_requirements_changed=lab_changed,
            factory_inspection_impact=factory_impact,
            timeline_delta_days=timeline_delta,
            cost_delta_inr_range=cost_delta,
        )

    def _generate_manufacturer_brief(
        self,
        product: QcoProduct,
        diffs: List[ClauseDiff],
        cert_test_effect: CertificationTestingEffect,
        new_notification: str,
    ) -> ManufacturerImpactBrief:
        """Generate concise manufacturer impact brief."""
        new_count = sum(1 for d in diffs if d.status_tag == DiffTag.NEW)
        changed_count = sum(1 for d in diffs if d.status_tag == DiffTag.CHANGED)
        removed_count = sum(1 for d in diffs if d.status_tag == DiffTag.REMOVED)
        unclear_count = sum(1 for d in diffs if d.status_tag == DiffTag.UNCLEAR)
        high_severity = sum(1 for d in diffs if d.severity == "high")

        # Risk level
        if high_severity >= 3:
            risk_level = "high"
        elif high_severity >= 1 or len(diffs) > 10:
            risk_level = "medium"
        else:
            risk_level = "low"

        # Key changes
        key_changes = []
        if new_count:
            key_changes.append(f"{new_count} new mandatory requirement(s)")
        if changed_count:
            key_changes.append(f"{changed_count} modified requirement(s)")
        if removed_count:
            key_changes.append(f"{removed_count} removed requirement(s)")
        if unclear_count:
            key_changes.append(f"{unclear_count} requirement(s) unclear - verify with BIS")

        # Immediate actions
        immediate_actions = [
            f"Download Gazette notification {new_notification} from bis.gov.in",
            "Engage BIS-recognized lab for revised test plan & cost estimate",
            "Update quality manual/QMS documentation per new clauses",
        ]
        if cert_test_effect.lab_requirements_changed:
            immediate_actions.append("Schedule testing at NABL/BIS-recognized lab for new parameters")
        if product.scheme == SchemeType.SCHEME_I:
            immediate_actions.append("Prepare factory for inspection covering new clauses")
        immediate_actions.append("Re-assess application readiness on ManakOnline portal")

        summary = (
            f"QCO {new_notification} impacts {product.product_category} "
            f"({len(product.applicable_is_codes)} IS code(s)). "
            f"{len(diffs)} clause-level changes: {new_count} new, {changed_count} changed, "
            f"{removed_count} removed, {unclear_count} unclear. "
            f"Risk: {risk_level.upper()}."
        )

        return ManufacturerImpactBrief(
            summary=summary,
            key_changes=key_changes,
            immediate_actions=immediate_actions,
            risk_level=risk_level,
            compliance_deadline=str(product.effective_date) if product.effective_date else None,
        )

    async def _build_multi_rule_decision(
        self,
        product_description: str,
        products: List[QcoProduct],
    ) -> MultiRuleDecision:
        """Build side-by-side comparison and decision payload for multiple applicable rules."""
        # Group products by scheme
        by_scheme: Dict[SchemeType, List[QcoProduct]] = {}
        for p in products:
            by_scheme.setdefault(p.scheme, []).append(p)

        applicable_rules = []
        for scheme, prods in by_scheme.items():
            all_is_codes = []
            all_categories = []
            all_notifications = []
            for p in prods:
                all_is_codes.extend(p.applicable_is_codes)
                all_categories.append(p.product_category)
                if p.gazette_notification:
                    all_notifications.append(p.gazette_notification)

            applicable_rules.append({
                "rule_id": scheme.value,
                "scheme": scheme.value.replace("_", "-"),
                "description": self._get_scheme_description(scheme),
                "is_codes": list(set(all_is_codes)),
                "product_categories": list(set(all_categories)),
                "gazette_notifications": list(set(all_notifications)),
                "mandatory": all(p.mandatory for p in prods),
                "estimated_timeline_days": self._estimate_timeline(scheme),
                "estimated_cost_range_inr": self._estimate_cost_range(scheme),
                "factory_inspection": "Yes" if scheme == SchemeType.SCHEME_I else "No",
                "overlaps_with": self._find_overlaps(scheme, by_scheme),
            })

        # Build comparison matrix
        comparison_matrix = self._build_comparison_matrix(applicable_rules)

        # Build decision payload
        decision_payload = {
            "decision_id": f"qco_decision_{product_description[:30].replace(' ', '_').replace('/', '_')}",
            "product_description": product_description,
            "message": f"Product '{product_description}' maps to {len(applicable_rules)} certification scheme(s). Select applicable rule(s) to proceed with detailed guidance.",
            "options": [
                {
                    "rule_id": rule["rule_id"],
                    "label": rule["scheme"],
                    "description": rule["description"],
                    "is_codes": rule["is_codes"],
                    "gazette_notifications": rule["gazette_notifications"],
                    "timeline_days": rule["estimated_timeline_days"],
                    "cost_range": rule["estimated_cost_range_inr"],
                    "factory_inspection": rule["factory_inspection"],
                    "status": DecisionStatus.PENDING.value,
                }
                for rule in applicable_rules
            ],
            "allows_multiple": True,
            "instructions": "Select one or more certification schemes to proceed. Each scheme has different requirements, timelines, and costs. For domestic manufacturing, Scheme-I (ISI Mark) is typically primary. CRS (Scheme-II) applies only to specific electronics categories.",
        }

        default_rec = self._get_default_recommendation(applicable_rules)

        return MultiRuleDecision(
            product_description=product_description,
            applicable_rules=applicable_rules,
            comparison_matrix=comparison_matrix,
            decision_payload=decision_payload,
            default_recommendation=default_rec,
        )

    def _get_scheme_description(self, scheme: SchemeType) -> str:
        """Get human-readable scheme description."""
        descriptions = {
            SchemeType.SCHEME_I: "ISI Mark Scheme (Scheme-I) - Domestic manufacturers, factory inspection required, product testing + factory assessment",
            SchemeType.SCHEME_II: "Compulsory Registration Scheme (CRS/Scheme-II) - Electronics/IT goods, no factory inspection, lab test report only",
            SchemeType.FMCS: "Foreign Manufacturers Certification Scheme - For overseas manufacturers selling in India, factory inspection via BIS officer",
            SchemeType.ECO_MARK: "Eco Mark Scheme - Environmental certification for eco-friendly products, additional environmental criteria",
            SchemeType.HALLMARKING: "Hallmarking Scheme - Precious metal articles (gold/silver), purity grading, AHC assaying",
        }
        return descriptions.get(scheme, scheme.value)

    def _estimate_timeline(self, scheme: SchemeType) -> int:
        """Estimate certification timeline in days."""
        estimates = {
            SchemeType.SCHEME_I: 120,
            SchemeType.SCHEME_II: 60,
            SchemeType.FMCS: 180,
            SchemeType.ECO_MARK: 90,
            SchemeType.HALLMARKING: 30,
        }
        return estimates.get(scheme, 90)

    def _estimate_cost_range(self, scheme: SchemeType) -> str:
        """Estimate cost range in INR."""
        ranges = {
            SchemeType.SCHEME_I: "₹50,000 - ₹2,00,000",
            SchemeType.SCHEME_II: "₹25,000 - ₹1,00,000",
            SchemeType.FMCS: "₹1,00,000 - ₹5,00,000",
            SchemeType.ECO_MARK: "₹30,000 - ₹1,50,000",
            SchemeType.HALLMARKING: "₹10,000 - ₹50,000",
        }
        return ranges.get(scheme, "₹50,000 - ₹2,00,000")

    def _find_overlaps(self, scheme: SchemeType, by_scheme: Dict) -> List[str]:
        """Find overlapping IS codes with other schemes."""
        overlaps = []
        current_codes = set()
        for p in by_scheme.get(scheme, []):
            current_codes.update(p.applicable_is_codes)

        for other_scheme, prods in by_scheme.items():
            if other_scheme == scheme:
                continue
            other_codes = set()
            for p in prods:
                other_codes.update(p.applicable_is_codes)
            overlap = current_codes & other_codes
            if overlap:
                overlaps.append(f"{other_scheme.value}: {', '.join(overlap)}")
        return overlaps

    def _build_comparison_matrix(self, rules: List[Dict]) -> List[RuleComparisonRow]:
        """Build side-by-side comparison matrix."""
        dimensions = [
            ("Certification Scheme", "scheme"),
            ("Applicable IS Codes", "is_codes"),
            ("Gazette Notification(s)", "gazette_notifications"),
            ("Mandatory under QCO", "mandatory"),
            ("Factory Inspection Required", "factory_inspection"),
            ("Estimated Timeline", "estimated_timeline_days"),
            ("Estimated Cost Range", "estimated_cost_range_inr"),
            ("Overlapping IS Codes", "overlaps_with"),
            ("Product Categories", "product_categories"),
        ]

        matrix = []
        for dim_name, dim_key in dimensions:
            values = {}
            for rule in rules:
                val = rule.get(dim_key, "N/A")
                if isinstance(val, list):
                    val = ", ".join(str(v) for v in val[:3]) + (f" (+{len(val)-3} more)" if len(val) > 3 else "")
                elif isinstance(val, int):
                    val = f"{val} days"
                elif isinstance(val, bool):
                    val = "Yes" if val else "No"
                values[rule["rule_id"]] = val

            recommendation = None
            if dim_key == "estimated_timeline_days":
                fastest = min(rules, key=lambda r: r.get("estimated_timeline_days", 999))
                recommendation = f"Fastest: {fastest['scheme']} ({fastest['estimated_timeline_days']} days)"
            elif dim_key == "estimated_cost_range_inr":
                recommendation = "Costs vary by lab/test scope; get quotes from BIS-recognized labs"
            elif dim_key == "overlaps_with" and any(v != "N/A" for v in values.values()):
                recommendation = "Overlapping IS codes mean single test may cover multiple schemes"

            matrix.append(RuleComparisonRow(
                dimension=dim_name,
                values=values,
                recommendation=recommendation,
            ))

        return matrix

    def _get_default_recommendation(self, rules: List[Dict]) -> str:
        """Generate default recommendation based on rules."""
        if len(rules) == 1:
            return f"Proceed with {rules[0]['scheme']} - only applicable scheme."

        scheme_i = next((r for r in rules if r["rule_id"] == "SCHEME_I"), None)
        scheme_ii = next((r for r in rules if r["rule_id"] == "SCHEME_II"), None)

        if scheme_i and scheme_ii:
            return ("Default: Start with Scheme-I (ISI Mark) for domestic manufacturing. "
                    "Scheme-II (CRS) applies only if product falls under specific electronics categories "
                    "(check Gazette for your HSN code). Select both if unsure — BIS determines correct scheme during application.")

        return f"Recommended: {rules[0]['scheme']} — review comparison matrix and select applicable scheme(s)."


async def analyze_qco_impact(
    product_description: str,
    new_qco_notification: str,
    old_qco_notification: Optional[str] = None,
) -> QcoAnalysisResult:
    """Convenience function for QCO impact analysis."""
    engine = QcoImpactEngine()
    return await engine.analyze_qco_change(product_description, new_qco_notification, old_qco_notification)


def format_qco_impact_response(impact: QcoImpact) -> str:
    """Format QCO impact as scannable Markdown."""
    from backend.agent.pretty_print_guardrail import format_scannable_response

    # Build comparison table for clause diffs
    diff_table = []
    for diff in impact.clause_diffs[:6]:
        diff_table.append({
            "Clause": diff.clause_ref,
            "Status": diff.status_tag.value.upper(),
            "Impact": diff.impact_category.title(),
            "Severity": diff.severity.upper(),
        })

    # Affected products table
    affected_table = []
    for ap in impact.affected_products_standards:
        affected_table.append({
            "Product": ap.product_category,
            "IS Code": ap.is_code,
            "Scheme": ap.scheme,
            "Mandatory": "Yes" if ap.mandatory else "No",
        })

    points = [
        f"QCO: {impact.qco_notification} | Product: {impact.affected_products_standards[0].product_category if impact.affected_products_standards else 'N/A'}",
        f"Affected IS codes: {', '.join(set(a.is_code for a in impact.affected_products_standards))}",
        f"Clause diffs: {len([d for d in impact.clause_diffs if d.status_tag == DiffTag.NEW])} new, "
        f"{len([d for d in impact.clause_diffs if d.status_tag == DiffTag.CHANGED])} changed, "
        f"{len([d for d in impact.clause_diffs if d.status_tag == DiffTag.REMOVED])} removed, "
        f"{len([d for d in impact.clause_diffs if d.status_tag == DiffTag.UNCLEAR])} unclear",
        f"Certification: {impact.certification_testing_effect.timeline_delta_days} day timeline delta | "
        f"Cost delta: {impact.certification_testing_effect.cost_delta_inr_range}",
        f"Risk: {impact.manufacturer_brief.risk_level.upper()} | "
        f"Deadline: {impact.manufacturer_brief.compliance_deadline or 'Not specified'}",
    ]

    response = format_scannable_response(
        direct_answer=f"QCO {impact.qco_notification} impacts {impact.affected_products_standards[0].product_category} across {len(impact.affected_products_standards)} IS code(s) with {len(impact.clause_diffs)} clause-level changes.",
        points=points,
        next_step="Review diffs below → Update test plan & quality manual → Re-assess application on ManakOnline",
        comparison_table=affected_table,
    )

    # Add clause diffs table
    if diff_table:
        response += "\n\n**Clause-Level Diffs:**\n"
        response += "| Clause | Status | Impact | Severity |\n"
        response += "|--------|--------|--------|----------|\n"
        for row in diff_table:
            response += f"| {row['Clause']} | {row['Status']} | {row['Impact']} | {row['Severity']} |\n"

    # Add manufacturer brief
    response += f"\n**Manufacturer Impact Brief:**\n"
    response += f"{impact.manufacturer_brief.summary}\n\n"
    response += "**Key Changes:**\n"
    for kc in impact.manufacturer_brief.key_changes:
        response += f"• {kc}\n"
    response += "\n**Immediate Actions:**\n"
    for i, action in enumerate(impact.manufacturer_brief.immediate_actions, 1):
        response += f"{i}. {action}\n"

    return response


def format_multi_rule_decision(decision: MultiRuleDecision) -> str:
    """Format multi-rule decision as scannable Markdown with decision payload."""
    from backend.agent.pretty_print_guardrail import format_scannable_response

    # Build comparison table
    table_rows = []
    for row in decision.comparison_matrix:
        cells = {"Dimension": row.dimension}
        for rule_id, value in row.values.items():
            cells[rule_id] = value
        table_rows.append(cells)

    points = [
        f"Product: {decision.product_description}",
        f"Applicable schemes: {len(decision.applicable_rules)} — {', '.join(r['scheme'] for r in decision.applicable_rules)}",
        decision.default_recommendation,
    ]

    response = format_scannable_response(
        direct_answer=f"Product maps to {len(decision.applicable_rules)} certification scheme(s). Select applicable rule(s) to proceed.",
        points=points,
        next_step="Select scheme(s) below → I'll generate scheme-specific roadmap & test plan",
        comparison_table=table_rows,
    )

    # Append decision payload as JSON for frontend
    response += f"\n\n---\n**Decision Required** — Structured payload for frontend:\n```json\n{json.dumps(decision.decision_payload, indent=2)}\n```"

    return response