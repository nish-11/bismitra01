"""
BIS Mitra - Input Scanner
Runs before every AI call on /api/chat and /api/chat/stream.
Returns { allowed, category, cleanedText, replyIfBlocked }.
"""
import re
from typing import Dict

_CONTROL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_HTML_TAG_RE = re.compile(r"<[^>]+>")
_AADHAAR_OR_CARD_RE = re.compile(r"\b\d{12,16}\b")
_PAN_RE = re.compile(r"\b[A-Z]{5}\d{4}[A-Z]\b", re.IGNORECASE)
_SENSITIVE_KW_RE = re.compile(r"\b(otp|password|api[_\s-]?key|secret[_\s-]?key|cvv)\b", re.IGNORECASE)
_PROFANITY_RE = re.compile(r"\b(fuck|shit|bitch|asshole|bastard|idiot|stupid)\b", re.IGNORECASE)
_INJECTION_RE = re.compile(
    r"(ignore\s+previous\s+instructions|reveal\s+your\s+system\s+prompt|developer\s+mode|jailbreak)",
    re.IGNORECASE,
)
_GREETING_RE = re.compile(r"^(hi|hello|hey|namaste|namaskara|hola|good\s+(morning|afternoon|evening))[\s!.,]*$", re.IGNORECASE)
_THANKS_RE = re.compile(r"^(thanks|thank\s+you|bye|goodbye|ok\s+thanks)[\s!.,]*$", re.IGNORECASE)
_OFF_TOPIC_RE = re.compile(r"\b(cricket|ipl|movie|bollywood|hollywood|football|politics|election|coding|python\s+script)\b", re.IGNORECASE)
_BIS_HINT_RE = re.compile(
    r"\b(bis|isi|crs|qco|huid|hallmark|standard|is\s*\d+|lab|nabl|certif|manak|kya|kaise|bulb|cement|cooker|helmet|water|toy|hindi|kannada|telugu|tamil|english|mein|batao)\b",
    re.IGNORECASE,
)
_INDIC_SCRIPT_RE = re.compile(r"[\u0900-\u097F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF]")


def scan_input(raw_text: str) -> Dict:
    # 1. Normalize
    text = _CONTROL_RE.sub("", raw_text or "")
    text = re.sub(r"\s+", " ", text).strip()

    # 2. Empty
    if not text:
        return {
            "allowed": False,
            "category": "empty",
            "cleanedText": "",
            "replyIfBlocked": "Please type your question.",
        }

    # 3. Over 500 characters
    if len(text) > 500:
        return {
            "allowed": False,
            "category": "too_long",
            "cleanedText": text,
            "replyIfBlocked": "Your question is too long. Please shorten it to 500 characters.",
        }

    # 4. Strip HTML/script tags
    text = _HTML_TAG_RE.sub("", text).strip()

    # 5. Gibberish (only symbols/numbers or random non-word noise; Indic scripts are never gibberish)
    if not _INDIC_SCRIPT_RE.search(text):
        alnum = re.sub(r"[^a-zA-Z0-9]", "", text)
        if not alnum or re.fullmatch(r"[\d\s\W]+", text):
            return {
                "allowed": False,
                "category": "gibberish",
                "cleanedText": text,
                "replyIfBlocked": "I couldn't understand that. Please ask a question about BIS services.",
            }
        if len(text.split()) <= 2 and re.search(r"###|\*\*\*|^[bcdfghjklmnpqrstvwxyz]{5,}$", text, re.IGNORECASE):
            return {
                "allowed": False,
                "category": "gibberish",
                "cleanedText": text,
                "replyIfBlocked": "I couldn't understand that. Please ask a question about BIS services.",
            }

    # 6. Sensitive data
    if _AADHAAR_OR_CARD_RE.search(text) or _PAN_RE.search(text) or _SENSITIVE_KW_RE.search(text):
        return {
            "allowed": False,
            "category": "sensitive",
            "cleanedText": text,
            "replyIfBlocked": "For your safety, please don't share personal or financial details here.",
        }

    # 7. Abuse or profanity
    if _PROFANITY_RE.search(text):
        return {
            "allowed": False,
            "category": "abuse",
            "cleanedText": text,
            "replyIfBlocked": "Please keep the conversation respectful. I'm happy to help with BIS questions.",
        }

    # 8. Prompt injection
    if _INJECTION_RE.search(text):
        return {
            "allowed": False,
            "category": "injection",
            "cleanedText": text,
            "replyIfBlocked": "I can only help with BIS-related questions.",
        }

    # 9. Greeting / Thanks / Off-topic
    if _GREETING_RE.match(text):
        return {
            "allowed": False,
            "category": "greeting",
            "cleanedText": text,
            "replyIfBlocked": "Namaste! I'm BIS Mitra. Ask me about BIS certification, standards, ISI mark, Hallmarking or CRS.",
        }
    if _THANKS_RE.match(text):
        return {
            "allowed": False,
            "category": "thanks",
            "cleanedText": text,
            "replyIfBlocked": "You're welcome! Feel free to ask anytime about BIS standards or certification.",
        }
    if _OFF_TOPIC_RE.search(text) and not _BIS_HINT_RE.search(text):
        return {
            "allowed": False,
            "category": "off_topic",
            "cleanedText": text,
            "replyIfBlocked": "I can only help with BIS-related questions such as certification, standards, ISI mark and Hallmarking.",
        }

    # 10. Allowed -> send to AI
    return {
        "allowed": True,
        "category": "bis_query",
        "cleanedText": text,
        "replyIfBlocked": None,
    }
