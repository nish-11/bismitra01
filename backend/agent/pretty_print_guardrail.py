"""
BIS Mitra - Pretty-Print Response Guardrail
Enforces scannable Markdown format: 1-line direct answer -> compact bulleted IS/scheme/lab points -> 1-line next step.
Short tables only for comparisons; no raw JSON/debug dumps, no filler intros, no fabricated IS numbers or QCO mandates.
"""
import re
from typing import List, Dict, Any, Optional, Tuple
from dataclasses import dataclass
from enum import Enum


class PrettyPrintViolation(Enum):
    """Types of pretty-print violations."""
    MISSING_DIRECT_ANSWER = "missing_direct_answer"
    EXCESSIVE_INTRO = "excessive_intro"
    RAW_JSON_DUMP = "raw_json_dump"
    UNFORMATTED_LIST = "unformatted_list"
    MISSING_NEXT_STEP = "missing_next_step"
    FABRICATED_IS_CODE = "fabricated_is_code"
    FABRICATED_QCO_MANDATE = "fabricated_qco_mandate"
    NON_SCANNABLE_FORMAT = "non_scannable_format"


@dataclass
class PrettyPrintResult:
    """Result of pretty-print guardrail check."""
    passed: bool
    violations: List[PrettyPrintViolation]
    warnings: List[str]
    formatted_response: Optional[str] = None


class PrettyPrintGuardrail:
    """
    Enforces scannable Markdown output format:
    - 1-line direct answer (max 160 chars)
    - Compact bulleted IS/scheme/lab points (max 6 bullets, each ≤ 120 chars)
    - 1-line next step (max 160 chars)
    - Tables only for side-by-side comparisons (max 5 rows × 4 cols)
    """

    # Patterns that indicate violations
    INTRO_PATTERNS = [
        r'^(?:Here (?:is|are)|Below (?:is|are)|The following|I (?:found|found the following|have|can provide))',
        r'^(?:Based on (?:the|your)|According to|As per|In response to)',
        r'^(?:Here\'s a|Here is a|Below is a|This (?:response|answer) (?:provides|contains|includes))',
    ]

    JSON_DUMP_PATTERNS = [
        r'```json\s*\{',
        r'^\s*\{[\s\S]*\}\s*$',
        r'\[\s*\{[\s\S]*\}\s*\]',
    ]

    FABRICATED_IS_PATTERNS = [
        r'\bIS\s+\d{4,5}\s*\(Part\s+\d+\)\s*\(Sec\s+\d+\)',  # Overly specific non-existent codes
        r'\bIS\s+9\d{4}\b',  # Suspicious 5-digit IS codes
    ]

    FABRICATED_QCO_PATTERNS = [
        r'\bQCO\s+(?:mandates?|requires?)\s+IS\s+\d+',
        r'\bQuality Control Order\s+(?:mandates?|requires?)\s+IS\s+\d+',
        r'\bunder\s+QCO\s+(?:[A-Z]\d+|S\.O\.\s*\d+)',
    ]

    def __init__(self, retrieval_results: Optional[List[Dict[str, Any]]] = None):
        self.retrieval_results = retrieval_results or []
        # Build set of valid IS codes from retrieval
        self.valid_is_codes = set()
        for result in self.retrieval_results:
            if result.get("is_code"):
                self.valid_is_codes.add(result["is_code"])
            if result.get("is_number"):
                self.valid_is_codes.add(result["is_number"])

    def check(self, response: str) -> PrettyPrintResult:
        """Check response for pretty-print compliance."""
        violations = []
        warnings = []

        # 1. Check for missing direct answer
        if not self._has_direct_answer(response):
            violations.append(PrettyPrintViolation.MISSING_DIRECT_ANSWER)
            warnings.append("Response should start with a 1-line direct answer (≤160 chars)")

        # 2. Check for excessive intro/filler
        if self._has_excessive_intro(response):
            violations.append(PrettyPrintViolation.EXCESSIVE_INTRO)
            warnings.append("Remove filler intros like 'Here is...', 'Based on...', 'I found...'")

        # 3. Check for raw JSON/debug dumps
        if self._has_raw_json(response):
            violations.append(PrettyPrintViolation.RAW_JSON_DUMP)
            warnings.append("Remove raw JSON, debug output, or code blocks with structured data")

        # 4. Check for unformatted lists (should be compact bullets)
        if self._has_unformatted_list(response):
            violations.append(PrettyPrintViolation.UNFORMATTED_LIST)
            warnings.append("Use compact bullets (• or -) for IS/scheme/lab points, max 6 bullets ≤120 chars each")

        # 5. Check for missing next step
        if not self._has_next_step(response):
            violations.append(PrettyPrintViolation.MISSING_NEXT_STEP)
            warnings.append("End with a 1-line next step (≤160 chars)")

        # 6. Check for fabricated IS codes
        fabricated_is = self._find_fabricated_is_codes(response)
        if fabricated_is:
            violations.append(PrettyPrintViolation.FABRICATED_IS_CODE)
            warnings.append(f"Potential fabricated IS codes not in retrieved data: {', '.join(fabricated_is)}")

        # 7. Check for fabricated QCO mandates
        if self._has_fabricated_qco_mandate(response):
            violations.append(PrettyPrintViolation.FABRICATED_QCO_MANDATE)
            warnings.append("Avoid stating 'QCO mandates IS X' unless explicitly in retrieved Gazette notification")

        # 8. Check overall scannable format
        if not self._is_scannable_format(response):
            violations.append(PrettyPrintViolation.NON_SCANNABLE_FORMAT)
            warnings.append("Response should be scannable: direct answer → bullets → next step")

        passed = len(violations) == 0

        # Auto-format if violations found
        formatted_response = None
        if not passed:
            formatted_response = self.auto_format(response)

        return PrettyPrintResult(
            passed=passed,
            violations=violations,
            warnings=warnings,
            formatted_response=formatted_response,
        )

    def _has_direct_answer(self, response: str) -> bool:
        """Check if response starts with a direct answer (≤160 chars, no markdown)."""
        lines = response.strip().split('\n')
        if not lines:
            return False

        first_line = lines[0].strip()
        # Skip empty lines
        i = 0
        while i < len(lines) and not lines[i].strip():
            i += 1
        if i >= len(lines):
            return False

        first_line = lines[i].strip()
        # Should be a direct statement, not a question, not a list item
        if first_line.startswith(('-', '•', '*', '1.', '#')):
            return False
        if len(first_line) > 160:
            return False
        if first_line.endswith('?'):
            return False
        return True

    def _has_excessive_intro(self, response: str) -> bool:
        """Check for filler intro patterns."""
        first_lines = '\n'.join(response.strip().split('\n')[:3])
        for pattern in self.INTRO_PATTERNS:
            if re.search(pattern, first_lines, re.IGNORECASE):
                return True
        return False

    def _has_raw_json(self, response: str) -> bool:
        """Check for raw JSON dumps."""
        for pattern in self.JSON_DUMP_PATTERNS:
            if re.search(pattern, response, re.MULTILINE | re.DOTALL):
                return True
        return False

    def _has_unformatted_list(self, response: str) -> bool:
        """Check if lists are not in compact bullet format."""
        # Look for numbered lists or verbose bullet points
        lines = response.split('\n')
        bullet_count = 0
        for line in lines:
            stripped = line.strip()
            if re.match(r'^[\d]+\.', stripped):  # Numbered list
                return True
            if stripped.startswith(('-', '•', '*')):
                bullet_count += 1
                if len(stripped) > 140:  # Too verbose
                    return True
        # More than 6 bullets is too many
        if bullet_count > 6:
            return True
        return False

    def _has_next_step(self, response: str) -> bool:
        """Check if response ends with a next step line."""
        lines = [l.strip() for l in response.strip().split('\n') if l.strip()]
        if not lines:
            return False

        last_line = lines[-1]
        # Should be action-oriented, ≤160 chars, not a bullet
        if last_line.startswith(('-', '•', '*', '#')):
            return False
        if len(last_line) > 160:
            return False
        # Should contain action words
        action_words = ['next', 'step', 'action', 'proceed', 'apply', 'submit', 'verify', 'check', 'contact', 'visit']
        if any(word in last_line.lower() for word in action_words):
            return True
        # Or be an imperative
        if re.match(r'^(Visit|Check|Submit|Apply|Verify|Contact|Proceed|Go to)', last_line, re.IGNORECASE):
            return True
        return False

    def _find_fabricated_is_codes(self, response: str) -> List[str]:
        """Find IS codes in response that aren't in retrieval results."""
        # Extract all IS codes mentioned
        is_code_pattern = r'\b(IS\s+\d{4,5}(?:\s*\(Part\s+\d+\))?(?:\s*\(Sec\s+\d+\))?)\b'
        found_codes = re.findall(is_code_pattern, response, re.IGNORECASE)

        fabricated = []
        for code in found_codes:
            normalized = ' '.join(code.upper().split())  # Normalize spacing
            # Check against valid codes from retrieval
            found = False
            for valid in self.valid_is_codes:
                if normalized in valid or valid in normalized:
                    found = True
                    break
            # Also check for overly specific fabricated patterns
            if not found or re.search(r'\(Part\s+\d+\)\s*\(Sec\s+\d+\)', normalized):
                fabricated.append(normalized)

        return fabricated

    def _has_fabricated_qco_mandate(self, response: str) -> bool:
        """Check for unverified QCO mandate claims."""
        for pattern in self.FABRICATED_QCO_PATTERNS:
            if re.search(pattern, response, re.IGNORECASE):
                return True
        return False

    def _is_scannable_format(self, response: str) -> bool:
        """Check overall scannable structure: answer → bullets → next step."""
        lines = [l.strip() for l in response.strip().split('\n') if l.strip()]
        if len(lines) < 3:
            return False

        # First line: direct answer
        if lines[0].startswith(('-', '•', '*', '#')):
            return False

        # Middle: bullets
        has_bullets = any(l.startswith(('-', '•', '*')) for l in lines[1:-1])

        # Last: next step
        last = lines[-1]
        if last.startswith(('-', '•', '*', '#')):
            return False

        return has_bullets

    def auto_format(self, response: str) -> str:
        """Auto-format response into scannable structure."""
        lines = [l.strip() for l in response.split('\n') if l.strip()]

        # Extract components
        direct_answer = ""
        bullets = []
        next_step = ""

        # Heuristic parsing
        for line in lines:
            if not direct_answer and not line.startswith(('-', '•', '*', '#')) and len(line) <= 160:
                direct_answer = line
            elif line.startswith(('-', '•', '*')) and len(bullets) < 6:
                # Clean bullet
                bullet = re.sub(r'^[-•*]\s*', '• ', line)
                if len(bullet) > 120:
                    bullet = bullet[:117] + '...'
                bullets.append(bullet)
            elif not next_step and not line.startswith(('-', '•', '*', '#')) and len(line) <= 160:
                action_words = ['next', 'step', 'action', 'proceed', 'apply', 'submit', 'verify', 'check', 'contact', 'visit']
                if any(word in line.lower() for word in action_words) or re.match(r'^(Visit|Check|Submit|Apply|Verify|Contact|Proceed|Go to)', line, re.IGNORECASE):
                    next_step = line

        # Build formatted response
        parts = []
        if direct_answer:
            parts.append(direct_answer)
        if bullets:
            parts.extend(bullets)
        if next_step:
            parts.append(f"→ {next_step}")
        elif bullets:
            parts.append("→ Next: Verify applicable standards on ManakOnline and identify BIS-recognized lab for testing")

        return '\n'.join(parts)


def apply_pretty_print_guardrail(
    response: str,
    retrieval_results: Optional[List[Dict[str, Any]]] = None,
) -> PrettyPrintResult:
    """Convenience function to apply pretty-print guardrail."""
    guardrail = PrettyPrintGuardrail(retrieval_results)
    return guardrail.check(response)


def format_scannable_response(
    direct_answer: str,
    points: List[str],
    next_step: str,
    comparison_table: Optional[List[Dict[str, str]]] = None,
) -> str:
    """
    Build a scannable response from components.

    Args:
        direct_answer: One-line direct answer (≤160 chars)
        points: List of compact bullet points (max 6, each ≤120 chars)
        next_step: One-line next step (≤160 chars)
        comparison_table: Optional list of dicts for side-by-side comparison
    """
    parts = []

    # Direct answer
    if direct_answer:
        parts.append(direct_answer[:160])

    # Bullets
    for i, point in enumerate(points[:6]):
        bullet = f"• {point[:120]}"
        parts.append(bullet)

    # Comparison table (only if provided and small)
    if comparison_table and len(comparison_table) <= 5:
        if comparison_table:
            headers = list(comparison_table[0].keys())
            if len(headers) <= 4:
                # Build markdown table
                header_row = '| ' + ' | '.join(headers) + ' |'
                sep_row = '| ' + ' | '.join(['---'] * len(headers)) + ' |'
                parts.append(header_row)
                parts.append(sep_row)
                for row in comparison_table:
                    row_vals = [str(row.get(h, ''))[:30] for h in headers]
                    parts.append('| ' + ' | '.join(row_vals) + ' |')

    # Next step
    if next_step:
        parts.append(f"→ {next_step[:160]}")

    return '\n'.join(parts)