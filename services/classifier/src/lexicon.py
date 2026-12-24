"""Neutrality and non-advisory editorial lexicon validator.

Synchronized with `packages/contracts/src/lexicon-guard.mjs` and
`scripts/check-lexicon.mjs` so no classifier output, contextual summary, or
metadata label can emit investment-recommendation, promotional, or artificial
fixed-count terminology.
"""

from __future__ import annotations

from dataclasses import dataclass
import re
from typing import Any, List, Pattern, Tuple


@dataclass(frozen=True)
class LexiconRule:
    """Single compiled regex rule guarding neutral editorial prose."""

    rule_id: str
    category: str
    pattern: Pattern[str]
    suggestion: str


@dataclass(frozen=True)
class LexiconViolation:
    """Structured violation reported by the neutrality validator."""

    field_path: str
    rule_id: str
    category: str
    matched: str
    index: int
    suggestion: str

    def to_dict(self) -> dict:
        return {
            "field_path": self.field_path,
            "rule_id": self.rule_id,
            "category": self.category,
            "matched": self.matched,
            "index": self.index,
            "suggestion": self.suggestion,
        }


class LexiconViolationError(ValueError):
    """Raised when classifier output violates neutral editorial standards."""

    def __init__(self, violations: Tuple[LexiconViolation, ...]) -> None:
        self.violations = violations
        summary = "; ".join(
            f'{v.field_path}: matched "{v.matched}" [{v.rule_id}]'
            for v in violations
        )
        super().__init__(f"Neutral editorial lexicon violation(s): {summary}")


# lexicon-ignore-start
BANNED_LEXICON_RULES: Tuple[LexiconRule, ...] = (
    LexiconRule(
        rule_id="banned-conviction",
        category="advisory-framing",
        pattern=re.compile(r"\bconviction\b", re.IGNORECASE),
        suggestion="Use transparent Evidence Certainty, Financial Materiality, and Commercial Maturity labels.",
    ),
    LexiconRule(
        rule_id="banned-hidden-gem",
        category="promotional-hype",
        pattern=re.compile(r"\bhidden\s+gems?\b", re.IGNORECASE),
        suggestion="Use neutral discovery wording such as 'adjacent capability link' or 'value-chain relationship'.",
    ),
    LexiconRule(
        rule_id="banned-my-gems",
        category="promotional-hype",
        pattern=re.compile(r"\bmy\s+gems?\b", re.IGNORECASE),
        suggestion="Use neutral navigation labels such as 'Saved' or 'Trails'.",
    ),
    LexiconRule(
        rule_id="banned-save-gem",
        category="promotional-hype",
        pattern=re.compile(r"\bsave\s+gems?\b", re.IGNORECASE),
        suggestion="Use 'Save' or 'Save Note'.",
    ),
    LexiconRule(
        rule_id="banned-strong-buy",
        category="trade-recommendation",
        pattern=re.compile(r"\bstrong\s+buy\b", re.IGNORECASE),
        suggestion="Remove directional trade calls; cite verifiable primary filings only.",
    ),
    LexiconRule(
        rule_id="banned-strong-sell",
        category="trade-recommendation",
        pattern=re.compile(r"\bstrong\s+sell\b", re.IGNORECASE),
        suggestion="Remove directional trade calls; use factual Transition Watch framing.",
    ),
    LexiconRule(
        rule_id="banned-buy-imperative",
        category="trade-recommendation",
        pattern=re.compile(r"(?<![a-zA-Z-])\bbuy\b(?![a-zA-Z-])", re.IGNORECASE),
        suggestion="Avoid 'buy' imperatives in editorial copy; describe factual business operations.",
    ),
    LexiconRule(
        rule_id="banned-sell-imperative",
        category="trade-recommendation",
        pattern=re.compile(r"(?<![a-zA-Z-])\bsell\b(?![a-zA-Z-])", re.IGNORECASE),
        suggestion="Avoid 'sell' imperatives; use factual verbs such as 'divested', 'transferred', or 'disposed'.",
    ),
    LexiconRule(
        rule_id="banned-hold-imperative",
        category="trade-recommendation",
        pattern=re.compile(r"(?<![a-zA-Z-])\bhold\b(?![a-zA-Z-])", re.IGNORECASE),
        suggestion="Avoid 'hold' ratings; use factual words such as 'retains' or 'maintains'.",
    ),
    LexiconRule(
        rule_id="banned-short-imperative",
        category="trade-recommendation",
        pattern=re.compile(r"(?<![a-zA-Z-])\bshort\b(?![a-zA-Z-])", re.IGNORECASE),
        suggestion="Avoid 'short' trade phrasing; use factual words such as 'brief' or 'constrained'.",
    ),
    LexiconRule(
        rule_id="banned-target-price",
        category="valuation-advisory",
        pattern=re.compile(r"\btarget\s+prices?\b", re.IGNORECASE),
        suggestion="Lattice never publishes price targets or valuation recommendations.",
    ),
    LexiconRule(
        rule_id="banned-multibagger",
        category="promotional-hype",
        pattern=re.compile(r"\bmultibaggers?\b", re.IGNORECASE),
        suggestion="Remove speculative return hype.",
    ),
    LexiconRule(
        rule_id="banned-top-pick",
        category="stock-picking",
        pattern=re.compile(r"\btop\s+picks?\b", re.IGNORECASE),
        suggestion="Avoid stock-picking labels; group companies neutrally by Commercial Maturity.",
    ),
    LexiconRule(
        rule_id="banned-undervalued",
        category="valuation-advisory",
        pattern=re.compile(r"\bundervalued\b", re.IGNORECASE),
        suggestion="Avoid valuation judgments; present verifiable business exposure and filings only.",
    ),
    LexiconRule(
        rule_id="banned-overvalued",
        category="valuation-advisory",
        pattern=re.compile(r"\bovervalued\b", re.IGNORECASE),
        suggestion="Avoid valuation judgments; present verifiable business exposure and filings only.",
    ),
    LexiconRule(
        rule_id="banned-must-own",
        category="promotional-hype",
        pattern=re.compile(r"\bmust[\s-]+own\b", re.IGNORECASE),
        suggestion="Remove imperative ownership language.",
    ),
    LexiconRule(
        rule_id="banned-value-trap",
        category="valuation-advisory",
        pattern=re.compile(r"\bvalue\s+traps?\b", re.IGNORECASE),
        suggestion="Use factual Transition Watch language citing legacy exposure and disclosed pivot progress.",
    ),
    LexiconRule(
        rule_id="banned-forced-top-10",
        category="artificial-ranking-cap",
        pattern=re.compile(r"\btop[\s-]?10\b", re.IGNORECASE),
        suggestion="Theme membership is variable and evidence-driven; never imply a fixed 10-company quota.",
    ),
)
# lexicon-ignore-end


def lint_text_neutrality(text: str, field_path: str = "text") -> Tuple[LexiconViolation, ...]:
    """Scan a single string and return any neutral-lexicon violations."""
    if not isinstance(text, str):
        raise TypeError(f'Expected str for "{field_path}", received {type(text).__name__}')

    violations: List[LexiconViolation] = []
    for rule in BANNED_LEXICON_RULES:
        for match in rule.pattern.finditer(text):
            violations.append(
                LexiconViolation(
                    field_path=field_path,
                    rule_id=rule.rule_id,
                    category=rule.category,
                    matched=match.group(0),
                    index=match.start(),
                    suggestion=rule.suggestion,
                )
            )
    return tuple(violations)


def lint_object_neutrality(
    payload: Any,
    root_path: str = "$",
    *,
    skip_keys: Tuple[str, ...] = ("verbatim_quote", "context_before", "context_after"),
) -> Tuple[LexiconViolation, ...]:
    """Recursively inspect every string inside a JSON-compatible payload.

    By default, skips exact verbatim filing quotes (`verbatim_quote`,
    `context_before`, `context_after`) because primary corporate filings may
    contain legal/accounting phrases like "short-term" or "sell-through" that
    must remain verbatim; all Lattice-authored editorial fields are scanned.
    Pass `skip_keys=()` to scan every string without exception.
    """
    violations: List[LexiconViolation] = []
    skip_set = set(skip_keys)

    def _walk(node: Any, path: str) -> None:
        if isinstance(node, str):
            violations.extend(lint_text_neutrality(node, path))
            return
        if isinstance(node, dict):
            for key, value in node.items():
                if str(key) in skip_set:
                    continue
                _walk(value, f"{path}.{key}")
            return
        if isinstance(node, (list, tuple)):
            for idx, item in enumerate(node):
                _walk(item, f"{path}[{idx}]")

    _walk(payload, root_path)
    return tuple(violations)


def assert_neutral_copy(
    payload: Any,
    root_path: str = "$",
    *,
    skip_keys: Tuple[str, ...] = ("verbatim_quote", "context_before", "context_after"),
) -> None:
    """Raise `LexiconViolationError` if any scanned text contains banned wording."""
    if isinstance(payload, str):
        violations = lint_text_neutrality(payload, root_path)
    else:
        violations = lint_object_neutrality(payload, root_path, skip_keys=skip_keys)

    if violations:
        raise LexiconViolationError(violations)
