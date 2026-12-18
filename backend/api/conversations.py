"""
BIS Mitra - Conversation History API Endpoints
"""
from typing import List, Optional
from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel, Field

from backend.services.conversations import get_conversation_service

router = APIRouter(prefix="/conversations", tags=["Conversations"])


class CreateConversationRequest(BaseModel):
    title: Optional[str] = Field("New Conversation", max_length=100)


class RenameConversationRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=100)


class AddMessageRequest(BaseModel):
    role: str = Field(..., pattern="^(user|assistant)$")
    content: str = Field(..., min_length=1)
    language: str = Field("en", max_length=10)
    citations: Optional[List] = None


class TransferRequest(BaseModel):
    guest_id: str = Field(..., min_length=1)
    target_user_id: str = Field(..., min_length=1)


def _require_user_id(x_user_id: Optional[str]) -> str:
    if not x_user_id or not x_user_id.strip():
        raise HTTPException(status_code=400, detail="X-User-Id header is required")
    return x_user_id.strip()


@router.get("")
async def list_conversations(x_user_id: Optional[str] = Header(None)):
    uid = _require_user_id(x_user_id)
    return {"conversations": get_conversation_service().list_conversations(uid)}


@router.post("")
async def create_conversation(
    request: CreateConversationRequest,
    x_user_id: Optional[str] = Header(None),
):
    uid = _require_user_id(x_user_id)
    conv = get_conversation_service().create_conversation(uid, request.title or "New Conversation")
    return {"conversation": conv}


@router.get("/{conversation_id}")
async def get_conversation(conversation_id: str, x_user_id: Optional[str] = Header(None)):
    uid = _require_user_id(x_user_id)
    conv = get_conversation_service().get_conversation(uid, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {"conversation": conv}


@router.patch("/{conversation_id}")
async def rename_conversation(
    conversation_id: str,
    request: RenameConversationRequest,
    x_user_id: Optional[str] = Header(None),
):
    uid = _require_user_id(x_user_id)
    ok = get_conversation_service().rename_conversation(uid, conversation_id, request.title)
    if not ok:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {"success": True}


@router.delete("/{conversation_id}")
async def delete_conversation(conversation_id: str, x_user_id: Optional[str] = Header(None)):
    uid = _require_user_id(x_user_id)
    ok = get_conversation_service().delete_conversation(uid, conversation_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {"success": True}


@router.post("/{conversation_id}/messages")
async def add_message(
    conversation_id: str,
    request: AddMessageRequest,
    x_user_id: Optional[str] = Header(None),
):
    uid = _require_user_id(x_user_id)
    msg = get_conversation_service().add_message(
        uid,
        conversation_id,
        request.role,
        request.content,
        request.language,
        request.citations,
    )
    if not msg:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {"message": msg}


@router.post("/transfer")
async def transfer_guest_conversations(request: TransferRequest):
    count = get_conversation_service().transfer_guest_conversations(
        request.guest_id, request.target_user_id
    )
    return {"success": True, "transferred": count}
