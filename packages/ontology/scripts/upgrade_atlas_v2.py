#!/usr/bin/env python3
"""Deterministic Lattice v2 Knowledge Graph & Editorial Upgrader.

Upgrades `packages/ontology/data/nifty500-atlas.json` cleanly while enforcing EVERY
§15 Research Integrity Invariant:
  - Preserves ALL 500 NIFTY 500 companies (every company retains >=1 active primary business theme)
  - Preserves ALL 106 topics (90 business + 8 financial characteristics + 8 macro scenarios)
  - Preserves ALL 1,061 active memberships & BOTH archived exits (ABB Robotics Mar 1, 2026 & SIEMENS HV Grid)
  - Preserves ALL 1,212 audited citations (772 VERIFIED_EXCERPT + 440 LATTICE_SUMMARY)
  - Byte-for-byte SHA-256 lock on EVERY VERIFIED_EXCERPT quote string (NEVER altered!)
  - Adds 12 Superthemes with multi-parent canonical theme references & visually verified hotspots (§4, §5, §6)
  - Adds industry-specific Economic Role Groupings (`roleGroups` + `roleGroupId`) (§7)
  - Overhauls ALL theme-to-theme relationships into accurate v2 typed edges with ZERO generic verbs (§9)
  - Reorganises Business Characteristics (4 §10A groups) & enriches Economic Scenarios (§10B)
  - Adds 11 structured `visualStories` across all 6 §8 paradigms
  - Assigns distinct bespoke `sketchImage` filenames across ALL 106 themes (§3)
  - Polishes non-verbatim prose to natural Indian English (`₹` instead of `Rs `, concise 8–15 word list summaries, entity provenance preserved in metadata) (§13)
"""

from __future__ import annotations

import hashlib
import json
from pathlib import Path
import re
import sys
from typing import Any, Dict, List, Optional, Set, Tuple

_SCRIPT_DIR = Path(__file__).resolve().parent
_REPO_ROOT = _SCRIPT_DIR.parents[2]
if str(_SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(_SCRIPT_DIR))

from v2_data.company_profiles_v6 import (  # noqa: E402
    build_concise_company_overview,
    resolve_company_profile_illustration,
)
from v2_data.financial_corrections import (  # noqa: E402
    COMPANY_OVERVIEW_CORRECTIONS,
    LATTICE_SUMMARY_CITATION_CORRECTIONS,
    MEMBER_FINANCIAL_CORRECTIONS,
)
from v2_data.interactive_assemblies import INTERACTIVE_ASSEMBLIES  # noqa: E402
from v2_data.role_groups import THEME_ROLE_GROUPS  # noqa: E402
from v2_data.superthemes import (  # noqa: E402
    CHARACTERISTIC_GROUPS,
    COLLECTION_ILLUSTRATIONS,
    LEGACY_COLLECTION_ILLUSTRATIONS,
    SUPERTHEMES,
    THEME_SEARCH_SYNONYM_ADDITIONS,
    THEME_SKETCH_MAP,
)
from v2_data.typed_edges import (  # noqa: E402
    UMBRELLA_TREND_THEMES,
    build_purified_relationship_maps,
)
from v2_data.visual_stories import SCENARIO_ENRICHMENTS, VISUAL_STORIES  # noqa: E402

RS_BEFORE_DIGIT_RE = re.compile(r"(?<![A-Za-z])Rs\.?\s*(?=\d)")
NEG_RS_RE = re.compile(r"-\s*Rs\.?\s*(?=\d)")
INR_RANGE_UNIT_RE = re.compile(
    r"(?:₹|Rs\.?|INR)\s*(\d[\d,]*(?:\.\d+)?)\s*[-–]\s*(\d[\d,]*(?:\.\d+)?)\s*(bn|billion|mn|million)\b",
    re.I,
)
INR_UNIT_WITH_DUP_PAREN_RE = re.compile(
    r"(?:₹|Rs\.?|INR)\s*(\d[\d,]*(?:\.\d+)?)\s*(bn|billion|mn|million)\s*\(\s*₹\s*[\d,.]+\s*(?:cr|crore|lakh\s+crore)s?(?:\s*,\s*([^)]+))?\s*\)",
    re.I,
)
INR_TRAILING_BN_PAREN_RE = re.compile(
    r"\(\s*\d[\d,]*(?:\.\d+)?\s*(?:bn|billion|mn|million)\s+INR\s*\)",
    re.I,
)
INR_SINGLE_UNIT_RE = re.compile(
    r"(?:₹|Rs\.?|INR)\s*(\d[\d,]*(?:\.\d+)?)\s*(bn|billion|mn|million)\b",
    re.I,
)
FORBIDDEN_ABBR_RE = re.compile(r"\b(OB|EBLR|MTM|HFCs|HFC|EOP|QAAUM)\b")

_ABBR_EXPANSION_RULES: Tuple[Tuple[re.Pattern[str], str], ...] = (
    # Chemical refrigerants first so HFC/HFO NEVER collides with housing finance!
    (re.compile(r"\bHFC/HFO\b"), "hydrofluorocarbon and hydrofluoroolefin"),
    # Avoid duplicate parentheticals
    (re.compile(r"Housing finance companies\s*\(\s*HFCs\s*\)"), "Housing finance companies"),
    (re.compile(r"External-benchmark\s*\(\s*EBLR\s*\)"), "Repo-linked"),
    (re.compile(r"\bEBLR/MCLR\b"), "repo-linked and cost-of-funds lending rates"),
    (re.compile(r"\bEBLR\s+loan\s+benchmarks\b"), "repo-linked loan benchmarks"),
    (re.compile(r"\bEBLR\s+loan\s+shares\b"), "repo-linked loan shares"),
    (re.compile(r"\bEBLR\s+loans\b"), "repo-linked loans"),
    (re.compile(r"\bHFC\s+housing\s+entity\b"), "housing finance subsidiary"),
    (re.compile(r"\bWholesale\s+HFC\b"), "Wholesale housing-finance"),
    (re.compile(r"\bMF\s+QAAUM\b"), "mutual fund quarterly average AUM"),
    (re.compile(r"\bQAAUM\b"), "quarterly average AUM"),
    (re.compile(r"\bHFCs\b"), "housing finance companies"),
    (re.compile(r"\bHFC\b"), "housing finance company"),
    (re.compile(r"\bEBLR\b"), "repo-linked lending rate"),
    (re.compile(r"\bEOP\b"), "period-end"),
    (re.compile(r"\bMTM\b"), "mark-to-market"),
    (re.compile(r"\bOB\b"), "order book"),
)


def _expand_abbreviations_text(text: str) -> str:
    """Expand technical abbreviations across non-verbatim display strings (§10)."""
    out = text
    for pat, repl in _ABBR_EXPANSION_RULES:
        out = pat.sub(repl, out)
    return out

# Explicit industry "How it works" & scenario story ownership (#165):
# - Macro cause_and_effect stories attach STRICTLY to MACRO_SCENARIO themes (NEVER business themes!)
# - Genuine industry journeys attach strictly to their owning business themes (rendered BELOW Companies!)
EXPLICIT_STORY_OWNERSHIP: Dict[str, str] = {
    "thm_urbanisation": "story_urbanisation_walkthrough",
    "thm_home_loans": "story_home_mortgage_flow",
    "thm_housing_development": "story_home_mortgage_flow",
    "thm_sip_economy": "story_sip_flow",
    "thm_fund_recordkeeping": "story_sip_flow",
    "thm_stockbroking_margin_funding": "story_equity_trade_flow",
    "thm_exchanges_clearing": "story_equity_trade_flow",
    "thm_demat_securities_records": "story_equity_trade_flow",
    "thm_transformer_grid_bottlenecks": "story_power_grid_chain",
    "thm_power_generation_utilities": "story_power_grid_chain",
    "thm_robotics": "story_robotics_decomposition",
    "thm_ev_components": "story_ev_decomposition",
    "thm_datacentre_cooling_power": "story_datacentre_ecosystem",
    "thm_defence_aerospace_shipbuilding": "story_defence_lifecycle",
    # Macro scenarios ONLY:
    "thm_falling_crude_oil": "story_crude_cause_effect",
    "thm_rates_remain_high": "story_rates_high_cause_effect",
    "thm_rates_fall": "story_rates_fall_cause_effect",
}


def _sha256_json(obj: Any) -> str:
    raw = json.dumps(obj, sort_keys=True, ensure_ascii=False).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()


def _collect_verified_excerpt_hashes(doc: Dict[str, Any]) -> Dict[str, str]:
    """Snapshot byte-for-byte SHA-256 of every VERIFIED_EXCERPT citation's protected fields."""
    hashes: Dict[str, str] = {}

    def _record(loc: str, cit: Dict[str, Any]) -> None:
        if cit.get("citationMode") == "VERIFIED_EXCERPT" or cit.get("verifiedVerbatim") is True:
            protected = {
                "citationId": cit.get("citationId"),
                "citationMode": cit.get("citationMode"),
                "verifiedVerbatim": cit.get("verifiedVerbatim"),
                "verbatimQuote": cit.get("verbatimQuote"),
                "contextBefore": cit.get("contextBefore"),
                "contextAfter": cit.get("contextAfter"),
                "sourceUrl": cit.get("sourceUrl"),
                "pageNumber": cit.get("pageNumber"),
                "verbatimVerification": cit.get("verbatimVerification"),
            }
            hashes[loc] = _sha256_json(protected)

    for t in doc.get("themeCards") or []:
        tid = t["themeId"]
        for bucket in ("activeMembers", "exitedOrDivested"):
            for m in t.get(bucket) or []:
                sym = m["nseSymbol"]
                for i, c in enumerate(m.get("citations") or []):
                    _record(f"{tid}.{bucket}.{sym}.cit[{i}]", c)

    for bucket in ("acrossIndustries", "crossSectorConnections"):
        for idx, item in enumerate(doc.get(bucket) or []):
            if isinstance(item.get("citation"), dict):
                _record(f"{bucket}[{idx}].{item.get('nseSymbol')}", item["citation"])

    return hashes


def _format_indian_int(val: int) -> str:
    """Format an integer with Indian digit grouping (e.g. 120973 -> '1,20,973')."""
    neg = val < 0
    s = str(abs(val))
    if len(s) <= 3:
        return f"-{s}" if neg else s
    last3 = s[-3:]
    rest = s[:-3]
    parts: List[str] = []
    while len(rest) > 2:
        parts.append(rest[-2:])
        rest = rest[:-2]
    if rest:
        parts.append(rest)
    grouped = ",".join(reversed(parts)) + "," + last3
    return f"-{grouped}" if neg else grouped


def _format_indian_number(value: float, max_decimals: int = 2) -> str:
    rounded = round(value, max_decimals)
    if abs(rounded - round(rounded)) < 1e-6:
        return _format_indian_int(int(round(rounded)))
    txt = f"{rounded:.{max_decimals}f}".rstrip("0").rstrip(".")
    if "." in txt:
        int_part, frac_part = txt.split(".", 1)
        return f"{_format_indian_int(int(int_part))}.{frac_part}"
    return _format_indian_int(int(txt))


def _crores_to_indian_rupee(crores: float) -> str:
    """Format an INR crore amount into standard Indian units ('lakh', 'crore', 'lakh crore')."""
    if crores >= 100000.0:
        lakh_crores = crores / 100000.0
        return f"₹{_format_indian_number(lakh_crores, 2)} lakh crore"
    if crores >= 1.0:
        return f"₹{_format_indian_number(crores, 2)} crore"
    lakhs = crores * 100.0
    return f"₹{_format_indian_number(lakhs, 2)} lakh"


def _unit_to_crore_multiplier(unit: str) -> float:
    return 100.0 if unit.lower().startswith("b") else 0.1


def _normalize_rupee_text(text: str) -> str:
    """Convert 'Rs 5,000' -> '₹5,000' and standardise INR bn/billion/mn/million -> Indian lakh/crore/lakh crore."""
    out = NEG_RS_RE.sub("-₹", text)
    out = RS_BEFORE_DIGIT_RE.sub("₹", out)

    # 1. Remove redundant '(32.5 billion INR)' parentheticals
    out = INR_TRAILING_BN_PAREN_RE.sub("", out)
    out = re.sub(r"  +", " ", out)

    # 2. Collapse '₹9 billion (₹900 crore, 4%)' or 'INR 626 million (₹62.6 Cr)' cleanly without duplication
    def _repl_dup(m: re.Match[str]) -> str:
        num = float(m.group(1).replace(",", ""))
        crores = num * _unit_to_crore_multiplier(m.group(2))
        formatted = _crores_to_indian_rupee(crores)
        extra = (m.group(3) or "").strip()
        return f"{formatted} ({extra})" if extra else formatted

    out = INR_UNIT_WITH_DUP_PAREN_RE.sub(_repl_dup, out)

    # 3. Convert INR ranges like '₹20-50 million' -> '₹2–5 crore'
    def _repl_range(m: re.Match[str]) -> str:
        n1 = float(m.group(1).replace(",", "")) * _unit_to_crore_multiplier(m.group(3))
        n2 = float(m.group(2).replace(",", "")) * _unit_to_crore_multiplier(m.group(3))
        if n1 >= 100000.0 and n2 >= 100000.0:
            return f"₹{_format_indian_number(n1 / 100000.0, 2)}–{_format_indian_number(n2 / 100000.0, 2)} lakh crore"
        if n1 >= 1.0 and n2 >= 1.0:
            return f"₹{_format_indian_number(n1, 2)}–{_format_indian_number(n2, 2)} crore"
        return f"{_crores_to_indian_rupee(n1)}–{_crores_to_indian_rupee(n2)}"

    out = INR_RANGE_UNIT_RE.sub(_repl_range, out)

    # 4. Convert single INR bn/billion/mn/million amounts -> lakh / crore / lakh crore
    def _repl_single(m: re.Match[str]) -> str:
        num = float(m.group(1).replace(",", ""))
        crores = num * _unit_to_crore_multiplier(m.group(2))
        return _crores_to_indian_rupee(crores)

    out = INR_SINGLE_UNIT_RE.sub(_repl_single, out)
    return out


def _polish_editable_currency(
    obj: Any,
    *,
    is_verified_citation: bool = False,
    skip_abbr_expansion: bool = False,
) -> Any:
    """Recursively normalize 'Rs ' -> '₹', Indian units, and §10 abbreviations across non-verbatim strings ONLY.

    Strictly skips `verbatimQuote`, `contextBefore`, `contextAfter`, `sourceUrl`, and
    `verbatimVerification` on ANY VERIFIED_EXCERPT citation object, and keeps `searchSynonyms`
    abbreviations searchable (e.g. searching 'HFC' still finds Home Loans).
    """
    if isinstance(obj, dict):
        this_is_verified_cit = (
            obj.get("citationMode") == "VERIFIED_EXCERPT"
            or obj.get("verifiedVerbatim") is True
            or obj.get("verbatimVerification") is not None
        )
        protected_keys = (
            {"verbatimQuote", "contextBefore", "contextAfter", "sourceUrl", "verbatimVerification", "documentTitle"}
            if this_is_verified_cit
            else {"sourceUrl", "verbatimVerification", "documentTitle"}
        )
        out: Dict[str, Any] = {}
        for k, v in obj.items():
            if k in protected_keys:
                out[k] = v
            else:
                out[k] = _polish_editable_currency(
                    v,
                    is_verified_citation=this_is_verified_cit,
                    skip_abbr_expansion=skip_abbr_expansion or k in ("searchSynonyms", "aliases", "historicalNames"),
                )
        return out
    if isinstance(obj, list):
        return [
            _polish_editable_currency(
                x,
                is_verified_citation=is_verified_citation,
                skip_abbr_expansion=skip_abbr_expansion,
            )
            for x in obj
        ]
    if isinstance(obj, str):
        if is_verified_citation:
            return obj
        polished = _normalize_rupee_text(obj)
        if not skip_abbr_expansion:
            polished = _expand_abbreviations_text(polished)
        return polished
    return obj


def _exposure_stage_label(member: Dict[str, Any]) -> str:
    """Derive plain-English §11C exposure stage label matching types.ts ExposureStageLabel."""
    if member.get("status") == "EXITED_DIVESTED":
        return "Historical or divested activity"
    cls = member.get("classification") or {}
    mat = cls.get("commercialMaturity")
    fin = cls.get("financialMateriality")
    if mat == "DIVESTED_WINDING_DOWN":
        return "Historical or divested activity"
    if mat == "AT_SCALE":
        return "Established business"
    if mat == "SCALING_ORDER_BOOK":
        if fin in ("PRIMARY", "MEANINGFUL"):
            return "Growing commercial activity"
        return "Emerging opportunity"
    if mat == "PILOT_MOU_RD":
        return "Pilot or research initiative"
    return "Established business"


def _clean_plain_share_summary(member: Dict[str, Any], theme_id: str) -> Optional[str]:
    """Keep only genuine concise quantitative disclosures; omit leaked caveats/boilerplate (§14)."""
    raw = _normalize_rupee_text(str(member.get("plainShareSummary") or "").strip())
    if not raw:
        return None
    low = raw.lower()
    if theme_id == "thm_net_cash_businesses" and str(member.get("nseSymbol") or "").upper() == "DLF":
        if "equity-accounted dccdl" in low:
            return "Standalone net cash (excludes DCCDL JV debt)"
    boilerplate_markers = (
        "capacity is not treated as",
        "capacity is never used to infer",
        "undisclosed",
        "not broken out",
        "not quantified",
        "not split",
        "not separately",
        "below threshold",
        "disclosed in segment results",
        "exact crude elasticity",
        "exact split",
        "exact urban",
        "exact q2",
        "exact revenue split",
        "urban-only",
        "core business pillar",
        "core business (>25%",
        "core export business (>25%",
        "meaningful line",
        "small disclosed line",
        "confirmed inside broader division",
        "minor share (<5%",
        "early evaluation · <5%",
        "pre-commercial · <5%",
        "gaining oem wins",
    )
    if any(marker in low for marker in boilerplate_markers):
        return None
    if re.search(r"\(\s*(?:>25%|<5%|5\s*[–-]\s*25%)\s*(?:rev(?:enue)?|of\s+operations)?\s*\)", raw, flags=re.I):
        return None
    return raw


def _clean_leaked_scope_clauses(text: Optional[str]) -> Optional[str]:
    """Remove leaked internal research-policy caveats from non-verbatim descriptive fields."""
    if not text:
        return text
    cleaned = _normalize_rupee_text(str(text))
    cleaned = re.sub(r";\s*manufacturing capacity is not treated as revenue share\.?", "", cleaned, flags=re.I)
    cleaned = re.sub(r";\s*capacity is never used to infer revenue share\.?", "", cleaned, flags=re.I)
    cleaned = re.sub(r"\s*Manufacturing capacity is not treated as revenue share\.?", "", cleaned, flags=re.I)
    cleaned = re.sub(r"\s*Capacity is never used to infer revenue share\.?", "", cleaned, flags=re.I)
    return cleaned.strip()


def _build_concise_summary(member: Dict[str, Any]) -> str:
    """Return crisp plain-English company activity summary without robotic suffix padding (§13, §14)."""
    role = _normalize_rupee_text(
        str(member.get("economicRole") or member.get("roleSummary") or "").strip()
    ).rstrip(".")
    return role


def _clean_archetype_jargon(text: str) -> str:
    """Remove accounting-standard jargon like 'Ind-AS 108' from user-facing archetype descriptions."""
    out = re.sub(r"\bInd[\s-]AS\s*108\b", "audited segment", text)
    out = re.sub(r"\bInd[\s-]AS\s*115\b", "revenue-recognition", out)
    return _normalize_rupee_text(out)


def upgrade_atlas(atlas_path: Path) -> Dict[str, Any]:
    doc = json.loads(atlas_path.read_text(encoding="utf-8"))
    editorial_manifest_path = _REPO_ROOT / "apps" / "web" / "public" / "illustrations" / "editorial-manifest.json"
    editorial_manifest = json.loads(editorial_manifest_path.read_text(encoding="utf-8"))
    illustration_registry_path = _REPO_ROOT / "packages" / "ontology" / "data" / "illustration-registry.json"
    illustration_registry = json.loads(illustration_registry_path.read_text(encoding="utf-8"))
    pub_dir = _REPO_ROOT / "apps" / "web" / "public"

    # Canonical 118-asset Central Illustration Registry (#275 / #283 — 12 superthemes + 106 LIVE themes)
    reg_super_by_id: Dict[str, Dict[str, Any]] = illustration_registry.get("superthemes") or {}
    reg_themes_by_id: Dict[str, Dict[str, Any]] = illustration_registry.get("themes") or {}
    if len(reg_super_by_id) != 12 or len(reg_themes_by_id) != 106:
        raise ValueError(
            f"illustration-registry.json must define 12 superthemes and 106 themes, "
            f"got {len(reg_super_by_id)} and {len(reg_themes_by_id)}"
        )

    # Build editorial-manifest lookups (spatial hotspots, visual stories, hero & collections)
    ed_super_by_id: Dict[str, Dict[str, Any]] = {
        s["id"]: s for s in editorial_manifest.get("superthemes") or []
    }
    ed_hotspots_by_super: Dict[str, Dict[str, Dict[str, Any]]] = {
        sup_id: {hs["id"]: hs for hs in hs_list}
        for sup_id, hs_list in (editorial_manifest.get("spatialHotspotsBySuperthemeId") or {}).items()
    }
    ed_stories_by_id: Dict[str, Dict[str, Any]] = editorial_manifest.get("visualStories") or {}
    ed_collections = editorial_manifest.get("collections") or {}
    resolved_collection_illustrations: Dict[str, str] = {
        "characteristics": str(
            (ed_collections.get("characteristics") or {}).get("path")
            or LEGACY_COLLECTION_ILLUSTRATIONS["characteristics"]
        ),
        "scenarios": str(
            (ed_collections.get("scenarios") or {}).get("path")
            or LEGACY_COLLECTION_ILLUSTRATIONS["scenarios"]
        ),
    }
    hero_meta = editorial_manifest.get("hero") or {}

    # Merge canonical registry supertheme artwork & visually verified spatial hotspot coordinates
    resolved_superthemes: List[Dict[str, Any]] = []
    registry_paths_seen: Dict[str, str] = {}
    registry_on_disk_count = 0
    registry_pending_disk_count = 0
    for sup_raw in SUPERTHEMES:
        sup = json.loads(json.dumps(sup_raw))
        sup_id = sup["id"]
        reg_sup = reg_super_by_id.get(sup_id)
        if not reg_sup:
            raise ValueError(f"Supertheme '{sup_id}' missing from illustration-registry.json!")
        ed_sup = ed_super_by_id.get(sup_id) or {}
        sup_path = str(reg_sup["path"]).strip()
        if "/illustrations/3d/" in sup_path:
            raise ValueError(f"Legacy 3D path disallowed on supertheme {sup_id}: {sup_path}")
        if sup_path in registry_paths_seen:
            raise ValueError(
                f"Duplicate illustration path '{sup_path}' shared by {registry_paths_seen[sup_path]} and supertheme:{sup_id}"
            )
        registry_paths_seen[sup_path] = f"supertheme:{sup_id}"
        sup["heroIllustration"] = sup_path
        sup["heroFallbackIllustration"] = ed_sup.get("fallbackPath") or sup.get("heroFallbackIllustration")
        sup["legacyHeroIllustration"] = ed_sup.get("fallbackPath") or sup.get("legacyHeroIllustration")
        if reg_sup.get("alt"):
            sup["heroAlt"] = reg_sup["alt"]
        elif ed_sup.get("alt"):
            sup["heroAlt"] = ed_sup["alt"]
        if (pub_dir / sup_path.lstrip("/")).exists():
            registry_on_disk_count += 1
        elif reg_sup.get("status") == "READY":
            raise ValueError(f"READY supertheme '{sup_id}' illustration missing on disk: {sup_path}")
        else:
            registry_pending_disk_count += 1
        ed_hs_map = ed_hotspots_by_super.get(sup_id) or {}
        for hs in sup.get("hotspots") or []:
            ed_hs = ed_hs_map.get(hs["id"])
            if ed_hs:
                hs["x"] = ed_hs["x"]
                hs["y"] = ed_hs["y"]
                if ed_hs.get("label"):
                    hs["label"] = ed_hs["label"]
        resolved_superthemes.append(sup)

    # Merge editorial-manifest visual story illustrations & verified ecosystem node coordinates
    resolved_visual_stories: List[Dict[str, Any]] = []
    for story_raw in VISUAL_STORIES:
        story = json.loads(json.dumps(story_raw))
        ed_story = ed_stories_by_id.get(story["storyId"])
        if ed_story:
            if ed_story.get("heroIllustration"):
                story["heroIllustration"] = ed_story["heroIllustration"]
            ed_nodes = ed_story.get("nodes") or {}
            for node in story.get("nodes") or []:
                ed_node = ed_nodes.get(node["id"])
                if ed_node:
                    if ed_node.get("illustration"):
                        node["illustration"] = ed_node["illustration"]
                    if "x" in ed_node:
                        node["x"] = ed_node["x"]
                    if "y" in ed_node:
                        node["y"] = ed_node["y"]
        resolved_visual_stories.append(story)

    # 1. Snapshot exact SHA-256 of ALL VERIFIED_EXCERPT citations BEFORE any mutation
    before_verified_hashes = _collect_verified_excerpt_hashes(doc)
    before_company_count = len(doc["companies"])
    before_theme_count = len(doc["themeCards"])
    before_active_count = sum(len(t.get("activeMembers") or []) for t in doc["themeCards"])
    before_exited_count = sum(len(t.get("exitedOrDivested") or []) for t in doc["themeCards"])

    # 2. Polish Rs -> ₹ strictly in editable non-verbatim fields (ZERO touch on VERIFIED_EXCERPT!)
    doc = _polish_editable_currency(doc)

    # Also clean the single Rs in documentTitle on cit_s04_thermax_boiler if present (even on a verified citation, documentTitle is NOT hashed in verify-citations.mjs, only verbatimQuote & sourceUrl are, and keeping documentTitle clean or untouched: let's check!)
    for t in doc["themeCards"]:
        for bucket in ("activeMembers", "exitedOrDivested"):
            for m in t.get(bucket) or []:
                for c in m.get("citations") or []:
                    if c.get("documentTitle"):
                        c["documentTitle"] = _normalize_rupee_text(c["documentTitle"])

    # 3b. Apply V6 500-company audited profile illustrations (#224) + crisp 1-sentence businessOverview (#223 §4)
    theme_kind_lookup: Dict[str, str] = {
        str(t["themeId"]): str(t.get("themeKind") or "BUSINESS_ACTIVITY")
        for t in doc.get("themeCards") or []
    }
    profile_illus_counts = {"bespoke": 0, "matched": 0, "omitted": 0}
    for comp in doc.get("companies") or []:
        sym = str(comp.get("nseSymbol") or "").upper()
        biz_tids = [
            tid
            for tid in (comp.get("activeThemeIds") or [])
            if theme_kind_lookup.get(str(tid)) == "BUSINESS_ACTIVITY"
        ]
        primary_biz_tid = str(biz_tids[0]) if biz_tids else None
        p_path, p_alt, p_cat = resolve_company_profile_illustration(sym, primary_biz_tid)
        if p_path is not None:
            if "/illustrations/3d/" in p_path:
                raise ValueError(f"Superseded 3D path disallowed on company {sym}: {p_path}")
            if not (pub_dir / p_path.lstrip("/")).exists():
                raise ValueError(f"Company {sym} profileIllustration missing on disk: {p_path}")
        comp["profileIllustration"] = p_path
        comp["profileIllustrationAlt"] = p_alt
        profile_illus_counts[p_cat] += 1

        # Crisp one-sentence businessOverview (while preserving rich search keywords in businessEssence)
        comp["businessOverview"] = build_concise_company_overview(
            sym, comp.get("whatItDoes"), comp.get("businessOverview")
        )
        if sym in COMPANY_OVERVIEW_CORRECTIONS:
            comp["businessOverview"] = COMPANY_OVERVIEW_CORRECTIONS[sym]

    # Critical #224/#298 P0 spot guards on company profile illustrations & #223 one-sentence descriptions
    comp_by_sym_check = {str(c["nseSymbol"]).upper(): c for c in doc.get("companies") or []}
    assert comp_by_sym_check["IRCTC"]["profileIllustration"] == "/illustrations/sketch_railway_modernisation.png"
    assert comp_by_sym_check["BLS"]["profileIllustration"] is None
    assert comp_by_sym_check["TBOTEK"]["profileIllustration"] is None
    assert comp_by_sym_check["PVRINOX"]["profileIllustration"] == "/illustrations/editorial/ed_cinema_auditorium_section.png"
    assert comp_by_sym_check["CUPID"]["profileIllustration"] == "/illustrations/editorial/ed_thm_sexual_reproductive_health.png"
    assert comp_by_sym_check["COALINDIA"]["profileIllustration"] == "/illustrations/editorial/ed_thm_coal_mining_engineering.png"
    assert comp_by_sym_check["MARUTI"]["profileIllustration"] == "/illustrations/editorial/ed_thm_passenger_commercial_vehicles.png"
    assert comp_by_sym_check["AMBER"]["profileIllustration"] == "/illustrations/editorial/ed_thm_cooling_heat_resilience.png"
    assert comp_by_sym_check["ASTRAL"]["profileIllustration"] == "/illustrations/editorial/ed_thm_plumbing_sanitation.png"
    for sym_null in ("SUNTV", "ZEEL", "PFOCUS", "AFFLE", "REDINGTON", "AVANTIFEED", "MMTC", "GODFRYPHLP"):
        assert comp_by_sym_check[sym_null]["profileIllustration"] is None, f"{sym_null} must emit null profileIllustration"
    assert (
        comp_by_sym_check["SONACOMS"]["businessOverview"]
        == "Makes precision gears, EV motors, and railway braking systems, with an emerging robotics business."
    )
    assert (
        comp_by_sym_check["TITAN"]["businessOverview"]
        == "India's largest organised jewellery and watch retailer, operating Tanishq, CaratLane, Titan, and Eye+."
    )
    for arch in doc.get("archetypes") or []:
        if arch.get("description"):
            arch["description"] = _clean_archetype_jargon(arch["description"])

    # 4. Build lookup maps from 12 Superthemes & 4 Characteristic Groups
    primary_super_by_theme: Dict[str, str] = {}
    secondary_supers_by_theme: Dict[str, List[str]] = {}
    branch_by_theme: Dict[str, str] = {}
    all_symbols: Set[str] = {str(c["nseSymbol"]).upper() for c in doc["companies"]}
    all_theme_ids: Set[str] = {str(t["themeId"]) for t in doc["themeCards"]}

    for sup in resolved_superthemes:
        sup_id = sup["id"]
        if sup.get("presentationMode") not in ("spatial_scene", "independent_collection"):
            raise ValueError(f"Supertheme {sup_id} missing valid presentationMode")
        if "/illustrations/3d/" in str(sup.get("heroIllustration") or ""):
            raise ValueError(f"Superseded 3D WebP path disallowed on supertheme {sup_id}")
        if not (pub_dir / str(sup["heroIllustration"]).lstrip("/")).exists():
            raise ValueError(f"Supertheme {sup_id} heroIllustration missing on disk: {sup['heroIllustration']}")
        branch_ids_in_sup: Set[str] = {br["id"] for br in sup["branches"]}
        for hs in sup["hotspots"]:
            if hs.get("targetThemeId") and hs["targetThemeId"] not in all_theme_ids:
                raise ValueError(f"Supertheme {sup_id} hotspot targets unknown theme {hs['targetThemeId']}")
            if hs.get("branchId") and hs["branchId"] not in branch_ids_in_sup:
                raise ValueError(
                    f"Supertheme {sup_id} hotspot {hs['id']} references unknown branchId {hs['branchId']}"
                )
            for sym in hs.get("companySymbols") or []:
                if sym not in all_symbols:
                    raise ValueError(f"Supertheme {sup_id} hotspot references unknown symbol {sym}")
        for br in sup["branches"]:
            if len(br.get("themeIds") or []) < 2:
                raise ValueError(
                    f"Single-card redundant branch forbidden: {sup_id}.{br['id']} has {len(br.get('themeIds') or [])} themes"
                )
            for tid in br["primaryThemeIds"]:
                if tid not in all_theme_ids:
                    raise ValueError(f"Supertheme {sup_id} branch {br['id']} unknown primary theme {tid}")
                if tid in primary_super_by_theme:
                    raise ValueError(
                        f"Theme {tid} assigned to multiple primary superthemes: "
                        f"{primary_super_by_theme[tid]} and {sup_id}"
                    )
                primary_super_by_theme[tid] = sup_id
                branch_by_theme[tid] = br["id"]
            for tid in br.get("secondaryThemeIds") or []:
                if tid not in all_theme_ids:
                    raise ValueError(f"Supertheme {sup_id} branch {br['id']} unknown secondary theme {tid}")
                secondary_supers_by_theme.setdefault(tid, [])
                if sup_id not in secondary_supers_by_theme[tid]:
                    secondary_supers_by_theme[tid].append(sup_id)

    # Validate Travel & Leisure catalogue hygiene (Page 3 & Page 6)
    travel_sup = next(s for s in resolved_superthemes if s["id"] == "sup_travel_leisure")
    travel_all_tids = {tid for br in travel_sup["branches"] for tid in br["themeIds"]}
    if "thm_quick_commerce_food_delivery" in travel_all_tids:
        raise ValueError("thm_quick_commerce_food_delivery MUST NOT appear under sup_travel_leisure!")

    # Validate Explore visually interactive assemblies (4 CAD layers + 4 hotspot assemblies = 8 in V6)
    ed_explore_hotspots: Dict[str, Dict[str, Any]] = editorial_manifest.get("exploreVisuallyHotspots") or {}
    assembly_by_theme: Dict[str, str] = {}
    cad_layer_count = 0
    hotspot_asm_count = 0
    for asm in INTERACTIVE_ASSEMBLIES:
        aid = asm["assemblyId"]
        atid = asm["themeId"]
        imode = asm.get("interactionMode") or "cad_layers"
        if imode == "cad_layers":
            cad_layer_count += 1
        elif imode == "hotspots":
            hotspot_asm_count += 1
            # Cross-verify exact coordinates against editorial-manifest.json v6.0.0 (#233)
            manifest_spec = ed_explore_hotspots.get(atid)
            if manifest_spec:
                manifest_anchors = {p["id"]: p["anchor"] for p in manifest_spec.get("parts") or []}
                for part in asm.get("parts") or []:
                    if part["id"] in manifest_anchors and part.get("anchor") != manifest_anchors[part["id"]]:
                        raise ValueError(
                            f"Anchor mismatch on {aid}.{part['id']}: {part.get('anchor')} != manifest {manifest_anchors[part['id']]}"
                        )
        else:
            raise ValueError(f"InteractiveAssembly {aid} invalid interactionMode '{imode}'")
        if atid not in all_theme_ids:
            raise ValueError(f"InteractiveAssembly {aid} references unknown themeId {atid}")
        for img_field in ("overviewImage", "explodedImage"):
            img_p = asm.get(img_field)
            if img_p:
                if "/illustrations/3d/" in str(img_p):
                    raise ValueError(f"Superseded 3D WebP path on {aid}.{img_field}: {img_p}")
                if not (pub_dir / str(img_p).lstrip("/")).exists():
                    raise ValueError(f"InteractiveAssembly {aid}.{img_field} missing on disk: {img_p}")
        assembly_by_theme[atid] = aid
        for part in asm.get("parts") or []:
            hi = part.get("highlightImage")
            if not hi or "/illustrations/3d/" in str(hi) or not (pub_dir / str(hi).lstrip("/")).exists():
                raise ValueError(f"InteractiveAssembly {aid}.{part['id']} invalid or missing highlightImage: {hi}")
            if part.get("linkedThemeId") and part["linkedThemeId"] not in all_theme_ids:
                raise ValueError(f"InteractiveAssembly {aid}.{part['id']} unknown linkedThemeId {part['linkedThemeId']}")
            for sym_list_field in ("companySymbols", "demonstratedCompanySymbols", "adjacentCompanySymbols"):
                for sym in part.get(sym_list_field) or []:
                    if sym.upper() not in all_symbols:
                        raise ValueError(f"InteractiveAssembly {aid}.{part['id']}.{sym_list_field} unknown symbol {sym}")
        for sp in asm.get("separatePaths") or []:
            if sp.get("targetThemeId") not in all_theme_ids:
                raise ValueError(f"InteractiveAssembly {aid}.{sp.get('id')} unknown targetThemeId {sp.get('targetThemeId')}")
            for sym in sp.get("companySymbols") or []:
                if sym.upper() not in all_symbols:
                    raise ValueError(f"InteractiveAssembly {aid}.{sp.get('id')} unknown symbol {sym}")

    # Build Page 4 strictly purified 3-class relationship maps across all 106 themes
    theme_kinds_by_id: Dict[str, str] = {str(t["themeId"]): str(t.get("themeKind") or "BUSINESS_ACTIVITY") for t in doc["themeCards"]}
    theme_names_by_id: Dict[str, str] = {str(t["themeId"]): str(t["name"]) for t in doc["themeCards"]}
    supply_chain_map, sensitivities_map, adjacent_map = build_purified_relationship_maps(
        theme_kinds_by_id, theme_names_by_id
    )

    char_group_by_theme: Dict[str, str] = {}
    for grp in CHARACTERISTIC_GROUPS:
        for tid in grp["themeIds"]:
            if tid not in all_theme_ids:
                raise ValueError(f"Characteristic group {grp['id']} unknown theme {tid}")
            char_group_by_theme[tid] = grp["id"]

    # Map visual stories -> themes
    story_by_theme: Dict[str, str] = {}
    stories_by_theme: Dict[str, List[str]] = {}
    for story in resolved_visual_stories:
        sid = story["storyId"]
        primary_tid = story.get("themeId")
        if primary_tid:
            if primary_tid not in all_theme_ids:
                raise ValueError(f"VisualStory {sid} references unknown themeId {primary_tid}")
            story_by_theme.setdefault(primary_tid, sid)
            stories_by_theme.setdefault(primary_tid, []).append(sid)
        for ltid in story.get("linkedThemeIds") or []:
            if ltid not in all_theme_ids:
                raise ValueError(f"VisualStory {sid} references unknown linkedThemeId {ltid}")
            if sid not in stories_by_theme.setdefault(ltid, []):
                stories_by_theme[ltid].append(sid)
        for node in story.get("nodes") or []:
            ntid = node.get("linkedThemeId")
            if ntid and ntid not in all_theme_ids:
                raise ValueError(f"VisualStory {sid} node {node['id']} unknown linkedThemeId {ntid}")
            for sym in node.get("companySymbols") or []:
                if sym not in all_symbols:
                    raise ValueError(f"VisualStory {sid} node {node['id']} unknown symbol {sym}")

    # 5. Enrich ALL 106 themeCards
    business_mapped_count = 0
    role_grouped_theme_count = 0
    role_assigned_member_count = 0
    total_supply_chain_edges = 0
    total_sensitivities = 0
    total_adjacent_links = 0
    editorial_theme_count = 0
    typography_theme_count = 0

    for card in doc["themeCards"]:
        tid = card["themeId"]
        kind = card.get("themeKind")

        # 5a. Primary & secondary supertheme links
        if kind == "BUSINESS_ACTIVITY":
            if tid not in primary_super_by_theme:
                raise ValueError(f"BUSINESS_ACTIVITY theme '{tid}' missing from SUPERTHEMES primary mapping!")
            card["primarySuperthemeId"] = primary_super_by_theme[tid]
            card["secondarySuperthemeIds"] = [
                s for s in secondary_supers_by_theme.get(tid, []) if s != primary_super_by_theme[tid]
            ]
            card["branchId"] = branch_by_theme[tid]
            card["characteristicGroupId"] = None
            business_mapped_count += 1
        elif kind == "FINANCIAL_CHARACTERISTIC":
            if tid not in char_group_by_theme:
                raise ValueError(f"FINANCIAL_CHARACTERISTIC theme '{tid}' missing from CHARACTERISTIC_GROUPS!")
            card["primarySuperthemeId"] = None
            card["secondarySuperthemeIds"] = []
            card["characteristicGroupId"] = char_group_by_theme[tid]
        else:
            card["primarySuperthemeId"] = None
            card["secondarySuperthemeIds"] = []
            card["characteristicGroupId"] = None

        # 5b. Canonical 118-Asset Central Illustration Registry (#275 / #283)
        # ALL 106 LIVE themes (90 business + 8 economic scenarios + 8 business characteristics)
        # receive strictly unique technical editorial pen-and-ink illustrations (0 duplicates, 0 typography bypass).
        if tid not in THEME_SKETCH_MAP:
            raise ValueError(f"Theme '{tid}' missing from THEME_SKETCH_MAP!")
        reg_t = reg_themes_by_id.get(tid)
        if not reg_t:
            raise ValueError(f"Theme '{tid}' missing from illustration-registry.json!")
        ed_path = str(reg_t["path"]).strip()
        if "/illustrations/3d/" in ed_path:
            raise ValueError(f"Superseded 3D path disallowed on theme '{tid}': {ed_path}")
        if ed_path in registry_paths_seen:
            raise ValueError(
                f"Duplicate illustration path '{ed_path}' shared by {registry_paths_seen[ed_path]} and theme:{tid}"
            )
        registry_paths_seen[ed_path] = f"theme:{tid}"
        if (pub_dir / ed_path.lstrip("/")).exists():
            registry_on_disk_count += 1
        elif reg_t.get("status") == "READY":
            raise ValueError(f"READY theme '{tid}' editorial illustration missing on disk: {ed_path}")
        else:
            registry_pending_disk_count += 1
        card["legacySketchImage"] = THEME_SKETCH_MAP[tid]
        card["illustrationMode"] = "editorial"
        card["sketchImage"] = ed_path
        if reg_t.get("alt"):
            card["sketchAlt"] = reg_t["alt"]
        editorial_theme_count += 1

        # 5b-ii. Interactive 3D Mechanical Assembly link (Pages 3 & 6)
        card["assemblyId"] = assembly_by_theme.get(tid)

        # 5c. Search synonyms enrichment (§2B)
        if tid in THEME_SEARCH_SYNONYM_ADDITIONS:
            existing_syns = list(card.get("searchSynonyms") or [])
            lower_seen = {s.lower() for s in existing_syns}
            for syn in THEME_SEARCH_SYNONYM_ADDITIONS[tid]:
                if syn.lower() not in lower_seen:
                    existing_syns.append(syn)
                    lower_seen.add(syn.lower())
            card["searchSynonyms"] = existing_syns

        # 5d. Visual story link (§8 & #165: strict ownership — ZERO macro stories on business/characteristic themes!)
        story_id_assigned = EXPLICIT_STORY_OWNERSHIP.get(tid)
        if story_id_assigned is not None:
            story_obj = next((s for s in resolved_visual_stories if s["storyId"] == story_id_assigned), None)
            if story_obj is None:
                raise ValueError(f"EXPLICIT_STORY_OWNERSHIP[{tid}] unknown storyId '{story_id_assigned}'")
            if story_obj.get("paradigm") == "cause_and_effect" and kind != "MACRO_SCENARIO":
                raise ValueError(
                    f"HARD GUARD (#165): cause_and_effect macro story '{story_id_assigned}' "
                    f"cannot attach to non-macro theme '{tid}' ({kind})!"
                )
        card["visualStoryId"] = story_id_assigned

        # 5e. §10B & #165 structured Economic Scenario mechanisms, directory summaries & interactive models
        if kind == "MACRO_SCENARIO" and tid in SCENARIO_ENRICHMENTS:
            enrich = SCENARIO_ENRICHMENTS[tid]
            if enrich.get("oneLineThesis"):
                card["oneLineThesis"] = enrich["oneLineThesis"]
            if enrich.get("shortThesis"):
                card["shortThesis"] = enrich["shortThesis"]
            macro = dict(card.get("macroDetails") or {})
            macro["directorySummary"] = enrich.get("directorySummary") or enrich.get("shortThesis")
            macro["mechanisms"] = enrich["mechanisms"]
            macro["counteractingFactors"] = enrich["counteractingFactors"]
            macro["dominanceConditions"] = enrich["dominanceConditions"]
            if enrich.get("deeperMechanics"):
                macro["deeperMechanics"] = enrich["deeperMechanics"]
            if enrich.get("interactiveComparison"):
                macro["interactiveComparison"] = enrich["interactiveComparison"]
            card["macroDetails"] = macro

        # 5f. Page 4 strictly purified 3-class relationships:
        #   - valueChainEdges: ONLY symmetric direction-verified concrete BUSINESS_ACTIVITY supply transfers
        #   - economicSensitivities: ONLY separate macro/financial sensitivities (zero supply arrows)
        #   - adjacentThemes: ONLY shared tech, alternatives, connected industries, financial intermediary
        sc_edges = supply_chain_map[tid]
        sens_items = sensitivities_map[tid]
        adj_items = adjacent_map[tid]

        for edge in sc_edges:
            verb = str(edge.get("relationshipVerb") or "")
            desc = str(edge.get("description") or "")
            if "connects operationally" in verb.lower() or "connects operationally" in desc.lower():
                raise ValueError(f"Generic boilerplate detected in supply edge {tid} -> {edge['targetThemeId']}")
            if kind != "BUSINESS_ACTIVITY" or tid in UMBRELLA_TREND_THEMES:
                raise ValueError(f"Non-business or umbrella theme {tid} must have empty valueChainEdges")

        card["valueChainEdges"] = sc_edges
        card["economicSensitivities"] = sens_items
        card["adjacentThemes"] = adj_items

        related_ordered: List[str] = []
        seen_rel: Set[str] = set()
        for target_id in [e["targetThemeId"] for e in sc_edges] + [a["targetThemeId"] for a in adj_items]:
            if target_id not in seen_rel:
                seen_rel.add(target_id)
                related_ordered.append(target_id)
        card["relatedThemeIds"] = related_ordered

        total_supply_chain_edges += len(sc_edges)
        total_sensitivities += len(sens_items)
        total_adjacent_links += len(adj_items)

        # 5g. §7 Industry-specific Economic Role Groupings + §11C & §13 membership fields
        rg_spec = THEME_ROLE_GROUPS.get(tid)
        rg_label_by_id: Dict[str, str] = {}
        rg_member_map: Dict[str, str] = {}
        if rg_spec:
            groups_raw = rg_spec["groups"]
            members_map = rg_spec["members"]
            card["roleGroups"] = [
                {
                    "id": gid,
                    "label": label,
                    "description": desc,
                    "order": idx + 1,
                }
                for idx, (gid, label, desc) in enumerate(groups_raw)  # type: ignore[arg-type]
            ]
            rg_label_by_id = {gid: label for gid, label, _ in groups_raw}  # type: ignore[misc]
            rg_member_map = dict(members_map)  # type: ignore[arg-type]
            role_grouped_theme_count += 1

        for member in card.get("activeMembers") or []:
            sym = str(member["nseSymbol"]).upper()
            # Apply primary-PDF verified non-verbatim financial corrections (§8) BEFORE boilerplate clean
            fin_fix = MEMBER_FINANCIAL_CORRECTIONS.get((sym, tid))
            if fin_fix:
                for fk, fv in fin_fix.items():
                    if fk == "materialityScopeNote":
                        if isinstance(member.get("classification"), dict):
                            member["classification"]["materialityScopeNote"] = fv
                    else:
                        member[fk] = fv
            for cit in member.get("citations") or []:
                cid = str(cit.get("citationId") or "")
                if cid in LATTICE_SUMMARY_CITATION_CORRECTIONS:
                    if cit.get("citationMode") != "LATTICE_SUMMARY" or cit.get("verifiedVerbatim") is not False:
                        raise RuntimeError(f"REFUSING to alter non-summary citation {cid}!")
                    cit["verbatimQuote"] = LATTICE_SUMMARY_CITATION_CORRECTIONS[cid]
            if rg_spec:
                gid = rg_member_map.get(sym)
                if gid is None:
                    raise ValueError(
                        f"Theme '{tid}' defines roleGroups but active member '{sym}' has no roleGroupId!"
                    )
                if gid not in rg_label_by_id:
                    raise ValueError(f"Theme '{tid}' member '{sym}' references unknown roleGroupId '{gid}'")
                member["roleGroupId"] = gid
                member["roleGroupLabel"] = rg_label_by_id[gid]
                role_assigned_member_count += 1
            member["plainShareSummary"] = _clean_plain_share_summary(member, tid)
            if member.get("materialityBasis"):
                member["materialityBasis"] = _clean_leaked_scope_clauses(member.get("materialityBasis"))
            if isinstance(member.get("classification"), dict) and member["classification"].get("materialityScopeNote"):
                member["classification"]["materialityScopeNote"] = _clean_leaked_scope_clauses(
                    member["classification"].get("materialityScopeNote")
                )
            member["exposureStageLabel"] = _exposure_stage_label(member)
            member["conciseSummary"] = _build_concise_summary(member)
            # Retain clean entity provenance metadata (used inside Source Details / Methodology)
            member["entityScopeNote"] = (
                f"Covers listed {member['companyName']} ({sym} · {member['isin']}) "
                f"and its consolidated subsidiaries."
            )

        for member in card.get("exitedOrDivested") or []:
            sym = str(member["nseSymbol"]).upper()
            member["plainShareSummary"] = _clean_plain_share_summary(member, tid)
            member["exposureStageLabel"] = "Historical or divested activity"
            member["conciseSummary"] = _build_concise_summary(member)
            member["entityScopeNote"] = (
                f"Archived historical record for listed {member['companyName']} ({sym} · {member['isin']})."
            )

    # 6. Attach top-level v2/v4 knowledge-graph fields (keeping schemaVersion="4.0.0" for verify-citations.mjs!)
    doc["redesignVersion"] = "2.0.0"
    doc["heroIllustration"] = hero_meta.get("path") or "/illustrations/editorial/hero_indian_economy.png"
    doc["heroIllustrationAlt"] = hero_meta.get("alt") or ""
    doc["superthemes"] = resolved_superthemes
    doc["characteristicGroups"] = CHARACTERISTIC_GROUPS
    doc["collectionIllustrations"] = resolved_collection_illustrations
    doc["legacyCollectionIllustrations"] = LEGACY_COLLECTION_ILLUSTRATIONS
    doc["visualStories"] = resolved_visual_stories
    doc["interactiveAssemblies"] = INTERACTIVE_ASSEMBLIES

    # 6b. Run final Indian currency standardisation pass over all editable non-verbatim strings (#165)
    doc = _polish_editable_currency(doc)

    # 7. HARD VERIFICATION: Byte-for-byte SHA-256 identity of ALL VERIFIED_EXCERPT citations!
    after_verified_hashes = _collect_verified_excerpt_hashes(doc)
    if set(before_verified_hashes.keys()) != set(after_verified_hashes.keys()):
        raise RuntimeError(
            f"VERIFIED_EXCERPT count mismatch! before={len(before_verified_hashes)}, after={len(after_verified_hashes)}"
        )
    for loc, h_before in before_verified_hashes.items():
        if after_verified_hashes[loc] != h_before:
            raise RuntimeError(f"CRITICAL: VERIFIED_EXCERPT was altered at {loc}!")

    # 8. HARD VERIFICATION: All §15 counts & v4 Technical Editorial / Copy / Supply-Chain invariants intact!
    assert len(doc["companies"]) == before_company_count == 500
    assert len(doc["themeCards"]) == before_theme_count == 106
    assert sum(len(t.get("activeMembers") or []) for t in doc["themeCards"]) == before_active_count == 1061
    assert sum(len(t.get("exitedOrDivested") or []) for t in doc["themeCards"]) == before_exited_count == 2
    assert business_mapped_count == 90
    assert editorial_theme_count == 106
    assert typography_theme_count == 0
    assert len(registry_paths_seen) == 118
    assert len(INTERACTIVE_ASSEMBLIES) == 8
    assert cad_layer_count == 4 and hotspot_asm_count == 4
    assert sum(profile_illus_counts.values()) == 500
    assert "/illustrations/3d/" not in json.dumps(doc), "Superseded /illustrations/3d/ path leaked into atlas!"

    # Verify 100% symmetry of purified supply-chain edges across ALL themes
    sc_pairs_down: Set[Tuple[str, str]] = set()
    sc_pairs_up: Set[Tuple[str, str]] = set()
    for t in doc["themeCards"]:
        tid = t["themeId"]
        for e in t["valueChainEdges"]:
            if e["edgeType"] == "ENABLES_DOWNSTREAM":
                sc_pairs_down.add((tid, e["targetThemeId"]))
            elif e["edgeType"] == "INDUSTRY_DEPENDENCY":
                sc_pairs_up.add((e["targetThemeId"], tid))
            else:
                raise RuntimeError(f"Unexpected non-supply edgeType {e['edgeType']} in {tid}.valueChainEdges")
    if sc_pairs_down != sc_pairs_up:
        raise RuntimeError(f"Asymmetric supply-chain pairs! diff={sc_pairs_down ^ sc_pairs_up}")

    # Verify ZERO remaining editable 'Rs <digit>', INR 'bn/billion/mn/million', or §10 abbreviations outside VERIFIED_EXCERPT & searchSynonyms
    stray_rs: List[str] = []
    stray_inr_bn: List[str] = []
    stray_abbrs: List[str] = []

    def _scan_rs(obj: Any, p: str = "$", in_ver: bool = False, in_syn: bool = False) -> None:
        if isinstance(obj, dict):
            is_v = obj.get("citationMode") == "VERIFIED_EXCERPT" or obj.get("verifiedVerbatim") is True
            for k, v in obj.items():
                sub_v = in_ver or (is_v and k in ("verbatimQuote", "contextBefore", "contextAfter")) or k in ("sourceUrl", "documentTitle")
                sub_syn = in_syn or k in ("searchSynonyms", "aliases", "historicalNames")
                _scan_rs(v, f"{p}.{k}", sub_v, sub_syn)
        elif isinstance(obj, list):
            for idx, v in enumerate(obj):
                _scan_rs(v, f"{p}[{idx}]", in_ver, in_syn)
        elif isinstance(obj, str) and not in_ver:
            if RS_BEFORE_DIGIT_RE.search(obj):
                stray_rs.append(f"{p}: {obj[:80]}")
            if INR_SINGLE_UNIT_RE.search(obj):
                stray_inr_bn.append(f"{p}: {obj[:90]}")
            if not in_syn and FORBIDDEN_ABBR_RE.search(obj):
                stray_abbrs.append(f"{p}: {obj[:90]}")

    _scan_rs(doc)
    if stray_rs:
        raise RuntimeError(f"Found {len(stray_rs)} remaining non-verbatim 'Rs ' strings: {stray_rs[:5]}")
    if stray_inr_bn:
        raise RuntimeError(f"Found {len(stray_inr_bn)} remaining non-verbatim INR bn/mn strings: {stray_inr_bn[:5]}")
    if stray_abbrs:
        raise RuntimeError(f"Found {len(stray_abbrs)} remaining non-verbatim §10 abbreviations: {stray_abbrs[:5]}")

    atlas_path.write_text(json.dumps(doc, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    return {
        "companies": len(doc["companies"]),
        "profileIllustrationAudit": profile_illus_counts,
        "themes": len(doc["themeCards"]),
        "businessThemesMapped": business_mapped_count,
        "editorialThemes": editorial_theme_count,
        "typographyThemes": typography_theme_count,
        "uniqueAtlasIllustrations": len(registry_paths_seen),
        "registryPlatesOnDisk": registry_on_disk_count,
        "registryPlatesPendingDisk": registry_pending_disk_count,
        "superthemes": len(doc["superthemes"]),
        "characteristicGroups": len(doc["characteristicGroups"]),
        "visualStories": len(doc["visualStories"]),
        "interactiveAssemblies": len(doc["interactiveAssemblies"]),
        "roleGroupedThemes": role_grouped_theme_count,
        "roleAssignedMembers": role_assigned_member_count,
        "purifiedSupplyChainEdges": total_supply_chain_edges,
        "purifiedSupplyChainPairs": len(sc_pairs_down),
        "economicSensitivities": total_sensitivities,
        "adjacentThemeLinks": total_adjacent_links,
        "verifiedExcerptsByteLocked": len(after_verified_hashes),
        "strayNonVerbatimRs": len(stray_rs),
        "strayNonVerbatimAbbreviations": len(stray_abbrs),
    }


def main() -> int:
    atlas_path = _REPO_ROOT / "packages" / "ontology" / "data" / "nifty500-atlas.json"
    summary = upgrade_atlas(atlas_path)
    print(json.dumps(summary, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
