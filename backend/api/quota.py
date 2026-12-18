"""
BIS Mitra - Quota API Endpoints
"""
from fastapi import APIRouter, Header, Query
from typing import Optional
from backend.services.quota import get_quota_service

router = APIRouter(prefix="/quota", tags=["Quota"])


@router.get("")
async def get_user_quota(
    user_id: Optional[str] = Query(None),
    is_registered: bool = Query(False),
    x_user_id: Optional[str] = Header(None),
    x_user_registered: Optional[str] = Header(None),
):
    uid = (user_id or x_user_id or "guest-anonymous").strip()
    reg = is_registered or (str(x_user_registered).lower() == "true")
    service = get_quota_service()
    return service.get_quota(uid, reg)
