"""Deterministic Layer-1 3-Axis Classification Engine for Lattice.

Pure Python 3.9+ stdlib implementation — zero paid APIs, zero external ML
runtime dependencies, zero access to NSE MCP market-data price feeds.

Implements:
1. Epoch-aware divestiture & corporate-action break operator comparing
   `fiscal_period_end_date <= exit_effective_date` for periodic filings
   (defeating publication-lag resurrection such as ABB India's Apr 9, 2026 CY25
   Annual Report dispatched 39 days after its Mar 1, 2026 Robotics slump sale).
2. Entity-boundary, coreference, Form AOC-1 ownership, role anti-inversion,
   RPA ontology-confuser, unit-scale sanity, and macro-boilerplate gates.
3. Multi-archetype evaluators including Archetype #13 Transition Watch
   (polarity-inverted Risk Factors + Corpus-IDF + balanced dual citations),
   Archetypes #4/#11 signed macro/commodity sensitivity, and Archetype #16
   Payable-Normalized Core OCF & MCA Schedule III anti-distress veto.
4. Non-padding Max-2 verifiable citation selector + Atomic Single-Citation
   Provenance Lock + Neutral Editorial Lexicon Validator.
5. Variable evidence-driven theme membership (`VariableThemeRoster`, no fixed
   company cap) grouped transparently by Commercial Maturity & Materiality.
"""

from __future__ import annotations

from datetime import date
import re
from typing import Any, Dict, List, Optional, Sequence, Set, Tuple

from .lexicon import assert_neutral_copy
from .models import (
    ClaimFacet,
    CommercialMaturity,
    CommercialRole,
    CompanyRecord,
    CorporateActionType,
    EntityScope,
    EvidenceCertainty,
    ExcludedCompanyAudit,
    ExcludedSpanAudit,
    ExclusionReason,
    FinancialDnaSnapshot,
    FinancialMateriality,
    HypothesisMetadata,
    MacroSensitivitySnapshot,
    PERIODIC_SECTION_TYPES,
    PrimaryEvidenceSpan,
    SECTION_AUTHORITY_ORDER,
    STATUTORY_SECTION_TYPES,
    SectionType,
    SelectedCitation,
    TableScope,
    ThemeDefinition,
    ThemeMembership,
    ThemePolarity,
    VariableThemeRoster,
)

_TOKEN_RE = re.compile(r"[a-z0-9]+")
_NUMERIC_TOKEN_RE = re.compile(r"(?:₹|rs\.?|inr)?\s*\d+(?:,\d+)*(?:\.\d+)?\s*(?:%|cr|crore|lakh|mn|bn)?", re.IGNORECASE)


class HypothesisCatalog:
    """Central registry of all Layer-1 working thresholds tagged as unvalidated hypotheses."""

    def __init__(self) -> None:
        self._items: Dict[str, HypothesisMetadata] = {
            "materiality_primary_min_pct": HypothesisMetadata(
                rule_id="H-MAT-01",
                parameter_name="materiality_primary_min_pct",
                assumed_value=25.0,
                rationale="Working boundary for Primary (>25%) theme revenue/exposure share.",
            ),
            "materiality_meaningful_min_pct": HypothesisMetadata(
                rule_id="H-MAT-02",
                parameter_name="materiality_meaningful_min_pct",
                assumed_value=5.0,
                rationale="Working boundary separating Meaningful (5-25%) from Minor (<5%) exposure.",
            ),
            "conglomerate_dilution_min_pct": HypothesisMetadata(
                rule_id="H-MAT-03",
                parameter_name="conglomerate_dilution_min_pct",
                assumed_value=1.0,
                rationale="Disclosed realized revenue share below 1% without a dedicated strategic vertical routes to peripheral mentions.",
            ),
            "order_book_capex_materiality_cap": HypothesisMetadata(
                rule_id="H-MAT-04",
                parameter_name="order_book_capex_materiality_cap",
                assumed_value="MINOR_OR_UNDISCLOSED_UNTIL_REALIZED_REVENUE",
                rationale=(
                    "Multi-year order books or capex commitments (stocks) are NEVER divided by "
                    "1-year revenue (flow); without realized revenue share, materiality is capped at MINOR/UNDISCLOSED."
                ),
            ),
            "unit_scale_consol_cap_multiplier": HypothesisMetadata(
                rule_id="H-SAN-01",
                parameter_name="unit_scale_consol_cap_multiplier",
                assumed_value=1.05,
                rationale="Theme revenue exceeding 1.05x consolidated revenue flags Lakhs-vs-Crores or TAM extraction errors.",
            ),
            "associate_ownership_discount": HypothesisMetadata(
                rule_id="H-OWN-01",
                parameter_name="associate_ownership_discount",
                assumed_value=0.75,
                rationale="Non-controlling equity-accounted associate materiality discount factor.",
            ),
            "risk_corpus_idf_min": HypothesisMetadata(
                rule_id="H-TW-01",
                parameter_name="risk_corpus_idf_min",
                assumed_value=0.30,
                rationale="Minimum Corpus-IDF score to accept RISK_FACTORS on Transition Watch themes.",
            ),
            "corridor_export_min_pct": HypothesisMetadata(
                rule_id="H-COR-01",
                parameter_name="corridor_export_min_pct",
                assumed_value=15.0,
                rationale="Minimum non-India export revenue share (unless OEM-qualified) for export corridor themes.",
            ),
            "citation_same_facet_jaccard_dedup": HypothesisMetadata(
                rule_id="H-CIT-01",
                parameter_name="citation_same_facet_jaccard_dedup",
                assumed_value=0.72,
                rationale="Token Jaccard similarity threshold blocking paraphrased duplicate second citations within the same facet.",
            ),
            "citation_cross_facet_verbatim_jaccard": HypothesisMetadata(
                rule_id="H-CIT-02",
                parameter_name="citation_cross_facet_verbatim_jaccard",
                assumed_value=0.85,
                rationale="Cross-facet near-verbatim Jaccard threshold blocking copy-pasted identical quotes across differing facets.",
            ),
            "wc_neg_ocf_ebitda_min": HypothesisMetadata(
                rule_id="H-WC-01",
                parameter_name="wc_neg_ocf_ebitda_min",
                assumed_value=0.85,
                rationale="Minimum Payable-Normalized OCF/EBITDA ratio for Negative Working Capital Float.",
            ),
            "wc_disc_ocf_ebitda_min": HypothesisMetadata(
                rule_id="H-WC-02",
                parameter_name="wc_disc_ocf_ebitda_min",
                assumed_value=0.70,
                rationale="Minimum Payable-Normalized OCF/EBITDA ratio for Working Capital Disciplined.",
            ),
            "wc_disc_current_ratio_min": HypothesisMetadata(
                rule_id="H-WC-03",
                parameter_name="wc_disc_current_ratio_min",
                assumed_value=1.25,
                rationale="Minimum Current Ratio for Working Capital Disciplined.",
            ),
            "wc_disc_nwc_turnover_min": HypothesisMetadata(
                rule_id="H-WC-04",
                parameter_name="wc_disc_nwc_turnover_min",
                assumed_value=4.0,
                rationale="Working NWC turnover floor (or sector 65th percentile CCC) for Working Capital Disciplined.",
            ),
            "wc_dpo_surge_days_max": HypothesisMetadata(
                rule_id="H-WC-05",
                parameter_name="wc_dpo_surge_days_max",
                assumed_value=25.0,
                rationale="YoY DPO jump (>25d) combined with weak ICR/OCF triggers payable-stretching veto.",
            ),
            "wc_payables_overdue_180d_max_pct": HypothesisMetadata(
                rule_id="H-WC-06",
                parameter_name="wc_payables_overdue_180d_max_pct",
                assumed_value=15.0,
                rationale="MCA Schedule III payables >180d overdue ceiling before distress veto triggers.",
            ),
            "wc_msme_overdue_max_pct": HypothesisMetadata(
                rule_id="H-WC-07",
                parameter_name="wc_msme_overdue_max_pct",
                assumed_value=10.0,
                rationale="MSMED overdue payables ceiling before distress veto triggers.",
            ),
            "wc_dso_spike_days_max": HypothesisMetadata(
                rule_id="H-WC-08",
                parameter_name="wc_dso_spike_days_max",
                assumed_value=20.0,
                rationale="YoY DSO spike threshold flagging channel-stuffing risk.",
            ),
            "wc_dio_spike_days_max": HypothesisMetadata(
                rule_id="H-WC-09",
                parameter_name="wc_dio_spike_days_max",
                assumed_value=25.0,
                rationale="YoY DIO spike threshold flagging inventory pile-up.",
            ),
            "wc_altman_z_distress_min": HypothesisMetadata(
                rule_id="H-WC-10",
                parameter_name="wc_altman_z_distress_min",
                assumed_value=1.81,
                rationale="Altman Z distress zone floor triggering Working Capital veto.",
            ),
            "wc_altman_z_healthy_min": HypothesisMetadata(
                rule_id="H-WC-11",
                parameter_name="wc_altman_z_healthy_min",
                assumed_value=2.60,
                rationale="Healthy Altman Z floor for Negative Working Capital Float.",
            ),
            "wc_icr_distress_min": HypothesisMetadata(
                rule_id="H-WC-12",
                parameter_name="wc_icr_distress_min",
                assumed_value=2.0,
                rationale="Minimum Interest Coverage Ratio below which WC distress veto triggers.",
            ),
            "wc_icr_healthy_min": HypothesisMetadata(
                rule_id="H-WC-13",
                parameter_name="wc_icr_healthy_min",
                assumed_value=4.0,
                rationale="Healthy Interest Coverage Ratio floor for Negative Working Capital Float.",
            ),
            "wc_intensive_ccc_days_min": HypothesisMetadata(
                rule_id="H-WC-14",
                parameter_name="wc_intensive_ccc_days_min",
                assumed_value=120.0,
                rationale="Median 3Y Cash Conversion Cycle threshold for Working Capital Intensive.",
            ),
            "macro_primary_pbt_impact_min_pct": HypothesisMetadata(
                rule_id="H-MAC-01",
                parameter_name="macro_primary_pbt_impact_min_pct",
                assumed_value=5.0,
                rationale="Statutory Ind-AS 107 PBT impact threshold for Primary macro sensitivity.",
            ),
            "macro_meaningful_pbt_impact_min_pct": HypothesisMetadata(
                rule_id="H-MAC-02",
                parameter_name="macro_meaningful_pbt_impact_min_pct",
                assumed_value=1.5,
                rationale="Statutory Ind-AS 107 PBT impact threshold for Meaningful macro sensitivity.",
            ),
            "pricing_power_spin_gm_drop_bps": HypothesisMetadata(
                rule_id="H-PP-01",
                parameter_name="pricing_power_spin_gm_drop_bps",
                assumed_value=-300.0,
                rationale="3-year Gross Margin contraction threshold (-300 bps) for Management-Spin Veto.",
            ),
            "pricing_power_spin_passthrough_beta": HypothesisMetadata(
                rule_id="H-PP-02",
                parameter_name="pricing_power_spin_passthrough_beta",
                assumed_value=-0.35,
                rationale="Negative input-cost pass-through beta threshold (-0.35) for Management-Spin Veto.",
            ),
        }

    def get(self, key: str) -> HypothesisMetadata:
        return self._items[key]

    def value(self, key: str) -> Any:
        return self._items[key].assumed_value

    def select(self, *keys: str) -> Tuple[HypothesisMetadata, ...]:
        return tuple(self._items[k] for k in keys if k in self._items)

    def all_hypotheses(self) -> Tuple[HypothesisMetadata, ...]:
        return tuple(self._items.values())


def resolve_economic_reference_date(span: PrimaryEvidenceSpan) -> date:
    """Resolve the true economic period date of a filing span.

    Periodic financial/narrative filings (Annual Reports, Segment Notes, MD&A,
    BRSR, Investor PPTs) are anchored strictly to `fiscal_period_end_date` —
    NEVER `publish_date` — so a delayed Annual Report published after a
    divestiture closing cannot resurrect an exited business!
    """
    if span.section_type in PERIODIC_SECTION_TYPES:
        if span.fiscal_period_end_date is not None:
            return span.fiscal_period_end_date
    if span.event_effective_date is not None:
        return span.event_effective_date
    return span.publish_date


def compute_ownership_weight(
    span: PrimaryEvidenceSpan,
    catalog: HypothesisCatalog,
) -> float:
    """Compute Form AOC-1 / Ind-AS 24 ownership attribution weight (eta_own)."""
    if not span.subject_is_filing_entity:
        return 0.0
    if span.entity_scope in (
        EntityScope.FELLOW_SUBSIDIARY_EXCLUDED,
        EntityScope.PARENT_ENTITY_EXCLUDED,
    ):
        return 0.0
    if span.ownership_pct <= 0.0:
        return 0.0
    if span.entity_scope in (
        EntityScope.CONSOLIDATED,
        EntityScope.STANDALONE,
        EntityScope.WHOLLY_OWNED_SUBSIDIARY,
    ):
        return 1.0
    fraction = min(max(span.ownership_pct, 0.0), 100.0) / 100.0
    if span.entity_scope == EntityScope.ASSOCIATE_INVESTMENT:
        return fraction * float(catalog.value("associate_ownership_discount"))
    return fraction


def _normalized_tokens(text: str) -> Set[str]:
    return {tok for tok in _TOKEN_RE.findall(text.lower()) if len(tok) >= 3}


def _jaccard_similarity(text_a: str, text_b: str) -> float:
    toks_a = _normalized_tokens(text_a)
    toks_b = _normalized_tokens(text_b)
    if not toks_a or not toks_b:
        return 0.0
    union = toks_a | toks_b
    return len(toks_a & toks_b) / float(len(union))


def _to_selected_citation(span: PrimaryEvidenceSpan) -> SelectedCitation:
    return SelectedCitation(
        span_id=span.span_id,
        doc_id=span.doc_id,
        doc_type=span.doc_type,
        section_type=span.section_type,
        claim_facet=span.claim_facet,
        fiscal_period=span.fiscal_period,
        fiscal_period_end_date=span.fiscal_period_end_date,
        event_effective_date=span.event_effective_date,
        publish_date=span.publish_date,
        page_number=span.page_number,
        source_url=span.source_url,
        verbatim_quote=span.verbatim_quote,
        verified_in_source=span.verified_in_source,
    )


def verify_atomic_single_citation_lock(
    atomic_claims: Sequence[Tuple[str, Sequence[str]]],
    citations: Sequence[SelectedCitation],
) -> Tuple[bool, Tuple[str, ...]]:
    """Enforce Atomic Claim Single-Citation Provenance Lock.

    Each atomic claim is `(numeric_or_contract_anchor, required_subject_terms)`.
    Every atomic claim MUST be supported individually by a SINGLE citation in
    `citations`, preventing composite two-citation hallucinations that splice a
    revenue share from Citation 1 onto an unrelated topic from Citation 2.
    """
    failures: List[str] = []
    for anchor, subject_terms in atomic_claims:
        anchor_norm = anchor.strip().lower()
        terms_norm = [t.strip().lower() for t in subject_terms if t.strip()]
        entailed_by_single = False
        for citation in citations:
            quote_lower = citation.verbatim_quote.lower()
            anchor_ok = (not anchor_norm) or (anchor_norm in quote_lower)
            terms_ok = all(term in quote_lower for term in terms_norm)
            if anchor_ok and terms_ok:
                entailed_by_single = True
                break
        if not entailed_by_single:
            failures.append(
                f"Atomic claim (anchor={anchor!r}, subjects={list(subject_terms)!r}) "
                "is not jointly entailed by any single citation."
            )
    return (len(failures) == 0, tuple(failures))


class ClassificationEngine:
    """Deterministic 3-axis classification engine with full auditability."""

    FULL_EXIT_ACTIONS = frozenset(
        {
            CorporateActionType.FULL_THEME_EXIT,
            CorporateActionType.DISCONTINUED_OPERATIONS_CONFIRMATION,
            CorporateActionType.DEMERGER,
            CorporateActionType.WINDING_DOWN,
        }
    )

    def __init__(self, catalog: Optional[HypothesisCatalog] = None) -> None:
        self.catalog = catalog or HypothesisCatalog()

    # ------------------------------------------------------------------
    # Specialized Archetype #16 Working Capital Evaluator (Payable-Norm OCF)
    # ------------------------------------------------------------------
    def evaluate_working_capital_dna(
        self,
        snap: FinancialDnaSnapshot,
    ) -> Dict[str, Any]:
        """Evaluate Indian Ind-AS Working Capital regimes with Payable-Normalized OCF.

        Strips excess payable-stretching inflows from raw OCF and applies MCA
        Schedule III (>180d & MSME overdue), CARO 2020, Altman Z, ICR, DPO
        surge, and DSO/DIO channel-stuffing vetoes.
        """
        excess_dpo = max(
            0.0,
            snap.dpo_days - max(snap.prev_dpo_days, snap.sector_median_dpo_days),
        )
        excess_ap_inflow = excess_dpo * (snap.cogs_inr_cr / 365.0)
        payable_normalized_ocf = snap.raw_ocf_inr_cr - excess_ap_inflow
        raw_ocf_to_ebitda = (
            snap.raw_ocf_inr_cr / snap.ebitda_inr_cr
            if snap.ebitda_inr_cr > 0.0
            else 0.0
        )
        ocf_adj_to_ebitda = (
            payable_normalized_ocf / snap.ebitda_inr_cr
            if snap.ebitda_inr_cr > 0.0
            else 0.0
        )
        dpo_yoy_delta = snap.dpo_days - snap.prev_dpo_days

        veto_reasons: List[str] = []
        if snap.wc_distress_payable_stretch_flag:
            veto_reasons.append("wc_distress_payable_stretch_flag")
        if snap.payables_overdue_180d_pct > self.catalog.value("wc_payables_overdue_180d_max_pct"):
            veto_reasons.append("mca_schedule_iii_payables_overdue_180d")
        if snap.msme_overdue_pct > self.catalog.value("wc_msme_overdue_max_pct"):
            veto_reasons.append("msme_overdue_payables")
        if snap.caro_2020_distress_flag:
            veto_reasons.append("caro_2020_distress_flag")
        if snap.altman_z_score < self.catalog.value("wc_altman_z_distress_min"):
            veto_reasons.append("altman_z_distress_zone")
        if snap.interest_coverage_ratio < self.catalog.value("wc_icr_distress_min"):
            veto_reasons.append("interest_coverage_below_floor")
        if dpo_yoy_delta > self.catalog.value("wc_dpo_surge_days_max") and (
            snap.interest_coverage_ratio < self.catalog.value("wc_icr_healthy_min")
            or ocf_adj_to_ebitda < 0.65
        ):
            veto_reasons.append("dpo_surge_with_weak_core_ocf_or_icr")
        if snap.dso_yoy_delta_days > self.catalog.value("wc_dso_spike_days_max"):
            veto_reasons.append("dso_channel_stuffing_spike")
        if snap.dio_yoy_delta_days > self.catalog.value("wc_dio_spike_days_max"):
            veto_reasons.append("dio_inventory_pileup_spike")

        distress_veto = len(veto_reasons) > 0
        tags: List[str] = []
        if not distress_veto:
            if (
                snap.median_3y_ccc_days <= 0.0
                and ocf_adj_to_ebitda >= self.catalog.value("wc_neg_ocf_ebitda_min")
                and snap.interest_coverage_ratio >= self.catalog.value("wc_icr_healthy_min")
                and snap.altman_z_score > self.catalog.value("wc_altman_z_healthy_min")
            ):
                tags.append("dna_negative_working_capital")
            elif (
                snap.current_ratio >= self.catalog.value("wc_disc_current_ratio_min")
                and ocf_adj_to_ebitda >= self.catalog.value("wc_disc_ocf_ebitda_min")
                and (
                    snap.nwc_turnover >= self.catalog.value("wc_disc_nwc_turnover_min")
                    or snap.ccc_better_than_sector_p65
                )
            ):
                tags.append("dna_disciplined_wc")

        if (
            snap.median_3y_ccc_days > self.catalog.value("wc_intensive_ccc_days_min")
            or ocf_adj_to_ebitda < 0.50
        ):
            tags.append("dna_wc_intensive")

        return {
            "company_isin": snap.company_isin,
            "fiscal_year": snap.fiscal_year,
            "raw_ocf_to_ebitda": round(raw_ocf_to_ebitda, 4),
            "excess_dpo_days": round(excess_dpo, 2),
            "excess_ap_inflow_inr_cr": round(excess_ap_inflow, 2),
            "payable_normalized_ocf_inr_cr": round(payable_normalized_ocf, 2),
            "payable_normalized_ocf_to_ebitda": round(ocf_adj_to_ebitda, 4),
            "distress_veto": distress_veto,
            "veto_reasons": tuple(veto_reasons),
            "assigned_tags": tuple(tags),
            "applied_hypotheses": self.catalog.select(
                "wc_neg_ocf_ebitda_min",
                "wc_disc_ocf_ebitda_min",
                "wc_disc_current_ratio_min",
                "wc_disc_nwc_turnover_min",
                "wc_dpo_surge_days_max",
                "wc_payables_overdue_180d_max_pct",
                "wc_msme_overdue_max_pct",
                "wc_dso_spike_days_max",
                "wc_dio_spike_days_max",
                "wc_altman_z_distress_min",
                "wc_altman_z_healthy_min",
                "wc_icr_distress_min",
                "wc_icr_healthy_min",
                "wc_intensive_ccc_days_min",
            ),
        }

    def evaluate_pricing_power_dna(
        self,
        snap: FinancialDnaSnapshot,
    ) -> Dict[str, Any]:
        """Evaluate Management-Spin Veto for `dna_pricing_power` (LCE v3.1 §3.4B)."""
        gm_drop_floor = float(self.catalog.value("pricing_power_spin_gm_drop_bps"))
        beta_floor = float(self.catalog.value("pricing_power_spin_passthrough_beta"))
        spin_veto = (
            snap.gross_margin_3y_change_bps < gm_drop_floor
            and snap.input_cost_passthrough_beta < beta_floor
        )
        return {
            "company_isin": snap.company_isin,
            "fiscal_year": snap.fiscal_year,
            "gross_margin_3y_change_bps": snap.gross_margin_3y_change_bps,
            "input_cost_passthrough_beta": snap.input_cost_passthrough_beta,
            "management_spin_veto": spin_veto,
            "applied_hypotheses": self.catalog.select(
                "pricing_power_spin_gm_drop_bps",
                "pricing_power_spin_passthrough_beta",
            ),
        }

    # ------------------------------------------------------------------
    # Specialized Archetypes #4 & #11 Macro / Commodity Sensitivity Gate
    # ------------------------------------------------------------------
    def _evaluate_macro_snapshot(
        self,
        theme: ThemeDefinition,
        macro_snapshot: MacroSensitivitySnapshot,
    ) -> Tuple[bool, Optional[ExclusionReason], Optional[FinancialMateriality], str]:
        expected_sign = theme.macro_direction_sign
        if expected_sign is not None and macro_snapshot.sensitivity_sign != expected_sign:
            return (
                False,
                ExclusionReason.SIGN_INVERTED_MACRO_COMMODITY,
                None,
                (
                    f"Macro/commodity sign inverted: theme expects sign {expected_sign:+d}, "
                    f"company audited sensitivity is {macro_snapshot.sensitivity_sign:+d}."
                ),
            )
        if (
            macro_snapshot.metric_kind == "COMMODITY_GM_BETA"
            and macro_snapshot.commodity_gm_beta is not None
            and expected_sign is not None
        ):
            beta_sign = 1 if macro_snapshot.commodity_gm_beta > 0 else -1
            if beta_sign != expected_sign:
                return (
                    False,
                    ExclusionReason.SIGN_INVERTED_MACRO_COMMODITY,
                    None,
                    (
                        f"Signed gross-margin beta ({macro_snapshot.commodity_gm_beta:+.3f}) "
                        f"opposes theme direction ({expected_sign:+d})."
                    ),
                )
        if not macro_snapshot.filing_directional_confirmed:
            return (
                False,
                ExclusionReason.SIGN_INVERTED_MACRO_COMMODITY,
                None,
                "Filing disclosure does not confirm directional benefit for this macro factor.",
            )

        if macro_snapshot.pbt_impact_pct is not None:
            impact = abs(macro_snapshot.pbt_impact_pct)
            if impact > self.catalog.value("macro_primary_pbt_impact_min_pct"):
                mat = FinancialMateriality.PRIMARY
            elif impact >= self.catalog.value("macro_meaningful_pbt_impact_min_pct"):
                mat = FinancialMateriality.MEANINGFUL
            else:
                mat = FinancialMateriality.MINOR
        else:
            share = macro_snapshot.rm_or_exposure_share_pct
            if share > self.catalog.value("materiality_primary_min_pct"):
                mat = FinancialMateriality.PRIMARY
            elif share >= self.catalog.value("materiality_meaningful_min_pct"):
                mat = FinancialMateriality.MEANINGFUL
            else:
                mat = FinancialMateriality.MINOR

        return (True, None, mat, "Directional macro/commodity sensitivity verified.")

    # ------------------------------------------------------------------
    # Span Filtering & Anti-Trap Gates
    # ------------------------------------------------------------------
    def _filter_span(
        self,
        span: PrimaryEvidenceSpan,
        theme: ThemeDefinition,
    ) -> Optional[ExcludedSpanAudit]:
        if not span.verified_in_source:
            return ExcludedSpanAudit(
                span_id=span.span_id,
                doc_id=span.doc_id,
                reason=ExclusionReason.UNVERIFIED_SOURCE,
                detail="Span failed deterministic source verification.",
            )
        if not span.context_consistent:
            return ExcludedSpanAudit(
                span_id=span.span_id,
                doc_id=span.doc_id,
                reason=ExclusionReason.CONTEXT_INVERSION_FAILED,
                detail="Surrounding context flips the economic polarity of the quote.",
            )
        if not span.numeric_lock_passed:
            return ExcludedSpanAudit(
                span_id=span.span_id,
                doc_id=span.doc_id,
                reason=ExclusionReason.UNIT_SCALE_SANITY_FAILED,
                detail="Numeric/unit-scale verification lock failed.",
            )
        if span.corporate_action == CorporateActionType.GLOBAL_PARENT_NON_REVERSAL:
            return ExcludedSpanAudit(
                span_id=span.span_id,
                doc_id=span.doc_id,
                reason=ExclusionReason.GLOBAL_PARENT_NON_REVERSAL_IGNORED,
                detail="Foreign parent corporate update does not alter listed Indian entity boundary.",
            )
        if span.entity_scope == EntityScope.FELLOW_SUBSIDIARY_EXCLUDED:
            return ExcludedSpanAudit(
                span_id=span.span_id,
                doc_id=span.doc_id,
                reason=ExclusionReason.FELLOW_SUBSIDIARY_EXCLUDED,
                detail="Unlisted fellow subsidiary has zero ownership inside listed Indian entity (eta_own=0.0).",
            )
        if span.entity_scope == EntityScope.PARENT_ENTITY_EXCLUDED:
            return ExcludedSpanAudit(
                span_id=span.span_id,
                doc_id=span.doc_id,
                reason=ExclusionReason.PARENT_GLOBAL_BLEED_EXCLUDED,
                detail="Foreign parent order book/assets cannot be attributed to listed Indian subsidiary (eta_own=0.0).",
            )
        if not span.subject_is_filing_entity or span.ownership_pct <= 0.0:
            return ExcludedSpanAudit(
                span_id=span.span_id,
                doc_id=span.doc_id,
                reason=ExclusionReason.FELLOW_SUBSIDIARY_EXCLUDED,
                detail="Grammatical subject is outside the listed entity or ownership_pct <= 0.",
            )
        if span.section_type in (
            SectionType.GOVERNANCE_CSR_BOILERPLATE,
            SectionType.RELATED_PARTY_DISCLOSURE,
        ):
            return ExcludedSpanAudit(
                span_id=span.span_id,
                doc_id=span.doc_id,
                reason=ExclusionReason.GOVERNANCE_OR_RPT_NON_EVIDENCE,
                detail=f"{span.section_type.value} cannot serve as positive thematic proof.",
            )
        if span.section_type == SectionType.MDA and span.is_macro_overview_boilerplate:
            return ExcludedSpanAudit(
                span_id=span.span_id,
                doc_id=span.doc_id,
                reason=ExclusionReason.MDA_MACRO_BOILERPLATE,
                detail="Generic macro-economy overview prose in MD&A is excluded.",
            )
        if (
            span.section_type == SectionType.CONCALL_QA
            and span.speaker_role is not None
            and span.speaker_role.upper() == "ANALYST"
        ):
            return ExcludedSpanAudit(
                span_id=span.span_id,
                doc_id=span.doc_id,
                reason=ExclusionReason.ANALYST_QUESTION_CONTEXT_ONLY,
                detail="Analyst questions are context-only and never count as company claims.",
            )
        if span.commercial_role == CommercialRole.NON_COMMITTAL_DEFLECTION:
            return ExcludedSpanAudit(
                span_id=span.span_id,
                doc_id=span.doc_id,
                reason=ExclusionReason.NON_COMMITTAL_DEFLECTION,
                detail="Evasive or non-committal management reply excluded.",
            )
        if span.commercial_role == CommercialRole.ONTOLOGY_CONFUSER_EXCLUDED:
            return ExcludedSpanAudit(
                span_id=span.span_id,
                doc_id=span.doc_id,
                reason=ExclusionReason.ONTOLOGY_CONFUSER_RPA,
                detail="Span matches ontology negative disambiguator (e.g., back-office RPA software).",
            )
        if theme.negative_disambiguators:
            quote_lower = span.verbatim_quote.lower()
            for confuser in theme.negative_disambiguators:
                pattern = re.compile(r"\b" + re.escape(confuser.lower()) + r"\b")
                if pattern.search(quote_lower):
                    return ExcludedSpanAudit(
                        span_id=span.span_id,
                        doc_id=span.doc_id,
                        reason=ExclusionReason.ONTOLOGY_CONFUSER_RPA,
                        detail=f"Quote matched theme negative disambiguator '{confuser}'.",
                    )
        if (
            theme.supplier_or_builder_only
            and span.commercial_role == CommercialRole.INTERNAL_USER_CUSTOMER
        ):
            return ExcludedSpanAudit(
                span_id=span.span_id,
                doc_id=span.doc_id,
                reason=ExclusionReason.CUSTOMER_USER_ONLY,
                detail="Internal customer/user deployment excluded on supplier/builder theme.",
            )
        if span.table_scope == TableScope.INDUSTRY_TAM:
            return ExcludedSpanAudit(
                span_id=span.span_id,
                doc_id=span.doc_id,
                reason=ExclusionReason.INDUSTRY_TAM_TABLE_REJECTED,
                detail="Industry TAM table cannot be attributed as company actual revenue.",
            )
        if (
            span.disclosed_revenue_inr_cr is not None
            and span.consolidated_revenue_inr_cr is not None
            and span.consolidated_revenue_inr_cr > 0.0
            and span.disclosed_revenue_inr_cr
            > self.catalog.value("unit_scale_consol_cap_multiplier")
            * span.consolidated_revenue_inr_cr
        ):
            return ExcludedSpanAudit(
                span_id=span.span_id,
                doc_id=span.doc_id,
                reason=ExclusionReason.UNIT_SCALE_SANITY_FAILED,
                detail=(
                    f"Extracted revenue ({span.disclosed_revenue_inr_cr} Cr) exceeds "
                    f"1.05x consolidated revenue ({span.consolidated_revenue_inr_cr} Cr)."
                ),
            )
        if (
            span.disclosed_revenue_inr_cr is not None
            and span.disclosed_revenue_inr_cr <= 0.0
            and not span.dedicated_strategic_vertical
            and (
                span.disclosed_order_or_capex_inr_cr is None
                or span.disclosed_order_or_capex_inr_cr <= 0.0
            )
        ):
            return ExcludedSpanAudit(
                span_id=span.span_id,
                doc_id=span.doc_id,
                reason=ExclusionReason.ASPIRATIONAL_ONLY_NO_OPERATIONAL_PROOF,
                detail="Zero disclosed revenue without capex, order book, or dedicated strategic vertical.",
            )
        if span.section_type == SectionType.RISK_FACTORS:
            if theme.polarity != ThemePolarity.DISRUPTION_HEADWIND:
                return ExcludedSpanAudit(
                    span_id=span.span_id,
                    doc_id=span.doc_id,
                    reason=ExclusionReason.RISK_FACTOR_DISALLOWED_ON_TAILWIND,
                    detail="RISK_FACTORS are quarantined from positive beneficiary themes.",
                )
            if (
                span.risk_corpus_idf is None
                or span.risk_corpus_idf < self.catalog.value("risk_corpus_idf_min")
            ):
                return ExcludedSpanAudit(
                    span_id=span.span_id,
                    doc_id=span.doc_id,
                    reason=ExclusionReason.RISK_BOILERPLATE_LOW_IDF,
                    detail="Generic high-frequency Risk Factor boilerplate rejected by Corpus-IDF gate.",
                )
        if theme.requires_export_gate:
            min_exp = float(self.catalog.value("corridor_export_min_pct"))
            if (span.export_revenue_pct or 0.0) < min_exp and not span.overseas_oem_qualified:
                return ExcludedSpanAudit(
                    span_id=span.span_id,
                    doc_id=span.doc_id,
                    reason=ExclusionReason.EXPORT_CORRIDOR_GATE_FAILED,
                    detail=f"Export share below {min_exp}% without verified overseas OEM qualification.",
                )
        return None

    # ------------------------------------------------------------------
    # Non-Padding Max-2 Citation Selector
    # ------------------------------------------------------------------
    def select_max_two_citations(
        self,
        spans: Sequence[PrimaryEvidenceSpan],
        theme: ThemeDefinition,
        *,
        is_exit_record: bool = False,
    ) -> Tuple[SelectedCitation, ...]:
        """Select 1 to 2 distinct, verified citations without ever padding a weak/duplicate 2nd."""
        verified = [s for s in spans if s.verified_in_source]
        if not verified:
            return ()

        def _authority_key(span: PrimaryEvidenceSpan) -> Tuple[int, int, int, date, date]:
            has_metric = int(
                span.disclosed_revenue_inr_cr is not None
                or span.disclosed_share_pct is not None
                or span.disclosed_order_or_capex_inr_cr is not None
                or span.consideration_inr_cr is not None
            )
            is_primary_exit = int(
                span.corporate_action
                in (
                    CorporateActionType.FULL_THEME_EXIT,
                    CorporateActionType.DEMERGER,
                    CorporateActionType.WINDING_DOWN,
                )
            )
            return (
                is_primary_exit if is_exit_record else 0,
                SECTION_AUTHORITY_ORDER.get(span.section_type, 0),
                has_metric,
                resolve_economic_reference_date(span),
                span.publish_date,
            )

        ranked = sorted(verified, key=_authority_key, reverse=True)

        # Archetype #13 (Transition Watch): pair Legacy Exposure + Pivot Mitigation
        if theme.polarity == ThemePolarity.DISRUPTION_HEADWIND and not is_exit_record:
            legacy_pool = [s for s in ranked if s.claim_facet == ClaimFacet.LEGACY_EXPOSURE_PROOF]
            pivot_pool = [s for s in ranked if s.claim_facet == ClaimFacet.PIVOT_MITIGATION_PROOF]
            c1 = legacy_pool[0] if legacy_pool else ranked[0]
            if pivot_pool:
                for cand in pivot_pool:
                    if not self._is_duplicate_fact(c1, cand):
                        return (_to_selected_citation(c1), _to_selected_citation(cand))
            return (_to_selected_citation(c1),)

        c1 = ranked[0]
        c2_candidates: List[PrimaryEvidenceSpan] = []
        for cand in ranked[1:]:
            if cand.span_id == c1.span_id:
                continue
            if self._is_duplicate_fact(c1, cand):
                continue
            # Require complementarity: distinct doc_type, distinct facet, or distinct doc_id
            is_complementary = (
                cand.claim_facet != c1.claim_facet
                or cand.doc_type != c1.doc_type
                or (cand.doc_id != c1.doc_id and cand.section_type != c1.section_type)
            )
            if not is_complementary and not is_exit_record:
                continue
            c2_candidates.append(cand)

        if not c2_candidates:
            return (_to_selected_citation(c1),)

        def _c2_preference(cand: PrimaryEvidenceSpan) -> Tuple[int, int, int, date]:
            diff_facet = int(cand.claim_facet != c1.claim_facet)
            diff_doc_type = int(cand.doc_type != c1.doc_type)
            auth = SECTION_AUTHORITY_ORDER.get(cand.section_type, 0)
            return (diff_facet, diff_doc_type, auth, resolve_economic_reference_date(cand))

        c2 = sorted(c2_candidates, key=_c2_preference, reverse=True)[0]
        return (_to_selected_citation(c1), _to_selected_citation(c2))

    def _is_duplicate_fact(
        self,
        a: PrimaryEvidenceSpan,
        b: PrimaryEvidenceSpan,
    ) -> bool:
        if a.fact_event_key and b.fact_event_key and a.fact_event_key == b.fact_event_key:
            return True
        if a.doc_id == b.doc_id and a.page_number == b.page_number and a.claim_facet == b.claim_facet:
            return True
        norm_a = " ".join(_TOKEN_RE.findall(a.verbatim_quote.lower()))
        norm_b = " ".join(_TOKEN_RE.findall(b.verbatim_quote.lower()))
        if norm_a and norm_a == norm_b:
            return True
        sim = _jaccard_similarity(a.verbatim_quote, b.verbatim_quote)
        if sim >= float(self.catalog.value("citation_cross_facet_verbatim_jaccard")):
            return True
        if a.claim_facet == b.claim_facet:
            if sim >= float(self.catalog.value("citation_same_facet_jaccard_dedup")):
                return True
        return False

    # ------------------------------------------------------------------
    # 3-Axis Independent Derivation (NO Collapsed Single Score!)
    # ------------------------------------------------------------------
    def _derive_evidence_certainty(
        self,
        eligible_spans: Sequence[PrimaryEvidenceSpan],
    ) -> EvidenceCertainty:
        # Per LCE v3.1 (#70/#73): AUDITED_STATUTORY strictly requires one of the
        # 4 audited/statutory annual filing sections; REG30_MATERIAL_EVENT routes
        # to FILING_DISCLOSED for active disclosures (and EXITED_DIVESTED on exits).
        if any(s.section_type in STATUTORY_SECTION_TYPES for s in eligible_spans):
            return EvidenceCertainty.AUDITED_STATUTORY

        filing_disclosed_sections = {
            SectionType.REG30_MATERIAL_EVENT,
            SectionType.RATING_RATIONALE,
            SectionType.CONCALL_QA,
            SectionType.DRHP_BUSINESS_OVERVIEW,
            SectionType.INVESTOR_PPT_SLIDE,
            SectionType.MDA,
            SectionType.RISK_FACTORS,
        }
        if any(s.section_type in filing_disclosed_sections for s in eligible_spans):
            return EvidenceCertainty.FILING_DISCLOSED

        return EvidenceCertainty.EARLY_DISCLOSURE

    def _derive_financial_materiality(
        self,
        eligible_spans: Sequence[PrimaryEvidenceSpan],
    ) -> Tuple[FinancialMateriality, bool, Optional[str]]:
        """Derive Axis 2 (`FinancialMateriality`) without stock/flow distortion or fake imputed decimals.

        Economically strict flow-over-flow rule:
        - Realized materiality (`PRIMARY` / `MEANINGFUL` / `MINOR`) uses ONLY
          realized revenue/segment share (`disclosed_share_pct` or
          `disclosed_revenue_inr_cr / consolidated_revenue_inr_cr`).
        - Multi-year order books or capex (`disclosed_order_or_capex_inr_cr`)
          are NEVER divided by 1-year consolidated revenue (preventing stock/flow
          inflation such as a Rs. 3,307 Cr OSAT capex vs Rs. 3,626 Cr annual rev
          falsely claiming `PRIMARY >25%`). Pure order-book/capex spans cap at
          `MINOR` (when dedicated/pre-scale) or `UNDISCLOSED_BELOW_THRESHOLD`.

        Returns `(materiality_enum, is_conglomerate_below_1pct, scope_note)`.
        """
        scope_note: Optional[str] = None
        for span in eligible_spans:
            if span.materiality_scope_note:
                scope_note = span.materiality_scope_note
                break

        realized_shares: List[float] = []
        any_explicit_undisclosed = False
        any_order_or_capex_only = False
        any_dedicated_vertical = any(s.dedicated_strategic_vertical for s in eligible_spans)

        for span in eligible_spans:
            eta_own = compute_ownership_weight(span, self.catalog)
            if span.materiality_explicitly_undisclosed:
                any_explicit_undisclosed = True

            raw_realized_share: Optional[float] = None
            if span.disclosed_share_pct is not None:
                raw_realized_share = span.disclosed_share_pct
            elif (
                span.disclosed_revenue_inr_cr is not None
                and span.consolidated_revenue_inr_cr
                and span.consolidated_revenue_inr_cr > 0.0
            ):
                raw_realized_share = (
                    span.disclosed_revenue_inr_cr / span.consolidated_revenue_inr_cr
                ) * 100.0
            elif (
                span.disclosed_order_or_capex_inr_cr is not None
                and span.disclosed_order_or_capex_inr_cr > 0.0
            ):
                any_order_or_capex_only = True

            if raw_realized_share is not None:
                realized_shares.append(raw_realized_share * eta_own)

        if any_explicit_undisclosed and not realized_shares:
            return (FinancialMateriality.UNDISCLOSED_BELOW_THRESHOLD, False, scope_note)

        if realized_shares:
            max_share = max(realized_shares)
            if max_share > float(self.catalog.value("materiality_primary_min_pct")):
                return (FinancialMateriality.PRIMARY, False, scope_note)
            if max_share >= float(self.catalog.value("materiality_meaningful_min_pct")):
                return (FinancialMateriality.MEANINGFUL, False, scope_note)
            if (
                max_share < float(self.catalog.value("conglomerate_dilution_min_pct"))
                and not any_dedicated_vertical
            ):
                return (FinancialMateriality.MINOR, True, scope_note)
            return (FinancialMateriality.MINOR, False, scope_note)

        if any_order_or_capex_only:
            default_note = (
                scope_note
                or "Disclosed multi-year order book or capex commitment without realized revenue breakout; capped at Minor (<5%) to prevent stock-vs-flow distortion."
            )
            return (
                FinancialMateriality.MINOR
                if any_dedicated_vertical
                else FinancialMateriality.UNDISCLOSED_BELOW_THRESHOLD,
                False,
                default_note,
            )

        return (FinancialMateriality.UNDISCLOSED_BELOW_THRESHOLD, False, scope_note)

    def _derive_commercial_maturity(
        self,
        eligible_spans: Sequence[PrimaryEvidenceSpan],
    ) -> CommercialMaturity:
        # Chairman's Letter alone cannot assert scaled commercial revenue.
        if all(s.section_type == SectionType.CHAIRMAN_LETTER for s in eligible_spans):
            return CommercialMaturity.PILOT_MOU_RD

        signals: List[CommercialMaturity] = []
        for span in eligible_spans:
            if span.maturity_signal is not None:
                signals.append(span.maturity_signal)
            elif span.is_recurring_multi_period or span.section_type == SectionType.AUDITED_SEGMENT_NOTE:
                signals.append(CommercialMaturity.AT_SCALE)
            elif span.claim_facet == ClaimFacet.ORDER_BOOK_WIN:
                signals.append(CommercialMaturity.SCALING_ORDER_BOOK)
            else:
                signals.append(CommercialMaturity.PILOT_MOU_RD)

        if CommercialMaturity.AT_SCALE in signals:
            return CommercialMaturity.AT_SCALE
        if CommercialMaturity.SCALING_ORDER_BOOK in signals:
            return CommercialMaturity.SCALING_ORDER_BOOK
        return CommercialMaturity.PILOT_MOU_RD

    # ------------------------------------------------------------------
    # Single (Company, Theme) Classification Entry Point
    # ------------------------------------------------------------------
    def classify_company_theme(
        self,
        company: CompanyRecord,
        theme: ThemeDefinition,
        spans: Sequence[PrimaryEvidenceSpan],
        as_of_date: date,
        *,
        financial_dna: Optional[FinancialDnaSnapshot] = None,
        macro_sensitivity: Optional[MacroSensitivitySnapshot] = None,
        custom_summary: Optional[str] = None,
    ) -> Tuple[Optional[ThemeMembership], Optional[ExcludedCompanyAudit]]:
        """Classify one `(company, theme)` pair strictly as of `as_of_date`."""
        relevant = [
            s
            for s in spans
            if s.company_isin == company.isin
            and s.theme_id == theme.theme_id
            and s.publish_date <= as_of_date
        ]

        if not relevant:
            return (
                None,
                ExcludedCompanyAudit(
                    company_isin=company.isin,
                    nse_symbol=company.nse_symbol,
                    company_name=company.company_name,
                    theme_id=theme.theme_id,
                    primary_reason=ExclusionReason.NO_ELIGIBLE_EVIDENCE,
                    detail="No primary-filing spans published on or before as_of_date.",
                ),
            )

        audits: List[ExcludedSpanAudit] = []

        # 1. Detect binding full-theme exits / demergers / winding-down events
        #    Strictly scoped to verified listed-entity filings (`subject_is_filing_entity=True`,
        #    `ownership_pct > 0`, not fellow-sub/parent).
        binding_exit_spans: List[PrimaryEvidenceSpan] = []
        pending_exit_spans: List[PrimaryEvidenceSpan] = []
        disposed_subunits: Dict[str, date] = {}

        for span in relevant:
            if not span.verified_in_source:
                continue
            if compute_ownership_weight(span, self.catalog) <= 0.0:
                continue

            eff_date = span.event_effective_date or span.publish_date
            if span.corporate_action in self.FULL_EXIT_ACTIONS:
                if eff_date <= as_of_date:
                    binding_exit_spans.append(span)
                else:
                    pending_exit_spans.append(span)
            elif span.corporate_action == CorporateActionType.FULL_THEME_EXIT_PENDING_CLOSE:
                # Pending divestiture notices NEVER count as positive membership evidence,
                # even once expected eff_date <= as_of_date before a closing filing arrives.
                pending_exit_spans.append(span)
            elif (
                span.corporate_action == CorporateActionType.PARTIAL_SUBUNIT_DISPOSAL
                and span.sub_entity_id
                and eff_date <= as_of_date
            ):
                prev = disposed_subunits.get(span.sub_entity_id)
                if prev is None or eff_date > prev:
                    disposed_subunits[span.sub_entity_id] = eff_date

        # 2. Epoch-Aware Divestiture Break Operator (Full Exit)
        if binding_exit_spans:
            latest_exit_span = max(
                binding_exit_spans,
                key=lambda s: (s.event_effective_date or s.publish_date, s.publish_date),
            )
            exit_effective_date = (
                latest_exit_span.event_effective_date or latest_exit_span.publish_date
            )

            post_exit_reentry: List[PrimaryEvidenceSpan] = []
            superseded_doc_ids: List[str] = []
            blocked_lag_doc_ids: List[str] = []

            for span in relevant:
                if span in binding_exit_spans or span in pending_exit_spans:
                    continue
                if span.corporate_action == CorporateActionType.GLOBAL_PARENT_NON_REVERSAL:
                    audits.append(
                        ExcludedSpanAudit(
                            span_id=span.span_id,
                            doc_id=span.doc_id,
                            reason=ExclusionReason.GLOBAL_PARENT_NON_REVERSAL_IGNORED,
                            detail="Foreign parent event does not reverse listed Indian entity divestiture.",
                        )
                    )
                    continue
                if span.entity_scope in (
                    EntityScope.FELLOW_SUBSIDIARY_EXCLUDED,
                    EntityScope.PARENT_ENTITY_EXCLUDED,
                ):
                    reason = (
                        ExclusionReason.FELLOW_SUBSIDIARY_EXCLUDED
                        if span.entity_scope == EntityScope.FELLOW_SUBSIDIARY_EXCLUDED
                        else ExclusionReason.PARENT_GLOBAL_BLEED_EXCLUDED
                    )
                    audits.append(
                        ExcludedSpanAudit(
                            span_id=span.span_id,
                            doc_id=span.doc_id,
                            reason=reason,
                            detail="Excluded non-owned fellow subsidiary or foreign parent entity.",
                        )
                    )
                    continue

                # Fail closed: periodic filings missing fiscal_period_end_date cannot
                # prove they cover a post-exit period and must NEVER resurrect an exit!
                if (
                    span.section_type in PERIODIC_SECTION_TYPES
                    and span.fiscal_period_end_date is None
                ):
                    superseded_doc_ids.append(span.doc_id)
                    if span.publish_date > exit_effective_date:
                        blocked_lag_doc_ids.append(span.doc_id)
                    audits.append(
                        ExcludedSpanAudit(
                            span_id=span.span_id,
                            doc_id=span.doc_id,
                            reason=ExclusionReason.SUPERSEDED_PRE_BREAK,
                            detail=(
                                "Periodic filing missing fiscal_period_end_date failed closed "
                                f"against exit_effective_date ({exit_effective_date.isoformat()})."
                            ),
                        )
                    )
                    continue

                econ_ref_date = resolve_economic_reference_date(span)
                if econ_ref_date <= exit_effective_date:
                    superseded_doc_ids.append(span.doc_id)
                    is_pub_lag_trap = span.publish_date > exit_effective_date
                    if is_pub_lag_trap:
                        blocked_lag_doc_ids.append(span.doc_id)
                    audits.append(
                        ExcludedSpanAudit(
                            span_id=span.span_id,
                            doc_id=span.doc_id,
                            reason=ExclusionReason.SUPERSEDED_PRE_BREAK,
                            detail=(
                                f"Economic reference date ({econ_ref_date.isoformat()}) <= "
                                f"exit_effective_date ({exit_effective_date.isoformat()})"
                                + (
                                    f" [blocked publication-lag filing published {span.publish_date.isoformat()}]"
                                    if is_pub_lag_trap
                                    else ""
                                )
                            ),
                        )
                    )
                else:
                    # Strictly post-exit span: must still pass all entity/role/sanity filters!
                    rejection = self._filter_span(span, theme)
                    if rejection is not None:
                        audits.append(rejection)
                    else:
                        post_exit_reentry.append(span)

            if not post_exit_reentry:
                exit_citations = self.select_max_two_citations(
                    binding_exit_spans, theme, is_exit_record=True
                )
                consideration_note = (
                    f" (consideration Rs. {latest_exit_span.consideration_inr_cr:,.2f} Cr)"
                    if latest_exit_span.consideration_inr_cr is not None
                    else ""
                )
                summary = custom_summary or (
                    f"{company.company_name} exited {theme.theme_name} effective "
                    f"{exit_effective_date.isoformat()}{consideration_note}."
                )
                assert_neutral_copy(summary, "context_summary")

                membership = ThemeMembership(
                    company_isin=company.isin,
                    nse_symbol=company.nse_symbol,
                    company_name=company.company_name,
                    theme_id=theme.theme_id,
                    as_of_date=as_of_date,
                    membership_status="EXITED_DIVESTED",
                    evidence_certainty=EvidenceCertainty.EXITED_DIVESTED,
                    financial_materiality=FinancialMateriality.NONE_OR_EXITED,
                    commercial_maturity=CommercialMaturity.DIVESTED_WINDING_DOWN,
                    role_scope_label=(
                        latest_exit_span.role_scope_label
                        or f"Exited / Divested effective {exit_effective_date.isoformat()}"
                    ),
                    context_summary=summary,
                    citations=exit_citations,
                    active_exit_event={
                        "shock_type": latest_exit_span.corporate_action.value,
                        "exit_effective_date": exit_effective_date.isoformat(),
                        "consideration_inr_cr": latest_exit_span.consideration_inr_cr,
                        "accounting_note": latest_exit_span.accounting_note,
                        "superseded_doc_ids": tuple(dict.fromkeys(superseded_doc_ids)),
                        "blocked_publication_lag_doc_ids": tuple(
                            dict.fromkeys(blocked_lag_doc_ids)
                        ),
                    },
                    latest_filing_date=max(s.publish_date for s in binding_exit_spans),
                    blocked_span_audits=tuple(audits),
                    applied_hypotheses=(),
                )
                assert_neutral_copy(membership.to_dict(), "membership")
                return (membership, None)
            # If genuinely verified post-exit re-entry exists, proceed strictly with post_exit_reentry
            candidate_spans = post_exit_reentry
        else:
            candidate_spans = []
            for span in relevant:
                if span in pending_exit_spans:
                    continue
                if span.corporate_action in (
                    CorporateActionType.FULL_THEME_EXIT_PENDING_CLOSE,
                    CorporateActionType.PARTIAL_SUBUNIT_DISPOSAL,
                ):
                    continue
                # Partial sub-unit disposal gate (fail closed on missing fiscal_period_end_date)
                if span.sub_entity_id and span.sub_entity_id in disposed_subunits:
                    cutoff = disposed_subunits[span.sub_entity_id]
                    missing_period = (
                        span.section_type in PERIODIC_SECTION_TYPES
                        and span.fiscal_period_end_date is None
                    )
                    if missing_period or resolve_economic_reference_date(span) <= cutoff:
                        audits.append(
                            ExcludedSpanAudit(
                                span_id=span.span_id,
                                doc_id=span.doc_id,
                                reason=ExclusionReason.SUBUNIT_DISPOSED,
                                detail=(
                                    f"Sub-unit '{span.sub_entity_id}' disposed effective "
                                    f"{cutoff.isoformat()}; continuing divisions remain unaffected."
                                ),
                            )
                        )
                        continue
                rejection = self._filter_span(span, theme)
                if rejection is not None:
                    audits.append(rejection)
                else:
                    candidate_spans.append(span)

        # 3. Specialized Archetype #16 Financial Characteristics Gate (Fail-Closed!)
        applied_hyps: List[HypothesisMetadata] = list(
            self.catalog.select(
                "materiality_primary_min_pct",
                "materiality_meaningful_min_pct",
                "conglomerate_dilution_min_pct",
                "order_book_capex_materiality_cap",
                "unit_scale_consol_cap_multiplier",
                "citation_same_facet_jaccard_dedup",
                "citation_cross_facet_verbatim_jaccard",
            )
        )
        if theme.polarity == ThemePolarity.DISRUPTION_HEADWIND:
            applied_hyps.append(self.catalog.get("risk_corpus_idf_min"))
        if theme.requires_export_gate:
            applied_hyps.append(self.catalog.get("corridor_export_min_pct"))

        if theme.polarity == ThemePolarity.FINANCIAL_CHARACTERISTIC:
            if (
                theme.financial_dna_tag
                in ("dna_negative_working_capital", "dna_disciplined_wc", "dna_pricing_power")
                and financial_dna is None
            ):
                return (
                    None,
                    ExcludedCompanyAudit(
                        company_isin=company.isin,
                        nse_symbol=company.nse_symbol,
                        company_name=company.company_name,
                        theme_id=theme.theme_id,
                        primary_reason=ExclusionReason.MISSING_AUDITED_QUANTITATIVE_SNAPSHOT,
                        detail=(
                            f"Audited FinancialDnaSnapshot is required for '{theme.financial_dna_tag}' "
                            "(fail-closed against narrative-only bypass)."
                        ),
                        span_audits=tuple(audits),
                    ),
                )
            if financial_dna is not None:
                if theme.financial_dna_tag == "dna_pricing_power":
                    pp_eval = self.evaluate_pricing_power_dna(financial_dna)
                    applied_hyps.extend(pp_eval["applied_hypotheses"])
                    if pp_eval["management_spin_veto"]:
                        return (
                            None,
                            ExcludedCompanyAudit(
                                company_isin=company.isin,
                                nse_symbol=company.nse_symbol,
                                company_name=company.company_name,
                                theme_id=theme.theme_id,
                                primary_reason=ExclusionReason.MANAGEMENT_SPIN_VETO,
                                detail=(
                                    f"3Y Gross Margin contracted {pp_eval['gross_margin_3y_change_bps']} bps "
                                    f"with input pass-through beta {pp_eval['input_cost_passthrough_beta']}."
                                ),
                                span_audits=tuple(audits),
                            ),
                        )
                else:
                    wc_eval = self.evaluate_working_capital_dna(financial_dna)
                    applied_hyps.extend(wc_eval["applied_hypotheses"])
                    if wc_eval["distress_veto"] and theme.financial_dna_tag in (
                        "dna_negative_working_capital",
                        "dna_disciplined_wc",
                    ):
                        return (
                            None,
                            ExcludedCompanyAudit(
                                company_isin=company.isin,
                                nse_symbol=company.nse_symbol,
                                company_name=company.company_name,
                                theme_id=theme.theme_id,
                                primary_reason=ExclusionReason.WORKING_CAPITAL_DISTRESS_VETO,
                                detail=(
                                    f"Payable-Normalized OCF/EBITDA={wc_eval['payable_normalized_ocf_to_ebitda']} "
                                    f"(raw={wc_eval['raw_ocf_to_ebitda']}); veto reasons: "
                                    f"{', '.join(wc_eval['veto_reasons'])}."
                                ),
                                span_audits=tuple(audits),
                            ),
                        )
                    if (
                        theme.financial_dna_tag
                        and theme.financial_dna_tag not in wc_eval["assigned_tags"]
                    ):
                        return (
                            None,
                            ExcludedCompanyAudit(
                                company_isin=company.isin,
                                nse_symbol=company.nse_symbol,
                                company_name=company.company_name,
                                theme_id=theme.theme_id,
                                primary_reason=ExclusionReason.NO_ELIGIBLE_EVIDENCE,
                                detail=(
                                    f"Audited working-capital metrics assigned {wc_eval['assigned_tags']} "
                                    f"(required '{theme.financial_dna_tag}')."
                                ),
                                span_audits=tuple(audits),
                            ),
                        )

        # 4. Specialized Archetypes #4 & #11 Macro / Commodity Sign Gate (Fail-Closed!)
        macro_mat_override: Optional[FinancialMateriality] = None
        if theme.polarity == ThemePolarity.INPUT_OR_MACRO_BENEFICIARY:
            if macro_sensitivity is None:
                return (
                    None,
                    ExcludedCompanyAudit(
                        company_isin=company.isin,
                        nse_symbol=company.nse_symbol,
                        company_name=company.company_name,
                        theme_id=theme.theme_id,
                        primary_reason=ExclusionReason.MISSING_AUDITED_QUANTITATIVE_SNAPSHOT,
                        detail=(
                            "Audited MacroSensitivitySnapshot (Ind-AS 107 / Schedule III) is required "
                            "for INPUT_OR_MACRO_BENEFICIARY themes (fail-closed against sign inversion)."
                        ),
                        span_audits=tuple(audits),
                    ),
                )
            applied_hyps.extend(
                self.catalog.select(
                    "macro_primary_pbt_impact_min_pct",
                    "macro_meaningful_pbt_impact_min_pct",
                )
            )
            ok_macro, macro_reason, macro_mat_override, macro_detail = (
                self._evaluate_macro_snapshot(theme, macro_sensitivity)
            )
            if not ok_macro:
                return (
                    None,
                    ExcludedCompanyAudit(
                        company_isin=company.isin,
                        nse_symbol=company.nse_symbol,
                        company_name=company.company_name,
                        theme_id=theme.theme_id,
                        primary_reason=macro_reason or ExclusionReason.SIGN_INVERTED_MACRO_COMMODITY,
                        detail=macro_detail,
                        span_audits=tuple(audits),
                    ),
                )

        # 5. If zero eligible spans survive — OR only uncorroborated CHAIRMAN_LETTER prose —
        #    return auditable exclusion (ST-01 anti-buzzword guard).
        if not candidate_spans:
            primary_reason = (
                audits[0].reason if audits else ExclusionReason.NO_ELIGIBLE_EVIDENCE
            )
            detail = audits[0].detail if audits else "No eligible primary-source spans."
            return (
                None,
                ExcludedCompanyAudit(
                    company_isin=company.isin,
                    nse_symbol=company.nse_symbol,
                    company_name=company.company_name,
                    theme_id=theme.theme_id,
                    primary_reason=primary_reason,
                    detail=detail,
                    span_audits=tuple(audits),
                ),
            )

        if all(s.section_type == SectionType.CHAIRMAN_LETTER for s in candidate_spans):
            chair_audits = tuple(audits) + tuple(
                ExcludedSpanAudit(
                    span_id=s.span_id,
                    doc_id=s.doc_id,
                    reason=ExclusionReason.ASPIRATIONAL_ONLY_NO_OPERATIONAL_PROOF,
                    detail="Uncorroborated CHAIRMAN_LETTER aspirational commentary cannot activate theme membership.",
                )
                for s in candidate_spans
            )
            return (
                None,
                ExcludedCompanyAudit(
                    company_isin=company.isin,
                    nse_symbol=company.nse_symbol,
                    company_name=company.company_name,
                    theme_id=theme.theme_id,
                    primary_reason=ExclusionReason.ASPIRATIONAL_ONLY_NO_OPERATIONAL_PROOF,
                    detail="Only uncorroborated CHAIRMAN_LETTER commentary exists with zero operational or statutory anchor.",
                    span_audits=chair_audits,
                ),
            )

        # 6. Derive 3 Separate Transparent Axes (ZERO Single Blended Score!)
        certainty = self._derive_evidence_certainty(candidate_spans)
        materiality, is_conglomerate_peripheral, mat_scope_note = (
            self._derive_financial_materiality(candidate_spans)
        )
        if macro_mat_override is not None:
            materiality = macro_mat_override
        maturity = self._derive_commercial_maturity(candidate_spans)

        # Deduplicate applied hypotheses while preserving order
        seen_ids: Set[str] = set()
        unique_hyps: List[HypothesisMetadata] = []
        for h in applied_hyps:
            if h.rule_id not in seen_ids:
                seen_ids.add(h.rule_id)
                unique_hyps.append(h)

        citations = self.select_max_two_citations(candidate_spans, theme)
        role_scope_label = next(
            (s.role_scope_label for s in candidate_spans if s.role_scope_label),
            candidate_spans[0].commercial_role.value.replace("_", " ").title(),
        )
        pending_ca: Optional[Dict[str, Any]] = None
        if pending_exit_spans:
            p_span = pending_exit_spans[0]
            needs_close_check = (
                p_span.event_effective_date is not None
                and p_span.event_effective_date <= as_of_date
            )
            pending_ca = {
                "shock_type": p_span.corporate_action.value,
                "announced_date": p_span.publish_date.isoformat(),
                "expected_effective_date": (
                    p_span.event_effective_date.isoformat()
                    if p_span.event_effective_date
                    else None
                ),
                "consideration_inr_cr": p_span.consideration_inr_cr,
                "pending_close_verification_needed": needs_close_check,
            }

        summary = custom_summary or (
            f"{company.company_name} participates in {theme.theme_name} as "
            f"{role_scope_label} ({certainty.display_label}; {materiality.display_label}; "
            f"{maturity.display_label})."
        )
        assert_neutral_copy(summary, "context_summary")

        status = "PERIPHERAL_MENTION" if is_conglomerate_peripheral else "ACTIVE"
        membership = ThemeMembership(
            company_isin=company.isin,
            nse_symbol=company.nse_symbol,
            company_name=company.company_name,
            theme_id=theme.theme_id,
            as_of_date=as_of_date,
            membership_status=status,
            evidence_certainty=certainty,
            financial_materiality=materiality,
            commercial_maturity=maturity,
            role_scope_label=role_scope_label,
            materiality_scope_note=mat_scope_note,
            context_summary=summary,
            citations=citations,
            pending_corporate_action=pending_ca,
            latest_filing_date=max(s.publish_date for s in candidate_spans),
            blocked_span_audits=tuple(audits),
            applied_hypotheses=tuple(unique_hyps),
        )
        assert_neutral_copy(membership.to_dict(), "membership")
        return (membership, None)

    # ------------------------------------------------------------------
    # Variable-Count Theme Roster Builder (NO Fixed Company Limit!)
    # ------------------------------------------------------------------
    def build_variable_roster(
        self,
        theme: ThemeDefinition,
        companies: Sequence[CompanyRecord],
        spans: Sequence[PrimaryEvidenceSpan],
        as_of_date: date,
        *,
        financial_dna_by_isin: Optional[Dict[str, FinancialDnaSnapshot]] = None,
        macro_by_isin: Optional[Dict[str, MacroSensitivitySnapshot]] = None,
        custom_summaries: Optional[Dict[str, str]] = None,
    ) -> VariableThemeRoster:
        """Evaluate every candidate company and build a variable-size roster.

        Never pads narrow themes to an arbitrary count and never truncates broad
        themes. Groups active companies transparently by Commercial Maturity and
        Financial Materiality while separating `exited_or_divested`,
        `peripheral_mentions`, and `excluded_audit_log`.
        """
        dna_map = financial_dna_by_isin or {}
        macro_map = macro_by_isin or {}
        summary_map = custom_summaries or {}

        active: List[ThemeMembership] = []
        exited: List[ThemeMembership] = []
        peripheral: List[ThemeMembership] = []
        excluded: List[ExcludedCompanyAudit] = []

        for company in companies:
            membership, audit = self.classify_company_theme(
                company=company,
                theme=theme,
                spans=spans,
                as_of_date=as_of_date,
                financial_dna=dna_map.get(company.isin),
                macro_sensitivity=macro_map.get(company.isin),
                custom_summary=summary_map.get(company.isin),
            )
            if membership is not None:
                if membership.membership_status == "ACTIVE":
                    active.append(membership)
                elif membership.membership_status == "EXITED_DIVESTED":
                    exited.append(membership)
                elif membership.membership_status == "PERIPHERAL_MENTION":
                    peripheral.append(membership)
            elif audit is not None:
                excluded.append(audit)

        # Deterministic transparent lexicographic ordering (ZERO opaque score!)
        def _active_order_key(m: ThemeMembership) -> Tuple[int, int, int, int, str]:
            recency_ord = -(m.latest_filing_date.toordinal() if m.latest_filing_date else 0)
            return (
                m.commercial_maturity.sort_rank,
                m.financial_materiality.sort_rank,
                m.evidence_certainty.sort_rank,
                recency_ord,
                m.nse_symbol,
            )

        active.sort(key=_active_order_key)
        exited.sort(key=lambda m: m.nse_symbol)
        peripheral.sort(key=lambda m: m.nse_symbol)
        excluded.sort(key=lambda a: a.nse_symbol)

        grouped_maturity: Dict[str, Tuple[ThemeMembership, ...]] = {}
        for mat_level in (
            CommercialMaturity.AT_SCALE,
            CommercialMaturity.SCALING_ORDER_BOOK,
            CommercialMaturity.PILOT_MOU_RD,
        ):
            bucket = tuple(m for m in active if m.commercial_maturity == mat_level)
            if bucket:
                grouped_maturity[mat_level.value] = bucket

        grouped_materiality: Dict[str, Tuple[ThemeMembership, ...]] = {}
        for fin_level in (
            FinancialMateriality.PRIMARY,
            FinancialMateriality.MEANINGFUL,
            FinancialMateriality.UNDISCLOSED_BELOW_THRESHOLD,
            FinancialMateriality.MINOR,
        ):
            bucket = tuple(m for m in active if m.financial_materiality == fin_level)
            if bucket:
                grouped_materiality[fin_level.value] = bucket

        roster = VariableThemeRoster(
            theme_id=theme.theme_id,
            theme_name=theme.theme_name,
            archetype_id=theme.archetype_id,
            polarity=theme.polarity,
            as_of_date=as_of_date,
            active_members=tuple(active),
            grouped_by_maturity=grouped_maturity,
            grouped_by_materiality=grouped_materiality,
            exited_or_divested=tuple(exited),
            peripheral_mentions=tuple(peripheral),
            excluded_audit_log=tuple(excluded),
            applied_hypotheses=self.catalog.all_hypotheses(),
        )
        assert_neutral_copy(roster.to_dict(), f"roster.{theme.theme_id}")
        return roster
