#!/usr/bin/env python3
"""Lattice Local-First 500-Company PWA Snapshot Compiler & SQLite 3.54 Builder.

Ingests the unified official NIFTY 500 atlas (`packages/ontology/data/nifty500-atlas.json`),
enforces EVERY 3-axis classification invariant, citation honesty contract
(`VERIFIED_EXCERPT` vs `LATTICE_SUMMARY`), zero generic quote URLs, 100%
500-company active coverage and forward/reverse reachability, canonical
ABB/Sona/Cupid/Siemens/Bosch forensic invariants, zero opaque scores, and
neutral editorial lexicon compliance.

Compiles BOTH:
1. Local SQLite 3.54 snapshot (`services/classifier/data/lattice.sqlite`) with
   FTS5 full-text search, cycle-safe Recursive CTE value-chain traversal, DDL
   citation-honesty constraints, and a strict zero-price-table NSE MCP air-gap.
2. Static Stage-1 PWA bundle (`apps/web/public/data/atlas-snapshot.json`)
   matching `apps/web/src/data/types.ts` (Phase 5 schemaVersion 4.0.0).

Zero paid APIs. Zero Docker. Pure Python 3.9+ stdlib.
"""

from __future__ import annotations

import argparse
from datetime import date, datetime, timezone
import json
from pathlib import Path
import sys
from typing import Any, Dict, List, Optional, Sequence, Set, Tuple

_SERVICE_ROOT = Path(__file__).resolve().parents[1]
_DEFAULT_REPO_ROOT = _SERVICE_ROOT.parents[1]
if str(_SERVICE_ROOT) not in sys.path:
    sys.path.insert(0, str(_SERVICE_ROOT))

from src.engine import ClassificationEngine  # noqa: E402
from src.lexicon import assert_neutral_copy  # noqa: E402
from src.models import (  # noqa: E402
    ClaimFacet,
    CommercialMaturity,
    CompanyRecord,
    EvidenceCertainty,
    FinancialMateriality,
    HypothesisMetadata,
    STATUTORY_SECTION_TYPES,
    SectionType,
    SelectedCitation,
    ThemeMembership,
    ThemePolarity,
    ValueChainEdgeType,
    ValueChainLink,
    VariableThemeRoster,
)
from src.sqlite_store import ClassifierSqliteStore  # noqa: E402

FORBIDDEN_OPAQUE_SCORE_KEYS = frozenset(
    {
        "confidenceScore",
        "confidence_score",
        "blendedScore",
        "blended_score",
        "overallScore",
        "overall_score",
        "rankScore",
        "rank_score",
        "compositeScore",
        "composite_score",
        "convictionScore",  # lexicon-ignore
        "conviction_score",  # lexicon-ignore
    }
)

_POLARITY_MAP = {
    "BENEFICIARY_TAILWIND": ThemePolarity.BENEFICIARY_TAILWIND,
    "DISRUPTION_HEADWIND": ThemePolarity.DISRUPTION_HEADWIND,
    "INPUT_OR_MACRO_BENEFICIARY": ThemePolarity.INPUT_OR_MACRO_BENEFICIARY,
    "STRUCTURAL_CHARACTERISTIC": ThemePolarity.FINANCIAL_CHARACTERISTIC,
    "FINANCIAL_CHARACTERISTIC": ThemePolarity.FINANCIAL_CHARACTERISTIC,
    "DUAL_SENSITIVITY": ThemePolarity.INPUT_OR_MACRO_BENEFICIARY,
}

_EDGE_TYPE_MAP = {
    # v2 typed relationships (§9)
    "ACTUAL_SUPPLIER": ValueChainEdgeType.ACTUAL_SUPPLIER,
    "ACTUAL_CUSTOMER": ValueChainEdgeType.ACTUAL_CUSTOMER,
    "INDUSTRY_DEPENDENCY": ValueChainEdgeType.INDUSTRY_DEPENDENCY,
    "ENABLES_DOWNSTREAM": ValueChainEdgeType.ENABLES_DOWNSTREAM,
    "SHARED_TECHNOLOGY": ValueChainEdgeType.SHARED_TECHNOLOGY,
    "COMPLEMENTARY_PRODUCT": ValueChainEdgeType.COMPLEMENTARY_PRODUCT,
    "COMPETING_TECHNOLOGY": ValueChainEdgeType.COMPETING_TECHNOLOGY,
    "SUBSTITUTE": ValueChainEdgeType.SUBSTITUTE,
    "MACRO_EXPOSURE": ValueChainEdgeType.MACRO_EXPOSURE,
    "FINANCIAL_INTERMEDIARY": ValueChainEdgeType.FINANCIAL_INTERMEDIARY,
    # Legacy v1 edge types
    "UPSTREAM_SUPPLIES": ValueChainEdgeType.UPSTREAM_SUPPLIES,
    "DOWNSTREAM_BUYS": ValueChainEdgeType.DOWNSTREAM_BUYS,
    "ENABLES_TECH": ValueChainEdgeType.ENABLES_TECH,
    "SUBSTITUTES": ValueChainEdgeType.SUBSTITUTES,
    "CO_BENEFICIARY_MACRO": ValueChainEdgeType.CO_BENEFICIARY_MACRO,
    "SHARED_CAPABILITY_BRIDGE": ValueChainEdgeType.SHARED_CAPABILITY_BRIDGE,
    "COMPETES_WITH": ValueChainEdgeType.COMPETES_WITH,
    "DISRUPTS_LEGACY": ValueChainEdgeType.SUBSTITUTES,
}

_CLAIM_FACET_MAP = {
    "QUANT_REVENUE_SEGMENT": ClaimFacet.QUANT_REVENUE_SEGMENT,
    "ORDER_BOOK_WIN": ClaimFacet.ORDER_BOOK_WIN,
    "STRATEGIC_PARTNERSHIP_PRODUCT": ClaimFacet.STRATEGIC_PARTNERSHIP_PRODUCT,
    "CAPEX_RD_COMMITMENT": ClaimFacet.CAPEX_RD_COMMITMENT,
    "FORWARD_GUIDANCE_QA": ClaimFacet.FORWARD_GUIDANCE_QA,
    "CORPORATE_ACTION_EXIT": ClaimFacet.CORPORATE_ACTION_EXIT,
    "LEGACY_EXPOSURE_PROOF": ClaimFacet.LEGACY_EXPOSURE_PROOF,
    "PIVOT_MITIGATION_PROOF": ClaimFacet.PIVOT_MITIGATION_PROOF,
    "FINANCIAL_DNA_METRIC": ClaimFacet.FINANCIAL_DNA_METRIC,
    "MACRO_SENSITIVITY_PROOF": ClaimFacet.MACRO_SENSITIVITY_PROOF,
}

DEFAULT_THEME_SKETCH_MAP: Dict[str, str] = {
    "thm_robotics": "/illustrations/sketch_robotics.png",
    "thm_precision_engineering": "/illustrations/sketch_precision_engineering.png",
    "thm_ev_components": "/illustrations/sketch_ev_components.png",
    "thm_semiconductor_packaging_esdm": "/illustrations/sketch_semiconductor_osat.png",
    "thm_transformer_grid_bottlenecks": "/illustrations/sketch_grid_transformers.png",
    "thm_datacentre_cooling_power": "/illustrations/sketch_datacentre_power.png",
    "thm_rare_earth_critical_derisking": "/illustrations/sketch_rare_earth_motors.png",
    "thm_china_plus_one": "/illustrations/sketch_china_plus_one.png",
    "thm_falling_crude_oil": "/illustrations/sketch_falling_crude.png",
    "thm_disruption_ai_ev_digital": "/illustrations/sketch_transition_watch.png",
    "thm_negative_wc_pricing_power": "/illustrations/sketch_negative_wc.png",
    "thm_negative_operating_wc": "/illustrations/sketch_negative_wc.png",
    "thm_customers_pay_first": "/illustrations/sketch_negative_wc.png",
    "thm_pricing_power": "/illustrations/sketch_negative_wc.png",
    "thm_railway_modernisation": "/illustrations/sketch_railway_modernisation.png",
    "thm_metro_urban_rail": "/illustrations/sketch_railway_modernisation.png",
}

ALLOWED_SOURCE_LINK_KINDS = frozenset(
    {"DIRECT_PDF", "DIRECT_FILING_PAGE", "IR_DOCUMENTS_ARCHIVE"}
)

ALLOWED_CITATION_MODES = frozenset({"VERIFIED_EXCERPT", "LATTICE_SUMMARY"})

FORBIDDEN_GENERIC_URL_SUBSTRINGS = (
    "/get-quote/equity",
    "/get-quotes",
    "stock-share-price",
    "vertexaisearch",
    "nseindia.in/get-quote",
    "nseindia.com/get-quote",
    "/attachlive/",
)

INDUSTRIAL_ONLY_FINANCIAL_THEMES = frozenset(
    {
        "thm_customers_pay_first",
        "thm_negative_operating_wc",
        "thm_net_cash_businesses",
    }
)

UMBRELLA_TREND_THEMES = frozenset(
    {
        "thm_urbanisation",
        "thm_china_plus_one",
        "thm_holding_companies_investment_groups",
    }
)


def _parse_iso_date(value: Optional[str], fallback: date) -> date:
    if not value:
        return fallback
    raw = str(value).strip()[:10]
    try:
        return date.fromisoformat(raw)
    except ValueError:
        return fallback


def _assert_no_opaque_scores(payload: Any, path: str = "$") -> None:
    if isinstance(payload, dict):
        for k, v in payload.items():
            if k in FORBIDDEN_OPAQUE_SCORE_KEYS:
                raise ValueError(
                    f"Forbidden collapsed opaque score field '{k}' found at {path}.{k}"
                )
            _assert_no_opaque_scores(v, f"{path}.{k}")
    elif isinstance(payload, list):
        for idx, item in enumerate(payload):
            _assert_no_opaque_scores(item, f"{path}[{idx}]")


def _validate_primary_source_url(
    raw_cit: Dict[str, Any],
    *,
    require_direct_source_urls: bool = True,
) -> Tuple[str, Optional[str]]:
    """Enforce exact primary-document URLs and block generic stock-quote pages."""
    cit_id = str(raw_cit.get("citationId") or "<unknown>")
    source_url = str(raw_cit.get("sourceUrl") or "").strip()
    link_kind_raw = raw_cit.get("sourceLinkKind")
    link_kind = str(link_kind_raw).strip() if link_kind_raw else None

    if source_url:
        lower_url = source_url.lower()
        for bad in FORBIDDEN_GENERIC_URL_SUBSTRINGS:
            if bad in lower_url:
                raise ValueError(
                    f"Citation '{cit_id}' links to a forbidden generic quote/proxy URL: {source_url}"
                )
        if not (lower_url.startswith("https://") or lower_url.startswith("http://")):
            raise ValueError(
                f"Citation '{cit_id}' has non-HTTP sourceUrl: {source_url}"
            )
    elif require_direct_source_urls:
        raise ValueError(
            f"Citation '{cit_id}' is missing a verified primary-document sourceUrl."
        )

    if link_kind is not None:
        if link_kind not in ALLOWED_SOURCE_LINK_KINDS:
            raise ValueError(
                f"Citation '{cit_id}' has unsupported sourceLinkKind '{link_kind}'."
            )
    elif require_direct_source_urls:
        raise ValueError(
            f"Citation '{cit_id}' is missing sourceLinkKind ({sorted(ALLOWED_SOURCE_LINK_KINDS)})."
        )

    return (source_url, link_kind)


def _validate_citation_honesty(raw_cit: Dict[str, Any]) -> Tuple[str, bool]:
    """Enforce strict separation between VERIFIED_EXCERPT and LATTICE_SUMMARY."""
    cit_id = str(raw_cit.get("citationId") or "<unknown>")
    mode = str(raw_cit.get("citationMode") or "").strip()
    if mode not in ALLOWED_CITATION_MODES:
        raise ValueError(
            f"Citation '{cit_id}' must declare citationMode in {sorted(ALLOWED_CITATION_MODES)}, got {mode!r}"
        )
    verified_verbatim = raw_cit.get("verifiedVerbatim")
    if mode == "VERIFIED_EXCERPT" and verified_verbatim is not True:
        raise ValueError(
            f"Citation '{cit_id}' declares VERIFIED_EXCERPT without verifiedVerbatim=True"
        )
    if mode == "LATTICE_SUMMARY" and verified_verbatim is not False:
        raise ValueError(
            f"Citation '{cit_id}' declares LATTICE_SUMMARY but verifiedVerbatim={verified_verbatim!r} (must be False)"
        )
    return (mode, bool(verified_verbatim))


def _validate_and_convert_citation(
    raw_cit: Dict[str, Any],
    default_date: date,
    *,
    require_direct_source_urls: bool = True,
) -> Tuple[SelectedCitation, Optional[str], str]:
    verified = bool(raw_cit.get("verifiedInSource", False))
    if not verified:
        raise ValueError(
            f"Unverified citation rejected: {raw_cit.get('citationId', '<unknown>')}"
        )
    quote = str(raw_cit.get("verbatimQuote") or "").strip()
    if not quote:
        raise ValueError(
            f"Citation missing verbatimQuote: {raw_cit.get('citationId', '<unknown>')}"
        )

    source_url, link_kind = _validate_primary_source_url(
        raw_cit, require_direct_source_urls=require_direct_source_urls
    )
    citation_mode, verified_verbatim = _validate_citation_honesty(raw_cit)

    source_type_raw = str(raw_cit.get("sourceType") or "MDA")
    try:
        section_type = SectionType(source_type_raw)
    except ValueError as exc:
        raise ValueError(
            f"Unsupported citation sourceType '{source_type_raw}' on {raw_cit.get('citationId')}"
        ) from exc

    facet_raw = str(raw_cit.get("claimFacet") or "STRATEGIC_PARTNERSHIP_PRODUCT")
    claim_facet = _CLAIM_FACET_MAP.get(facet_raw, ClaimFacet.STRATEGIC_PARTNERSHIP_PRODUCT)
    filing_dt = _parse_iso_date(raw_cit.get("filingDate"), default_date)
    period_end_raw = raw_cit.get("fiscalPeriodEndDate")
    period_end_dt = _parse_iso_date(period_end_raw, filing_dt) if period_end_raw else None

    page_num_raw = raw_cit.get("pageNumber")
    try:
        page_num = int(page_num_raw) if page_num_raw is not None else 1
    except (TypeError, ValueError):
        page_num = 1
    if page_num < 1:
        page_num = 1

    return (
        SelectedCitation(
            span_id=str(raw_cit.get("citationId") or "cit_unknown"),
            doc_id=str(raw_cit.get("citationId") or "doc_unknown"),
            doc_type=source_type_raw,
            section_type=section_type,
            claim_facet=claim_facet,
            fiscal_period=str(
                raw_cit.get("fiscalPeriod")
                or raw_cit.get("documentTitle")
                or "Primary Filing"
            ),
            fiscal_period_end_date=period_end_dt,
            event_effective_date=filing_dt if section_type == SectionType.REG30_MATERIAL_EVENT else None,
            publish_date=filing_dt,
            page_number=page_num,
            source_url=source_url,
            verbatim_quote=quote,
            verified_in_source=True,
            citation_mode=citation_mode,
            verified_verbatim=verified_verbatim,
            short_source_label=raw_cit.get("shortSourceLabel"),
        ),
        link_kind,
        citation_mode,
    )


def _check_citation_non_duplication(
    citations: Sequence[SelectedCitation],
    member_label: str,
) -> None:
    if not (1 <= len(citations) <= 2):
        raise ValueError(
            f"{member_label}: expected 1..2 verified citations, found {len(citations)}"
        )
    if len(citations) == 2:
        q1 = " ".join(citations[0].verbatim_quote.lower().split())
        q2 = " ".join(citations[1].verbatim_quote.lower().split())
        if q1 == q2:
            raise ValueError(
                f"{member_label}: duplicate verbatim citations detected ({citations[0].span_id}, {citations[1].span_id})"
            )


def _validate_member(
    raw_member: Dict[str, Any],
    theme_id: str,
    theme_polarity_raw: str,
    as_of: date,
    expected_status: str,
    *,
    dual_citation_required: bool = False,
    require_direct_source_urls: bool = True,
    link_kind_counts: Optional[Dict[str, int]] = None,
    citation_mode_counts: Optional[Dict[str, int]] = None,
) -> ThemeMembership:
    symbol = str(raw_member["nseSymbol"]).upper()
    isin = str(raw_member["isin"])
    company_name = str(raw_member["companyName"])
    label = f"{theme_id}:{symbol}"

    cls_raw = raw_member.get("classification") or {}
    certainty = EvidenceCertainty(str(cls_raw["evidenceCertainty"]))
    materiality = FinancialMateriality(str(cls_raw["financialMateriality"]))
    maturity = CommercialMaturity(str(cls_raw["commercialMaturity"]))

    raw_citations = raw_member.get("citations") or []
    converted = [
        _validate_and_convert_citation(
            c, as_of, require_direct_source_urls=require_direct_source_urls
        )
        for c in raw_citations
    ]
    citations = tuple(triple[0] for triple in converted)
    if link_kind_counts is not None:
        for _, kind, _ in converted:
            if kind:
                link_kind_counts[kind] = link_kind_counts.get(kind, 0) + 1
    if citation_mode_counts is not None:
        for _, _, mode in converted:
            citation_mode_counts[mode] = citation_mode_counts.get(mode, 0) + 1
    _check_citation_non_duplication(citations, label)

    if expected_status == "ACTIVE":
        if certainty not in (
            EvidenceCertainty.AUDITED_STATUTORY,
            EvidenceCertainty.FILING_DISCLOSED,
            EvidenceCertainty.EARLY_DISCLOSURE,
        ):
            raise ValueError(f"{label}: invalid active evidenceCertainty={certainty.value}")
        if maturity == CommercialMaturity.DIVESTED_WINDING_DOWN:
            raise ValueError(f"{label}: active member cannot have DIVESTED_WINDING_DOWN maturity")
        if materiality == FinancialMateriality.NONE_OR_EXITED:
            raise ValueError(f"{label}: active member cannot have NONE_OR_EXITED materiality")
        if certainty == EvidenceCertainty.AUDITED_STATUTORY:
            if not any(c.section_type in STATUTORY_SECTION_TYPES for c in citations):
                raise ValueError(
                    f"{label}: AUDITED_STATUTORY requires at least 1 audited/statutory filing citation "
                    f"(found {[c.section_type.value for c in citations]})"
                )
        if dual_citation_required:
            roles = {str(c.get("citationRole") or "") for c in raw_citations}
            if not ({"LEGACY_EXPOSURE", "ADAPTATION_PIVOT"} <= roles):
                raise ValueError(
                    f"{label}: Transition Watch member must carry paired LEGACY_EXPOSURE + ADAPTATION_PIVOT citations (found {roles})"
                )
    else:
        if certainty != EvidenceCertainty.EXITED_DIVESTED:
            raise ValueError(f"{label}: exited member must have EXITED_DIVESTED certainty")
        if materiality != FinancialMateriality.NONE_OR_EXITED:
            raise ValueError(f"{label}: exited member must have NONE_OR_EXITED materiality")
        if maturity != CommercialMaturity.DIVESTED_WINDING_DOWN:
            raise ValueError(f"{label}: exited member must have DIVESTED_WINDING_DOWN maturity")

    exit_event = None
    if expected_status == "EXITED_DIVESTED":
        exit_eff = str(raw_member.get("exitEffectiveDate") or as_of.isoformat())
        exit_event = {
            "shock_type": "FULL_THEME_EXIT",
            "exit_effective_date": exit_eff,
            "consideration_inr_cr": None,
            "accounting_note": raw_member.get("archiveBadge"),
            "superseded_doc_ids": (),
            "blocked_publication_lag_doc_ids": (),
        }

    latest_filing = max(c.publish_date for c in citations)
    return ThemeMembership(
        company_isin=isin,
        nse_symbol=symbol,
        company_name=company_name,
        theme_id=theme_id,
        as_of_date=as_of,
        membership_status=expected_status,
        evidence_certainty=certainty,
        financial_materiality=materiality,
        commercial_maturity=maturity,
        role_scope_label=str(
            raw_member.get("economicRole") or raw_member.get("roleSummary") or ""
        ),
        materiality_scope_note=cls_raw.get("materialityScopeNote"),
        context_summary=str(
            raw_member.get("contextualThesis") or raw_member.get("contextThesis") or ""
        ),
        citations=citations,
        active_exit_event=exit_event,
        latest_filing_date=latest_filing,
    )


def _sort_active_members_raw(members: Sequence[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Deterministic transparent ordering: Maturity -> Materiality -> Certainty -> Recency -> Symbol."""

    def _key(m: Dict[str, Any]) -> Tuple[int, int, int, str, str]:
        cls = m["classification"]
        mat = CommercialMaturity(cls["commercialMaturity"]).sort_rank
        fin = FinancialMateriality(cls["financialMateriality"]).sort_rank
        cert = EvidenceCertainty(cls["evidenceCertainty"]).sort_rank
        dates = [str(c.get("filingDate") or "") for c in (m.get("citations") or [])]
        latest = max(dates) if dates else ""
        try:
            recency_key = f"{9999999 - date.fromisoformat(latest[:10]).toordinal():07d}"
        except ValueError:
            recency_key = "9999999"
        return (mat, fin, cert, recency_key, str(m["nseSymbol"]).upper())

    return sorted(members, key=_key)


def _assert_canonical_and_coverage_invariants(
    raw_companies: Sequence[Dict[str, Any]],
    theme_cards: Sequence[Dict[str, Any]],
    *,
    expect_full_nifty500: bool = True,
) -> Dict[str, Any]:
    by_id = {t["themeId"]: t for t in theme_cards}
    company_by_symbol = {str(c["nseSymbol"]).upper(): c for c in raw_companies}

    # 1. Canonical ABB India March 1, 2026 Robotics exit
    rob = by_id.get("thm_robotics")
    if rob is None:
        raise ValueError("Missing required theme: thm_robotics")
    rob_active = {m["nseSymbol"]: m for m in rob["activeMembers"]}
    rob_exited = {m["nseSymbol"]: m for m in rob["exitedOrDivested"]}
    if "ABB" in rob_active:
        raise ValueError("CRITICAL: ABB India must NOT be an active member of thm_robotics!")
    if "ABB" not in rob_exited or rob_exited["ABB"].get("exitEffectiveDate") != "2026-03-01":
        raise ValueError("CRITICAL: ABB India must be archived in thm_robotics with exitEffectiveDate 2026-03-01!")

    # 2. Canonical Sona Comstar Q2 FY27 Robotics & Physical AI order-book upgrade (Rs 900 Cr / 5 programs; ZERO inferred 1,000 Cr)
    sona = rob_active.get("SONACOMS")
    if sona is None:
        raise ValueError("CRITICAL: SONACOMS must be an active member of thm_robotics!")
    if sona["classification"]["commercialMaturity"] != "SCALING_ORDER_BOOK":
        raise ValueError(
            "CRITICAL: SONACOMS in thm_robotics must be SCALING_ORDER_BOOK (Q2 FY27 Rs 900 Cr / 5 programs)!"
        )
    if sona["classification"]["financialMateriality"] != "MINOR":
        raise ValueError(
            "CRITICAL: SONACOMS in thm_robotics must keep MINOR (<5%) materiality on current realized revenue!"
        )
    sona_blob = json.dumps(sona)
    if "1,000 Cr" in sona_blob or "1,004" in sona_blob:
        raise ValueError(
            "CRITICAL: SONACOMS must cite exact disclosed Rs 9 billion / Rs 900 Cr, never inferred Rs 1,000/1,004 Cr!"
        )

    # 3. Siemens -> ENRIN HV Grid Demerger invariant
    grid = by_id.get("thm_transformer_grid_bottlenecks")
    if grid is None:
        raise ValueError("Missing required theme: thm_transformer_grid_bottlenecks")
    grid_active = {m["nseSymbol"] for m in grid["activeMembers"]}
    grid_exited = {m["nseSymbol"] for m in grid["exitedOrDivested"]}
    if "SIEMENS" in grid_active or "SIEMENS" not in grid_exited or "ENRIN" not in grid_active:
        raise ValueError(
            "CRITICAL: thm_transformer_grid_bottlenecks must list ENRIN active and SIEMENS archived exited!"
        )

    # 4. Falling Crude, Gas & Negative WC forensic exclusions
    crude = by_id.get("thm_falling_crude_oil")
    if crude and any(m["nseSymbol"] == "ONGC" for m in crude["activeMembers"]):
        raise ValueError("CRITICAL: Upstream ONGC must NOT appear in thm_falling_crude_oil!")
    gas = by_id.get("thm_gas_pipelines_city_gas")
    if gas and any(m["nseSymbol"] == "SWANCORP" for m in gas["activeMembers"]):
        raise ValueError("CRITICAL: SWANCORP (₹0 Energy segment revenue) must NOT appear in thm_gas_pipelines_city_gas!")
    for wc_id in ("thm_negative_operating_wc", "thm_customers_pay_first", "thm_negative_wc_pricing_power"):
        wc = by_id.get(wc_id)
        if wc and any(m["nseSymbol"] == "TRENT" for m in wc["activeMembers"]):
            raise ValueError(f"CRITICAL: TRENT (+33d FY26 CCC) must NOT appear in {wc_id}!")

    # 5. BOSCHLTD post-split ISIN check
    bosch = company_by_symbol.get("BOSCHLTD")
    if bosch and bosch.get("isin") != "INE323A01034":
        raise ValueError(f"CRITICAL: BOSCHLTD ISIN must be post-split INE323A01034, got {bosch.get('isin')}")

    # 6. Full 500-company NIFTY 500 coverage, Cupid verification, industrial B-theme guard & bidirectional reachability
    forward_themes_by_sym: Dict[str, Set[str]] = {sym: set() for sym in company_by_symbol}
    business_themes_by_sym: Dict[str, Set[str]] = {sym: set() for sym in company_by_symbol}
    empty_live_themes: List[str] = []

    for theme in theme_cards:
        tid = str(theme["themeId"])
        kind = str(theme.get("themeKind") or "BUSINESS_ACTIVITY")
        active = theme.get("activeMembers") or []
        if not active:
            empty_live_themes.append(tid)
        for member in active:
            sym = str(member["nseSymbol"]).upper()
            if sym not in company_by_symbol:
                raise ValueError(f"Theme {tid} references unknown company symbol '{sym}'")
            forward_themes_by_sym[sym].add(tid)
            if kind == "BUSINESS_ACTIVITY":
                business_themes_by_sym[sym].add(tid)
            # Zero financial institutions in industrial cash-cycle/debt B-themes
            if tid in INDUSTRIAL_ONLY_FINANCIAL_THEMES:
                ind = str(company_by_symbol[sym].get("legacyNseIndustry") or "").lower()
                if "financial" in ind or "bank" in ind or "insurance" in ind:
                    raise ValueError(
                        f"CRITICAL: Financial institution {sym} ({ind}) disallowed in industrial B-theme {tid}"
                    )

    if empty_live_themes:
        raise ValueError(f"CRITICAL: Empty LIVE themes detected: {empty_live_themes}")

    # Verify bidirectional forward <-> reverse reachability
    reachability_mismatches: List[str] = []
    missing_business_theme: List[str] = []
    for sym, comp in company_by_symbol.items():
        declared_active = set(comp.get("activeThemeIds") or [])
        actual_active = forward_themes_by_sym[sym]
        if declared_active != actual_active:
            reachability_mismatches.append(
                f"{sym}: company.activeThemeIds={sorted(declared_active)} != actual={sorted(actual_active)}"
            )
        if not business_themes_by_sym[sym]:
            missing_business_theme.append(sym)

    if reachability_mismatches:
        raise ValueError(
            f"Forward/reverse reachability mismatch ({len(reachability_mismatches)}): "
            f"{reachability_mismatches[:5]}"
        )

    if expect_full_nifty500:
        if len(company_by_symbol) != 500:
            raise ValueError(
                f"Expected full 500 official NIFTY 500 companies, found {len(company_by_symbol)}"
            )
        if missing_business_theme:
            raise ValueError(
                f"Expected 100% active BUSINESS_ACTIVITY coverage; missing: {missing_business_theme[:10]}"
            )
        # Verify Cupid exact placement (sexual & reproductive health + diagnostic test kits, NOT diagnostic labs!)
        if "CUPID" not in company_by_symbol:
            raise ValueError("CRITICAL: CUPID missing from 500-company atlas!")
        cupid_themes = business_themes_by_sym["CUPID"]
        if "thm_sexual_reproductive_health" not in cupid_themes:
            raise ValueError("CRITICAL: CUPID must be active in thm_sexual_reproductive_health!")
        if "thm_diagnostic_labs" in cupid_themes:
            raise ValueError("CRITICAL: CUPID makes diagnostic test kits, NOT diagnostic labs!")

    return {
        "total_companies": len(company_by_symbol),
        "active_business_covered": sum(1 for v in business_themes_by_sym.values() if v),
        "live_themes_populated": len(theme_cards) - len(empty_live_themes),
        "bidirectional_reachability_verified": True,
    }


def build_pwa_snapshot(
    repo_root: Path = _DEFAULT_REPO_ROOT,
    sqlite_out: Optional[Path] = None,
    json_out: Optional[Path] = None,
    atlas_source: Optional[Path] = None,
) -> Dict[str, Any]:
    """Validate 500-company atlas, build local SQLite 3.54 DB, and emit PWA snapshot JSON."""
    ontology_dir = repo_root / "packages" / "ontology" / "data"
    archetypes_path = ontology_dir / "archetypes.json"
    atlas_path = atlas_source or (ontology_dir / "nifty500-atlas.json")
    expect_full_500 = atlas_path.name == "nifty500-atlas.json"

    sqlite_path = sqlite_out or (
        repo_root / "services" / "classifier" / "data" / "lattice.sqlite"
    )
    snapshot_path = json_out or (
        repo_root / "apps" / "web" / "public" / "data" / "atlas-snapshot.json"
    )

    atlas_doc = json.loads(atlas_path.read_text(encoding="utf-8"))
    if "archetypes" in atlas_doc and atlas_doc["archetypes"]:
        archetypes_list = atlas_doc["archetypes"]
    else:
        archetypes_doc = json.loads(archetypes_path.read_text(encoding="utf-8"))
        archetypes_list = archetypes_doc.get("archetypes", archetypes_doc)

    # 1. Hard check: ZERO collapsed opaque score fields anywhere in source data
    _assert_no_opaque_scores(atlas_doc, "nifty500_atlas")

    # 2. Hard check: Neutrality lexicon across EVERY Lattice-authored string
    assert_neutral_copy(
        atlas_doc,
        "nifty500_atlas",
        skip_keys=(
            "verbatimQuote",
            "contextBefore",
            "contextAfter",
            "verbatim_quote",
            "context_before",
            "context_after",
        ),
    )

    as_of = _parse_iso_date(atlas_doc.get("asOfDate"), date(2026, 12, 24))
    engine = ClassificationEngine()
    raw_companies = atlas_doc["companies"]
    raw_theme_cards = atlas_doc["themeCards"]

    # 3. Validate canonical forensic invariants, 100% 500-company coverage & bidirectional reachability
    coverage_stats = _assert_canonical_and_coverage_invariants(
        raw_companies, raw_theme_cards, expect_full_nifty500=expect_full_500
    )

    # 4. Build typed CompanyRecords & validate all themes + memberships + citations
    company_records: List[CompanyRecord] = []
    for rc in raw_companies:
        ind = str(rc.get("legacyNseIndustry") or "NIFTY 500")
        company_records.append(
            CompanyRecord(
                isin=str(rc["isin"]),
                nse_symbol=str(rc["nseSymbol"]).upper(),
                company_name=str(rc["companyName"]),
                legal_name=str(rc.get("legalName") or rc["companyName"]),
                nse_industry=ind,
                cap_tier=str(rc.get("capTier") or "LARGE"),
                is_bfsi=("financial" in ind.lower() or "bank" in ind.lower()),
            )
        )

    compiled_themes_json: List[Dict[str, Any]] = []
    rosters: List[VariableThemeRoster] = []
    vc_links: List[ValueChainLink] = []
    seen_edges: Set[Tuple[str, str, str]] = set()
    total_active_memberships = 0
    total_exited_memberships = 0
    link_kind_counts: Dict[str, int] = {
        "DIRECT_PDF": 0,
        "DIRECT_FILING_PAGE": 0,
        "IR_DOCUMENTS_ARCHIVE": 0,
    }
    citation_mode_counts: Dict[str, int] = {
        "VERIFIED_EXCERPT": 0,
        "LATTICE_SUMMARY": 0,
    }

    for raw_theme in raw_theme_cards:
        theme_id = str(raw_theme["themeId"])
        if raw_theme.get("membershipModel") != "VARIABLE_EVIDENCE_DRIVEN":
            raise ValueError(
                f"{theme_id}: membershipModel must be VARIABLE_EVIDENCE_DRIVEN"
            )
        polarity_raw = str(raw_theme.get("polarity") or "BENEFICIARY_TAILWIND")
        polarity_enum = _POLARITY_MAP.get(polarity_raw, ThemePolarity.BENEFICIARY_TAILWIND)
        macro_details = raw_theme.get("macroDetails") or {}
        dual_cit_req = bool(
            macro_details.get("dualCitationRequired")
            or raw_theme.get("archetypeId") == "ARCH_ECONOMIC_DISRUPTION"
        )

        sorted_active_raw = _sort_active_members_raw(raw_theme.get("activeMembers") or [])
        exited_raw = list(raw_theme.get("exitedOrDivested") or [])

        active_members = tuple(
            _validate_member(
                m,
                theme_id,
                polarity_raw,
                as_of,
                "ACTIVE",
                dual_citation_required=dual_cit_req,
                require_direct_source_urls=True,
                link_kind_counts=link_kind_counts,
                citation_mode_counts=citation_mode_counts,
            )
            for m in sorted_active_raw
        )
        exited_members = tuple(
            _validate_member(
                m,
                theme_id,
                polarity_raw,
                as_of,
                "EXITED_DIVESTED",
                require_direct_source_urls=True,
                link_kind_counts=link_kind_counts,
                citation_mode_counts=citation_mode_counts,
            )
            for m in exited_raw
        )

        total_active_memberships += len(active_members)
        total_exited_memberships += len(exited_members)

        grouped_maturity: Dict[str, Tuple[ThemeMembership, ...]] = {}
        for mat_level in (
            CommercialMaturity.AT_SCALE,
            CommercialMaturity.SCALING_ORDER_BOOK,
            CommercialMaturity.PILOT_MOU_RD,
        ):
            bucket = tuple(m for m in active_members if m.commercial_maturity == mat_level)
            if bucket:
                grouped_maturity[mat_level.value] = bucket

        grouped_materiality: Dict[str, Tuple[ThemeMembership, ...]] = {}
        for fin_level in (
            FinancialMateriality.PRIMARY,
            FinancialMateriality.MEANINGFUL,
            FinancialMateriality.UNDISCLOSED_BELOW_THRESHOLD,
            FinancialMateriality.DISCLOSED_NOT_QUANTIFIED,
            FinancialMateriality.MINOR,
        ):
            bucket = tuple(m for m in active_members if m.financial_materiality == fin_level)
            if bucket:
                grouped_materiality[fin_level.value] = bucket

        rosters.append(
            VariableThemeRoster(
                theme_id=theme_id,
                theme_name=str(raw_theme["name"]),
                archetype_id=str(raw_theme["archetypeId"]),
                polarity=polarity_enum,
                as_of_date=as_of,
                active_members=active_members,
                grouped_by_maturity=grouped_maturity,
                grouped_by_materiality=grouped_materiality,
                exited_or_divested=exited_members,
                applied_hypotheses=engine.catalog.all_hypotheses(),
            )
        )

        for idx, edge in enumerate(raw_theme.get("valueChainEdges") or []):
            target_id = str(edge["targetThemeId"])
            edge_type_raw = str(edge.get("edgeType") or "SHARED_CAPABILITY_BRIDGE")
            edge_key = (theme_id, target_id, edge_type_raw)
            if edge_key in seen_edges:
                continue
            seen_edges.add(edge_key)
            vc_links.append(
                ValueChainLink(
                    edge_id=f"vc_{theme_id}_{target_id}_{idx}",
                    source_theme_id=theme_id,
                    target_theme_id=target_id,
                    edge_type=_EDGE_TYPE_MAP.get(
                        edge_type_raw, ValueChainEdgeType.SHARED_CAPABILITY_BRIDGE
                    ),
                    economic_verb=str(edge.get("relationshipVerb") or "connects to"),
                    hypothesis=HypothesisMetadata(
                        rule_id="H-VC-01",
                        parameter_name="value_chain_edge",
                        assumed_value=str(edge.get("strengthTier") or "PRIMARY_LINK"),
                        rationale="Value-chain relationship curated from disclosures; quantitative strength remains an open hypothesis.",
                    ),
                )
            )

        # Also index explicit parent -> subtheme hierarchy edges into SQLite Recursive CTE graph
        for sidx, sub_id in enumerate(raw_theme.get("subthemeIds") or []):
            edge_key = (theme_id, str(sub_id), "ENABLES_DOWNSTREAM")
            if edge_key not in seen_edges:
                seen_edges.add(edge_key)
                vc_links.append(
                    ValueChainLink(
                        edge_id=f"vc_sub_{theme_id}_{sub_id}_{sidx}",
                        source_theme_id=theme_id,
                        target_theme_id=str(sub_id),
                        edge_type=ValueChainEdgeType.ENABLES_DOWNSTREAM,
                        economic_verb="encompasses urban subtheme",
                    )
                )

        compiled_theme = dict(raw_theme)
        compiled_theme["activeMembers"] = sorted_active_raw
        compiled_theme["exitedOrDivested"] = exited_raw
        if (
            compiled_theme.get("illustrationMode") != "typography"
            and not compiled_theme.get("sketchImage")
            and theme_id in DEFAULT_THEME_SKETCH_MAP
        ):
            compiled_theme["sketchImage"] = DEFAULT_THEME_SKETCH_MAP[theme_id]
        compiled_themes_json.append(compiled_theme)

    # Validate cross-sector / across-industries connection integrity, URLs & citation honesty
    raw_cross_sector = atlas_doc.get("crossSectorConnections") or []
    raw_across = atlas_doc.get("acrossIndustries") or raw_cross_sector
    active_syms_by_theme: Dict[str, Set[str]] = {
        str(t["themeId"]): {str(m["nseSymbol"]).upper() for m in (t.get("activeMembers") or [])}
        for t in compiled_themes_json
    }
    seen_conn_cit_ids: Set[str] = set()
    for conn in list(raw_cross_sector) + list(raw_across):
        conn_id = str(conn.get("connectionId") or conn.get("id") or "<unknown>")
        conn_sym = str(conn.get("nseSymbol") or "").upper()
        origin_tid = str(conn.get("originThemeId") or "")
        target_tids = [str(tid) for tid in (conn.get("targetThemeIds") or [])]
        if origin_tid:
            if origin_tid not in active_syms_by_theme:
                raise ValueError(f"Cross-sector card '{conn_id}' references unknown originThemeId '{origin_tid}'")
            if conn_sym and conn_sym not in active_syms_by_theme[origin_tid]:
                raise ValueError(
                    f"Cross-sector card '{conn_id}': {conn_sym} is not an active member of originThemeId '{origin_tid}'"
                )
            if target_tids and not any(tid != origin_tid for tid in target_tids):
                raise ValueError(
                    f"Cross-sector card '{conn_id}': targetThemeIds {target_tids} must include at least one theme distinct from originThemeId '{origin_tid}'"
                )
        for tid in target_tids:
            if tid not in active_syms_by_theme:
                raise ValueError(f"Cross-sector card '{conn_id}' references unknown targetThemeId '{tid}'")
            if conn_sym and conn_sym not in active_syms_by_theme[tid]:
                raise ValueError(
                    f"Cross-sector card '{conn_id}': {conn_sym} is not an active member of targetThemeId '{tid}'"
                )
        conn_cit = conn.get("citation")
        if isinstance(conn_cit, dict):
            cid = str(conn_cit.get("citationId") or id(conn_cit))
            if cid in seen_conn_cit_ids:
                continue
            seen_conn_cit_ids.add(cid)
            _, conn_kind = _validate_primary_source_url(
                conn_cit, require_direct_source_urls=True
            )
            conn_mode, _ = _validate_citation_honesty(conn_cit)
            if conn_kind:
                link_kind_counts[conn_kind] = link_kind_counts.get(conn_kind, 0) + 1
            citation_mode_counts[conn_mode] = citation_mode_counts.get(conn_mode, 0) + 1

    # Guard against forbidden "Positive Working Capital" alias/query regressions (Part III §6)
    wc_check_sections = {
        "financialCharacteristicsCatalog": atlas_doc.get("financialCharacteristicsCatalog") or {},
        "curatedDiscoveryPrompts": atlas_doc.get("curatedDiscoveryPrompts") or [],
        "curatedInquiries": atlas_doc.get("curatedInquiries") or [],
        "homeJuxtapositions": atlas_doc.get("homeJuxtapositions") or [],
        "acrossIndustries": raw_across,
        "crossSectorConnections": raw_cross_sector,
    }
    if "positive working capital" in json.dumps(wc_check_sections).lower():
        raise ValueError(
            "CRITICAL: Forbidden 'Positive Working Capital' alias/query detected in compiled atlas!"
        )

    # 5. Build Local SQLite 3.54 Snapshot (FTS5 + Recursive CTE + Hard NSE MCP Air-Gap)
    sqlite_path.parent.mkdir(parents=True, exist_ok=True)
    for stale in (
        sqlite_path,
        Path(f"{sqlite_path}-wal"),
        Path(f"{sqlite_path}-shm"),
    ):
        if stale.exists():
            stale.unlink()

    with ClassifierSqliteStore(sqlite_path) as store:
        store.upsert_companies(company_records)
        store.upsert_value_chain_edges(vc_links)
        for roster in rosters:
            store.export_roster(roster, company_records)

        # Live SQLite Verification Smoke Tests
        tables = set(store.list_table_names())
        if "secondary_eod_quotes" in tables or "eod_quotes" in tables:
            raise RuntimeError("LEGAL AIR-GAP VIOLATION: price table found in classifier SQLite DB!")

        counts = store.get_variable_roster_counts()
        if len(counts) != len(rosters):
            raise RuntimeError(
                f"SQLite theme count mismatch: expected {len(rosters)}, got {len(counts)}"
            )

        fts_sona = store.search_fts('"Physical AI"', active_only=True)
        if not any(r["nse_symbol"] == "SONACOMS" for r in fts_sona):
            raise RuntimeError("SQLite FTS5 smoke check failed: SONACOMS Physical AI not indexed!")

        fts_abb_exited = store.search_fts('"slump sale"', active_only=False)
        if not any(
            r["nse_symbol"] == "ABB" and r["membership_status"] == "EXITED_DIVESTED"
            for r in fts_abb_exited
        ):
            raise RuntimeError("SQLite FTS5 smoke check failed: ABB archived exit not indexed!")

        fts_cupid: List[Dict[str, Any]] = []
        if expect_full_500:
            fts_cupid = store.search_fts("Cupid", active_only=True)
            if not any(r["nse_symbol"] == "CUPID" for r in fts_cupid):
                raise RuntimeError("SQLite FTS5 smoke check failed: CUPID not indexed!")

        cte_robotics = store.traverse_value_chain("thm_robotics", max_hops=3)
        if len(cte_robotics) < 5:
            raise RuntimeError(
                f"SQLite Recursive CTE smoke check failed: expected multi-hop trails from thm_robotics, got {len(cte_robotics)}"
            )

        cte_urbanisation: List[Dict[str, Any]] = []
        if expect_full_500:
            cte_urbanisation = store.traverse_value_chain("thm_urbanisation", max_hops=2)
            if len(cte_urbanisation) < 12:
                raise RuntimeError(
                    f"SQLite Recursive CTE smoke check failed: expected >=12 subtheme/related hops from thm_urbanisation, got {len(cte_urbanisation)}"
                )

        # Checkpoint & compact WAL into a single self-contained .sqlite snapshot
        store.conn.commit()
        store.conn.isolation_level = None
        store.conn.execute("PRAGMA wal_checkpoint(TRUNCATE);").fetchall()
        mode = store.conn.execute("PRAGMA journal_mode = DELETE;").fetchone()
        if mode and str(mode[0]).lower() != "delete":
            raise RuntimeError(f"Expected DELETE journal mode for static snapshot, got {mode[0]}")

    for sidecar in (Path(f"{sqlite_path}-wal"), Path(f"{sqlite_path}-shm")):
        if sidecar.exists():
            sidecar.unlink()

    # 5b. Validate v2/v3 Knowledge Graph & Page 4/5/6 Supply-Chain Purity invariants
    raw_superthemes = atlas_doc.get("superthemes") or []
    raw_visual_stories = atlas_doc.get("visualStories") or []
    raw_interactive_assemblies = atlas_doc.get("interactiveAssemblies") or []
    raw_char_groups = atlas_doc.get("characteristicGroups") or []
    raw_collection_illustrations = atlas_doc.get("collectionIllustrations") or {}
    raw_legacy_collection_illustrations = atlas_doc.get("legacyCollectionIllustrations") or {}

    generic_edge_verb_count = 0
    role_grouped_theme_count = 0
    purified_supply_chain_edge_count = 0
    economic_sensitivity_count = 0
    adjacent_theme_link_count = 0
    editorial_theme_count = 0
    three_d_theme_count = 0
    typography_theme_count = 0
    single_card_branch_count = 0
    atlas_illustration_path_owners: Dict[str, str] = {}

    valid_theme_ids = {str(t["themeId"]) for t in compiled_themes_json}
    theme_kind_by_id = {
        str(t["themeId"]): str(t.get("themeKind") or "BUSINESS_ACTIVITY")
        for t in compiled_themes_json
    }
    valid_symbols = {str(c["nseSymbol"]).upper() for c in raw_companies}

    for theme in compiled_themes_json:
        tid = str(theme["themeId"])
        tkind = theme_kind_by_id[tid]
        imode = theme.get("illustrationMode")
        if imode == "editorial":
            editorial_theme_count += 1
            t_sketch = str(theme.get("sketchImage") or "").strip()
            if expect_full_500:
                if not t_sketch:
                    raise ValueError(f"Editorial theme {tid} missing non-empty sketchImage")
                if "/illustrations/3d/" in t_sketch:
                    raise ValueError(f"Legacy 3D path disallowed on theme {tid}: {t_sketch}")
                if t_sketch in atlas_illustration_path_owners:
                    raise ValueError(
                        f"Duplicate theme illustration path '{t_sketch}' shared by "
                        f"{atlas_illustration_path_owners[t_sketch]} and theme:{tid}"
                    )
                atlas_illustration_path_owners[t_sketch] = f"theme:{tid}"
        elif imode == "3d":
            three_d_theme_count += 1
        elif imode == "typography":
            typography_theme_count += 1
            if theme.get("sketchImage") is not None:
                raise ValueError(f"Typography theme {tid} must have sketchImage=None")

        if theme.get("roleGroups"):
            role_grouped_theme_count += 1
            valid_rg_ids = {str(rg["id"]) for rg in theme["roleGroups"]}
            for m in theme.get("activeMembers") or []:
                rg_id = m.get("roleGroupId")
                if rg_id is not None and str(rg_id) not in valid_rg_ids:
                    raise ValueError(
                        f"Theme {tid} member {m['nseSymbol']} references unknown roleGroupId '{rg_id}'"
                    )

        for edge in theme.get("valueChainEdges") or []:
            purified_supply_chain_edge_count += 1
            target_id = str(edge.get("targetThemeId") or "")
            verb = str(edge.get("relationshipVerb") or "")
            desc = str(edge.get("description") or "")
            if "connects operationally" in verb.lower() or "connects operationally" in desc.lower():
                generic_edge_verb_count += 1
            et = str(edge.get("edgeType") or "")
            if et in ("ACTUAL_SUPPLIER", "ACTUAL_CUSTOMER") and edge.get("verifiedByFiling") is not True:
                raise ValueError(
                    f"Theme {tid} -> {target_id}: {et} requires verifiedByFiling=True"
                )
            if expect_full_500:
                if tkind != "BUSINESS_ACTIVITY" or theme_kind_by_id.get(target_id) != "BUSINESS_ACTIVITY":
                    raise ValueError(
                        f"Page 4 Supply-Chain Purity Violation: non-BUSINESS_ACTIVITY edge {tid} -> {target_id}"
                    )
                if tid in UMBRELLA_TREND_THEMES or target_id in UMBRELLA_TREND_THEMES:
                    raise ValueError(
                        f"Page 4 Supply-Chain Purity Violation: umbrella trend edge {tid} -> {target_id}"
                    )
                if et not in ("INDUSTRY_DEPENDENCY", "ENABLES_DOWNSTREAM", "ACTUAL_SUPPLIER", "ACTUAL_CUSTOMER"):
                    raise ValueError(
                        f"Page 4 Supply-Chain Purity Violation: non-supply edgeType '{et}' on {tid} -> {target_id}"
                    )

        for sens in theme.get("economicSensitivities") or []:
            economic_sensitivity_count += 1
            st_id = sens.get("themeId")
            if st_id and st_id not in valid_theme_ids:
                raise ValueError(f"Theme {tid} economicSensitivity references unknown theme '{st_id}'")

        for adj in theme.get("adjacentThemes") or []:
            adjacent_theme_link_count += 1
            at_id = adj.get("targetThemeId")
            if at_id not in valid_theme_ids:
                raise ValueError(f"Theme {tid} adjacentThemes references unknown theme '{at_id}'")

    if expect_full_500 and generic_edge_verb_count > 0:
        raise ValueError(
            f"CRITICAL: Found {generic_edge_verb_count} generic 'Connects operationally with...' edges in atlas!"
        )

    if expect_full_500 and raw_superthemes:
        if len(raw_superthemes) != 12:
            raise ValueError(f"Expected 12 superthemes, found {len(raw_superthemes)}")
        seen_primary_themes: Set[str] = set()
        for sup in raw_superthemes:
            if sup.get("presentationMode") not in ("spatial_scene", "independent_collection"):
                raise ValueError(f"Supertheme {sup['id']} missing valid presentationMode")
            s_hero = str(sup.get("heroIllustration") or "").strip()
            if not s_hero or "/illustrations/3d/" in s_hero:
                raise ValueError(f"Supertheme {sup['id']} invalid heroIllustration: {s_hero!r}")
            if s_hero in atlas_illustration_path_owners:
                raise ValueError(
                    f"Duplicate supertheme illustration path '{s_hero}' shared by "
                    f"{atlas_illustration_path_owners[s_hero]} and supertheme:{sup['id']}"
                )
            atlas_illustration_path_owners[s_hero] = f"supertheme:{sup['id']}"
            for br in sup.get("branches") or []:
                if len(br.get("themeIds") or []) < 2:
                    single_card_branch_count += 1
                    raise ValueError(
                        f"Single-card redundant branch disallowed: {sup['id']}.{br['id']}"
                    )
                for tid in br.get("primaryThemeIds") or []:
                    if tid not in valid_theme_ids:
                        raise ValueError(f"Supertheme {sup['id']} references unknown primary theme '{tid}'")
                    if tid in seen_primary_themes:
                        raise ValueError(f"Duplicate primary supertheme assignment for '{tid}'")
                    seen_primary_themes.add(tid)
                for tid in br.get("themeIds") or []:
                    if tid not in valid_theme_ids:
                        raise ValueError(f"Supertheme {sup['id']} branch references unknown theme '{tid}'")
            for hs in sup.get("hotspots") or []:
                if hs.get("targetThemeId") and hs["targetThemeId"] not in valid_theme_ids:
                    raise ValueError(f"Supertheme {sup['id']} hotspot references unknown theme '{hs['targetThemeId']}'")
                for sym in hs.get("companySymbols") or []:
                    if str(sym).upper() not in valid_symbols:
                        raise ValueError(f"Supertheme {sup['id']} hotspot references unknown symbol '{sym}'")
        business_ids = {
            str(t["themeId"])
            for t in compiled_themes_json
            if str(t.get("themeKind")) == "BUSINESS_ACTIVITY"
        }
        if seen_primary_themes != business_ids:
            missing_b = sorted(business_ids - seen_primary_themes)
            extra_b = sorted(seen_primary_themes - business_ids)
            raise ValueError(
                f"Supertheme primary business theme coverage mismatch: missing={missing_b}, extra={extra_b}"
            )

    for story in raw_visual_stories:
        for node in story.get("nodes") or []:
            if node.get("linkedThemeId") and node["linkedThemeId"] not in valid_theme_ids:
                raise ValueError(
                    f"VisualStory {story.get('storyId')} node {node.get('id')} unknown theme '{node['linkedThemeId']}'"
                )
            for sym in node.get("companySymbols") or []:
                if str(sym).upper() not in valid_symbols:
                    raise ValueError(
                        f"VisualStory {story.get('storyId')} node {node.get('id')} unknown symbol '{sym}'"
                    )

    for asm in raw_interactive_assemblies:
        aid = asm.get("assemblyId")
        imode = asm.get("interactionMode") or "cad_layers"
        if imode not in ("cad_layers", "hotspots"):
            raise ValueError(f"InteractiveAssembly {aid} invalid interactionMode '{imode}'")
        if asm.get("themeId") not in valid_theme_ids:
            raise ValueError(f"InteractiveAssembly {aid} unknown themeId '{asm.get('themeId')}'")
        for part in asm.get("parts") or []:
            if part.get("linkedThemeId") and part["linkedThemeId"] not in valid_theme_ids:
                raise ValueError(f"InteractiveAssembly {aid}.{part.get('id')} unknown linkedThemeId '{part['linkedThemeId']}'")
            for sym_list_key in ("companySymbols", "demonstratedCompanySymbols", "adjacentCompanySymbols"):
                for sym in part.get(sym_list_key) or []:
                    if str(sym).upper() not in valid_symbols:
                        raise ValueError(
                            f"InteractiveAssembly {aid}.{part.get('id')}.{sym_list_key} unknown symbol '{sym}'"
                        )
        for sp in asm.get("separatePaths") or []:
            if sp.get("targetThemeId") not in valid_theme_ids:
                raise ValueError(f"InteractiveAssembly {aid}.{sp.get('id')} unknown targetThemeId '{sp.get('targetThemeId')}'")
            for sym in sp.get("companySymbols") or []:
                if str(sym).upper() not in valid_symbols:
                    raise ValueError(f"InteractiveAssembly {aid}.{sp.get('id')} unknown symbol '{sym}'")

    # 5c. Ingest & rigorously validate structured-financials.json (§8 Financial Accuracy First)
    structured_fin_path = ontology_dir / "structured-financials.json"
    structured_fin_companies: Dict[str, Any] = {}
    structured_fin_item_count = 0
    if structured_fin_path.exists():
        sf_doc = json.loads(structured_fin_path.read_text(encoding="utf-8"))
        assert_neutral_copy(sf_doc, "structured_financials")
        _assert_no_opaque_scores(sf_doc, "structured_financials")
        raw_sf_map = sf_doc.get("companies") or {}
        for sym_raw, entry in raw_sf_map.items():
            sym_up = str(sym_raw).upper()
            if expect_full_500 and sym_up not in valid_symbols:
                raise ValueError(f"structured-financials.json references unknown company '{sym_up}'")
            # Hard validation on every compositionCharts group: strictly single denominator, period, scope, no overlaps, <=105%
            for chart in entry.get("compositionCharts") or []:
                segs = chart.get("segments") or []
                if len(segs) < 2:
                    raise ValueError(
                        f"structured-financials.json {sym_up} compositionChart '{chart.get('groupTitle')}' needs >=2 segments"
                    )
                denoms = {str(s.get("denominator") or "").strip().lower() for s in segs}
                periods = {str(s.get("period") or "").strip().lower() for s in segs}
                scopes = {str(s.get("scope") or "").strip().lower() for s in segs}
                if len(denoms) != 1 or len(periods) != 1 or len(scopes) != 1:
                    raise ValueError(
                        f"PROHIBITED MIXED DENOMINATOR/PERIOD/SCOPE in {sym_up} compositionChart '{chart.get('groupTitle')}': "
                        f"denoms={denoms}, periods={periods}, scopes={scopes}"
                    )
                if any(str(s.get("unit") or "").strip() != "%" for s in segs):
                    raise ValueError(
                        f"PROHIBITED NON-% UNIT in {sym_up} compositionChart '{chart.get('groupTitle')}'"
                    )
                if any(bool(s.get("overlapsWithOthers")) for s in segs):
                    raise ValueError(
                        f"PROHIBITED OVERLAPPING SEGMENTS in {sym_up} compositionChart '{chart.get('groupTitle')}'"
                    )
                total_pct = sum(float(s.get("value") or 0) for s in segs)
                if total_pct > 105.0:
                    raise ValueError(
                        f"PROHIBITED >105% COMPOSITION SUM ({total_pct:.1f}%) in {sym_up} '{chart.get('groupTitle')}'"
                    )
            structured_fin_companies[sym_up] = entry
            structured_fin_item_count += len(entry.get("items") or [])

    compiled_companies_json: List[Dict[str, Any]] = []
    hero_insight_company_count = 0
    profile_illus_bespoke = 0
    profile_illus_matched = 0
    profile_illus_omitted = 0
    for rc in raw_companies:
        c_copy = dict(rc)
        sym_up = str(c_copy["nseSymbol"]).upper()
        p_illus = c_copy.get("profileIllustration")
        if p_illus is None:
            profile_illus_omitted += 1
        elif "/illustrations/editorial/co_" in str(p_illus):
            profile_illus_bespoke += 1
        else:
            profile_illus_matched += 1
        if sym_up in structured_fin_companies:
            sf_entry = structured_fin_companies[sym_up]
            c_copy["financialDisclosures"] = sf_entry
            if sf_entry.get("heroInsight") is not None:
                c_copy["heroInsight"] = sf_entry["heroInsight"]
                hero_insight_company_count += 1
            if sf_entry.get("archetype") is not None:
                c_copy["archetype"] = sf_entry["archetype"]
        compiled_companies_json.append(c_copy)

    # 6. Export Complete Static Phase-5 / Redesign v2+v4 PWA Snapshot (`apps/web/public/data/atlas-snapshot.json`)
    generated_at_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    atlas_snapshot: Dict[str, Any] = {
        "schemaVersion": str(atlas_doc.get("schemaVersion") or "4.0.0"),
        "redesignVersion": str(atlas_doc.get("redesignVersion") or "2.0.0"),
        "universe": str(atlas_doc.get("universe") or "NIFTY_500_INDIA"),
        "asOfDate": as_of.isoformat(),
        "generatedAtIso": generated_at_iso,
        "auditSource": str(atlas_doc.get("auditSource") or ""),
        "rosterMeta": atlas_doc.get("rosterMeta"),
        "compilerVerification": {
            "engine": "services/classifier (Python 3.9+ stdlib + SQLite 3.54)",
            "themeCount": len(compiled_themes_json),
            "familyCount": len(atlas_doc.get("families") or []),
            "superthemeCount": len(raw_superthemes),
            "visualStoryCount": len(raw_visual_stories),
            "interactiveAssemblyCount": len(raw_interactive_assemblies),
            "characteristicGroupCount": len(raw_char_groups),
            "roleGroupedThemeCount": role_grouped_theme_count,
            "genericEdgeVerbCount": generic_edge_verb_count,
            "purifiedSupplyChainEdgeCount": purified_supply_chain_edge_count,
            "economicSensitivityCount": economic_sensitivity_count,
            "adjacentThemeLinkCount": adjacent_theme_link_count,
            "editorialThemeCount": editorial_theme_count,
            "threeDThemeCount": three_d_theme_count,
            "typographyThemeCount": typography_theme_count,
            "uniqueAtlasIllustrationPathCount": len(atlas_illustration_path_owners),
            "singleCardBranchCount": single_card_branch_count,
            "structuredFinancialCompanyCount": len(structured_fin_companies),
            "structuredFinancialItemCount": structured_fin_item_count,
            "heroInsightCompanyCount": hero_insight_company_count,
            "profileIllustrationBespokeCount": profile_illus_bespoke,
            "profileIllustrationMatchedCount": profile_illus_matched,
            "profileIllustrationOmittedCount": profile_illus_omitted,
            "companyCount": len(compiled_companies_json),
            "activeBusinessCoveredCount": coverage_stats["active_business_covered"],
            "activeMembershipCount": total_active_memberships,
            "exitedMembershipCount": total_exited_memberships,
            "valueChainEdgeCount": len(vc_links),
            "verifiedExcerptCount": citation_mode_counts["VERIFIED_EXCERPT"],
            "latticeSummaryCount": citation_mode_counts["LATTICE_SUMMARY"],
            "directPdfCitationCount": link_kind_counts["DIRECT_PDF"],
            "directFilingPageCitationCount": link_kind_counts["DIRECT_FILING_PAGE"],
            "irArchiveCitationCount": link_kind_counts["IR_DOCUMENTS_ARCHIVE"],
            "genericQuotePageCount": 0,
            "bidirectionalReachabilityVerified": coverage_stats["bidirectional_reachability_verified"],
            "opaqueScoreCheck": "PASSED_ZERO_OPAQUE_SCORES",
            "lexiconGuard": "PASSED_ZERO_VIOLATIONS",
            "nseMcpAirGap": "ENFORCED_ZERO_PRICE_TABLES",
            "sqliteFts5Verified": True,
            "sqliteRecursiveCteVerified": True,
        },
        "archetypes": archetypes_list,
        "families": atlas_doc.get("families") or [],
        "heroIllustration": atlas_doc.get("heroIllustration") or "/illustrations/editorial/hero_indian_economy.png",
        "heroIllustrationAlt": atlas_doc.get("heroIllustrationAlt") or "",
        "superthemes": raw_superthemes,
        "characteristicGroups": raw_char_groups,
        "collectionIllustrations": raw_collection_illustrations,
        "legacyCollectionIllustrations": raw_legacy_collection_illustrations,
        "visualStories": raw_visual_stories,
        "interactiveAssemblies": raw_interactive_assemblies,
        "themes": compiled_themes_json,
        "companies": compiled_companies_json,
        "moneyFlowJourneys": atlas_doc.get("moneyFlowJourneys") or [],
        "curatedHomepageThemeIds": atlas_doc.get("curatedHomepageThemeIds") or [],
        "curatedDiscoveryPrompts": atlas_doc.get("curatedDiscoveryPrompts") or [],
        "curatedInquiries": atlas_doc.get("curatedInquiries") or [],
        "homeJuxtapositions": atlas_doc.get("homeJuxtapositions") or [],
        "acrossIndustries": raw_across,
        "crossSectorConnections": raw_cross_sector,
        "deprecatedThemeRedirects": atlas_doc.get("deprecatedThemeRedirects") or {},
        "knownOutsideUniverse": atlas_doc.get("knownOutsideUniverse") or [],
        "financialCharacteristicsCatalog": atlas_doc.get("financialCharacteristicsCatalog") or {},
        "pendingThemes": atlas_doc.get("pendingThemes") or [],
        "rejectedThemes": atlas_doc.get("rejectedThemes") or [],
    }

    _assert_no_opaque_scores(atlas_snapshot, "atlas_snapshot")
    assert_neutral_copy(
        atlas_snapshot,
        "atlas_snapshot",
        skip_keys=(
            "verbatimQuote",
            "contextBefore",
            "contextAfter",
            "verbatim_quote",
            "context_before",
            "context_after",
        ),
    )

    snapshot_path.parent.mkdir(parents=True, exist_ok=True)
    snapshot_path.write_text(
        json.dumps(atlas_snapshot, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )

    return {
        "sqlite_path": str(sqlite_path),
        "snapshot_path": str(snapshot_path),
        "theme_count": len(compiled_themes_json),
        "family_count": len(atlas_snapshot["families"]),
        "company_count": len(raw_companies),
        "active_business_covered": coverage_stats["active_business_covered"],
        "active_memberships": total_active_memberships,
        "exited_memberships": total_exited_memberships,
        "value_chain_edges": len(vc_links),
        "verified_excerpt_citations": citation_mode_counts["VERIFIED_EXCERPT"],
        "lattice_summary_citations": citation_mode_counts["LATTICE_SUMMARY"],
        "direct_pdf_citations": link_kind_counts["DIRECT_PDF"],
        "direct_filing_page_citations": link_kind_counts["DIRECT_FILING_PAGE"],
        "ir_archive_citations": link_kind_counts["IR_DOCUMENTS_ARCHIVE"],
        "home_juxtapositions": len(atlas_snapshot["homeJuxtapositions"]),
        "money_flow_journeys": len(atlas_snapshot["moneyFlowJourneys"]),
        "fts_sona_hits": len(fts_sona),
        "fts_cupid_hits": len(fts_cupid),
        "cte_robotics_hops": len(cte_robotics),
        "cte_urbanisation_hops": len(cte_urbanisation),
    }


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Compile verified 500-company Lattice SQLite 3.54 DB and Stage-1 PWA atlas-snapshot.json"
    )
    parser.add_argument(
        "--repo-root",
        type=Path,
        default=_DEFAULT_REPO_ROOT,
        help="Path to the Lattice monorepo root.",
    )
    parser.add_argument(
        "--source",
        type=Path,
        default=None,
        help="Optional override input atlas JSON (default: packages/ontology/data/nifty500-atlas.json).",
    )
    parser.add_argument(
        "--sqlite-out",
        type=Path,
        default=None,
        help="Output SQLite database path (default: services/classifier/data/lattice.sqlite).",
    )
    parser.add_argument(
        "--json-out",
        type=Path,
        default=None,
        help="Output static PWA snapshot path (default: apps/web/public/data/atlas-snapshot.json).",
    )
    args = parser.parse_args(argv)
    summary = build_pwa_snapshot(
        repo_root=args.repo_root,
        sqlite_out=args.sqlite_out,
        json_out=args.json_out,
        atlas_source=args.source,
    )
    print(json.dumps(summary, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
