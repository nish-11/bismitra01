"""
BIS Mitra - Persistent Conversation History Service
SQLite-backed storage for user & guest conversations with ownership checks
and guest-to-registered conversation transfer.
"""
import json
import os
import re
import sqlite3
import uuid
from datetime import datetime, timezone
from typing import Dict, List, Optional


def generate_conversation_title(first_question: str) -> str:
    """Generate a concise, meaningful title from the user's first question."""
    q = (first_question or "").strip()
    q = re.sub(r"^(what is|what are|how do i|how to|can you explain|tell me about|explain)\s+", "", q, flags=re.IGNORECASE)
    q = q.rstrip("?.! ").strip()
    if not q:
        return "New Conversation"
    if len(q) > 45:
        q = q[:42].rstrip() + "..."
    return q[0].upper() + q[1:]


class ConversationService:
    """Manages conversations and messages in SQLite."""

    def __init__(self, db_path: str = "./data/bismitra_conversations.db"):
        self.db_path = db_path
        os.makedirs(os.path.dirname(db_path) or ".", exist_ok=True)
        self._init_db()

    def _init_db(self):
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS conversations (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    title TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS messages (
                    id TEXT PRIMARY KEY,
                    conversation_id TEXT NOT NULL,
                    role TEXT NOT NULL,
                    content TEXT NOT NULL,
                    language TEXT NOT NULL DEFAULT 'en',
                    citations_json TEXT,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
                )
                """
            )
            conn.execute("CREATE INDEX IF NOT EXISTS idx_conv_user ON conversations(user_id, updated_at DESC)")
            conn.execute("CREATE INDEX IF NOT EXISTS idx_msg_conv ON messages(conversation_id, created_at ASC)")
            conn.commit()

    def list_conversations(self, user_id: str) -> List[Dict]:
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            rows = conn.execute(
                "SELECT id, user_id, title, created_at, updated_at FROM conversations WHERE user_id = ? ORDER BY updated_at DESC",
                (user_id,),
            ).fetchall()
        return [dict(r) for r in rows]

    def create_conversation(self, user_id: str, title: str = "New Conversation") -> Dict:
        conv_id = str(uuid.uuid4())
        now = datetime.now(timezone.utc).isoformat()
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                "INSERT INTO conversations (id, user_id, title, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
                (conv_id, user_id, title, now, now),
            )
            conn.commit()
        return {"id": conv_id, "user_id": user_id, "title": title, "created_at": now, "updated_at": now}

    def get_conversation(self, user_id: str, conversation_id: str) -> Optional[Dict]:
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            conv = conn.execute(
                "SELECT id, user_id, title, created_at, updated_at FROM conversations WHERE id = ? AND user_id = ?",
                (conversation_id, user_id),
            ).fetchone()
            if not conv:
                return None
            msgs = conn.execute(
                "SELECT id, role, content, language, citations_json, created_at FROM messages WHERE conversation_id = ? ORDER BY created_at ASC",
                (conversation_id,),
            ).fetchall()
        messages = []
        for m in msgs:
            d = dict(m)
            d["citations"] = json.loads(d.pop("citations_json") or "[]")
            messages.append(d)
        result = dict(conv)
        result["messages"] = messages
        return result

    def rename_conversation(self, user_id: str, conversation_id: str, title: str) -> bool:
        now = datetime.now(timezone.utc).isoformat()
        with sqlite3.connect(self.db_path) as conn:
            cur = conn.execute(
                "UPDATE conversations SET title = ?, updated_at = ? WHERE id = ? AND user_id = ?",
                (title.strip()[:80] or "Conversation", now, conversation_id, user_id),
            )
            conn.commit()
            return cur.rowcount > 0

    def delete_conversation(self, user_id: str, conversation_id: str) -> bool:
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("DELETE FROM messages WHERE conversation_id = ?", (conversation_id,))
            cur = conn.execute(
                "DELETE FROM conversations WHERE id = ? AND user_id = ?",
                (conversation_id, user_id),
            )
            conn.commit()
            return cur.rowcount > 0

    def add_message(
        self,
        user_id: str,
        conversation_id: str,
        role: str,
        content: str,
        language: str = "en",
        citations: Optional[List] = None,
    ) -> Optional[Dict]:
        now = datetime.now(timezone.utc).isoformat()
        msg_id = str(uuid.uuid4())
        with sqlite3.connect(self.db_path) as conn:
            conv = conn.execute(
                "SELECT title FROM conversations WHERE id = ? AND user_id = ?",
                (conversation_id, user_id),
            ).fetchone()
            if not conv:
                return None
            conn.execute(
                "INSERT INTO messages (id, conversation_id, role, content, language, citations_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (msg_id, conversation_id, role, content, language, json.dumps(citations or []), now),
            )
            # Auto-title from first user message if still default
            if role == "user" and conv[0] == "New Conversation":
                new_title = generate_conversation_title(content)
                conn.execute(
                    "UPDATE conversations SET title = ?, updated_at = ? WHERE id = ?",
                    (new_title, now, conversation_id),
                )
            else:
                conn.execute(
                    "UPDATE conversations SET updated_at = ? WHERE id = ?",
                    (now, conversation_id),
                )
            conn.commit()
        return {
            "id": msg_id,
            "conversation_id": conversation_id,
            "role": role,
            "content": content,
            "language": language,
            "citations": citations or [],
            "created_at": now,
        }

    def transfer_guest_conversations(self, guest_id: str, target_user_id: str) -> int:
        if not guest_id or not target_user_id or guest_id == target_user_id:
            return 0
        with sqlite3.connect(self.db_path) as conn:
            cur = conn.execute(
                "UPDATE conversations SET user_id = ? WHERE user_id = ?",
                (target_user_id, guest_id),
            )
            conn.commit()
            return cur.rowcount


_conv_service: Optional[ConversationService] = None


def get_conversation_service() -> ConversationService:
    global _conv_service
    if _conv_service is None:
        _conv_service = ConversationService()
    return _conv_service
