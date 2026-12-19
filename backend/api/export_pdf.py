"""
BIS Mitra - LLM-Curated Setup Guide PDF Export Endpoint

Generates a venture-specific workbook PDF from any (question, answer_markdown, lang) turn.
Uses LLM to curate a tailored blueprint, with deterministic fallback.
"""
import io
import json
import re
import os
from datetime import datetime
from typing import Optional, Dict, Any, List

import httpx
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from backend.config import settings
from backend.observability.logging import get_logger

logger = get_logger(__name__)

router = APIRouter(prefix="/api/export", tags=["Export"])


class SetupGuidePDFRequest(BaseModel):
    """Request model for setup guide PDF generation."""
    question: str = Field(..., description="The user's question")
    answer_markdown: str = Field(..., description="The assistant's answer in Markdown format")
    lang: str = Field(default="en", description="Language code (e.g., 'en', 'hi')")
    session_id: Optional[str] = Field(default=None, description="Optional session ID")


class SetupGuidePDFResponse(BaseModel):
    """Response metadata for PDF generation."""
    filename: str
    generated_at: str
    question_preview: str


# ===========================================
# LLM Curation
# ===========================================

LLM_CURATION_PROMPT = """You are BIS Mitra, an expert on Indian Standards, BIS certification, and manufacturing setup in India.
The user asked a question and received an answer. Your task is to generate a venture-specific workbook JSON blueprint.

User Question: {question}
Assistant Answer (markdown): {answer_markdown}
Language: {lang}

Generate a JSON object with EXACTLY these fields:
{{
  "feasibility_statement": "Yes — you can build and launch a [venture_type]... (affirming, specific to their venture)",
  "venture_type": "e.g., water manufacturing unit, honeycomb manufacturing unit, computer setup business",
  "checklist_rows": [
    ["Workstream", "Status", "Notes"],
    ["Licensing & Registration", "Not Started", "BIS license, FSSAI, PCB NOC, Factory License"],
    ["Infrastructure & Plant Setup", "Not Started", "Land, building, utilities, water treatment, ETP"],
    ["Quality Management System", "Not Started", "ISO 9001/HACCP, SOPs, internal audit, traceability"],
    ["Testing & Lab Setup", "Not Started", "In-house lab or BIS-recognized lab tie-up, calibration"]
  ],
  "phases": [
    ["Phase 1: Foundation (Months 1-3)", "Secure land, obtain FSSAI & pollution NOCs, apply for BIS license, finalize plant layout, identify BIS-recognized lab"],
    ["Phase 2: Build & Commission (Months 4-8)", "Construct plant, install water treatment & bottling line, setup ETP, document QMS (ISO 9001/HACCP), write SOPs"],
    ["Phase 3: Certification & Launch (Months 9-12)", "Complete factory inspection, pass sample testing, obtain BIS license, start commercial production, ongoing surveillance"]
  ]
}}

Rules:
- venture_type must be specific to what the user is asking about (water manufacturing, honeycomb, computer setup, etc.)
- checklist_rows: exactly 5 rows (header + 4 workstreams). Workstreams must be relevant to the venture.
- phases: exactly 3 phases with actionable guidance tailored to the venture.
- feasibility_statement must be encouraging and specific.
- NEVER fabricate unverified IS numbers or QCO mandates. Use generic references like "Applicable IS standard" if unsure.
- Return ONLY valid JSON. No markdown, no extra text.
"""


async def _curate_blueprint_with_llm(question: str, answer_markdown: str, lang: str) -> Optional[Dict[str, Any]]:
    """
    Call the configured LLM API to generate a venture-specific workbook JSON.
    Returns None if LLM unavailable (keys missing, rate-limited, offline).
    """
    # Determine provider and credentials
    provider = settings.primary_llm_provider
    if provider == "none":
        logger.info("No LLM API key configured, skipping curation")
        return None

    api_key = None
    model = None
    base_url = None

    if provider == "gemini" and settings.gemini_api_key:
        api_key = settings.gemini_api_key
        model = settings.gemini_model
        base_url = "https://generativelanguage.googleapis.com/v1beta/models"
    elif provider == "groq" and settings.groq_api_key:
        api_key = settings.groq_api_key
        model = settings.groq_model
        base_url = "https://api.groq.com/openai/v1"
    elif provider == "openai" and settings.openai_api_key:
        api_key = settings.openai_api_key
        model = settings.openai_model
        base_url = "https://api.openai.com/v1"
    else:
        logger.info("Primary LLM provider not configured, skipping curation")
        return None

    prompt = LLM_CURATION_PROMPT.format(
        question=question[:2000],
        answer_markdown=answer_markdown[:3000],
        lang=lang
    )

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            if provider == "gemini":
                # Gemini API format
                url = f"{base_url}/{model}:generateContent?key={api_key}"
                payload = {
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": {
                        "temperature": 0.1,
                        "maxOutputTokens": 2048,
                        "responseMimeType": "application/json"
                    }
                }
                response = await client.post(url, json=payload)
                response.raise_for_status()
                data = response.json()
                text = data["candidates"][0]["content"]["parts"][0]["text"]
            else:
                # OpenAI-compatible format (Groq, OpenAI)
                url = f"{base_url}/chat/completions"
                headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
                payload = {
                    "model": model,
                    "messages": [{"role": "user", "content": prompt}],
                    "temperature": 0.1,
                    "max_tokens": 2048,
                    "response_format": {"type": "json_object"}
                }
                response = await client.post(url, headers=headers, json=payload)
                response.raise_for_status()
                data = response.json()
                text = data["choices"][0]["message"]["content"]

            blueprint = json.loads(text)
            # Validate required fields
            required = ["feasibility_statement", "venture_type", "checklist_rows", "phases"]
            if all(k in blueprint for k in required):
                logger.info("LLM curation successful", provider=provider, venture_type=blueprint.get("venture_type"))
                return blueprint
            else:
                logger.warning("LLM curation missing required fields", keys=list(blueprint.keys()))
                return None

    except httpx.HTTPStatusError as e:
        logger.warning("LLM API error", status=e.response.status_code, provider=provider)
        return None
    except (json.JSONDecodeError, KeyError, IndexError) as e:
        logger.warning("LLM response parse error", error=str(e), provider=provider)
        return None
    except Exception as e:
        logger.warning("LLM curation failed", error=str(e), provider=provider)
        return None


def _deterministic_blueprint(question: str, answer_markdown: str, lang: str) -> Dict[str, Any]:
    """
    Deterministic fallback blueprint when LLM is unavailable.
    Extracts venture type from question/answer heuristically.
    """
    # Heuristic venture type detection
    q_lower = question.lower()
    a_lower = answer_markdown.lower()

    if any(kw in q_lower for kw in ["water", "mineral water", "packaged drinking water", "bottled water"]):
        venture_type = "water manufacturing unit"
        workstreams = [
            ["Licensing & Registration", "Not Started", "BIS license (IS 14543), FSSAI, PCB NOC, CGWA NOC, Factory License"],
            ["Infrastructure & Plant Setup", "Not Started", "Land, building, RO+UV+Ozone treatment, storage tanks, bottling line, ETP"],
            ["Quality Management System", "Not Started", "ISO 9001/HACCP, SOPs, internal audit schedule, traceability system"],
            ["Testing & Lab Setup", "Not Started", "In-house lab (pH, TDS, micro) or BIS-recognized lab tie-up, calibration plan"],
        ]
        phases = [
            ["Phase 1: Foundation (Months 1-3)", "Secure land, obtain FSSAI & pollution NOCs, apply for BIS license, finalize plant layout, identify BIS-recognized lab"],
            ["Phase 2: Build & Commission (Months 4-8)", "Construct plant, install water treatment & bottling line, setup ETP, document QMS (ISO 9001/HACCP), write SOPs"],
            ["Phase 3: Certification & Launch (Months 9-12)", "Complete factory inspection, pass sample testing, obtain BIS license, start commercial production, ongoing surveillance"],
        ]
    elif any(kw in q_lower for kw in ["honeycomb", "honey comb", "paper honeycomb", "cardboard honeycomb"]):
        venture_type = "honeycomb manufacturing unit"
        workstreams = [
            ["Licensing & Registration", "Not Started", "BIS license (applicable IS), FSSAI if food contact, PCB NOC, Factory License, GST"],
            ["Infrastructure & Plant Setup", "Not Started", "Land, building, corrugator/laminator, drying oven, cutting equipment, utility connections"],
            ["Quality Management System", "Not Started", "ISO 9001, SOPs for core/cell parameters, incoming inspection, process control"],
            ["Testing & Lab Setup", "Not Started", "In-house test rig (shear, compression) or BIS-recognized lab, calibration schedule"],
        ]
        phases = [
            ["Phase 1: Foundation (Months 1-3)", "Secure land, identify applicable IS standard, obtain PCB NOC & factory license, finalize machine specs, select BIS lab"],
            ["Phase 2: Build & Commission (Months 4-8)", "Install corrugator/laminator line, commission drying & cutting, setup QMS (ISO 9001), develop SOPs & work instructions"],
            ["Phase 3: Certification & Launch (Months 9-12)", "Run trial production, submit samples for BIS testing, pass factory inspection, obtain license, begin commercial supply"],
        ]
    elif any(kw in q_lower for kw in ["computer setup", "computer assembly", "pc assembly", "it hardware", "computer business", "system integrator"]):
        venture_type = "computer setup business"
        workstreams = [
            ["Licensing & Registration", "Not Started", "Company registration, GST, BIS registration (if manufacturing), EPR authorization for e-waste"],
            ["Infrastructure & Setup", "Not Started", "Workshop/office space, ESD-safe workstations, testing equipment (POST cards, multimeters), inventory system"],
            ["Quality Management System", "Not Started", "ISO 9001, build checklists, component traceability, RMA/return process, warranty terms"],
            ["Supplier & Component Sourcing", "Not Started", "Authorized distributors for CPU/GPU/RAM/SSD, MoQ negotiation, incoming QC, counterfeit prevention"],
        ]
        phases = [
            ["Phase 1: Foundation (Months 1-2)", "Register entity, obtain GST & trade license, setup ESD-safe workspace, onboard 2-3 authorized distributors, define build configs"],
            ["Phase 2: Operations (Months 3-5)", "Implement build & test SOPs, deploy inventory/serial tracking, establish RMA workflow, pilot with 10-20 builds"],
            ["Phase 3: Scale & Compliance (Months 6-12)", "Apply for ISO 9001, register for BIS if required (IT equipment), e-waste EPR compliance, expand channel partnerships"],
        ]
    else:
        # Generic fallback
        venture_type = "manufacturing/venture setup"
        workstreams = [
            ["Licensing & Registration", "Not Started", "Identify applicable BIS standards/QCOs, obtain FSSAI/PCB/Factory licenses as relevant, GST registration"],
            ["Infrastructure & Plant Setup", "Not Started", "Secure land/building, install machinery & utilities, setup effluent/waste management"],
            ["Quality Management System", "Not Started", "Implement ISO 9001/HACCP, document SOPs, establish internal audit & corrective action"],
            ["Testing & Lab Setup", "Not Started", "In-house lab or BIS-recognized lab tie-up, define test frequency, equipment calibration"],
        ]
        phases = [
            ["Phase 1: Foundation (Months 1-3)", "Identify all applicable standards & licenses, secure site, obtain preliminary NOCs, finalize plant layout, select BIS lab"],
            ["Phase 2: Build & Commission (Months 4-8)", "Construct/install plant & machinery, setup utilities & ETP, implement QMS, document SOPs, train staff"],
            ["Phase 3: Certification & Launch (Months 9-12)", "Submit BIS application, complete factory inspection & sample testing, obtain license, start commercial production"],
        ]

    lang_label = "English" if lang == "en" else "हिंदी" if lang == "hi" else lang.upper()
    feasibility = (
        f"Yes — you can build and launch a {venture_type}. "
        f"The Indian regulatory framework supports this venture with clear standards and certification pathways. "
        f"This worksheet outlines the key workstreams and a 3-phase roadmap to guide you from planning to commercial launch."
    )

    return {
        "feasibility_statement": feasibility,
        "venture_type": venture_type,
        "checklist_rows": [["Workstream", "Status", "Notes"]] + workstreams,
        "phases": phases,
    }


def _escape_xml(text: str) -> str:
    """Escape XML special characters for ReportLab."""
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


# ===========================================
# PDF Generation
# ===========================================

def generate_curated_setup_guide_pdf(
    question: str,
    answer_markdown: str,
    lang: str,
    blueprint: Dict[str, Any],
    session_id: Optional[str] = None
) -> bytes:
    """
    Generate the curated workbook PDF using reportlab.
    Returns PDF bytes.
    """
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import mm, cm
        from reportlab.lib.colors import HexColor, black, white
        from reportlab.platypus import (
            SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
            PageBreak, KeepTogether, HRFlowable
        )
        from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT
    except ImportError:
        logger.error("reportlab not installed")
        raise RuntimeError("PDF generation requires 'reportlab' package. Install with: pip install reportlab")

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=18*mm,
        rightMargin=18*mm,
        topMargin=15*mm,
        bottomMargin=15*mm,
    )

    # Colors
    NAVY = HexColor('#1B3A4B')
    AMBER = HexColor('#B45309')
    CREAM = HexColor('#FDFBF7')
    LIGHT_GREY = HexColor('#F5F5F5')
    MEDIUM_GREY = HexColor('#E0E0E0')
    DARK_TEXT = HexColor('#2D2D2D')
    MUTED_TEXT = HexColor('#666666')

    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle('VentureTitle', parent=styles['Title'], fontSize=22, leading=28, textColor=NAVY, spaceAfter=4, alignment=TA_CENTER))
    styles.add(ParagraphStyle('SectionHead', parent=styles['Heading2'], fontSize=13, leading=17, textColor=NAVY, spaceBefore=10, spaceAfter=4))
    styles.add(ParagraphStyle('PhaseTitle', parent=styles['Heading3'], fontSize=11, leading=14, textColor=AMBER, spaceBefore=6, spaceAfter=2))
    styles.add(ParagraphStyle('Body', parent=styles['Normal'], fontSize=9, leading=12, textColor=DARK_TEXT, spaceAfter=2))
    styles.add(ParagraphStyle('Small', parent=styles['Normal'], fontSize=8, leading=10, textColor=MUTED_TEXT))
    styles.add(ParagraphStyle('ChecklistCell', parent=styles['Normal'], fontSize=8.5, leading=11, textColor=DARK_TEXT))
    styles.add(ParagraphStyle('ChecklistHeader', parent=styles['Normal'], fontSize=9, leading=12, textColor=white, fontName='Helvetica-Bold'))
    styles.add(ParagraphStyle('VerdictText', parent=styles['Normal'], fontSize=10, leading=14, textColor=NAVY, fontName='Helvetica-Bold', alignment=TA_CENTER, backColor=HexColor('#E8F0F5'), borderPadding=8, borderWidth=1, borderColor=NAVY))

    story = []
    page_width = A4[0] - 36*mm

    # ============ HEADER BANNER ============
    story.append(Spacer(1, 8*mm))
    story.append(Paragraph("BIS MITRA", ParagraphStyle('BrandLabel', parent=styles['Normal'], fontSize=11, textColor=MUTED_TEXT, alignment=TA_CENTER, letterSpacing=2)))
    story.append(Spacer(1, 2*mm))
    story.append(Paragraph(_escape_xml(blueprint.get("venture_type", "Venture Setup")).title(), styles['VentureTitle']))
    story.append(Spacer(1, 3*mm))

    # Viability verdict banner
    verdict_text = _escape_xml(blueprint.get("feasibility_statement", "Yes — you can build and launch this venture."))
    story.append(Paragraph(verdict_text, styles['VerdictText']))
    story.append(Spacer(1, 4*mm))

    # Meta line
    lang_label = "English" if lang == "en" else "हिंदी" if lang == "hi" else lang.upper()
    meta_parts = [f"Language: {lang_label}", f"Generated: {datetime.utcnow().strftime('%d %b %Y %H:%M UTC')}"]
    if session_id:
        meta_parts.append(f"Session: {session_id}")
    story.append(Paragraph("  |  ".join(meta_parts), styles['Small']))
    story.append(Spacer(1, 2*mm))
    story.append(HRFlowable(width="100%", thickness=1.5, color=NAVY))
    story.append(Spacer(1, 4*mm))

    # ============ QUESTION REFERENCE ============
    story.append(Paragraph("Your Question", styles['SectionHead']))
    q_display = _escape_xml(question[:300] + ("..." if len(question) > 300 else ""))
    story.append(Paragraph(q_display, ParagraphStyle('QRef', parent=styles['Body'], backColor=CREAM, borderPadding=6, borderWidth=0.5, borderColor=MEDIUM_GREY)))
    story.append(Spacer(1, 4*mm))

    # ============ CHECKLIST TABLE ============
    story.append(Paragraph("Setup Checklist", styles['SectionHead']))
    story.append(Spacer(1, 2*mm))

    checklist_rows = blueprint.get("checklist_rows", [])
    if checklist_rows:
        # Convert to Paragraphs for wrapping
        table_data = []
        for row in checklist_rows:
            table_data.append([_escape_xml(str(cell)) for cell in row])

        col_widths = [page_width * 0.28, page_width * 0.18, page_width * 0.54]
        table = Table(table_data, colWidths=col_widths, repeatRows=1)
        table.setStyle(TableStyle([
            # Header
            ('BACKGROUND', (0, 0), (-1, 0), NAVY),
            ('TEXTCOLOR', (0, 0), (-1, 0), white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 9),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
            ('TOPPADDING', (0, 0), (-1, 0), 8),
            # Body
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 8.5),
            ('TEXTCOLOR', (0, 1), (-1, -1), DARK_TEXT),
            ('TOPPADDING', (0, 1), (-1, -1), 6),
            ('BOTTOMPADDING', (0, 1), (-1, -1), 6),
            ('LEFTPADDING', (0, 0), (-1, -1), 6),
            ('RIGHTPADDING', (0, 0), (-1, -1), 6),
            # Grid
            ('GRID', (0, 0), (-1, -1), 0.5, MEDIUM_GREY),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            # Alternating rows
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [white, LIGHT_GREY]),
            # Status column center
            ('ALIGN', (1, 1), (1, -1), 'CENTER'),
        ]))
        story.append(table)
    story.append(Spacer(1, 5*mm))

    # ============ PHASE GUIDES ============
    story.append(Paragraph("Phase-by-Phase Roadmap", styles['SectionHead']))
    story.append(Spacer(1, 2*mm))

    phases = blueprint.get("phases", [])
    for i, phase in enumerate(phases):
        if len(phase) >= 2:
            title = _escape_xml(str(phase[0]))
            guidance = _escape_xml(str(phase[1]))
            story.append(Paragraph(title, styles['PhaseTitle']))
            story.append(Paragraph(guidance, styles['Body']))
            story.append(Spacer(1, 3*mm))

    story.append(Spacer(1, 3*mm))
    story.append(HRFlowable(width="100%", thickness=1, color=NAVY))
    story.append(Spacer(1, 4*mm))

    # ============ SIGN-OFF CHECKLIST ============
    story.append(Paragraph("Readiness Sign-Off", styles['SectionHead']))
    story.append(Paragraph("Confirm each workstream is complete before advancing.", styles['Small']))
    story.append(Spacer(1, 3*mm))

    signoff_rows = [["Workstream", "Owner", "Date", "Status"]]
    for row in checklist_rows[1:]:  # Skip header
        signoff_rows.append([_escape_xml(row[0]), "", "", "☐"])

    col_widths_so = [page_width * 0.35, page_width * 0.25, page_width * 0.20, page_width * 0.20]
    so_table = Table(signoff_rows, colWidths=col_widths_so, repeatRows=1)
    so_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), AMBER),
        ('TEXTCOLOR', (0, 0), (-1, 0), white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 9),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
        ('TOPPADDING', (0, 0), (-1, 0), 8),
        ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 1), (-1, -1), 8.5),
        ('TEXTCOLOR', (0, 1), (-1, -1), DARK_TEXT),
        ('TOPPADDING', (0, 1), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 1), (-1, -1), 8),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
        ('GRID', (0, 0), (-1, -1), 0.5, MEDIUM_GREY),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('ALIGN', (3, 1), (3, -1), 'CENTER'),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [white, LIGHT_GREY]),
    ]))
    story.append(so_table)
    story.append(Spacer(1, 6*mm))

    # ============ FOOTER ============
    story.append(HRFlowable(width="100%", thickness=0.5, color=MEDIUM_GREY))
    story.append(Spacer(1, 2*mm))
    story.append(Paragraph(
        f"Generated by BIS Mitra | Session: {session_id or 'N/A'} | Date: {datetime.utcnow().strftime('%d %b %Y %H:%M UTC')}",
        ParagraphStyle('Footer', parent=styles['Small'], alignment=TA_CENTER)
    ))
    story.append(Paragraph(
        "Disclaimer: This worksheet is AI-generated guidance. Verify all requirements with official BIS sources before proceeding.",
        ParagraphStyle('Disclaimer', parent=styles['Small'], fontSize=6.5, textColor=HexColor('#AAAAAA'), alignment=TA_CENTER)
    ))

    doc.build(story)
    buffer.seek(0)
    return buffer.read()


# ===========================================
# API Endpoint
# ===========================================

@router.post("/setup-guide-pdf", response_class=StreamingResponse)
async def export_setup_guide_pdf(request: SetupGuidePDFRequest):
    """
    Generate and return a curated venture-specific setup guide PDF.

    Accepts: { question, answer_markdown, lang, session_id? }
    Returns: PDF file download
    """
    try:
        # 1. Try LLM curation
        blueprint = await _curate_blueprint_with_llm(request.question, request.answer_markdown, request.lang)

        # 2. Fallback to deterministic blueprint
        if blueprint is None:
            logger.info("Using deterministic blueprint fallback")
            blueprint = _deterministic_blueprint(request.question, request.answer_markdown, request.lang)

        # 3. Generate PDF
        pdf_bytes = generate_curated_setup_guide_pdf(
            question=request.question,
            answer_markdown=request.answer_markdown,
            lang=request.lang,
            blueprint=blueprint,
            session_id=request.session_id,
        )

        # 4. Return streaming response
        return StreamingResponse(
            io.BytesIO(pdf_bytes),
            media_type="application/pdf",
            headers={
                "Content-Disposition": 'attachment; filename="bis-mitra-curated-setup-guide.pdf"',
                "Content-Length": str(len(pdf_bytes)),
            }
        )

    except RuntimeError as e:
        logger.error("PDF generation failed", error=str(e))
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        logger.error("Unexpected error in PDF export", exc_info=e)
        raise HTTPException(status_code=500, detail="Failed to generate PDF")


@router.get("/health")
async def export_health():
    """Health check for export endpoint."""
    return {"status": "ok", "service": "export_pdf"}