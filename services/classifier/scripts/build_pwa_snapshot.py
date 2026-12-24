#!/usr/bin/env python3
"""Lattice Local-First PWA Snapshot Compiler & SQLite 3.54 Builder.

Ingests verified NSE 500 ontology data (`packages/ontology/data/{archetypes,themes,launch-dataset}.json`),
validates EVERY theme, company, 3-axis classification, citation, canonical forensic
invariant, and editorial string through Lattice's Python 3.9+ stdlib classifier
and neutrality guard, compiles a local SQLite 3.54 database with FTS5 + Recursive
CTE traversal (`services/classifier/data/lattice.sqlite`), and writes the static
PWA bundle (`apps/web/public/data/atlas-snapshot.json`).

Zero paid APIs. Zero Docker. Hard legal air-gap from NSE MCP EOD price data.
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
    "thm_railway_modernisation": "/illustrations/sketch_railway_modernisation.png",
}

ALLOWED_SOURCE_LINK_KINDS = frozenset(
    {"DIRECT_PDF", "DIRECT_FILING_PAGE", "IR_DOCUMENTS_ARCHIVE"}
)

FORBIDDEN_GENERIC_URL_SUBSTRINGS = (
    "/get-quote/equity",
    "/get-quotes",
    "stock-share-price",
    "vertexaisearch",
    "nseindia.in/get-quote",
    "nseindia.com/get-quote",
)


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


def _validate_and_convert_citation(
    raw_cit: Dict[str, Any],
    default_date: date,
    *,
    require_direct_source_urls: bool = True,
) -> Tuple[SelectedCitation, Optional[str]]:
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

    return (
        SelectedCitation(
            span_id=str(raw_cit.get("citationId") or "cit_unknown"),
            doc_id=str(raw_cit.get("citationId") or "doc_unknown"),
            doc_type=source_type_raw,
            section_type=section_type,
            claim_facet=claim_facet,
            fiscal_period=str(raw_cit.get("documentTitle") or "Primary Filing"),
            fiscal_period_end_date=period_end_dt,
            event_effective_date=filing_dt if section_type == SectionType.REG30_MATERIAL_EVENT else None,
            publish_date=filing_dt,
            page_number=1,
            source_url=source_url,
            verbatim_quote=quote,
            verified_in_source=True,
        ),
        link_kind,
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
    require_direct_source_urls: bool = True,
    link_kind_counts: Optional[Dict[str, int]] = None,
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
    citations = tuple(pair[0] for pair in converted)
    if link_kind_counts is not None:
        for _, kind in converted:
            if kind:
                link_kind_counts[kind] = link_kind_counts.get(kind, 0) + 1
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
        if theme_polarity_raw == "DISRUPTION_HEADWIND":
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
        # Invert ISO date string lex order by negating ordinal for descending recency
        try:
            recency_key = f"{9999999 - date.fromisoformat(latest[:10]).toordinal():07d}"
        except ValueError:
            recency_key = "9999999"
        return (mat, fin, cert, recency_key, str(m["nseSymbol"]).upper())

    return sorted(members, key=_key)


def _assert_canonical_forensic_invariants(theme_cards: Sequence[Dict[str, Any]]) -> None:
    by_id = {t["themeId"]: t for t in theme_cards}

    # 1. Canonical ABB India March 1, 2026 Robotics exit
    rob = by_id.get("thm_robotics")
    if rob is None:
        raise ValueError("Missing required launch theme: thm_robotics")
    rob_active = {m["nseSymbol"]: m for m in rob["activeMembers"]}
    rob_exited = {m["nseSymbol"]: m for m in rob["exitedOrDivested"]}
    if "ABB" in rob_active:
        raise ValueError("CRITICAL: ABB India must NOT be an active member of thm_robotics!")
    if "ABB" not in rob_exited or rob_exited["ABB"].get("exitEffectiveDate") != "2026-03-01":
        raise ValueError("CRITICAL: ABB India must be archived in thm_robotics with exitEffectiveDate 2026-03-01!")

    # 2. Canonical Sona Comstar Q2 FY27 Robotics & Physical AI order-book upgrade
    sona = rob_active.get("SONACOMS")
    if sona is None:
        raise ValueError("CRITICAL: SONACOMS must be an active member of thm_robotics!")
    if sona["classification"]["commercialMaturity"] != "SCALING_ORDER_BOOK":
        raise ValueError(
            "CRITICAL: SONACOMS in thm_robotics must be upgraded to SCALING_ORDER_BOOK (Q2 FY27 ~4% order book)!"
        )
    if sona["classification"]["financialMateriality"] != "MINOR":
        raise ValueError(
            "CRITICAL: SONACOMS in thm_robotics must keep MINOR (<5%) materiality on current realized revenue!"
        )

    # 3. Siemens -> ENRIN HV Grid Demerger invariant
    grid = by_id.get("thm_transformer_grid_bottlenecks")
    if grid is None:
        raise ValueError("Missing required launch theme: thm_transformer_grid_bottlenecks")
    grid_active = {m["nseSymbol"] for m in grid["activeMembers"]}
    grid_exited = {m["nseSymbol"] for m in grid["exitedOrDivested"]}
    if "SIEMENS" in grid_active or "SIEMENS" not in grid_exited or "ENRIN" not in grid_active:
        raise ValueError(
            "CRITICAL: thm_transformer_grid_bottlenecks must list ENRIN active and SIEMENS archived exited!"
        )

    # 4. Negative WC & Falling Crude forensic exclusions
    wc = by_id.get("thm_negative_wc_pricing_power")
    if wc and any(m["nseSymbol"] == "TRENT" for m in wc["activeMembers"]):
        raise ValueError("CRITICAL: TRENT (+33d FY26 CCC) must NOT appear in thm_negative_wc_pricing_power!")
    crude = by_id.get("thm_falling_crude_oil")
    if crude and any(m["nseSymbol"] == "ONGC" for m in crude["activeMembers"]):
        raise ValueError("CRITICAL: Upstream ONGC must NOT appear in thm_falling_crude_oil!")


def build_pwa_snapshot(
    repo_root: Path = _DEFAULT_REPO_ROOT,
    sqlite_out: Optional[Path] = None,
    json_out: Optional[Path] = None,
) -> Dict[str, Any]:
    """Validate launch ontology, build local SQLite 3.54 DB, and emit PWA snapshot JSON."""
    ontology_dir = repo_root / "packages" / "ontology" / "data"
    archetypes_path = ontology_dir / "archetypes.json"
    themes_path = ontology_dir / "themes.json"
    launch_path = ontology_dir / "launch-dataset.json"

    sqlite_path = sqlite_out or (
        repo_root / "services" / "classifier" / "data" / "lattice.sqlite"
    )
    snapshot_path = json_out or (
        repo_root / "apps" / "web" / "public" / "data" / "atlas-snapshot.json"
    )

    archetypes_doc = json.loads(archetypes_path.read_text(encoding="utf-8"))
    themes_doc = json.loads(themes_path.read_text(encoding="utf-8"))
    launch_doc = json.loads(launch_path.read_text(encoding="utf-8"))

    # 1. Hard check: ZERO collapsed opaque score fields anywhere in source data
    _assert_no_opaque_scores(launch_doc, "launch_dataset")

    # 2. Hard check: Neutrality lexicon across EVERY Lattice-authored string
    #    (skipping exact primary-filing verbatim quotes so source quotes stay literal)
    assert_neutral_copy(
        launch_doc,
        "launch_dataset",
        skip_keys=(
            "verbatimQuote",
            "contextBefore",
            "contextAfter",
            "verbatim_quote",
            "context_before",
            "context_after",
        ),
    )

    as_of = _parse_iso_date(launch_doc.get("asOfDate"), date(2026, 12, 24))
    engine = ClassificationEngine()
    archetypes_list = archetypes_doc.get("archetypes", archetypes_doc)
    raw_companies = launch_doc["companies"]
    raw_theme_cards = launch_doc["themeCards"]

    # 3. Validate canonical forensic invariants (ABB exit, SONACOMS Q2 FY27, ENRIN, TRENT, ONGC)
    _assert_canonical_forensic_invariants(raw_theme_cards)

    # 4. Build typed CompanyRecords & validate all 12 themes + memberships + citations
    company_records: List[CompanyRecord] = []
    company_by_symbol: Dict[str, CompanyRecord] = {}
    for rc in raw_companies:
        rec = CompanyRecord(
            isin=str(rc["isin"]),
            nse_symbol=str(rc["nseSymbol"]).upper(),
            company_name=str(rc["companyName"]),
            legal_name=str(rc.get("legalName") or rc["companyName"]),
            nse_industry=str(rc.get("legacyNseIndustry") or "NSE 500"),
            cap_tier=str(rc.get("capTier") or "LARGE"),
        )
        company_records.append(rec)
        company_by_symbol[rec.nse_symbol] = rec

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

    for raw_theme in raw_theme_cards:
        theme_id = str(raw_theme["themeId"])
        if raw_theme.get("membershipModel") != "VARIABLE_EVIDENCE_DRIVEN":
            raise ValueError(
                f"{theme_id}: membershipModel must be VARIABLE_EVIDENCE_DRIVEN"
            )
        polarity_raw = str(raw_theme.get("polarity") or "BENEFICIARY_TAILWIND")
        polarity_enum = _POLARITY_MAP.get(polarity_raw, ThemePolarity.BENEFICIARY_TAILWIND)

        sorted_active_raw = _sort_active_members_raw(raw_theme.get("activeMembers") or [])
        exited_raw = list(raw_theme.get("exitedOrDivested") or [])

        active_members = tuple(
            _validate_member(
                m,
                theme_id,
                polarity_raw,
                as_of,
                "ACTIVE",
                require_direct_source_urls=True,
                link_kind_counts=link_kind_counts,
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
                        rationale="Value-chain relationship verified from curated disclosures; broad NSE 500 generalization remains an open hypothesis.",
                    ),
                )
            )

        compiled_theme = dict(raw_theme)
        compiled_theme["activeMembers"] = sorted_active_raw
        compiled_theme["exitedOrDivested"] = exited_raw
        if not compiled_theme.get("sketchImage") and theme_id in DEFAULT_THEME_SKETCH_MAP:
            compiled_theme["sketchImage"] = DEFAULT_THEME_SKETCH_MAP[theme_id]
        if "excludedCandidatesAudit" in raw_theme:
            compiled_theme["excludedCandidatesAudit"] = list(
                raw_theme.get("excludedCandidatesAudit") or []
            )
        compiled_themes_json.append(compiled_theme)

    # Also add full 30-theme ontology value-chain edges into SQLite for rich multi-hop CTEs
    for full_theme in themes_doc.get("themes", []):
        src_id = str(full_theme["themeId"])
        for idx, edge in enumerate(full_theme.get("valueChainEdges") or []):
            tgt_id = str(edge["targetThemeId"])
            edge_type_raw = str(edge.get("edgeType") or "SHARED_CAPABILITY_BRIDGE")
            edge_key = (src_id, tgt_id, edge_type_raw)
            if edge_key in seen_edges:
                continue
            seen_edges.add(edge_key)
            vc_links.append(
                ValueChainLink(
                    edge_id=f"vc_ont_{src_id}_{tgt_id}_{idx}",
                    source_theme_id=src_id,
                    target_theme_id=tgt_id,
                    edge_type=_EDGE_TYPE_MAP.get(
                        edge_type_raw, ValueChainEdgeType.SHARED_CAPABILITY_BRIDGE
                    ),
                    economic_verb=str(edge.get("relationshipVerb") or "connects to"),
                )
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

        cte_trail = store.traverse_value_chain("thm_robotics", max_hops=3)
        if len(cte_trail) < 5:
            raise RuntimeError(
                f"SQLite Recursive CTE smoke check failed: expected multi-hop trails from thm_robotics, got {len(cte_trail)}"
            )

        # Checkpoint & compact WAL into a single self-contained .sqlite snapshot (no stray -wal/-shm files)
        store.conn.commit()
        store.conn.isolation_level = None
        store.conn.execute("PRAGMA wal_checkpoint(TRUNCATE);").fetchall()
        mode = store.conn.execute("PRAGMA journal_mode = DELETE;").fetchone()
        if mode and str(mode[0]).lower() != "delete":
            raise RuntimeError(f"Expected DELETE journal mode for static snapshot, got {mode[0]}")

    # Connection is closed in DELETE journal mode; remove any lingering empty macOS WAL/SHM sidecars
    for sidecar in (Path(f"{sqlite_path}-wal"), Path(f"{sqlite_path}-shm")):
        if sidecar.exists():
            sidecar.unlink()

    # Validate cross-sector connection citations for primary-document URL compliance too
    raw_cross_sector = launch_doc.get("crossSectorConnections") or []
    for conn in raw_cross_sector:
        conn_cit = conn.get("citation")
        if isinstance(conn_cit, dict):
            _, conn_kind = _validate_primary_source_url(
                conn_cit, require_direct_source_urls=True
            )
            if conn_kind:
                link_kind_counts[conn_kind] = link_kind_counts.get(conn_kind, 0) + 1

    # 6. Export Clean Static PWA Snapshot (`apps/web/public/data/atlas-snapshot.json`)
    generated_at_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    atlas_snapshot: Dict[str, Any] = {
        "schemaVersion": str(launch_doc.get("schemaVersion") or "3.1.0"),
        "universe": str(launch_doc.get("universe") or "NIFTY_500_INDIA"),
        "asOfDate": as_of.isoformat(),
        "generatedAtIso": generated_at_iso,
        "auditSource": str(launch_doc.get("auditSource") or ""),
        "compilerVerification": {
            "engine": "services/classifier (Python 3.9+ stdlib + SQLite 3.54)",
            "themeCount": len(compiled_themes_json),
            "companyCount": len(raw_companies),
            "activeMembershipCount": total_active_memberships,
            "exitedMembershipCount": total_exited_memberships,
            "valueChainEdgeCount": len(vc_links),
            "directPdfCitationCount": link_kind_counts["DIRECT_PDF"],
            "directFilingPageCitationCount": link_kind_counts["DIRECT_FILING_PAGE"],
            "irArchiveCitationCount": link_kind_counts["IR_DOCUMENTS_ARCHIVE"],
            "genericQuotePageCount": 0,
            "opaqueScoreCheck": "PASSED_ZERO_OPAQUE_SCORES",
            "lexiconGuard": "PASSED_ZERO_VIOLATIONS",
            "nseMcpAirGap": "ENFORCED_ZERO_PRICE_TABLES",
            "sqliteFts5Verified": True,
            "sqliteRecursiveCteVerified": True,
        },
        "archetypes": archetypes_list,
        "themes": compiled_themes_json,
        "companies": raw_companies,
        "crossSectorConnections": raw_cross_sector,
        "homeJuxtapositions": launch_doc.get("homeJuxtapositions") or [],
        "curatedInquiries": launch_doc.get("curatedInquiries") or [],
        "financialCharacteristicsCatalog": launch_doc.get("financialCharacteristicsCatalog") or {},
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
        "company_count": len(raw_companies),
        "active_memberships": total_active_memberships,
        "exited_memberships": total_exited_memberships,
        "value_chain_edges": len(vc_links),
        "fts_sona_hits": len(fts_sona),
        "cte_robotics_hops": len(cte_trail),
        "direct_pdf_citations": link_kind_counts["DIRECT_PDF"],
        "direct_filing_page_citations": link_kind_counts["DIRECT_FILING_PAGE"],
        "ir_archive_citations": link_kind_counts["IR_DOCUMENTS_ARCHIVE"],
        "home_juxtapositions": len(atlas_snapshot["homeJuxtapositions"]),
    }


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Compile verified Lattice SQLite 3.54 DB and Stage-1 PWA atlas-snapshot.json"
    )
    parser.add_argument(
        "--repo-root",
        type=Path,
        default=_DEFAULT_REPO_ROOT,
        help="Path to the Lattice monorepo root.",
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
    )
    print(json.dumps(summary, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
