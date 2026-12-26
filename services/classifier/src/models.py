"""Strictly separated 3-axis classification models for Lattice.

Design invariants:
1. Evidence Certainty, Financial Materiality, and Commercial Maturity are kept
   strictly separate — NO collapsed single opaque score field exists on any
   classification record.
2. Every heuristic rule threshold carries explicit `HypothesisMetadata` with
   `status="HYPOTHESIS_UNVALIDATED"` and `needs_empirical_validation=True`.
3. `VariableThemeRoster` enforces evidence-driven variable membership with zero
   fixed-count padding or arbitrary truncation, separating `active_members`,
   `exited_or_divested`, `peripheral_mentions`, and `excluded_audit_log`.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import date
from enum import Enum
from typing import Any, Dict, Optional, Tuple


class EvidenceCertainty(str, Enum):
    """Axis 1: How certain we are from primary filings that the listed entity participates."""

    AUDITED_STATUTORY = "AUDITED_STATUTORY"
    FILING_DISCLOSED = "FILING_DISCLOSED"
    EARLY_DISCLOSURE = "EARLY_DISCLOSURE"
    EXITED_DIVESTED = "EXITED_DIVESTED"
    INSUFFICIENT_OR_EXCLUDED = "INSUFFICIENT_OR_EXCLUDED"

    @property
    def display_label(self) -> str:
        return _EVIDENCE_CERTAINTY_META[self][0]

    @property
    def palette_token(self) -> str:
        return _EVIDENCE_CERTAINTY_META[self][1]

    @property
    def sort_rank(self) -> int:
        return _EVIDENCE_CERTAINTY_META[self][2]


_EVIDENCE_CERTAINTY_META = {
    EvidenceCertainty.AUDITED_STATUTORY: ("Audited / Statutory", "DIRECT_FILING", 1),
    EvidenceCertainty.FILING_DISCLOSED: ("Filing Disclosed", "DOCUMENTED", 2),
    EvidenceCertainty.EARLY_DISCLOSURE: ("Early Disclosure", "PROVISIONAL", 3),
    EvidenceCertainty.EXITED_DIVESTED: ("Exited / Divested", "DIVESTED_EXITED", 90),
    EvidenceCertainty.INSUFFICIENT_OR_EXCLUDED: ("Insufficient / Excluded", "UNVERIFIED", 99),
}


class FinancialMateriality(str, Enum):
    """Axis 2: How financially significant participation is to the listed company."""

    PRIMARY = "PRIMARY"
    MEANINGFUL = "MEANINGFUL"
    MINOR = "MINOR"
    UNDISCLOSED_BELOW_THRESHOLD = "UNDISCLOSED_BELOW_THRESHOLD"
    DISCLOSED_NOT_QUANTIFIED = "DISCLOSED_NOT_QUANTIFIED"
    NONE_OR_EXITED = "NONE_OR_EXITED"

    @property
    def display_label(self) -> str:
        return _FINANCIAL_MATERIALITY_META[self][0]

    @property
    def palette_token(self) -> str:
        return _FINANCIAL_MATERIALITY_META[self][1]

    @property
    def sort_rank(self) -> int:
        return _FINANCIAL_MATERIALITY_META[self][2]


_FINANCIAL_MATERIALITY_META = {
    FinancialMateriality.PRIMARY: ("Primary (>25%)", "CORE", 1),
    FinancialMateriality.MEANINGFUL: ("Meaningful (5-25%)", "MEANINGFUL", 2),
    FinancialMateriality.UNDISCLOSED_BELOW_THRESHOLD: ("Undisclosed (<10% Ind-AS)", "UNDISCLOSED", 3),
    FinancialMateriality.DISCLOSED_NOT_QUANTIFIED: ("Not quantified", "UNDISCLOSED", 3),
    FinancialMateriality.MINOR: ("Minor (<5%)", "SECONDARY", 4),
    FinancialMateriality.NONE_OR_EXITED: ("None / Exited", "DIVESTED_EXITED", 99),
}


class CommercialMaturity(str, Enum):
    """Axis 3: How commercially mature the company's participation is right now."""

    AT_SCALE = "AT_SCALE"
    SCALING_ORDER_BOOK = "SCALING_ORDER_BOOK"
    PILOT_MOU_RD = "PILOT_MOU_RD"
    DIVESTED_WINDING_DOWN = "DIVESTED_WINDING_DOWN"

    @property
    def display_label(self) -> str:
        return _COMMERCIAL_MATURITY_META[self][0]

    @property
    def palette_token(self) -> str:
        return _COMMERCIAL_MATURITY_META[self][1]

    @property
    def sort_rank(self) -> int:
        return _COMMERCIAL_MATURITY_META[self][2]


_COMMERCIAL_MATURITY_META = {
    CommercialMaturity.AT_SCALE: ("At Scale", "COMMERCIAL_SCALE", 1),
    CommercialMaturity.SCALING_ORDER_BOOK: ("Scaling / Order Book", "SCALING", 2),
    CommercialMaturity.PILOT_MOU_RD: ("Pilot / MoU / R&D", "PILOT_MOU", 3),
    CommercialMaturity.DIVESTED_WINDING_DOWN: ("Divested / Winding Down", "DIVESTED_EXITED", 99),
}


class SectionType(str, Enum):
    """Canonical 15-value corporate-filing section authority enum."""

    AUDITED_SEGMENT_NOTE = "AUDITED_SEGMENT_NOTE"
    AUDITED_FINANCIAL_STATEMENT = "AUDITED_FINANCIAL_STATEMENT"
    TECH_ABSORPTION_RD_ANNEXURE = "TECH_ABSORPTION_RD_ANNEXURE"
    BRSR_SUSTAINABILITY_XBRL = "BRSR_SUSTAINABILITY_XBRL"
    REG30_MATERIAL_EVENT = "REG30_MATERIAL_EVENT"
    RATING_RATIONALE = "RATING_RATIONALE"
    CONCALL_QA = "CONCALL_QA"
    DRHP_BUSINESS_OVERVIEW = "DRHP_BUSINESS_OVERVIEW"
    INVESTOR_PPT_SLIDE = "INVESTOR_PPT_SLIDE"
    MDA = "MDA"
    CONCALL_PREPARED_REMARKS = "CONCALL_PREPARED_REMARKS"
    CHAIRMAN_LETTER = "CHAIRMAN_LETTER"
    RELATED_PARTY_DISCLOSURE = "RELATED_PARTY_DISCLOSURE"
    RISK_FACTORS = "RISK_FACTORS"
    GOVERNANCE_CSR_BOILERPLATE = "GOVERNANCE_CSR_BOILERPLATE"


PERIODIC_SECTION_TYPES = frozenset(
    {
        SectionType.AUDITED_SEGMENT_NOTE,
        SectionType.AUDITED_FINANCIAL_STATEMENT,
        SectionType.TECH_ABSORPTION_RD_ANNEXURE,
        SectionType.BRSR_SUSTAINABILITY_XBRL,
        SectionType.INVESTOR_PPT_SLIDE,
        SectionType.MDA,
        SectionType.CHAIRMAN_LETTER,
        SectionType.RISK_FACTORS,
    }
)

STATUTORY_SECTION_TYPES = frozenset(
    {
        SectionType.AUDITED_SEGMENT_NOTE,
        SectionType.AUDITED_FINANCIAL_STATEMENT,
        SectionType.TECH_ABSORPTION_RD_ANNEXURE,
        SectionType.BRSR_SUSTAINABILITY_XBRL,
    }
)

SECTION_AUTHORITY_ORDER: Dict[SectionType, int] = {
    SectionType.AUDITED_SEGMENT_NOTE: 100,
    SectionType.AUDITED_FINANCIAL_STATEMENT: 95,
    SectionType.REG30_MATERIAL_EVENT: 90,
    SectionType.BRSR_SUSTAINABILITY_XBRL: 85,
    SectionType.TECH_ABSORPTION_RD_ANNEXURE: 80,
    SectionType.RATING_RATIONALE: 72,
    SectionType.CONCALL_QA: 68,
    SectionType.DRHP_BUSINESS_OVERVIEW: 65,
    SectionType.INVESTOR_PPT_SLIDE: 60,
    SectionType.MDA: 55,
    SectionType.CONCALL_PREPARED_REMARKS: 45,
    SectionType.RISK_FACTORS: 40,
    SectionType.CHAIRMAN_LETTER: 25,
    SectionType.RELATED_PARTY_DISCLOSURE: 0,
    SectionType.GOVERNANCE_CSR_BOILERPLATE: 0,
}


class EntityScope(str, Enum):
    """Form AOC-1 / Ind-AS 24 legal entity-boundary classification."""

    CONSOLIDATED = "CONSOLIDATED"
    STANDALONE = "STANDALONE"
    WHOLLY_OWNED_SUBSIDIARY = "WHOLLY_OWNED_SUBSIDIARY"
    PARTIAL_SUBSIDIARY_OR_JV = "PARTIAL_SUBSIDIARY_OR_JV"
    ASSOCIATE_INVESTMENT = "ASSOCIATE_INVESTMENT"
    FELLOW_SUBSIDIARY_EXCLUDED = "FELLOW_SUBSIDIARY_EXCLUDED"
    PARENT_ENTITY_EXCLUDED = "PARENT_ENTITY_EXCLUDED"


class CommercialRole(str, Enum):
    """Directional economic role of the filing entity relative to the theme."""

    SUPPLIER_BUILDER = "SUPPLIER_BUILDER"
    ENABLER_CONTROL_SOFTWARE = "ENABLER_CONTROL_SOFTWARE"
    INTERNAL_USER_CUSTOMER = "INTERNAL_USER_CUSTOMER"
    ONTOLOGY_CONFUSER_EXCLUDED = "ONTOLOGY_CONFUSER_EXCLUDED"
    MACRO_INPUT_EXPOSED = "MACRO_INPUT_EXPOSED"
    TRANSITION_EXPOSED_INCUMBENT = "TRANSITION_EXPOSED_INCUMBENT"
    CORRIDOR_BENEFICIARY = "CORRIDOR_BENEFICIARY"
    NON_COMMITTAL_DEFLECTION = "NON_COMMITTAL_DEFLECTION"


class CorporateActionType(str, Enum):
    """Corporate-action and structural-break signals."""

    NONE = "NONE"
    FULL_THEME_EXIT = "FULL_THEME_EXIT"
    FULL_THEME_EXIT_PENDING_CLOSE = "FULL_THEME_EXIT_PENDING_CLOSE"
    DISCONTINUED_OPERATIONS_CONFIRMATION = "DISCONTINUED_OPERATIONS_CONFIRMATION"
    DEMERGER = "DEMERGER"
    PARTIAL_SUBUNIT_DISPOSAL = "PARTIAL_SUBUNIT_DISPOSAL"
    ACQUISITION_LINE_ADD = "ACQUISITION_LINE_ADD"
    WINDING_DOWN = "WINDING_DOWN"
    GLOBAL_PARENT_NON_REVERSAL = "GLOBAL_PARENT_NON_REVERSAL"


class ThemePolarity(str, Enum):
    """Theme polarity determining section routing and sign enforcement."""

    BENEFICIARY_TAILWIND = "BENEFICIARY_TAILWIND"
    DISRUPTION_HEADWIND = "DISRUPTION_HEADWIND"
    INPUT_OR_MACRO_BENEFICIARY = "INPUT_OR_MACRO_BENEFICIARY"
    FINANCIAL_CHARACTERISTIC = "FINANCIAL_CHARACTERISTIC"


class ClaimFacet(str, Enum):
    """Distinct evidentiary facet used by the non-padding Max-2 citation selector."""

    QUANT_REVENUE_SEGMENT = "QUANT_REVENUE_SEGMENT"
    ORDER_BOOK_WIN = "ORDER_BOOK_WIN"
    STRATEGIC_PARTNERSHIP_PRODUCT = "STRATEGIC_PARTNERSHIP_PRODUCT"
    CAPEX_RD_COMMITMENT = "CAPEX_RD_COMMITMENT"
    FORWARD_GUIDANCE_QA = "FORWARD_GUIDANCE_QA"
    CORPORATE_ACTION_EXIT = "CORPORATE_ACTION_EXIT"
    LEGACY_EXPOSURE_PROOF = "LEGACY_EXPOSURE_PROOF"
    PIVOT_MITIGATION_PROOF = "PIVOT_MITIGATION_PROOF"
    FINANCIAL_DNA_METRIC = "FINANCIAL_DNA_METRIC"
    MACRO_SENSITIVITY_PROOF = "MACRO_SENSITIVITY_PROOF"


class TableScope(str, Enum):
    """Distinguishes company actuals from industry TAM or peer tables."""

    COMPANY_ACTUAL = "COMPANY_ACTUAL"
    INDUSTRY_TAM = "INDUSTRY_TAM"
    PEER_BENCHMARK = "PEER_BENCHMARK"


class ExclusionReason(str, Enum):
    """Deterministic audit reason codes for excluded spans or companies."""

    FELLOW_SUBSIDIARY_EXCLUDED = "FELLOW_SUBSIDIARY_EXCLUDED"
    PARENT_GLOBAL_BLEED_EXCLUDED = "PARENT_GLOBAL_BLEED_EXCLUDED"
    CUSTOMER_USER_ONLY = "CUSTOMER_USER_ONLY"
    ONTOLOGY_CONFUSER_RPA = "ONTOLOGY_CONFUSER_RPA"
    MDA_MACRO_BOILERPLATE = "MDA_MACRO_BOILERPLATE"
    ANALYST_QUESTION_CONTEXT_ONLY = "ANALYST_QUESTION_CONTEXT_ONLY"
    NON_COMMITTAL_DEFLECTION = "NON_COMMITTAL_DEFLECTION"
    RISK_BOILERPLATE_LOW_IDF = "RISK_BOILERPLATE_LOW_IDF"
    RISK_FACTOR_DISALLOWED_ON_TAILWIND = "RISK_FACTOR_DISALLOWED_ON_TAILWIND"
    GOVERNANCE_OR_RPT_NON_EVIDENCE = "GOVERNANCE_OR_RPT_NON_EVIDENCE"
    CONGLOMERATE_BELOW_1PCT = "CONGLOMERATE_BELOW_1PCT"
    UNIT_SCALE_SANITY_FAILED = "UNIT_SCALE_SANITY_FAILED"
    INDUSTRY_TAM_TABLE_REJECTED = "INDUSTRY_TAM_TABLE_REJECTED"
    SIGN_INVERTED_MACRO_COMMODITY = "SIGN_INVERTED_MACRO_COMMODITY"
    WORKING_CAPITAL_DISTRESS_VETO = "WORKING_CAPITAL_DISTRESS_VETO"
    MANAGEMENT_SPIN_VETO = "MANAGEMENT_SPIN_VETO"
    MISSING_AUDITED_QUANTITATIVE_SNAPSHOT = "MISSING_AUDITED_QUANTITATIVE_SNAPSHOT"
    ASPIRATIONAL_ONLY_NO_OPERATIONAL_PROOF = "ASPIRATIONAL_ONLY_NO_OPERATIONAL_PROOF"
    EXPORT_CORRIDOR_GATE_FAILED = "EXPORT_CORRIDOR_GATE_FAILED"
    UNVERIFIED_SOURCE = "UNVERIFIED_SOURCE"
    CONTEXT_INVERSION_FAILED = "CONTEXT_INVERSION_FAILED"
    SUPERSEDED_PRE_BREAK = "SUPERSEDED_PRE_BREAK"
    SUBUNIT_DISPOSED = "SUBUNIT_DISPOSED"
    DIVESTED_OR_WINDING_DOWN = "DIVESTED_OR_WINDING_DOWN"
    GLOBAL_PARENT_NON_REVERSAL_IGNORED = "GLOBAL_PARENT_NON_REVERSAL_IGNORED"
    NO_ELIGIBLE_EVIDENCE = "NO_ELIGIBLE_EVIDENCE"


class ValueChainEdgeType(str, Enum):
    """Typed directed value-chain relationship edges across themes."""

    # v2 semantic relationship taxonomy (§9)
    ACTUAL_SUPPLIER = "ACTUAL_SUPPLIER"
    ACTUAL_CUSTOMER = "ACTUAL_CUSTOMER"
    INDUSTRY_DEPENDENCY = "INDUSTRY_DEPENDENCY"
    ENABLES_DOWNSTREAM = "ENABLES_DOWNSTREAM"
    SHARED_TECHNOLOGY = "SHARED_TECHNOLOGY"
    COMPLEMENTARY_PRODUCT = "COMPLEMENTARY_PRODUCT"
    COMPETING_TECHNOLOGY = "COMPETING_TECHNOLOGY"
    SUBSTITUTE = "SUBSTITUTE"
    MACRO_EXPOSURE = "MACRO_EXPOSURE"
    FINANCIAL_INTERMEDIARY = "FINANCIAL_INTERMEDIARY"

    # Legacy v1 edge types retained for seed/launch backward compatibility
    UPSTREAM_SUPPLIES = "UPSTREAM_SUPPLIES"
    DOWNSTREAM_BUYS = "DOWNSTREAM_BUYS"
    ENABLES_TECH = "ENABLES_TECH"
    SUBSTITUTES = "SUBSTITUTES"
    CO_BENEFICIARY_MACRO = "CO_BENEFICIARY_MACRO"
    SHARED_CAPABILITY_BRIDGE = "SHARED_CAPABILITY_BRIDGE"
    COMPETES_WITH = "COMPETES_WITH"


@dataclass(frozen=True)
class HypothesisMetadata:
    """Explicit epistemic marker attached to every unvalidated threshold/rule."""

    rule_id: str
    parameter_name: str
    assumed_value: Any
    rationale: str
    status: str = "HYPOTHESIS_UNVALIDATED"
    needs_empirical_validation: bool = True
    validation_benchmark: str = "NSE_500_INDEPENDENT_HUMAN_REVIEW_PENDING"

    def to_dict(self) -> Dict[str, Any]:
        return {
            "rule_id": self.rule_id,
            "parameter_name": self.parameter_name,
            "assumed_value": self.assumed_value,
            "rationale": self.rationale,
            "status": self.status,
            "needs_empirical_validation": self.needs_empirical_validation,
            "validation_benchmark": self.validation_benchmark,
        }


@dataclass(frozen=True)
class CompanyRecord:
    """Canonical NSE 500 listed entity metadata (strictly air-gapped from EOD quotes)."""

    isin: str
    nse_symbol: str
    company_name: str
    legal_name: str
    nse_industry: str
    cap_tier: str = "Large"
    fiscal_calendar: str = "APR_MAR"
    is_bfsi: bool = False


@dataclass(frozen=True)
class ThemeDefinition:
    """Theme metadata governing routing, polarity, and disambiguation rules."""

    theme_id: str
    theme_name: str
    archetype_id: str
    polarity: ThemePolarity = ThemePolarity.BENEFICIARY_TAILWIND
    description: str = ""
    supplier_or_builder_only: bool = True
    requires_export_gate: bool = False
    macro_direction_sign: Optional[int] = None  # +1 for positive sensitivity, -1 for inverse (e.g. falling crude)
    financial_dna_tag: Optional[str] = None
    negative_disambiguators: Tuple[str, ...] = ()


@dataclass(frozen=True)
class PrimaryEvidenceSpan:
    """Verifiable corporate-filing evidence span with temporal & boundary metadata."""

    span_id: str
    doc_id: str
    company_isin: str
    theme_id: str
    doc_type: str
    fiscal_period: str
    publish_date: date
    section_type: SectionType
    entity_scope: EntityScope
    ownership_pct: float
    commercial_role: CommercialRole
    verbatim_quote: str
    verified_in_source: bool
    fiscal_period_end_date: Optional[date] = None
    event_effective_date: Optional[date] = None
    is_macro_overview_boilerplate: bool = False
    subject_is_filing_entity: bool = True
    sub_entity_id: Optional[str] = None
    corporate_action: CorporateActionType = CorporateActionType.NONE
    claim_facet: ClaimFacet = ClaimFacet.STRATEGIC_PARTNERSHIP_PRODUCT
    fact_event_key: Optional[str] = None
    maturity_signal: Optional[CommercialMaturity] = None
    disclosed_revenue_inr_cr: Optional[float] = None
    consolidated_revenue_inr_cr: Optional[float] = None
    disclosed_share_pct: Optional[float] = None
    disclosed_order_or_capex_inr_cr: Optional[float] = None
    dedicated_strategic_vertical: bool = False
    materiality_explicitly_undisclosed: bool = False
    materiality_scope_note: Optional[str] = None
    role_scope_label: Optional[str] = None
    table_scope: TableScope = TableScope.COMPANY_ACTUAL
    is_recurring_multi_period: bool = False
    risk_corpus_idf: Optional[float] = None
    export_revenue_pct: Optional[float] = None
    overseas_oem_qualified: bool = False
    consideration_inr_cr: Optional[float] = None
    accounting_note: Optional[str] = None
    speaker_role: Optional[str] = None
    parent_question_summary: Optional[str] = None
    page_number: int = 1
    source_url: str = ""
    context_before: str = ""
    context_after: str = ""
    context_consistent: bool = True
    numeric_lock_passed: bool = True


@dataclass(frozen=True)
class FinancialDnaSnapshot:
    """Audited Ind-AS / MCA Schedule III financial metrics for Archetype #16."""

    company_isin: str
    fiscal_year: str
    ebitda_inr_cr: float
    raw_ocf_inr_cr: float
    cogs_inr_cr: float
    dpo_days: float
    prev_dpo_days: float
    sector_median_dpo_days: float
    dso_yoy_delta_days: float
    dio_yoy_delta_days: float
    median_3y_ccc_days: float
    current_ratio: float
    nwc_turnover: float
    interest_coverage_ratio: float
    altman_z_score: float
    payables_overdue_180d_pct: float = 0.0
    msme_overdue_pct: float = 0.0
    caro_2020_distress_flag: bool = False
    wc_distress_payable_stretch_flag: bool = False
    ccc_better_than_sector_p65: bool = False
    gross_margin_3y_change_bps: float = 0.0
    input_cost_passthrough_beta: float = 0.0


@dataclass(frozen=True)
class MacroSensitivitySnapshot:
    """Statutory Ind-AS 107 / Schedule III sensitivity for Archetypes #4 & #11.

    Computed strictly from audited corporate filings and official public macro
    series (RBI/EIA/LME) — NEVER from NSE MCP equity price streams.
    """

    company_isin: str
    fiscal_year: str
    metric_kind: str  # "COMMODITY_GM_BETA" | "FX_5PCT_PBT" | "RATE_50BPS_PBT"
    sensitivity_sign: int  # +1 if factor rise helps margins/PBT, -1 if factor fall helps
    rm_or_exposure_share_pct: float
    pbt_impact_pct: Optional[float] = None
    commodity_gm_beta: Optional[float] = None
    filing_directional_confirmed: bool = True


@dataclass(frozen=True)
class SelectedCitation:
    """Verified primary-source citation selected for a ThemeMembership (max 2)."""

    span_id: str
    doc_id: str
    doc_type: str
    section_type: SectionType
    claim_facet: ClaimFacet
    fiscal_period: str
    fiscal_period_end_date: Optional[date]
    event_effective_date: Optional[date]
    publish_date: date
    page_number: int
    source_url: str
    verbatim_quote: str
    verified_in_source: bool
    citation_mode: str = "VERIFIED_EXCERPT"
    verified_verbatim: bool = True
    short_source_label: Optional[str] = None

    def to_dict(self) -> Dict[str, Any]:
        return {
            "span_id": self.span_id,
            "doc_id": self.doc_id,
            "doc_type": self.doc_type,
            "section_type": self.section_type.value,
            "claim_facet": self.claim_facet.value,
            "fiscal_period": self.fiscal_period,
            "fiscal_period_end_date": (
                self.fiscal_period_end_date.isoformat()
                if self.fiscal_period_end_date
                else None
            ),
            "event_effective_date": (
                self.event_effective_date.isoformat()
                if self.event_effective_date
                else None
            ),
            "publish_date": self.publish_date.isoformat(),
            "page_number": self.page_number,
            "source_url": self.source_url,
            "verbatim_quote": self.verbatim_quote,
            "verified_in_source": self.verified_in_source,
            "citation_mode": self.citation_mode,
            "verified_verbatim": self.verified_verbatim,
            "short_source_label": self.short_source_label,
        }


@dataclass(frozen=True)
class ExcludedSpanAudit:
    """Traceable record explaining why an individual span was rejected/superseded."""

    span_id: str
    doc_id: str
    reason: ExclusionReason
    detail: str

    def to_dict(self) -> Dict[str, Any]:
        return {
            "span_id": self.span_id,
            "doc_id": self.doc_id,
            "reason": self.reason.value,
            "detail": self.detail,
        }


@dataclass(frozen=True)
class ExcludedCompanyAudit:
    """Traceable audit record for a company excluded from a theme roster."""

    company_isin: str
    nse_symbol: str
    company_name: str
    theme_id: str
    primary_reason: ExclusionReason
    detail: str
    span_audits: Tuple[ExcludedSpanAudit, ...] = ()

    def to_dict(self) -> Dict[str, Any]:
        return {
            "company_isin": self.company_isin,
            "nse_symbol": self.nse_symbol,
            "company_name": self.company_name,
            "theme_id": self.theme_id,
            "primary_reason": self.primary_reason.value,
            "detail": self.detail,
            "span_audits": [a.to_dict() for a in self.span_audits],
        }


@dataclass(frozen=True)
class ThemeMembership:
    """Transparent 3-axis classification of a single (company, theme) pair.

    Strictly omits any single blended numeric confidence score.
    """

    company_isin: str
    nse_symbol: str
    company_name: str
    theme_id: str
    as_of_date: date
    membership_status: str  # "ACTIVE" | "EXITED_DIVESTED" | "PERIPHERAL_MENTION" | "EXCLUDED"
    evidence_certainty: EvidenceCertainty
    financial_materiality: FinancialMateriality
    commercial_maturity: CommercialMaturity
    role_scope_label: str
    context_summary: str
    citations: Tuple[SelectedCitation, ...]
    materiality_scope_note: Optional[str] = None
    active_exit_event: Optional[Dict[str, Any]] = None
    pending_corporate_action: Optional[Dict[str, Any]] = None
    latest_filing_date: Optional[date] = None
    blocked_span_audits: Tuple[ExcludedSpanAudit, ...] = ()
    applied_hypotheses: Tuple[HypothesisMetadata, ...] = ()

    @property
    def is_active(self) -> bool:
        return self.membership_status == "ACTIVE"

    def to_dict(self) -> Dict[str, Any]:
        return {
            "company_isin": self.company_isin,
            "nse_symbol": self.nse_symbol,
            "company_name": self.company_name,
            "theme_id": self.theme_id,
            "as_of_date": self.as_of_date.isoformat(),
            "membership_status": self.membership_status,
            "is_active": self.is_active,
            "axes": {
                "evidence_certainty": {
                    "code": self.evidence_certainty.value,
                    "label": self.evidence_certainty.display_label,
                    "palette_token": self.evidence_certainty.palette_token,
                },
                "financial_materiality": {
                    "code": self.financial_materiality.value,
                    "label": self.financial_materiality.display_label,
                    "palette_token": self.financial_materiality.palette_token,
                },
                "commercial_maturity": {
                    "code": self.commercial_maturity.value,
                    "label": self.commercial_maturity.display_label,
                    "palette_token": self.commercial_maturity.palette_token,
                },
            },
            "role_scope_label": self.role_scope_label,
            "materiality_scope_note": self.materiality_scope_note,
            "context_summary": self.context_summary,
            "citations": [c.to_dict() for c in self.citations],
            "active_exit_event": self.active_exit_event,
            "pending_corporate_action": self.pending_corporate_action,
            "latest_filing_date": (
                self.latest_filing_date.isoformat()
                if self.latest_filing_date
                else None
            ),
            "blocked_span_audits": [a.to_dict() for a in self.blocked_span_audits],
            "applied_hypotheses": [h.to_dict() for h in self.applied_hypotheses],
        }


@dataclass(frozen=True)
class VariableThemeRoster:
    """Evidence-driven variable-count theme membership roster (no fixed quota)."""

    theme_id: str
    theme_name: str
    archetype_id: str
    polarity: ThemePolarity
    as_of_date: date
    active_members: Tuple[ThemeMembership, ...]
    grouped_by_maturity: Dict[str, Tuple[ThemeMembership, ...]]
    grouped_by_materiality: Dict[str, Tuple[ThemeMembership, ...]]
    exited_or_divested: Tuple[ThemeMembership, ...] = ()
    peripheral_mentions: Tuple[ThemeMembership, ...] = ()
    excluded_audit_log: Tuple[ExcludedCompanyAudit, ...] = ()
    applied_hypotheses: Tuple[HypothesisMetadata, ...] = ()

    @property
    def active_count(self) -> int:
        return len(self.active_members)

    @property
    def exited_count(self) -> int:
        return len(self.exited_or_divested)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "theme_id": self.theme_id,
            "theme_name": self.theme_name,
            "archetype_id": self.archetype_id,
            "polarity": self.polarity.value,
            "as_of_date": self.as_of_date.isoformat(),
            "active_count": self.active_count,
            "exited_count": self.exited_count,
            "active_members": [m.to_dict() for m in self.active_members],
            "grouped_by_maturity": {
                k: [m.nse_symbol for m in v]
                for k, v in self.grouped_by_maturity.items()
            },
            "grouped_by_materiality": {
                k: [m.nse_symbol for m in v]
                for k, v in self.grouped_by_materiality.items()
            },
            "exited_or_divested": [m.to_dict() for m in self.exited_or_divested],
            "peripheral_mentions": [m.to_dict() for m in self.peripheral_mentions],
            "excluded_audit_log": [a.to_dict() for a in self.excluded_audit_log],
            "applied_hypotheses": [h.to_dict() for h in self.applied_hypotheses],
        }


@dataclass(frozen=True)
class ValueChainLink:
    """Directed typed value-chain edge connecting two themes for recursive traversal."""

    edge_id: str
    source_theme_id: str
    target_theme_id: str
    edge_type: ValueChainEdgeType
    economic_verb: str
    bridge_symbols: Tuple[str, ...] = ()
    hypothesis: HypothesisMetadata = field(
        default_factory=lambda: HypothesisMetadata(
            rule_id="vc_edge_relevance",
            parameter_name="edge_inclusion",
            assumed_value="curated_filing_backed",
            rationale="Value-chain adjacency links remain working hypotheses until validated across NSE 500 disclosures.",
        )
    )
