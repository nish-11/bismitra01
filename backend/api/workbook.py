"""
BIS Mitra - Startup Workbook API Endpoints
"""
import io
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Header
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from backend.agent.workbook_generator import (
    get_workbook_generator,
    create_workbook_session,
    get_workbook_session,
    update_workbook_session,
    complete_workbook_session,
    generate_workbook_pdf,
    get_next_questions,
    build_confirmation_prompt,
    SessionWorkbook,
    WorkbookField,
    WorkbookSection,
    SignOffBlock,
)
from backend.observability.logging import get_logger

router = APIRouter(prefix="/workbook", tags=["Workbook"])
logger = get_logger(__name__)


class CreateWorkbookRequest(BaseModel):
    product_description: str = Field(..., min_length=5, max_length=500)
    user_id: Optional[str] = None
    language: str = Field("en", pattern="^(en|hi|ta|bn|mr)$")


class UpdateWorkbookRequest(BaseModel):
    section: str = Field(..., pattern="^(plant_spec|regulatory|infrastructure|quality|testing|timeline|sign_off)$")
    data: dict


class SignOffRequest(BaseModel):
    role: str = Field(..., pattern="^(plant_head|quality_head|compliance_officer|management_rep)$")
    name: str
    signature: str = ""
    date: str = ""
    approved: bool = True


class CompleteWorkbookRequest(BaseModel):
    sign_offs: List[SignOffRequest]


def _require_user_id(x_user_id: Optional[str]) -> str:
    if not x_user_id or not x_user_id.strip():
        raise HTTPException(status_code=400, detail="X-User-Id header is required")
    return x_user_id.strip()


@router.post("/create", response_model=dict)
async def create_workbook(
    request: CreateWorkbookRequest,
    x_user_id: Optional[str] = Header(None),
):
    """Create a new workbook session."""
    try:
        user_id = request.user_id or _require_user_id(x_user_id)
        workbook = await create_workbook_session(
            product_description=request.product_description,
            user_id=user_id,
            language=request.language,
        )
        # Return session info + first step questions
        generator = get_workbook_generator()
        questions = generator.get_current_step_questions(workbook)

        return {
            "session_id": workbook.session_id,
            "product_description": workbook.product_description,
            "current_step": workbook.current_step,
            "total_steps": workbook.total_steps,
            "questions": [
                {
                    "key": q.key,
                    "label": q.label,
                    "field_type": q.field_type.value,
                    "help_text": q.help_text,
                    "options": q.options,
                    "required": q.required,
                }
                for q in questions
            ],
        }
    except Exception as e:
        logger.error("Create workbook failed", error=str(e))
        raise HTTPException(status_code=500, detail="Failed to create workbook session")


@router.get("/{session_id}", response_model=dict)
async def get_workbook(
    session_id: str,
    x_user_id: Optional[str] = Header(None),
):
    """Get workbook session status."""
    _require_user_id(x_user_id)
    workbook = await get_workbook_session(session_id)
    if not workbook:
        raise HTTPException(status_code=404, detail="Workbook session not found")

    generator = get_workbook_generator()
    questions = generator.get_current_step_questions(workbook)

    return {
        "session_id": workbook.session_id,
        "product_description": workbook.product_description,
        "current_step": workbook.current_step,
        "total_steps": workbook.total_steps,
        "completed": workbook.completed,
        "language": workbook.language,
        "created_at": workbook.created_at,
        "updated_at": workbook.updated_at,
        "sections": {
            "plant_spec": workbook.plant_spec,
            "regulatory": workbook.regulatory,
            "infrastructure": workbook.infrastructure,
            "quality": workbook.quality,
            "testing": workbook.testing,
            "timeline": workbook.timeline,
        },
        "sign_offs": [
            {
                "role": so.role,
                "name": so.name,
                "signature": so.signature,
                "date": so.date,
                "approved": so.approved,
            }
            for so in workbook.sign_offs
        ],
        "next_questions": [
            {
                "key": q.key,
                "label": q.label,
                "field_type": q.field_type.value,
                "help_text": q.help_text,
                "options": q.options,
                "required": q.required,
            }
            for q in questions
        ] if not workbook.completed else [],
    }


@router.post("/{session_id}/update", response_model=dict)
async def update_workbook(
    session_id: str,
    request: UpdateWorkbookRequest,
    x_user_id: Optional[str] = Header(None),
):
    """Update a workbook section."""
    _require_user_id(x_user_id)

    try:
        section = WorkbookSection(request.section)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid section")

    workbook = await update_workbook_session(session_id, section, request.data)
    if not workbook:
        raise HTTPException(status_code=404, detail="Workbook session not found")

    generator = get_workbook_generator()
    questions = generator.get_current_step_questions(workbook)

    return {
        "session_id": workbook.session_id,
        "current_step": workbook.current_step,
        "total_steps": workbook.total_steps,
        "updated_section": request.section,
        "next_questions": [
            {
                "key": q.key,
                "label": q.label,
                "field_type": q.field_type.value,
                "help_text": q.help_text,
                "options": q.options,
                "required": q.required,
            }
            for q in questions
        ] if not workbook.completed else [],
    }


@router.post("/{session_id}/complete", response_model=dict)
async def complete_workbook(
    session_id: str,
    request: CompleteWorkbookRequest,
    x_user_id: Optional[str] = Header(None),
):
    """Complete workbook with sign-offs."""
    _require_user_id(x_user_id)

    sign_offs = [
        SignOffBlock(
            role=so.role,
            name=so.name,
            signature=so.signature,
            date=so.date,
            approved=so.approved,
        )
        for so in request.sign_offs
    ]

    workbook = await complete_workbook_session(session_id, sign_offs)
    if not workbook:
        raise HTTPException(status_code=404, detail="Workbook session not found")

    return {
        "session_id": workbook.session_id,
        "completed": True,
        "message": "Workbook completed. Ready for PDF generation.",
    }


@router.get("/{session_id}/confirm", response_model=dict)
async def confirm_workbook(
    session_id: str,
    x_user_id: Optional[str] = Header(None),
):
    """Get confirmation prompt before PDF generation."""
    _require_user_id(x_user_id)
    workbook = await get_workbook_session(session_id)
    if not workbook:
        raise HTTPException(status_code=404, detail="Workbook session not found")

    prompt = build_confirmation_prompt(workbook)
    return {
        "session_id": session_id,
        "confirmation_prompt": prompt,
        "ready_for_pdf": workbook.current_step >= workbook.total_steps,
    }


@router.post("/{session_id}/pdf")
async def download_workbook_pdf(
    session_id: str,
    x_user_id: Optional[str] = Header(None),
):
    """Generate and download the workbook PDF."""
    _require_user_id(x_user_id)
    workbook = await get_workbook_session(session_id)
    if not workbook:
        raise HTTPException(status_code=404, detail="Workbook session not found")

    if not workbook.completed:
        raise HTTPException(status_code=400, detail="Workbook not completed. Complete all steps and sign-offs first.")

    pdf_bytes = await generate_workbook_pdf(session_id)
    if not pdf_bytes:
        raise HTTPException(status_code=500, detail="Failed to generate PDF")

    filename = f"BIS_Mitra_Workbook_{workbook.product_description[:30].replace(' ', '_')}_{session_id}.pdf"

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "Content-Length": str(len(pdf_bytes)),
        },
    )