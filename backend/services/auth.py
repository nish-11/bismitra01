"""
BIS Mitra - Authentication Service
Mobile OTP authentication via MSG91 (Indian SMS OTP provider) with
HMAC-SHA256 signed session tokens, OTP hashing, expiry, and rate limiting.
"""
import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import time
from dataclasses import dataclass
from typing import Dict, Optional, Tuple

import httpx
from backend.observability.logging import get_logger

logger = get_logger(__name__)

OTP_EXPIRY_SECONDS = 300  # 5 minutes
RESEND_COOLDOWN_SECONDS = 60
MAX_OTP_ATTEMPTS = 5
TOKEN_EXPIRY_SECONDS = 86400 * 7  # 7 days

INDIAN_MOBILE_REGEX = re.compile(r"^[6-9]\d{9}$")


def normalize_indian_mobile(mobile: str) -> str:
    """Normalize mobile number to 10-digit Indian format (without +91)."""
    digits = re.sub(r"\D", "", mobile or "")
    if digits.startswith("91") and len(digits) == 12:
        digits = digits[2:]
    elif digits.startswith("0") and len(digits) == 11:
        digits = digits[1:]
    if not INDIAN_MOBILE_REGEX.match(digits):
        raise ValueError("Invalid Indian mobile number. Enter a 10-digit number starting with 6-9.")
    return digits


def _get_secret_key() -> bytes:
    key = os.getenv("AUTH_SECRET_KEY", "").strip()
    if not key:
        # Ephemeral fallback for local dev if AUTH_SECRET_KEY is not set
        key = os.getenv("GEMINI_API_KEY", "bismitra-dev-secret-change-in-prod")
    return key.encode("utf-8")


def _hash_otp(otp: str, salt: str) -> str:
    return hashlib.sha256(f"{salt}:{otp}".encode("utf-8")).hexdigest()


def create_access_token(payload: Dict) -> str:
    """Create an HMAC-SHA256 signed token."""
    header = base64.urlsafe_b64encode(json.dumps({"alg": "HS256", "typ": "JWT"}).encode()).rstrip(b"=").decode()
    body_data = {**payload, "exp": int(time.time()) + TOKEN_EXPIRY_SECONDS, "iat": int(time.time())}
    body = base64.urlsafe_b64encode(json.dumps(body_data).encode()).rstrip(b"=").decode()
    signing_input = f"{header}.{body}".encode("utf-8")
    sig = hmac.new(_get_secret_key(), signing_input, hashlib.sha256).digest()
    sig_b64 = base64.urlsafe_b64encode(sig).rstrip(b"=").decode()
    return f"{header}.{body}.{sig_b64}"


def verify_access_token(token: str) -> Optional[Dict]:
    """Verify an HMAC-SHA256 signed token and return payload if valid."""
    try:
        parts = token.split(".")
        if len(parts) != 3:
            return None
        header, body, sig_b64 = parts
        signing_input = f"{header}.{body}".encode("utf-8")
        expected_sig = hmac.new(_get_secret_key(), signing_input, hashlib.sha256).digest()
        expected_b64 = base64.urlsafe_b64encode(expected_sig).rstrip(b"=").decode()
        if not hmac.compare_digest(sig_b64, expected_b64):
            return None
        padded = body + "=" * (-len(body) % 4)
        payload = json.loads(base64.urlsafe_b64decode(padded).decode("utf-8"))
        if payload.get("exp", 0) < int(time.time()):
            return None
        return payload
    except Exception:
        return None


@dataclass
class OTPRecord:
    otp_hash: str
    salt: str
    expires_at: float
    last_sent_at: float
    attempts: int = 0
    full_name: Optional[str] = None
    email: Optional[str] = None


class AuthService:
    """Manages OTP delivery via MSG91, verification, rate limiting, and user records."""

    def __init__(self):
        self._otp_store: Dict[str, OTPRecord] = {}
        self._users: Dict[str, Dict] = {}

    @property
    def is_sms_configured(self) -> bool:
        return bool(os.getenv("MSG91_AUTH_KEY", "").strip() and os.getenv("MSG91_TEMPLATE_ID", "").strip())

    async def send_otp(
        self,
        mobile: str,
        full_name: Optional[str] = None,
        email: Optional[str] = None,
    ) -> Tuple[bool, str, int]:
        """Generate and send OTP via MSG91. Returns (success, message, retry_after_seconds)."""
        normalized = normalize_indian_mobile(mobile)
        now = time.time()

        existing = self._otp_store.get(normalized)
        if existing and (now - existing.last_sent_at) < RESEND_COOLDOWN_SECONDS:
            wait = int(RESEND_COOLDOWN_SECONDS - (now - existing.last_sent_at))
            return False, f"Please wait {wait} seconds before requesting another OTP.", wait

        if not self.is_sms_configured:
            return (
                False,
                "SMS OTP provider (MSG91) is not configured. Set MSG91_AUTH_KEY and MSG91_TEMPLATE_ID in backend .env.",
                0,
            )

        otp = f"{secrets.randbelow(900000) + 100000}"
        salt = secrets.token_hex(16)
        otp_hash = _hash_otp(otp, salt)

        # Deliver via MSG91 OTP API
        auth_key = os.getenv("MSG91_AUTH_KEY", "").strip()
        template_id = os.getenv("MSG91_TEMPLATE_ID", "").strip()
        payload = {
            "template_id": template_id,
            "mobile": f"91{normalized}",
            "otp": otp,
        }
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(
                    "https://control.msg91.com/api/v5/otp",
                    json=payload,
                    headers={"authkey": auth_key, "Content-Type": "application/json"},
                )
                if resp.status_code >= 400:
                    logger.error("MSG91 OTP delivery failed", status=resp.status_code)
                    return False, "Failed to send OTP via SMS provider. Please try again.", 0
        except Exception as exc:
            logger.error("MSG91 request error", error=str(exc))
            return False, "Unable to reach SMS OTP provider. Please try again later.", 0

        self._otp_store[normalized] = OTPRecord(
            otp_hash=otp_hash,
            salt=salt,
            expires_at=now + OTP_EXPIRY_SECONDS,
            last_sent_at=now,
            attempts=0,
            full_name=full_name,
            email=email,
        )
        return True, "OTP sent successfully.", RESEND_COOLDOWN_SECONDS

    def verify_otp(
        self,
        mobile: str,
        otp: str,
        full_name: Optional[str] = None,
        email: Optional[str] = None,
    ) -> Tuple[bool, str, Optional[Dict], Optional[str]]:
        """Verify OTP and return (success, message, user_dict, access_token)."""
        normalized = normalize_indian_mobile(mobile)
        record = self._otp_store.get(normalized)
        if not record:
            return False, "No OTP requested for this mobile number.", None, None

        if time.time() > record.expires_at:
            self._otp_store.pop(normalized, None)
            return False, "OTP has expired. Please request a new OTP.", None, None

        if record.attempts >= MAX_OTP_ATTEMPTS:
            self._otp_store.pop(normalized, None)
            return False, "Too many invalid attempts. Please request a new OTP.", None, None

        record.attempts += 1
        if not hmac.compare_digest(_hash_otp(otp.strip(), record.salt), record.otp_hash):
            return False, "Invalid OTP. Please check and try again.", None, None

        # OTP valid — consume record
        self._otp_store.pop(normalized, None)

        existing_user = self._users.get(normalized)
        user = {
            "id": existing_user["id"] if existing_user else f"usr_{secrets.token_hex(8)}",
            "mobile": f"+91{normalized}",
            "full_name": (full_name or record.full_name or (existing_user or {}).get("full_name") or "BIS-mitra User").strip(),
            "email": (email or record.email or (existing_user or {}).get("email") or "").strip() or None,
        }
        self._users[normalized] = user
        token = create_access_token({"sub": user["id"], "mobile": user["mobile"], "full_name": user["full_name"]})
        return True, "Login successful.", user, token

    def get_user_by_mobile(self, mobile: str) -> Optional[Dict]:
        try:
            normalized = normalize_indian_mobile(mobile)
            return self._users.get(normalized)
        except ValueError:
            return None


_auth_service: Optional[AuthService] = None


def get_auth_service() -> AuthService:
    global _auth_service
    if _auth_service is None:
        _auth_service = AuthService()
    return _auth_service
