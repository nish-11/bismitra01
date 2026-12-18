"""
BIS Mitra - Authentication API Endpoints
"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Header
from pydantic import BaseModel, Field

from backend.services.auth import (
    get_auth_service,
    normalize_indian_mobile,
    verify_access_token,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


class SendOTPRequest(BaseModel):
    mobile: str = Field(..., description="10-digit Indian mobile number")
    full_name: Optional[str] = Field(None, max_length=120)
    email: Optional[str] = Field(None, max_length=160)


class VerifyOTPRequest(BaseModel):
    mobile: str = Field(..., description="10-digit Indian mobile number")
    otp: str = Field(..., min_length=4, max_length=8)
    full_name: Optional[str] = Field(None, max_length=120)
    email: Optional[str] = Field(None, max_length=160)


async def get_current_user(authorization: Optional[str] = Header(None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = authorization.split(" ", 1)[1].strip()
    payload = verify_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired session token")
    service = get_auth_service()
    user = service.get_user_by_mobile(payload.get("mobile", ""))
    if not user:
        user = {
            "id": payload.get("sub"),
            "mobile": payload.get("mobile"),
            "full_name": payload.get("full_name", "BIS-mitra User"),
            "email": None,
        }
    return user


@router.post("/send-otp")
async def send_otp(request: SendOTPRequest):
    try:
        normalize_indian_mobile(request.mobile)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    service = get_auth_service()
    success, message, retry_after = await service.send_otp(
        mobile=request.mobile,
        full_name=request.full_name,
        email=request.email,
    )
    if not success:
        status_code = 429 if retry_after > 0 else 503
        raise HTTPException(status_code=status_code, detail=message)
    return {"success": True, "message": message, "retry_after": retry_after}


@router.post("/verify-otp")
async def verify_otp(request: VerifyOTPRequest):
    try:
        normalize_indian_mobile(request.mobile)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    service = get_auth_service()
    success, message, user, token = service.verify_otp(
        mobile=request.mobile,
        otp=request.otp,
        full_name=request.full_name,
        email=request.email,
    )
    if not success:
        raise HTTPException(status_code=400, detail=message)
    return {"success": True, "message": message, "user": user, "access_token": token}


@router.get("/me")
async def get_me(user: dict = Depends(get_current_user)):
    return {"user": user}


@router.post("/logout")
async def logout():
    return {"success": True, "message": "Logged out successfully."}
