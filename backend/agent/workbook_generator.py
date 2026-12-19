"""
BIS Mitra - Startup Workbook PDF Generator (Session-Accumulated)

Tracks multi-turn plant specs by session_id (e.g., mineral water manufacturing unit)
and exposes a PDF export endpoint/action.

Format: crisp 2-4 page workbook (NOT a letter):
- Cover strip
- [ ] checklists
- 2-column fill-in tables (Requirement | Target/Status | Owner/Notes)
- Readiness sign-off block

Includes a voice/chat prompt addendum that confirms captured specs briefly and asks before generating the PDF.
"""
import json
import uuid
from typing import List, Dict, Any, Optional
from dataclasses import dataclass, field, asdict
from datetime import datetime
from enum import Enum
from pathlib import Path
import io

from backend.observability.logging import get_logger

logger = get_logger(__name__)


class WorkbookSection(str, Enum):
    """Workbook sections."""
    COVER = "cover"
    PLANT_SPEC = "plant_spec"
    REGULATORY = "regulatory"
    INFRASTRUCTURE = "infrastructure"
    QUALITY = "quality"
    TESTING = "testing"
    TIMELINE = "timeline"
    SIGN_OFF = "sign_off"


class FieldType(str, Enum):
    """Field types in workbook."""
    CHECKLIST = "checklist"
    FILL_IN_TABLE = "fill_in_table"
    TEXT = "text"
    SIGN_OFF = "sign_off"


@dataclass
class WorkbookField:
    """A field in the workbook."""
    key: str
    label: str
    field_type: FieldType
    value: Any = None
    options: Optional[List[str]] = None  # For checklists
    required: bool = True
    section: WorkbookSection = WorkbookSection.PLANT_SPEC
    help_text: str = ""


@dataclass
class ChecklistItem:
    """A checklist item."""
    key: str
    label: str
    checked: bool = False
    required: bool = True
    notes: str = ""


@dataclass
class FillInRow:
    """A row in a 2-column fill-in table."""
    requirement: str
    target_status: str = ""
    owner_notes: str = ""


@dataclass
class SignOffBlock:
    """Readiness sign-off block."""
    role: str
    name: str = ""
    signature: str = ""
    date: str = ""
    approved: bool = False


@dataclass
class SessionWorkbook:
    """Accumulated workbook data for a session."""
    session_id: str
    product_description: str
    created_at: str
    updated_at: str
    current_step: int = 0
    total_steps: int = 7

    # Section data
    plant_spec: Dict[str, Any] = field(default_factory=dict)
    regulatory: Dict[str, Any] = field(default_factory=dict)
    infrastructure: Dict[str, Any] = field(default_factory=dict)
    quality: Dict[str, Any] = field(default_factory=dict)
    testing: Dict[str, Any] = field(default_factory=dict)
    timeline: Dict[str, Any] = field(default_factory=dict)
    sign_offs: List[SignOffBlock] = field(default_factory=list)

    # Metadata
    language: str = "en"
    user_id: Optional[str] = None
    completed: bool = False

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "SessionWorkbook":
        # Handle sign_offs conversion
        sign_offs = []
        for so in data.get("sign_offs", []):
            if isinstance(so, dict):
                sign_offs.append(SignOffBlock(**so))
            else:
                sign_offs.append(so)
        data["sign_offs"] = sign_offs
        return cls(**data)


class WorkbookGenerator:
    """
    Generates a crisp 2-4 page startup workbook PDF from accumulated session data.
    """

    # Define the workbook structure - questions per step
    WORKBOOK_STEPS = [
        {
            "step": 1,
            "section": WorkbookSection.PLANT_SPEC,
            "title": "Plant Specification",
            "fields": [
                WorkbookField("product_name", "Product Name", FieldType.TEXT, help_text="e.g., Packaged Natural Mineral Water"),
                WorkbookField("plant_capacity", "Plant Capacity (units/day)", FieldType.TEXT, help_text="e.g., 10,000 bottles/day"),
                WorkbookField("plant_area", "Plant Area (sq. meters)", FieldType.TEXT, help_text="e.g., 500 sq.m"),
                WorkbookField("location", "Plant Location (City, State)", FieldType.TEXT, help_text="e.g., Pune, Maharashtra"),
                WorkbookField("water_source", "Water Source", FieldType.TEXT, help_text="e.g., Natural spring / Borewell / Municipal"),
                WorkbookField("bottle_sizes", "Bottle Sizes (ml)", FieldType.TEXT, help_text="e.g., 200, 500, 1000, 5000"),
                WorkbookField("daily_production", "Daily Production Target", FieldType.TEXT, help_text="e.g., 50,000 bottles"),
                WorkbookField("shifts", "Number of Shifts", FieldType.TEXT, help_text="e.g., 2 shifts"),
            ],
        },
        {
            "step": 2,
            "section": WorkbookSection.REGULATORY,
            "title": "Regulatory & Licensing",
            "fields": [
                WorkbookField("bis_license", "BIS License Number", FieldType.TEXT, help_text="If already obtained"),
                WorkbookField("bis_standard", "Applicable IS Standard", FieldType.TEXT, help_text="e.g., IS 14543 for Packaged Drinking Water"),
                WorkbookField("fssai_license", "FSSAI License Number", FieldType.TEXT, help_text="Food Safety license"),
                WorkbookField("pollution_noc", "Pollution Control Board NOC", FieldType.TEXT, help_text="State PCB consent"),
                WorkbookField("groundwater_noc", "Groundwater NOC (CGWA)", FieldType.TEXT, help_text="If using borewell"),
                WorkbookField("factory_license", "Factory License (State)", FieldType.TEXT, help_text="Under Factories Act"),
                WorkbookField("gst_number", "GST Registration Number", FieldType.TEXT, help_text=""),
                WorkbookField("iec_code", "IEC Code (if exporting)", FieldType.TEXT, help_text="Import Export Code"),
            ],
        },
        {
            "step": 3,
            "section": WorkbookSection.INFRASTRUCTURE,
            "title": "Infrastructure & Utilities",
            "fields": [
                WorkbookField("water_treatment", "Water Treatment Plant Capacity", FieldType.TEXT, help_text="e.g., 5000 LPH RO + UV + Ozone"),
                WorkbookField("storage_capacity", "Raw Water Storage (liters)", FieldType.TEXT, help_text=""),
                WorkbookField("power_load", "Connected Power Load (kW)", FieldType.TEXT, help_text=""),
                WorkbookField("backup_power", "Backup Power (DG Set kVA)", FieldType.TEXT, help_text=""),
                WorkbookField("compressed_air", "Compressed Air System", FieldType.TEXT, help_text="For bottle blowing"),
                WorkbookField("effluent_treatment", "Effluent Treatment Plant", FieldType.TEXT, help_text="Capacity in KLD"),
                WorkbookField("cold_storage", "Cold Storage (if applicable)", FieldType.TEXT, help_text=""),
            ],
        },
        {
            "step": 4,
            "section": WorkbookSection.QUALITY,
            "title": "Quality Management System",
            "fields": [
                WorkbookField("qms_standard", "QMS Standard", FieldType.TEXT, help_text="e.g., ISO 9001:2015, HACCP, ISO 22000"),
                WorkbookField("quality_manual", "Quality Manual Documented", FieldType.CHECKLIST, options=["Yes", "No", "In Progress"]),
                WorkbookField("sop_count", "Number of SOPs Documented", FieldType.TEXT, help_text=""),
                WorkbookField("internal_audit", "Internal Audit Schedule", FieldType.TEXT, help_text="Frequency & last date"),
                WorkbookField("management_review", "Management Review Done", FieldType.CHECKLIST, options=["Yes", "No", "Scheduled"]),
                WorkbookField("corrective_actions", "Corrective Action System", FieldType.CHECKLIST, options=["Yes", "No"]),
                WorkbookField("traceability", "Product Traceability System", FieldType.CHECKLIST, options=["Yes", "No", "Partial"]),
            ],
        },
        {
            "step": 5,
            "section": WorkbookSection.TESTING,
            "title": "Testing & Lab Setup",
            "fields": [
                WorkbookField("in_house_lab", "In-House Lab Setup", FieldType.CHECKLIST, options=["Yes", "No", "Planned"]),
                WorkbookField("lab_tests", "In-House Test Parameters", FieldType.TEXT, help_text="e.g., pH, TDS, Microbiology"),
                WorkbookField("external_lab", "External BIS-Recognized Lab", FieldType.TEXT, help_text="Lab name & location"),
                WorkbookField("test_frequency", "Testing Frequency", FieldType.TEXT, help_text="e.g., Daily / Batch / Weekly"),
                WorkbookField("calibration", "Equipment Calibration Schedule", FieldType.CHECKLIST, options=["Yes", "No"]),
                WorkbookField("proficiency_testing", "Proficiency Testing Participation", FieldType.CHECKLIST, options=["Yes", "No"]),
            ],
        },
        {
            "step": 6,
            "section": WorkbookSection.TIMELINE,
            "title": "Project Timeline & Milestones",
            "fields": [
                WorkbookField("target_commissioning", "Target Commissioning Date", FieldType.TEXT, help_text="YYYY-MM-DD"),
                WorkbookField("bis_application_date", "BIS Application Target Date", FieldType.TEXT, help_text="YYYY-MM-DD"),
                WorkbookField("factory_inspection_date", "Factory Inspection Target", FieldType.TEXT, help_text="YYYY-MM-DD"),
                WorkbookField("license_grant_date", "Expected License Grant Date", FieldType.TEXT, help_text="YYYY-MM-DD"),
                WorkbookField("commercial_production", "Commercial Production Start", FieldType.TEXT, help_text="YYYY-MM-DD"),
                WorkbookField("milestones", "Key Milestones", FieldType.TEXT, help_text="Comma-separated list"),
            ],
        },
        {
            "step": 7,
            "section": WorkbookSection.SIGN_OFF,
            "title": "Readiness Sign-Off",
            "fields": [
                WorkbookField("plant_head", "Plant Head Sign-Off", FieldType.SIGN_OFF),
                WorkbookField("quality_head", "Quality Head Sign-Off", FieldType.SIGN_OFF),
                WorkbookField("compliance_officer", "Compliance Officer Sign-Off", FieldType.SIGN_OFF),
                WorkbookField("management_rep", "Management Representative Sign-Off", FieldType.SIGN_OFF),
            ],
        },
    ]

    def __init__(self, storage_dir: str = "./workbook_sessions"):
        self.storage_dir = Path(storage_dir)
        self.storage_dir.mkdir(parents=True, exist_ok=True)

    def create_session(self, product_description: str, user_id: Optional[str] = None, language: str = "en") -> SessionWorkbook:
        """Create a new workbook session."""
        session_id = f"wb_{uuid.uuid4().hex[:12]}"
        now = datetime.utcnow().isoformat()

        workbook = SessionWorkbook(
            session_id=session_id,
            product_description=product_description,
            created_at=now,
            updated_at=now,
            language=language,
            user_id=user_id,
        )

        self._save_session(workbook)
        return workbook

    def get_session(self, session_id: str) -> Optional[SessionWorkbook]:
        """Load a workbook session."""
        file_path = self.storage_dir / f"{session_id}.json"
        if not file_path.exists():
            return None
        with open(file_path, "r", encoding="utf-8") as f:
            data = json.load(f)
        return SessionWorkbook.from_dict(data)

    def update_session(self, session_id: str, section: WorkbookSection, data: Dict[str, Any]) -> Optional[SessionWorkbook]:
        """Update a session with new section data."""
        workbook = self.get_session(session_id)
        if not workbook:
            return None

        setattr(workbook, section.value, data)
        workbook.updated_at = datetime.utcnow().isoformat()
        workbook.current_step = min(workbook.current_step + 1, workbook.total_steps)

        self._save_session(workbook)
        return workbook

    def complete_session(self, session_id: str, sign_offs: List[SignOffBlock]) -> Optional[SessionWorkbook]:
        """Mark session as complete with sign-offs."""
        workbook = self.get_session(session_id)
        if not workbook:
            return None

        workbook.sign_offs = sign_offs
        workbook.completed = True
        workbook.updated_at = datetime.utcnow().isoformat()

        self._save_session(workbook)
        return workbook

    def _save_session(self, workbook: SessionWorkbook) -> None:
        """Save session to disk."""
        file_path = self.storage_dir / f"{workbook.session_id}.json"
        with open(file_path, "w", encoding="utf-8") as f:
            json.dump(workbook.to_dict(), f, indent=2, ensure_ascii=False)

    def get_step_questions(self, step: int) -> List[WorkbookField]:
        """Get questions for a specific step."""
        if 1 <= step <= len(self.WORKBOOK_STEPS):
            return self.WORKBOOK_STEPS[step - 1]["fields"]
        return []

    def get_current_step_questions(self, workbook: SessionWorkbook) -> List[WorkbookField]:
        """Get questions for the current step."""
        return self.get_step_questions(workbook.current_step + 1)

    def build_confirmation_prompt(self, workbook: SessionWorkbook) -> str:
        """Build a voice/chat prompt addendum confirming captured specs before PDF generation."""
        sections = [
            ("Plant Spec", workbook.plant_spec),
            ("Regulatory", workbook.regulatory),
            ("Infrastructure", workbook.infrastructure),
            ("Quality", workbook.quality),
            ("Testing", workbook.testing),
            ("Timeline", workbook.timeline),
        ]

        lines = [
            f"📋 **Workbook Summary for: {workbook.product_description}**",
            f"Session: {workbook.session_id} | Steps completed: {workbook.current_step}/{workbook.total_steps}",
            "",
        ]

        for section_name, data in sections:
            if data:
                lines.append(f"**{section_name}:**")
                for key, value in data.items():
                    if value:
                        lines.append(f"  • {key}: {value}")
                lines.append("")

        lines.extend([
            "---",
            "**Ready to generate the 2-4 page Startup Workbook PDF?**",
            "The PDF will include:",
            "• Cover strip with project name & session ID",
            "• ✅ Checklists for regulatory & quality items",
            "• 📊 Fill-in tables (Requirement | Target/Status | Owner/Notes)",
            "• ✍️ Readiness sign-off block for 4 roles",
            "",
            "Reply **'yes'** or **'generate pdf'** to proceed, or tell me what to update.",
        ])

        return "\n".join(lines)

    def generate_pdf(self, workbook: SessionWorkbook) -> bytes:
        """
        Generate the workbook PDF using reportlab.
        Returns PDF bytes.
        """
        try:
            from reportlab.lib.pagesizes import A4
            from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
            from reportlab.lib.units import mm, cm
            from reportlab.lib.colors import HexColor, black, white, grey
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
            leftMargin=15*mm,
            rightMargin=15*mm,
            topMargin=15*mm,
            bottomMargin=15*mm,
        )

        styles = getSampleStyleSheet()
        # Custom styles
        styles.add(ParagraphStyle(
            'CoverTitle', parent=styles['Title'],
            fontSize=28, leading=34, textColor=HexColor('#1a3c5e'),
            spaceAfter=6, alignment=TA_CENTER,
        ))
        styles.add(ParagraphStyle(
            'CoverSubtitle', parent=styles['Normal'],
            fontSize=14, leading=18, textColor=HexColor('#4a4a4a'),
            spaceAfter=4, alignment=TA_CENTER,
        ))
        styles.add(ParagraphStyle(
            'SectionHeader', parent=styles['Heading2'],
            fontSize=14, leading=18, textColor=HexColor('#1a3c5e'),
            spaceBefore=12, spaceAfter=6, borderWidth=0,
            borderPadding=0, backColor=None,
        ))
        styles.add(ParagraphStyle(
            'FieldLabel', parent=styles['Normal'],
            fontSize=9, leading=12, textColor=HexColor('#333333'),
            fontName='Helvetica-Bold',
        ))
        styles.add(ParagraphStyle(
            'FieldValue', parent=styles['Normal'],
            fontSize=9, leading=12, textColor=HexColor('#555555'),
        ))
        styles.add(ParagraphStyle(
            'ChecklistItem', parent=styles['Normal'],
            fontSize=9, leading=14, textColor=HexColor('#333333'),
        ))
        styles.add(ParagraphStyle(
            'SignOffLabel', parent=styles['Normal'],
            fontSize=10, leading=14, textColor=HexColor('#1a3c5e'),
            fontName='Helvetica-Bold',
        ))

        story = []
        page_width = A4[0] - 30*mm  # usable width

        # ============ PAGE 1: COVER ============
        story.append(Spacer(1, 40*mm))
        story.append(Paragraph("BIS MITRA", ParagraphStyle('CoverBrand', parent=styles['CoverTitle'], fontSize=16, textColor=HexColor('#666666'))))
        story.append(Spacer(1, 4*mm))
        story.append(Paragraph("Startup Workbook", styles['CoverTitle']))
        story.append(Spacer(1, 6*mm))
        story.append(HRFlowable(width="100%", thickness=2, color=HexColor('#1a3c5e')))
        story.append(Spacer(1, 8*mm))
        story.append(Paragraph(workbook.product_description, styles['CoverSubtitle']))
        story.append(Spacer(1, 4*mm))
        story.append(Paragraph(f"Session: {workbook.session_id}", ParagraphStyle('CoverMeta', parent=styles['CoverSubtitle'], fontSize=10, textColor=HexColor('#888888'))))
        story.append(Paragraph(f"Created: {datetime.fromisoformat(workbook.created_at).strftime('%d %b %Y')}", ParagraphStyle('CoverMeta2', parent=styles['CoverMeta'])))
        story.append(Spacer(1, 20*mm))
        story.append(Paragraph("Bureau of Indian Standards Compliance Readiness", ParagraphStyle('CoverFooter', parent=styles['CoverSubtitle'], fontSize=11, textColor=HexColor('#666666'))))
        story.append(Spacer(1, 4*mm))
        story.append(Paragraph("For Internal Use Only", ParagraphStyle('CoverDisclaimer', parent=styles['CoverSubtitle'], fontSize=9, textColor=HexColor('#999999'))))
        story.append(PageBreak())

        # ============ PAGE 2-3: SECTIONS ============
        sections_to_render = [
            (WorkbookSection.PLANT_SPEC, "1. Plant Specification", workbook.plant_spec),
            (WorkbookSection.REGULATORY, "2. Regulatory & Licensing", workbook.regulatory),
            (WorkbookSection.INFRASTRUCTURE, "3. Infrastructure & Utilities", workbook.infrastructure),
            (WorkbookSection.QUALITY, "4. Quality Management System", workbook.quality),
            (WorkbookSection.TESTING, "5. Testing & Lab Setup", workbook.testing),
            (WorkbookSection.TIMELINE, "6. Project Timeline & Milestones", workbook.timeline),
        ]

        for section_enum, section_title, data in sections_to_render:
            story.append(Paragraph(section_title, styles['SectionHeader']))
            story.append(HRFlowable(width="100%", thickness=1, color=HexColor('#1a3c5e')))
            story.append(Spacer(1, 3*mm))

            if not data:
                story.append(Paragraph("<i>No data captured yet</i>", styles['FieldValue']))
                story.append(Spacer(1, 4*mm))
                continue

            # Build table data
            table_data = [["Requirement", "Target / Status", "Owner / Notes"]]
            col_widths = [page_width * 0.35, page_width * 0.35, page_width * 0.30]

            for key, value in data.items():
                if value is None or value == "":
                    value = "—"
                # Format key nicely
                label = key.replace("_", " ").title()
                table_data.append([label, str(value), ""])

            if len(table_data) > 1:
                table = Table(table_data, colWidths=col_widths, repeatRows=1)
                table.setStyle(TableStyle([
                    # Header
                    ('BACKGROUND', (0, 0), (-1, 0), HexColor('#1a3c5e')),
                    ('TEXTCOLOR', (0, 0), (-1, 0), white),
                    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                    ('FONTSIZE', (0, 0), (-1, 0), 9),
                    ('BOTTOMPADDING', (0, 0), (-1, 0), 6),
                    ('TOPPADDING', (0, 0), (-1, 0), 6),
                    # Body
                    ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
                    ('FONTSIZE', (0, 1), (-1, -1), 8.5),
                    ('TEXTCOLOR', (0, 1), (-1, -1), HexColor('#333333')),
                    ('TOPPADDING', (0, 1), (-1, -1), 4),
                    ('BOTTOMPADDING', (0, 1), (-1, -1), 4),
                    ('LEFTPADDING', (0, 0), (-1, -1), 4),
                    ('RIGHTPADDING', (0, 0), (-1, -1), 4),
                    # Grid
                    ('GRID', (0, 0), (-1, -1), 0.5, HexColor('#cccccc')),
                    ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                    # Alternating rows
                    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [white, HexColor('#f7f9fc')]),
                ]))
                story.append(table)
            story.append(Spacer(1, 5*mm))

        # ============ PAGE 3-4: SIGN-OFF ============
        story.append(PageBreak())
        story.append(Paragraph("7. Readiness Sign-Off", styles['SectionHeader']))
        story.append(HRFlowable(width="100%", thickness=1, color=HexColor('#1a3c5e')))
        story.append(Spacer(1, 4*mm))

        story.append(Paragraph(
            "By signing below, each role confirms that the respective section is complete, "
            "accurate, and ready for BIS certification application submission.",
            styles['FieldValue']
        ))
        story.append(Spacer(1, 6*mm))

        sign_off_roles = [
            ("Plant Head", "plant_head"),
            ("Quality Head", "quality_head"),
            ("Compliance Officer", "compliance_officer"),
            ("Management Representative", "management_rep"),
        ]

        sign_off_data = [["Role", "Name", "Signature", "Date", "Approved"]]
        for role_label, role_key in sign_off_roles:
            so = next((s for s in workbook.sign_offs if s.role == role_key), None)
            name = so.name if so else ""
            signature = so.signature if so else ""
            date_str = so.date if so else ""
            approved = "✓" if so and so.approved else "☐"
            sign_off_data.append([role_label, name, signature, date_str, approved])

        sign_off_table = Table(sign_off_data, colWidths=[page_width*0.25, page_width*0.25, page_width*0.20, page_width*0.15, page_width*0.15])
        sign_off_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), HexColor('#1a3c5e')),
            ('TEXTCOLOR', (0, 0), (-1, 0), white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 9),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
            ('TOPPADDING', (0, 0), (-1, 0), 8),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 9),
            ('TOPPADDING', (0, 1), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 1), (-1, -1), 10),
            ('GRID', (0, 0), (-1, -1), 0.5, HexColor('#cccccc')),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [white, HexColor('#f7f9fc')]),
        ]))
        story.append(sign_off_table)
        story.append(Spacer(1, 8*mm))

        # Footer
        story.append(HRFlowable(width="100%", thickness=0.5, color=HexColor('#cccccc')))
        story.append(Spacer(1, 3*mm))
        story.append(Paragraph(
            f"Generated by BIS Mitra | Session: {workbook.session_id} | "
            f"Date: {datetime.utcnow().strftime('%d %b %Y %H:%M UTC')}",
            ParagraphStyle('Footer', parent=styles['Normal'], fontSize=7, textColor=HexColor('#999999'), alignment=TA_CENTER)
        ))

        doc.build(story)
        buffer.seek(0)
        return buffer.read()


# Global instance
_workbook_generator: Optional[WorkbookGenerator] = None


def get_workbook_generator() -> WorkbookGenerator:
    global _workbook_generator
    if _workbook_generator is None:
        _workbook_generator = WorkbookGenerator()
    return _workbook_generator


async def create_workbook_session(
    product_description: str,
    user_id: Optional[str] = None,
    language: str = "en",
) -> SessionWorkbook:
    """Create a new workbook session."""
    generator = get_workbook_generator()
    return generator.create_session(product_description, user_id, language)


async def get_workbook_session(session_id: str) -> Optional[SessionWorkbook]:
    """Get workbook session."""
    generator = get_workbook_generator()
    return generator.get_session(session_id)


async def update_workbook_session(
    session_id: str,
    section: WorkbookSection,
    data: Dict[str, Any],
) -> Optional[SessionWorkbook]:
    """Update workbook session with section data."""
    generator = get_workbook_generator()
    return generator.update_session(session_id, section, data)


async def complete_workbook_session(
    session_id: str,
    sign_offs: List[SignOffBlock],
) -> Optional[SessionWorkbook]:
    """Complete workbook session with sign-offs."""
    generator = get_workbook_generator()
    return generator.complete_session(session_id, sign_offs)


async def generate_workbook_pdf(session_id: str) -> Optional[bytes]:
    """Generate PDF for a workbook session."""
    generator = get_workbook_generator()
    workbook = generator.get_session(session_id)
    if not workbook:
        return None
    return generator.generate_pdf(workbook)


def get_next_questions(workbook: SessionWorkbook) -> List[WorkbookField]:
    """Get next step questions for a workbook."""
    generator = get_workbook_generator()
    return generator.get_current_step_questions(workbook)


def build_confirmation_prompt(workbook: SessionWorkbook) -> str:
    """Build confirmation prompt before PDF generation."""
    generator = get_workbook_generator()
    return generator.build_confirmation_prompt(workbook)