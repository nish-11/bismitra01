"""
BIS Mitra - Daily Assistant Question Quota Service
Enforces IST (UTC+5:30) daily limits:
- Guest users: 5 questions/day
- Registered users: 30 questions/day
"""
import os
import sqlite3
from datetime import datetime, timezone, timedelta
from typing import Dict, Optional, Set, Tuple

IST = timezone(timedelta(hours=5, minutes=30))
GUEST_DAILY_LIMIT = 5
REGISTERED_DAILY_LIMIT = 30


def get_ist_date_str() -> str:
    """Return current calendar date in IST as YYYY-MM-DD."""
    return datetime.now(IST).strftime("%Y-%m-%d")


class QuotaService:
    """SQLite-backed daily question quota tracker with idempotency."""

    def __init__(self, db_path: str = "./data/bismitra_quota.db"):
        self.db_path = db_path
        os.makedirs(os.path.dirname(db_path) or ".", exist_ok=True)
        self._seen_requests: Set[str] = set()
        self._init_db()

    def _init_db(self):
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS daily_quota (
                    user_id TEXT NOT NULL,
                    ist_date TEXT NOT NULL,
                    used INTEGER NOT NULL DEFAULT 0,
                    PRIMARY KEY (user_id, ist_date)
                )
                """
            )
            conn.commit()

    def get_quota(self, user_id: str, is_registered: bool) -> Dict:
        ist_date = get_ist_date_str()
        limit = REGISTERED_DAILY_LIMIT if is_registered else GUEST_DAILY_LIMIT
        with sqlite3.connect(self.db_path) as conn:
            row = conn.execute(
                "SELECT used FROM daily_quota WHERE user_id = ? AND ist_date = ?",
                (user_id, ist_date),
            ).fetchone()
        used = row[0] if row else 0
        return {
            "user_id": user_id,
            "is_registered": is_registered,
            "used": used,
            "limit": limit,
            "remaining": max(0, limit - used),
            "ist_date": ist_date,
        }

    def check_and_increment(
        self,
        user_id: str,
        is_registered: bool,
        request_id: Optional[str] = None,
    ) -> Tuple[bool, Dict]:
        """
        Check if user has remaining quota and increment by 1.
        Idempotent if request_id was already processed.
        """
        if request_id and request_id in self._seen_requests:
            return True, self.get_quota(user_id, is_registered)

        ist_date = get_ist_date_str()
        limit = REGISTERED_DAILY_LIMIT if is_registered else GUEST_DAILY_LIMIT

        with sqlite3.connect(self.db_path) as conn:
            row = conn.execute(
                "SELECT used FROM daily_quota WHERE user_id = ? AND ist_date = ?",
                (user_id, ist_date),
            ).fetchone()
            used = row[0] if row else 0
            if used >= limit:
                return False, {
                    "user_id": user_id,
                    "is_registered": is_registered,
                    "used": used,
                    "limit": limit,
                    "remaining": 0,
                    "ist_date": ist_date,
                }
            new_used = used + 1
            conn.execute(
                """
                INSERT INTO daily_quota (user_id, ist_date, used)
                VALUES (?, ?, ?)
                ON CONFLICT(user_id, ist_date) DO UPDATE SET used = excluded.used
                """,
                (user_id, ist_date, new_used),
            )
            conn.commit()

        if request_id:
            self._seen_requests.add(request_id)
            if len(self._seen_requests) > 10000:
                self._seen_requests.clear()

        return True, {
            "user_id": user_id,
            "is_registered": is_registered,
            "used": new_used,
            "limit": limit,
            "remaining": max(0, limit - new_used),
            "ist_date": ist_date,
        }


_quota_service: Optional[QuotaService] = None


def get_quota_service() -> QuotaService:
    global _quota_service
    if _quota_service is None:
        _quota_service = QuotaService()
    return _quota_service
