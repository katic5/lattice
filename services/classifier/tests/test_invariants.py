"""Comprehensive invariant tests for Lattice's 3-axis classification engine & SQLite store.

Covers:
1. Sona Comstar Dynamic Multi-Card Classification (`thm_robotics` vs
   `thm_ev_components` vs `thm_railway_modernisation`) with distinct max-2 citations.
2. Variable Evidence-Driven Membership: 3-company narrow theme (zero padding)
   AND 18-company broad theme (zero artificial truncation!).
3. Entity-Boundary, Customer-vs-Supplier Inversion, RPA Software Exclusion,
   MDA Macro-Boilerplate, Analyst-Question-Only, Industry-TAM Table, and
   100x Lakhs-vs-Crores Consolidated-Denominator Sanity Gates.
4. Non-Padding Max-2 Citation Selector + Atomic Single-Citation Provenance Lock.
5. Archetype #13 Transition Watch (polarity-inverted Risk Factors + Corpus-IDF +
   balanced Legacy/Pivot dual citations + neutral framing).
6. Archetype #16 Payable-Normalized Core OCF & MCA Schedule III Anti-Distress Guard.
7. Archetypes #4 & #11 Signed Macro / Commodity Sensitivity (`ASIANPAINT` vs `ONGC`).
8. Zero-Opaque-Score Schema Audit, `HypothesisMetadata` Validation, Winding-Down
   Exclusion (`TATAMOTORS`), and Neutrality Lexicon Guard.
9. Local SQLite 3.54 Snapshot Exporter Round-Trip: FTS5 Full-Text Search,
   Cycle-Safe Recursive CTE Value-Chain Traversal, and NSE MCP Legal Air-Gap.
"""

from __future__ import annotations

from dataclasses import fields as dataclass_fields
from datetime import date
from pathlib import Path
import sqlite3
import sys
import tempfile
import unittest

_SERVICE_ROOT = str(Path(__file__).resolve().parents[1])
if _SERVICE_ROOT not in sys.path:
    sys.path.insert(0, _SERVICE_ROOT)

from src.engine import (  # noqa: E402
    ClassificationEngine,
    verify_atomic_single_citation_lock,
)
from src.fixtures import (  # noqa: E402
    get_abb_retained_theme_spans,
    get_core_companies,
    get_core_themes,
    get_value_chain_links,
    get_verified_robotics_universe_spans,
)
from src.lexicon import (  # noqa: E402
    LexiconViolationError,
    assert_neutral_copy,
    lint_text_neutrality,
)
from src.models import (  # noqa: E402
    ClaimFacet,
    CommercialMaturity,
    CommercialRole,
    CompanyRecord,
    CorporateActionType,
    EntityScope,
    EvidenceCertainty,
    ExclusionReason,
    FinancialDnaSnapshot,
    FinancialMateriality,
    MacroSensitivitySnapshot,
    PrimaryEvidenceSpan,
    SectionType,
    TableScope,
    ThemeDefinition,
    ThemeMembership,
    ThemePolarity,
    VariableThemeRoster,
)
from src.sqlite_store import ClassifierSqliteStore  # noqa: E402


class TestLatticeClassifierInvariants(unittest.TestCase):
    """System-wide architectural, mathematical, and legal-boundary invariants."""

    def setUp(self) -> None:
        self.engine = ClassificationEngine()
        self.themes = get_core_themes()
        self.companies = get_core_companies()
        self.as_of = date(2026, 12, 24)

    # ------------------------------------------------------------------
    # 1. Sona Comstar Dynamic Multi-Card Test
    # ------------------------------------------------------------------
    def test_sona_comstar_dynamic_multi_card_classification_and_citations(self) -> None:
        sona = self.companies["SONACOMS"]
        spans = get_verified_robotics_universe_spans() + (
            # EV Components card (Audited / Statutory | Primary >25% | At Scale)
            PrimaryEvidenceSpan(
                span_id="sonacoms_ev_seg_fy26",
                doc_id="doc_sonacoms_fy26_ar",
                company_isin=sona.isin,
                theme_id="thm_ev_components",
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 10),
                section_type=SectionType.AUDITED_SEGMENT_NOTE,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                claim_facet=ClaimFacet.QUANT_REVENUE_SEGMENT,
                fact_event_key="sonacoms_fy26_bev_share",
                maturity_signal=CommercialMaturity.AT_SCALE,
                is_recurring_multi_period=True,
                disclosed_share_pct=34.0,
                role_scope_label="BEV Differential Assemblies, Traction Motors & Precision Gears",
                page_number=74,
                source_url="https://www.bseindia.com/sonacoms-fy26-ar.pdf#page=74",
                verbatim_quote="Battery Electric Vehicle (BEV) drivetrain components contributed 34% of FY26 consolidated revenue of Rs. 4,475 crore.",
                verified_in_source=True,
            ),
            PrimaryEvidenceSpan(
                span_id="sonacoms_ev_orderbook_ppt",
                doc_id="doc_sonacoms_q4fy26_ppt",
                company_isin=sona.isin,
                theme_id="thm_ev_components",
                doc_type="INVESTOR_PPT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 5, 14),
                section_type=SectionType.INVESTOR_PPT_SLIDE,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                claim_facet=ClaimFacet.ORDER_BOOK_WIN,
                fact_event_key="sonacoms_fy26_ev_orderbook",
                maturity_signal=CommercialMaturity.AT_SCALE,
                page_number=18,
                source_url="https://www.bseindia.com/sonacoms-q4fy26-ppt.pdf#page=18",
                verbatim_quote="EV programs account for 76% of the Rs. 24,200 crore net order book across global OEM platforms.",
                verified_in_source=True,
            ),
            # Railway Modernisation card (Escorts Kubota RED Jun 1, 2025 -> Meaningful / At Scale)
            PrimaryEvidenceSpan(
                span_id="sonacoms_rail_red_fy26",
                doc_id="doc_sonacoms_fy26_ar",
                company_isin=sona.isin,
                theme_id="thm_railway_modernisation",
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 10),
                section_type=SectionType.AUDITED_SEGMENT_NOTE,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                claim_facet=ClaimFacet.QUANT_REVENUE_SEGMENT,
                fact_event_key="sonacoms_escorts_red_acq",
                maturity_signal=CommercialMaturity.AT_SCALE,
                is_recurring_multi_period=True,
                disclosed_share_pct=18.5,
                role_scope_label="Railway Braking Systems & Couplers (Escorts Kubota RED)",
                page_number=82,
                source_url="https://www.bseindia.com/sonacoms-fy26-ar.pdf#page=82",
                verbatim_quote="Following the Rs. 1,600 crore Escorts Kubota Railway Equipment Division acquisition effective June 1, 2025, Railway systems contributed 18.5% of consolidated turnover.",
                verified_in_source=True,
            ),
        )

        # Card 1: Robotics (Post Q2 FY27 4% / ~Rs. 900 Cr order book across 5 programs)
        # -> (FILING_DISCLOSED, MINOR, SCALING_ORDER_BOOK)
        m_rob, _ = self.engine.classify_company_theme(
            sona, self.themes["thm_robotics"], spans, self.as_of
        )
        assert m_rob is not None
        self.assertEqual(m_rob.evidence_certainty, EvidenceCertainty.FILING_DISCLOSED)
        self.assertEqual(m_rob.financial_materiality, FinancialMateriality.MINOR)
        self.assertEqual(m_rob.commercial_maturity, CommercialMaturity.SCALING_ORDER_BOOK)
        self.assertEqual(len(m_rob.citations), 2)

        # Card 2: EV Components -> (AUDITED_STATUTORY, PRIMARY, AT_SCALE)
        m_ev, _ = self.engine.classify_company_theme(
            sona, self.themes["thm_ev_components"], spans, self.as_of
        )
        assert m_ev is not None
        self.assertEqual(m_ev.evidence_certainty, EvidenceCertainty.AUDITED_STATUTORY)
        self.assertEqual(m_ev.financial_materiality, FinancialMateriality.PRIMARY)
        self.assertEqual(m_ev.commercial_maturity, CommercialMaturity.AT_SCALE)
        self.assertEqual(len(m_ev.citations), 2)

        # Card 3: Railway Modernisation -> (AUDITED_STATUTORY, MEANINGFUL, AT_SCALE) w/ 1 citation (non-padding!)
        m_rail, _ = self.engine.classify_company_theme(
            sona, self.themes["thm_railway_modernisation"], spans, self.as_of
        )
        assert m_rail is not None
        self.assertEqual(m_rail.evidence_certainty, EvidenceCertainty.AUDITED_STATUTORY)
        self.assertEqual(m_rail.financial_materiality, FinancialMateriality.MEANINGFUL)
        self.assertEqual(m_rail.commercial_maturity, CommercialMaturity.AT_SCALE)
        self.assertEqual(len(m_rail.citations), 1)

        # Citations are completely disjoint across theme cards!
        rob_ids = {c.span_id for c in m_rob.citations}
        ev_ids = {c.span_id for c in m_ev.citations}
        rail_ids = {c.span_id for c in m_rail.citations}
        self.assertTrue(rob_ids.isdisjoint(ev_ids))
        self.assertTrue(rob_ids.isdisjoint(rail_ids))
        self.assertTrue(ev_ids.isdisjoint(rail_ids))

    # ------------------------------------------------------------------
    # 2. Variable Theme Membership (3-company narrow & 18-company broad)
    # ------------------------------------------------------------------
    def test_variable_membership_narrow_3_and_broad_18_without_fixed_cap(self) -> None:
        narrow_theme = ThemeDefinition(
            theme_id="thm_narrow_specialty",
            theme_name="Specialty Nuclear Precision Subsystems",
            archetype_id="ARCH_INDUSTRY_BOTTLENECKS",
        )
        broad_theme = ThemeDefinition(
            theme_id="thm_broad_mfg_capex",
            theme_name="Domestic Industrial Capex Beneficiaries",
            archetype_id="ARCH_CAPEX_CYCLES",
        )

        def _make_batch(theme_id: str, count: int) -> tuple:
            cos = []
            spans = []
            for idx in range(1, count + 1):
                isin = f"INE999{theme_id[-3:].upper()}{idx:04d}"
                sym = f"CO{theme_id[-2:].upper()}{idx:02d}"
                cos.append(
                    CompanyRecord(
                        isin=isin,
                        nse_symbol=sym,
                        company_name=f"Industrial Co {idx}",
                        legal_name=f"Industrial Co {idx} Limited",
                        nse_industry="Industrial Products",
                    )
                )
                spans.append(
                    PrimaryEvidenceSpan(
                        span_id=f"sp_{theme_id}_{idx}",
                        doc_id=f"doc_{theme_id}_{idx}",
                        company_isin=isin,
                        theme_id=theme_id,
                        doc_type="ANNUAL_REPORT",
                        fiscal_period="FY26",
                        fiscal_period_end_date=date(2026, 3, 31),
                        publish_date=date(2026, 6, 1),
                        section_type=SectionType.AUDITED_SEGMENT_NOTE,
                        entity_scope=EntityScope.CONSOLIDATED,
                        ownership_pct=100.0,
                        commercial_role=CommercialRole.SUPPLIER_BUILDER,
                        claim_facet=ClaimFacet.QUANT_REVENUE_SEGMENT,
                        maturity_signal=CommercialMaturity.AT_SCALE,
                        disclosed_share_pct=30.0 if idx <= 5 else 12.0,
                        page_number=50,
                        source_url=f"https://www.bseindia.com/{sym.lower()}-fy26.pdf#page=50",
                        verbatim_quote=f"Industrial Co {idx} reported verified segment revenue in {theme_id}.",
                        verified_in_source=True,
                    )
                )
            return cos, spans

        narrow_cos, narrow_spans = _make_batch(narrow_theme.theme_id, 3)
        narrow_roster = self.engine.build_variable_roster(
            narrow_theme, narrow_cos, narrow_spans, self.as_of
        )
        self.assertEqual(narrow_roster.active_count, 3)

        broad_cos, broad_spans = _make_batch(broad_theme.theme_id, 18)
        broad_roster = self.engine.build_variable_roster(
            broad_theme, broad_cos, broad_spans, self.as_of
        )
        self.assertEqual(broad_roster.active_count, 18)
        self.assertGreater(broad_roster.active_count, 16)

    # ------------------------------------------------------------------
    # 3. Anti-Trap Gates (HONAUT, Customer Inversion, RPA, Macro Boilerplate,
    #    Analyst Question, TAM Table, 100x Unit-Scale Error, Winding Down)
    # ------------------------------------------------------------------
    def test_entity_boundary_role_inversion_rpa_boilerplate_and_unit_sanity_gates(self) -> None:
        rob = self.themes["thm_robotics"]
        all_spans = get_verified_robotics_universe_spans()

        # HONAUT fellow-sub Intelligrated excluded
        m_hon, a_hon = self.engine.classify_company_theme(
            self.companies["HONAUT"], rob, all_spans, self.as_of
        )
        self.assertIsNone(m_hon)
        assert a_hon is not None
        self.assertEqual(a_hon.primary_reason, ExclusionReason.FELLOW_SUBSIDIARY_EXCLUDED)

        # KAYNES internal SMT robot user excluded
        m_kay, a_kay = self.engine.classify_company_theme(
            self.companies["KAYNES"], rob, all_spans, self.as_of
        )
        self.assertIsNone(m_kay)
        assert a_kay is not None
        self.assertEqual(a_kay.primary_reason, ExclusionReason.CUSTOMER_USER_ONLY)

        # HAL RPA software bot excluded
        m_hal, a_hal = self.engine.classify_company_theme(
            self.companies["HAL"], rob, all_spans, self.as_of
        )
        self.assertIsNone(m_hal)
        assert a_hal is not None
        self.assertEqual(a_hal.primary_reason, ExclusionReason.ONTOLOGY_CONFUSER_RPA)

        # Even if upstream mistakenly labels an RPA quote as SUPPLIER_BUILDER,
        # negative_disambiguators defense-in-depth STILL blocks it!
        rpa_mislabeled = (
            PrimaryEvidenceSpan(
                span_id="it_rpa_mislabeled",
                doc_id="doc_it_ar",
                company_isin="INE066F01020",
                theme_id="thm_robotics",
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 1),
                section_type=SectionType.MDA,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                verbatim_quote="Deployed Robotic Process Automation workflows for back-office billing.",
                verified_in_source=True,
            ),
        )
        m_rpa2, a_rpa2 = self.engine.classify_company_theme(
            self.companies["HAL"], rob, rpa_mislabeled, self.as_of
        )
        self.assertIsNone(m_rpa2)
        assert a_rpa2 is not None
        self.assertEqual(a_rpa2.primary_reason, ExclusionReason.ONTOLOGY_CONFUSER_RPA)

        # TMPV (post-Oct 1, 2025 Tata Motors demerger) Brabo Robotics winding down is NEVER active
        m_tm, _ = self.engine.classify_company_theme(
            self.companies["TMPV"], rob, all_spans, self.as_of
        )
        assert m_tm is not None
        self.assertFalse(m_tm.is_active)
        self.assertEqual(m_tm.membership_status, "EXITED_DIVESTED")
        self.assertEqual(m_tm.commercial_maturity, CommercialMaturity.DIVESTED_WINDING_DOWN)

        # MDA macro boilerplate, Analyst concall question, Industry TAM table & 100x unit error
        trap_co = CompanyRecord(
            isin="INE888T01011",
            nse_symbol="TRAPCO",
            company_name="Trap Industrial",
            legal_name="Trap Industrial Limited",
            nse_industry="Industrial Products",
        )
        trap_spans = (
            PrimaryEvidenceSpan(
                span_id="trap_mda_macro",
                doc_id="doc_t1",
                company_isin=trap_co.isin,
                theme_id="thm_robotics",
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 1),
                section_type=SectionType.MDA,
                is_macro_overview_boilerplate=True,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                verbatim_quote="Global industrial robotics is projected to grow rapidly across Asia.",
                verified_in_source=True,
            ),
            PrimaryEvidenceSpan(
                span_id="trap_analyst_q",
                doc_id="doc_t2",
                company_isin=trap_co.isin,
                theme_id="thm_robotics",
                doc_type="CONCALL_TRANSCRIPT",
                fiscal_period="Q4FY26",
                publish_date=date(2026, 5, 18),
                section_type=SectionType.CONCALL_QA,
                speaker_role="ANALYST",
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                verbatim_quote="Are you planning to build humanoid robotic arms next year?",
                verified_in_source=True,
            ),
            PrimaryEvidenceSpan(
                span_id="trap_tam_table",
                doc_id="doc_t3",
                company_isin=trap_co.isin,
                theme_id="thm_robotics",
                doc_type="INVESTOR_PPT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 5, 20),
                section_type=SectionType.INVESTOR_PPT_SLIDE,
                table_scope=TableScope.INDUSTRY_TAM,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                verbatim_quote="India automation market addressable TAM estimated at Rs. 45,000 crore.",
                verified_in_source=True,
            ),
            PrimaryEvidenceSpan(
                span_id="trap_unit_100x",
                doc_id="doc_t4",
                company_isin=trap_co.isin,
                theme_id="thm_robotics",
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 1),
                section_type=SectionType.AUDITED_SEGMENT_NOTE,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                disclosed_revenue_inr_cr=12000.0,  # Lakhs misread as Crores!
                consolidated_revenue_inr_cr=450.0,
                verbatim_quote="Robotics division revenue Rs. 12,000 (misread unit scale).",
                verified_in_source=True,
            ),
        )
        m_trap, a_trap = self.engine.classify_company_theme(
            trap_co, rob, trap_spans, self.as_of
        )
        self.assertIsNone(m_trap)
        assert a_trap is not None
        reasons = {s.span_id: s.reason for s in a_trap.span_audits}
        self.assertEqual(reasons["trap_mda_macro"], ExclusionReason.MDA_MACRO_BOILERPLATE)
        self.assertEqual(reasons["trap_analyst_q"], ExclusionReason.ANALYST_QUESTION_CONTEXT_ONLY)
        self.assertEqual(reasons["trap_tam_table"], ExclusionReason.INDUSTRY_TAM_TABLE_REJECTED)
        self.assertEqual(reasons["trap_unit_100x"], ExclusionReason.UNIT_SCALE_SANITY_FAILED)

    # ------------------------------------------------------------------
    # 4. Non-Padding Max-2 Citation Selector & Atomic Provenance Lock
    # ------------------------------------------------------------------
    def test_non_padding_duplicate_dedup_and_atomic_single_citation_lock(self) -> None:
        rob = self.themes["thm_robotics"]
        co = self.companies["BHARATFORG"]
        # Three cross-format echoes of the exact same Navy AUV announcement must yield ONLY 1 citation!
        echo_spans = (
            PrimaryEvidenceSpan(
                span_id="echo_reg30",
                doc_id="doc_bf_reg30",
                company_isin=co.isin,
                theme_id="thm_robotics",
                doc_type="REG30_MATERIAL_EVENT",
                fiscal_period="FY26",
                event_effective_date=date(2026, 2, 12),
                publish_date=date(2026, 2, 12),
                section_type=SectionType.REG30_MATERIAL_EVENT,
                entity_scope=EntityScope.WHOLLY_OWNED_SUBSIDIARY,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                claim_facet=ClaimFacet.ORDER_BOOK_WIN,
                fact_event_key="bf_navy_auv_255cr",
                maturity_signal=CommercialMaturity.SCALING_ORDER_BOOK,
                disclosed_order_or_capex_inr_cr=255.0,
                consolidated_revenue_inr_cr=16812.0,
                dedicated_strategic_vertical=True,
                verbatim_quote="KSSL won a Rs. 255 crore MoD Fast-Track Indian Navy AUV contract.",
                verified_in_source=True,
            ),
            PrimaryEvidenceSpan(
                span_id="echo_ppt",
                doc_id="doc_bf_ppt",
                company_isin=co.isin,
                theme_id="thm_robotics",
                doc_type="INVESTOR_PPT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 5, 10),
                section_type=SectionType.INVESTOR_PPT_SLIDE,
                entity_scope=EntityScope.WHOLLY_OWNED_SUBSIDIARY,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                claim_facet=ClaimFacet.ORDER_BOOK_WIN,
                fact_event_key="bf_navy_auv_255cr",  # Same fact event!
                maturity_signal=CommercialMaturity.SCALING_ORDER_BOOK,
                verbatim_quote="Secured Rs. 255 crore Indian Navy autonomous underwater vehicle contract.",
                verified_in_source=True,
            ),
        )
        member, _ = self.engine.classify_company_theme(co, rob, echo_spans, self.as_of)
        assert member is not None
        self.assertEqual(len(member.citations), 1)
        self.assertEqual(member.citations[0].span_id, "echo_reg30")

        # Also prove Jaccard token-overlap dedup works WITHOUT fact_event_key!
        paraphrase_no_key = (
            PrimaryEvidenceSpan(
                span_id="para_1",
                doc_id="doc_p1",
                company_isin=co.isin,
                theme_id="thm_robotics",
                doc_type="REG30_MATERIAL_EVENT",
                fiscal_period="FY26",
                publish_date=date(2026, 2, 12),
                section_type=SectionType.REG30_MATERIAL_EVENT,
                entity_scope=EntityScope.WHOLLY_OWNED_SUBSIDIARY,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                claim_facet=ClaimFacet.ORDER_BOOK_WIN,
                fact_event_key=None,
                maturity_signal=CommercialMaturity.SCALING_ORDER_BOOK,
                disclosed_order_or_capex_inr_cr=255.0,
                consolidated_revenue_inr_cr=16812.0,
                dedicated_strategic_vertical=True,
                verbatim_quote="Kalyani Strategic Systems secured Rs 255 crore Indian Navy autonomous underwater vehicle contract.",
                verified_in_source=True,
            ),
            PrimaryEvidenceSpan(
                span_id="para_2",
                doc_id="doc_p2",
                company_isin=co.isin,
                theme_id="thm_robotics",
                doc_type="INVESTOR_PPT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 5, 10),
                section_type=SectionType.INVESTOR_PPT_SLIDE,
                entity_scope=EntityScope.WHOLLY_OWNED_SUBSIDIARY,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                claim_facet=ClaimFacet.ORDER_BOOK_WIN,
                fact_event_key=None,
                maturity_signal=CommercialMaturity.SCALING_ORDER_BOOK,
                verbatim_quote="Kalyani Strategic Systems secured Rs 255 crore Indian Navy autonomous underwater vehicle order.",
                verified_in_source=True,
            ),
        )
        member_para, _ = self.engine.classify_company_theme(
            co, rob, paraphrase_no_key, self.as_of
        )
        assert member_para is not None
        self.assertEqual(len(member_para.citations), 1)

        # Atomic Single-Citation Provenance Lock blocks composite synthesis hallucination:
        # Citation 1 says "34% BEV drivetrain"; Citation 2 says "NEURA Robotics MoU".
        # Claiming "34%" + "robotics" MUST FAIL because no SINGLE citation entails both!
        c1_ev = self.engine.select_max_two_citations(
            (
                PrimaryEvidenceSpan(
                    span_id="c_ev",
                    doc_id="d_ev",
                    company_isin="INE073K01018",
                    theme_id="thm_robotics",
                    doc_type="ANNUAL_REPORT",
                    fiscal_period="FY26",
                    fiscal_period_end_date=date(2026, 3, 31),
                    publish_date=date(2026, 6, 10),
                    section_type=SectionType.AUDITED_SEGMENT_NOTE,
                    entity_scope=EntityScope.CONSOLIDATED,
                    ownership_pct=100.0,
                    commercial_role=CommercialRole.SUPPLIER_BUILDER,
                    claim_facet=ClaimFacet.QUANT_REVENUE_SEGMENT,
                    verbatim_quote="BEV drivetrain gears contributed 34% of FY26 revenue.",
                    verified_in_source=True,
                ),
                PrimaryEvidenceSpan(
                    span_id="c_rob",
                    doc_id="d_rob",
                    company_isin="INE073K01018",
                    theme_id="thm_robotics",
                    doc_type="REG30_MATERIAL_EVENT",
                    fiscal_period="Q3FY26",
                    publish_date=date(2025, 10, 10),
                    section_type=SectionType.REG30_MATERIAL_EVENT,
                    entity_scope=EntityScope.CONSOLIDATED,
                    ownership_pct=100.0,
                    commercial_role=CommercialRole.SUPPLIER_BUILDER,
                    claim_facet=ClaimFacet.STRATEGIC_PARTNERSHIP_PRODUCT,
                    verbatim_quote="Signed NEURA Robotics MoU to co-develop cognitive robotics actuators.",
                    verified_in_source=True,
                ),
            ),
            rob,
        )
        ok_bad, errs_bad = verify_atomic_single_citation_lock(
            [("34%", ["robotics"])], c1_ev
        )
        self.assertFalse(ok_bad)
        self.assertEqual(len(errs_bad), 1)

        ok_good, errs_good = verify_atomic_single_citation_lock(
            [("34%", ["bev", "drivetrain"]), ("neura robotics", ["actuators"])], c1_ev
        )
        self.assertTrue(ok_good)
        self.assertEqual(errs_good, ())

    # ------------------------------------------------------------------
    # 5. Archetype #13 Transition Watch Dual-Citation & Corpus-IDF Test
    # ------------------------------------------------------------------
    def test_transition_watch_dual_citations_and_corpus_idf_boilerplate_filter(self) -> None:
        tw_theme = self.themes["thm_ice_powertrain_transition"]
        ice_valve_co = CompanyRecord(
            isin="INE777V01019",
            nse_symbol="ICEVALVE",
            company_name="Precision Valve Co",
            legal_name="Precision Valve Co Limited",
            nse_industry="Auto Components & Equipments",
        )
        boilerplate_co = CompanyRecord(
            isin="INE777B01018",
            nse_symbol="BOILERCO",
            company_name="Generic Industrial Co",
            legal_name="Generic Industrial Co Limited",
            nse_industry="Industrial Products",
        )
        spans = (
            PrimaryEvidenceSpan(
                span_id="ice_legacy_risk",
                doc_id="doc_ice_ar",
                company_isin=ice_valve_co.isin,
                theme_id=tw_theme.theme_id,
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 5),
                section_type=SectionType.RISK_FACTORS,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.TRANSITION_EXPOSED_INCUMBENT,
                claim_facet=ClaimFacet.LEGACY_EXPOSURE_PROOF,
                fact_event_key="ice_82pct_legacy",
                maturity_signal=CommercialMaturity.AT_SCALE,
                disclosed_share_pct=82.0,
                risk_corpus_idf=0.78,
                role_scope_label="High Legacy ICE Engine-Valve Concentration with EV Pivot Program",
                verbatim_quote="Internal combustion engine valves accounted for 82% of FY26 turnover; faster EV adoption could compress legacy demand.",
                verified_in_source=True,
            ),
            PrimaryEvidenceSpan(
                span_id="ice_pivot_mitigation",
                doc_id="doc_ice_ppt",
                company_isin=ice_valve_co.isin,
                theme_id=tw_theme.theme_id,
                doc_type="INVESTOR_PPT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 5, 22),
                section_type=SectionType.INVESTOR_PPT_SLIDE,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.TRANSITION_EXPOSED_INCUMBENT,
                claim_facet=ClaimFacet.PIVOT_MITIGATION_PROOF,
                fact_event_key="ice_ev_thermal_pivot",
                maturity_signal=CommercialMaturity.SCALING_ORDER_BOOK,
                verbatim_quote="Allocated 35% of FY26-FY28 capex toward EV thermal management valves and hydrogen powertrain components.",
                verified_in_source=True,
            ),
            # Low-IDF generic boilerplate risk factor must be excluded
            PrimaryEvidenceSpan(
                span_id="boiler_risk",
                doc_id="doc_boiler_ar",
                company_isin=boilerplate_co.isin,
                theme_id=tw_theme.theme_id,
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 5),
                section_type=SectionType.RISK_FACTORS,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.TRANSITION_EXPOSED_INCUMBENT,
                claim_facet=ClaimFacet.LEGACY_EXPOSURE_PROOF,
                risk_corpus_idf=0.11,  # Repeated generic boilerplate!
                verbatim_quote="Technological disruption such as electric vehicles or artificial intelligence could impact the broader industry.",
                verified_in_source=True,
            ),
        )

        roster = self.engine.build_variable_roster(
            tw_theme, [ice_valve_co, boilerplate_co], spans, self.as_of
        )
        self.assertEqual([m.nse_symbol for m in roster.active_members], ["ICEVALVE"])
        ice_m = roster.active_members[0]
        self.assertEqual(ice_m.financial_materiality, FinancialMateriality.PRIMARY)
        # Dual balanced citations: Citation 1 = Legacy Exposure, Citation 2 = Pivot Mitigation!
        self.assertEqual(len(ice_m.citations), 2)
        self.assertEqual(ice_m.citations[0].claim_facet, ClaimFacet.LEGACY_EXPOSURE_PROOF)
        self.assertEqual(ice_m.citations[1].claim_facet, ClaimFacet.PIVOT_MITIGATION_PROOF)

        excluded = {a.nse_symbol: a.primary_reason for a in roster.excluded_audit_log}
        self.assertEqual(excluded["BOILERCO"], ExclusionReason.RISK_BOILERPLATE_LOW_IDF)

    # ------------------------------------------------------------------
    # 6. Working Capital Payable-Normalized Core OCF Anti-Distress Guard
    # ------------------------------------------------------------------
    def test_working_capital_payable_normalized_ocf_crushes_payable_stretcher_trap(self) -> None:
        neg_wc_theme = self.themes["thm_negative_working_capital"]
        disc_wc_theme = self.themes["thm_disciplined_working_capital"]

        stretcher_co = CompanyRecord(
            isin="INE555S01010",
            nse_symbol="STRETCHCO",
            company_name="Stretched Infra Co",
            legal_name="Stretched Infra Co Limited",
            nse_industry="Construction",
        )
        healthy_neg_co = CompanyRecord(
            isin="INE030A01027",
            nse_symbol="HINDUNILVR",
            company_name="Hindustan Unilever",
            legal_name="Hindustan Unilever Limited",
            nse_industry="Diversified FMCG",
        )
        # Stretcher looks superficially attractive on raw OCF/EBITDA = 1.15 and ICR = 3.1,
        # but stretched DPO by +35 days (+excess payables) with 18% >180d overdue!
        stretcher_dna = FinancialDnaSnapshot(
            company_isin=stretcher_co.isin,
            fiscal_year="FY26",
            ebitda_inr_cr=200.0,
            raw_ocf_inr_cr=230.0,  # Raw OCF/EBITDA = 1.15
            cogs_inr_cr=1550.0,
            dpo_days=105.0,
            prev_dpo_days=70.0,  # +35d YoY surge!
            sector_median_dpo_days=68.0,
            dso_yoy_delta_days=8.0,
            dio_yoy_delta_days=4.0,
            median_3y_ccc_days=-12.0,
            current_ratio=0.95,
            nwc_turnover=8.0,
            interest_coverage_ratio=3.1,
            altman_z_score=1.95,
            payables_overdue_180d_pct=18.2,  # MCA Schedule III >180d red flag!
        )
        healthy_neg_dna = FinancialDnaSnapshot(
            company_isin=healthy_neg_co.isin,
            fiscal_year="FY26",
            ebitda_inr_cr=14500.0,
            raw_ocf_inr_cr=13920.0,  # 0.96 OCF/EBITDA
            cogs_inr_cr=29000.0,
            dpo_days=76.0,
            prev_dpo_days=78.0,
            sector_median_dpo_days=75.0,
            dso_yoy_delta_days=-2.0,
            dio_yoy_delta_days=-1.0,
            median_3y_ccc_days=-34.0,
            current_ratio=1.35,
            nwc_turnover=14.0,
            interest_coverage_ratio=42.0,
            altman_z_score=11.4,
            payables_overdue_180d_pct=0.8,
        )
        sona_disc_dna = FinancialDnaSnapshot(
            company_isin="INE073K01018",
            fiscal_year="FY26",
            ebitda_inr_cr=1180.0,
            raw_ocf_inr_cr=945.0,  # 0.80 OCF/EBITDA
            cogs_inr_cr=2050.0,
            dpo_days=58.0,
            prev_dpo_days=56.0,
            sector_median_dpo_days=60.0,
            dso_yoy_delta_days=1.5,
            dio_yoy_delta_days=2.0,
            median_3y_ccc_days=46.0,
            current_ratio=2.15,
            nwc_turnover=5.2,
            interest_coverage_ratio=19.5,
            altman_z_score=8.2,
            payables_overdue_180d_pct=1.1,
        )

        eval_stretcher = self.engine.evaluate_working_capital_dna(stretcher_dna)
        self.assertTrue(eval_stretcher["distress_veto"])
        self.assertAlmostEqual(eval_stretcher["raw_ocf_to_ebitda"], 1.15, places=2)
        self.assertLess(eval_stretcher["payable_normalized_ocf_to_ebitda"], 0.45)
        self.assertNotIn("dna_negative_working_capital", eval_stretcher["assigned_tags"])

        wc_spans = (
            PrimaryEvidenceSpan(
                span_id="wc_stretch_fs",
                doc_id="doc_stretch_ar",
                company_isin=stretcher_co.isin,
                theme_id=neg_wc_theme.theme_id,
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 1),
                section_type=SectionType.AUDITED_FINANCIAL_STATEMENT,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                claim_facet=ClaimFacet.FINANCIAL_DNA_METRIC,
                maturity_signal=CommercialMaturity.AT_SCALE,
                disclosed_share_pct=100.0,
                verbatim_quote="Reported raw operating cash flow of Rs. 230 crore against EBITDA of Rs. 200 crore.",
                verified_in_source=True,
            ),
            PrimaryEvidenceSpan(
                span_id="wc_hul_fs",
                doc_id="doc_hul_ar",
                company_isin=healthy_neg_co.isin,
                theme_id=neg_wc_theme.theme_id,
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 1),
                section_type=SectionType.AUDITED_FINANCIAL_STATEMENT,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                claim_facet=ClaimFacet.FINANCIAL_DNA_METRIC,
                maturity_signal=CommercialMaturity.AT_SCALE,
                disclosed_share_pct=100.0,
                verbatim_quote="Sustained negative cash conversion cycle (-34 days) with Payable-Normalized OCF/EBITDA of 0.96x.",
                verified_in_source=True,
            ),
            PrimaryEvidenceSpan(
                span_id="wc_sona_fs",
                doc_id="doc_sona_wc_ar",
                company_isin="INE073K01018",
                theme_id=disc_wc_theme.theme_id,
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 10),
                section_type=SectionType.AUDITED_FINANCIAL_STATEMENT,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                claim_facet=ClaimFacet.FINANCIAL_DNA_METRIC,
                maturity_signal=CommercialMaturity.AT_SCALE,
                disclosed_share_pct=100.0,
                verbatim_quote="Maintained Current Ratio of 2.15x, NWC turnover of 5.2x, and Payable-Normalized OCF/EBITDA of 0.80x.",
                verified_in_source=True,
            ),
        )
        neg_roster = self.engine.build_variable_roster(
            neg_wc_theme,
            [stretcher_co, healthy_neg_co],
            wc_spans,
            self.as_of,
            financial_dna_by_isin={
                stretcher_co.isin: stretcher_dna,
                healthy_neg_co.isin: healthy_neg_dna,
            },
        )
        self.assertEqual([m.nse_symbol for m in neg_roster.active_members], ["HINDUNILVR"])
        excl = {a.nse_symbol: a.primary_reason for a in neg_roster.excluded_audit_log}
        self.assertEqual(excl["STRETCHCO"], ExclusionReason.WORKING_CAPITAL_DISTRESS_VETO)

        disc_roster = self.engine.build_variable_roster(
            disc_wc_theme,
            [self.companies["SONACOMS"]],
            wc_spans,
            self.as_of,
            financial_dna_by_isin={"INE073K01018": sona_disc_dna},
        )
        self.assertEqual([m.nse_symbol for m in disc_roster.active_members], ["SONACOMS"])

    # ------------------------------------------------------------------
    # 7. Signed Macro / Commodity Sensitivity (ASIANPAINT vs ONGC)
    # ------------------------------------------------------------------
    def test_signed_commodity_sensitivity_blocks_sign_inverted_upstream_producer(self) -> None:
        crude_theme = self.themes["thm_falling_crude_oil"]
        ap = self.companies["ASIANPAINT"]
        ongc = self.companies["ONGC"]

        spans = (
            PrimaryEvidenceSpan(
                span_id="ap_crude_fs",
                doc_id="doc_ap_ar",
                company_isin=ap.isin,
                theme_id=crude_theme.theme_id,
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 8),
                section_type=SectionType.AUDITED_FINANCIAL_STATEMENT,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.MACRO_INPUT_EXPOSED,
                claim_facet=ClaimFacet.MACRO_SENSITIVITY_PROOF,
                maturity_signal=CommercialMaturity.AT_SCALE,
                verbatim_quote="Crude-linked monomers and solvents represent ~52% of raw material costs; lower Brent crude expands gross margins.",
                verified_in_source=True,
            ),
            PrimaryEvidenceSpan(
                span_id="ongc_crude_fs",
                doc_id="doc_ongc_ar",
                company_isin=ongc.isin,
                theme_id=crude_theme.theme_id,
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 14),
                section_type=SectionType.AUDITED_FINANCIAL_STATEMENT,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.MACRO_INPUT_EXPOSED,
                claim_facet=ClaimFacet.MACRO_SENSITIVITY_PROOF,
                maturity_signal=CommercialMaturity.AT_SCALE,
                verbatim_quote="Upstream crude oil realization correlates positively with global Brent crude prices.",
                verified_in_source=True,
            ),
        )
        macro_map = {
            ap.isin: MacroSensitivitySnapshot(
                company_isin=ap.isin,
                fiscal_year="FY26",
                metric_kind="COMMODITY_GM_BETA",
                sensitivity_sign=-1,
                rm_or_exposure_share_pct=52.0,
                commodity_gm_beta=-0.38,
                filing_directional_confirmed=True,
            ),
            ongc.isin: MacroSensitivitySnapshot(
                company_isin=ongc.isin,
                fiscal_year="FY26",
                metric_kind="COMMODITY_GM_BETA",
                sensitivity_sign=+1,
                rm_or_exposure_share_pct=74.0,
                commodity_gm_beta=+0.64,
                filing_directional_confirmed=True,
            ),
        }
        roster = self.engine.build_variable_roster(
            crude_theme, [ap, ongc], spans, self.as_of, macro_by_isin=macro_map
        )
        self.assertEqual([m.nse_symbol for m in roster.active_members], ["ASIANPAINT"])
        self.assertEqual(roster.active_members[0].financial_materiality, FinancialMateriality.PRIMARY)
        excl = {a.nse_symbol: a.primary_reason for a in roster.excluded_audit_log}
        self.assertEqual(excl["ONGC"], ExclusionReason.SIGN_INVERTED_MACRO_COMMODITY)

    # ------------------------------------------------------------------
    # 8. Zero-Opaque-Score, HypothesisMetadata & Neutrality Lexicon Guard
    # ------------------------------------------------------------------
    def test_zero_opaque_score_hypothesis_metadata_and_neutrality_lexicon_validator(self) -> None:
        # 1. Inspect dataclass fields on ThemeMembership & VariableThemeRoster
        forbidden_score_fields = {
            "confidence_score",
            "blended_score",
            "overall_score",
            "rank_score",
            "composite_score",
            "conviction_score",  # lexicon-ignore
        }
        tm_field_names = {f.name for f in dataclass_fields(ThemeMembership)}
        vr_field_names = {f.name for f in dataclass_fields(VariableThemeRoster)}
        self.assertTrue(tm_field_names.isdisjoint(forbidden_score_fields))
        self.assertTrue(vr_field_names.isdisjoint(forbidden_score_fields))

        # 2. Every catalog threshold carries explicit HypothesisMetadata(status="HYPOTHESIS_UNVALIDATED")
        all_hyps = self.engine.catalog.all_hypotheses()
        self.assertGreaterEqual(len(all_hyps), 20)
        for hyp in all_hyps:
            self.assertEqual(hyp.status, "HYPOTHESIS_UNVALIDATED")
            self.assertTrue(hyp.needs_empirical_validation)

        # 3. Neutrality Lexicon Validator rejects banned advisory/promotional phrases
        # lexicon-ignore-start
        banned_samples = [
            "High conviction robotics leader in India",
            "Discover this hidden gem in precision gears",
            "Save gem to My Gems watchlist",
            "Top pick for 2026 with strong buy signal",
            "Buy/Sell rating with target price Rs. 2,500",
            "This multibagger looks undervalued right now",
            "Ranked inside our forced Top 10 list",
        ]
        # lexicon-ignore-end
        for sample in banned_samples:
            violations = lint_text_neutrality(sample)
            self.assertGreater(
                len(violations),
                0,
                f"Expected neutrality linter to reject: {sample!r}",
            )
            with self.assertRaises(LexiconViolationError):
                assert_neutral_copy(sample)

        # Clean editorial copy passes with zero violations
        clean_copy = (
            "Sona Comstar disclosed an October 2025 NEURA Robotics MoU and "
            "Rs. 62.6 crore board capex (Filing Disclosed; Minor <5%; Pilot / MoU / R&D)."
        )
        self.assertEqual(lint_text_neutrality(clean_copy), ())

    # ------------------------------------------------------------------
    # 9. Local SQLite 3.54 Snapshot Exporter: FTS5 + Recursive CTE + Air-Gap
    # ------------------------------------------------------------------
    def test_local_sqlite_fts5_recursive_cte_round_trip_and_nse_mcp_air_gap(self) -> None:
        universe_symbols = (
            "ABB",
            "SIEMENS",
            "CRAFTSMAN",
            "ZENTEC",
            "BHARATFORG",
            "TATAELXSI",
            "SONACOMS",
            "HONAUT",
            "SCHAEFFLER",
            "KAYNES",
            "MTARTECH",
            "HAL",
            "LT",
        )
        candidate_cos = [self.companies[s] for s in universe_symbols]
        rob_roster = self.engine.build_variable_roster(
            theme=self.themes["thm_robotics"],
            companies=candidate_cos,
            spans=get_verified_robotics_universe_spans(),
            as_of_date=self.as_of,
        )
        mfg_roster = self.engine.build_variable_roster(
            theme=self.themes["thm_private_manufacturing_capex"],
            companies=[self.companies["ABB"]],
            spans=get_abb_retained_theme_spans(),
            as_of_date=self.as_of,
        )

        with tempfile.TemporaryDirectory() as tmpdir:
            db_file = Path(tmpdir) / "lattice_snapshot.sqlite3"
            with ClassifierSqliteStore(db_file) as store:
                store.export_roster(
                    rob_roster,
                    candidate_cos,
                    value_chain_edges=get_value_chain_links(),
                )
                store.export_roster(mfg_roster, [self.companies["ABB"]])

                # Legal Air-Gap check: ZERO EOD price / NSE MCP quote tables exist in classifier DB!
                tables = set(store.list_table_names())
                self.assertNotIn("secondary_eod_quotes", tables)
                self.assertNotIn("eod_quotes", tables)
                self.assertIn("theme_memberships", tables)
                self.assertIn("citations_fts", tables)
                self.assertIn("corporate_action_events", tables)

                # Variable roster counts persisted faithfully
                counts = store.get_variable_roster_counts()
                self.assertEqual(counts["thm_robotics"], {"active_count": 6, "exited_count": 1})
                self.assertEqual(
                    counts["thm_private_manufacturing_capex"],
                    {"active_count": 1, "exited_count": 0},
                )

                # Active vs Exited query round-trip
                active_rows = store.get_theme_members("thm_robotics", membership_status="ACTIVE")
                exited_rows = store.get_theme_members(
                    "thm_robotics", membership_status="EXITED_DIVESTED"
                )
                self.assertEqual(len(active_rows), 6)
                self.assertNotIn("ABB", [r["nse_symbol"] for r in active_rows])
                self.assertEqual([r["nse_symbol"] for r in exited_rows], ["ABB"])
                self.assertEqual(exited_rows[0]["citation_count"], 2)

                # FTS5 Full-Text Search tests across verified primary-source quotes
                # Sona Comstar Q2 FY27 Robotics & Physical AI order book (4% / ~Rs. 900 Cr of Rs. 25,100 Cr)
                ob_hits = store.search_fts('"Physical AI"', active_only=True)
                self.assertGreaterEqual(len(ob_hits), 1)
                self.assertEqual(ob_hits[0]["nse_symbol"], "SONACOMS")
                self.assertEqual(ob_hits[0]["commercial_maturity"], "SCALING_ORDER_BOOK")

                asrs_hits = store.search_fts("ASRS", active_only=True)
                self.assertEqual(asrs_hits[0]["nse_symbol"], "CRAFTSMAN")

                # Archived ABB exit discoverable when active_only=False, excluded when active_only=True!
                slump_all = store.search_fts('"slump sale"', active_only=False)
                self.assertTrue(
                    any(
                        r["nse_symbol"] == "ABB" and r["membership_status"] == "EXITED_DIVESTED"
                        for r in slump_all
                    )
                )
                slump_active = store.search_fts('"slump sale"', active_only=True)
                self.assertFalse(any(r["nse_symbol"] == "ABB" for r in slump_active))

                # Recursive CTE Value-Chain Trail Traversal (3 hops, cycle-safe!)
                trail = store.traverse_value_chain("thm_robotics", max_hops=3)
                reached_by_depth = {
                    depth: {row["theme_id"] for row in trail if row["depth"] == depth}
                    for depth in (1, 2, 3)
                }
                self.assertEqual(
                    reached_by_depth[1],
                    {"thm_precision_engineering", "thm_semiconductor_packaging_esdm"},
                )
                self.assertEqual(
                    reached_by_depth[2],
                    {"thm_rare_earth_critical_derisking", "thm_datacentre_cooling_power"},
                )
                self.assertEqual(
                    reached_by_depth[3],
                    {"thm_transformer_grid_bottlenecks"},
                )
                # Cycle edge vc_osat_cycle_back_robotics must NOT re-visit thm_robotics!
                self.assertFalse(any(row["theme_id"] == "thm_robotics" for row in trail))

                # DDL Integrity Guard: SQLite itself blocks slot > 2 AND verified_in_source = 0!
                with self.assertRaises(sqlite3.IntegrityError):
                    store.conn.execute(
                        """
                        INSERT INTO membership_citations (
                            citation_id, theme_id, company_isin, citation_slot,
                            span_id, doc_id, doc_type, section_type, claim_facet,
                            fiscal_period, fiscal_period_end_date, event_effective_date,
                            publish_date, page_number, source_url, verbatim_quote,
                            verified_in_source
                        ) VALUES (
                            'bad_slot_3', 'thm_robotics', 'INE073K01018', 3,
                            'sp_bad', 'doc_bad', 'MDA', 'MDA', 'ORDER_BOOK_WIN',
                            'FY26', '2026-03-31', NULL, '2026-06-01', 1, 'https://example.com',
                            'Cannot store a 3rd citation slot', 1
                        )
                        """
                    )
                with self.assertRaises(sqlite3.IntegrityError):
                    store.conn.execute(
                        """
                        INSERT INTO membership_citations (
                            citation_id, theme_id, company_isin, citation_slot,
                            span_id, doc_id, doc_type, section_type, claim_facet,
                            fiscal_period, fiscal_period_end_date, event_effective_date,
                            publish_date, page_number, source_url, verbatim_quote,
                            verified_in_source
                        ) VALUES (
                            'bad_unverified', 'thm_robotics', 'INE00LO01017', 2,
                            'sp_unv', 'doc_unv', 'MDA', 'MDA', 'ORDER_BOOK_WIN',
                            'FY26', '2026-03-31', NULL, '2026-06-01', 1, 'https://example.com',
                            'Unverified quote must fail DDL check', 0
                        )
                        """
                    )

    # ------------------------------------------------------------------
    # 10. Export Corridor Gate, Ind-AS 107 FX Sign, Pricing-Power Spin Veto
    #     & Engine Output Lexicon Enforcement
    # ------------------------------------------------------------------
    def test_corridor_export_gate_indas107_fx_pricing_spin_veto_and_summary_guard(self) -> None:
        # A. Archetype #8 Export Corridor Gate (China+1)
        china_plus_one = ThemeDefinition(
            theme_id="thm_china_plus_one",
            theme_name="China+1 Global Manufacturing Diversification",
            archetype_id="ARCH_GEOPOLITICAL",
            polarity=ThemePolarity.BENEFICIARY_TAILWIND,
            requires_export_gate=True,
        )
        dom_co = CompanyRecord(
            isin="INE444D01011",
            nse_symbol="DOMCO",
            company_name="Domestic Only Co",
            legal_name="Domestic Only Co Limited",
            nse_industry="Industrial Products",
        )
        exp_co = CompanyRecord(
            isin="INE444E01012",
            nse_symbol="EXPCO",
            company_name="Precision Export Co",
            legal_name="Precision Export Co Limited",
            nse_industry="Auto Components & Equipments",
        )
        corridor_spans = (
            PrimaryEvidenceSpan(
                span_id="dom_c1",
                doc_id="doc_dom",
                company_isin=dom_co.isin,
                theme_id=china_plus_one.theme_id,
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 1),
                section_type=SectionType.MDA,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.CORRIDOR_BENEFICIARY,
                export_revenue_pct=4.0,
                overseas_oem_qualified=False,
                verbatim_quote="Company notes potential export opportunities under global sourcing shifts.",
                verified_in_source=True,
            ),
            PrimaryEvidenceSpan(
                span_id="exp_c1",
                doc_id="doc_exp",
                company_isin=exp_co.isin,
                theme_id=china_plus_one.theme_id,
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 1),
                section_type=SectionType.AUDITED_SEGMENT_NOTE,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.CORRIDOR_BENEFICIARY,
                export_revenue_pct=42.0,
                disclosed_share_pct=42.0,
                overseas_oem_qualified=True,
                maturity_signal=CommercialMaturity.AT_SCALE,
                verbatim_quote="Ind-AS 108 geographical note: non-India OEM exports contributed 42% of FY26 revenue.",
                verified_in_source=True,
            ),
        )
        c1_roster = self.engine.build_variable_roster(
            china_plus_one, [dom_co, exp_co], corridor_spans, self.as_of
        )
        self.assertEqual([m.nse_symbol for m in c1_roster.active_members], ["EXPCO"])
        c1_excl = {a.nse_symbol: a.primary_reason for a in c1_roster.excluded_audit_log}
        self.assertEqual(c1_excl["DOMCO"], ExclusionReason.EXPORT_CORRIDOR_GATE_FAILED)

        # B. Archetype #16 Pricing Power Management-Spin Veto
        pp_theme = ThemeDefinition(
            theme_id="thm_pricing_power",
            theme_name="Pricing Power & Cost Pass-Through",
            archetype_id="ARCH_FINANCIAL_CHARACTERISTICS",
            polarity=ThemePolarity.FINANCIAL_CHARACTERISTIC,
            supplier_or_builder_only=False,
            financial_dna_tag="dna_pricing_power",
        )
        spin_dna = FinancialDnaSnapshot(
            company_isin=dom_co.isin,
            fiscal_year="FY26",
            ebitda_inr_cr=100.0,
            raw_ocf_inr_cr=90.0,
            cogs_inr_cr=500.0,
            dpo_days=45.0,
            prev_dpo_days=45.0,
            sector_median_dpo_days=45.0,
            dso_yoy_delta_days=0.0,
            dio_yoy_delta_days=0.0,
            median_3y_ccc_days=30.0,
            current_ratio=1.8,
            nwc_turnover=5.0,
            interest_coverage_ratio=8.0,
            altman_z_score=4.5,
            gross_margin_3y_change_bps=-420.0,
            input_cost_passthrough_beta=-0.52,
        )
        spin_span = (
            PrimaryEvidenceSpan(
                span_id="spin_concall",
                doc_id="doc_spin_cc",
                company_isin=dom_co.isin,
                theme_id=pp_theme.theme_id,
                doc_type="CONCALL_TRANSCRIPT",
                fiscal_period="Q4FY26",
                publish_date=date(2026, 5, 20),
                section_type=SectionType.CONCALL_QA,
                speaker_role="MANAGEMENT",
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                verbatim_quote="Management believes our brand carries strong pricing power across regions.",
                verified_in_source=True,
            ),
        )
        m_spin, a_spin = self.engine.classify_company_theme(
            dom_co, pp_theme, spin_span, self.as_of, financial_dna=spin_dna
        )
        self.assertIsNone(m_spin)
        assert a_spin is not None
        self.assertEqual(a_spin.primary_reason, ExclusionReason.MANAGEMENT_SPIN_VETO)

        # C. Archetype #4 Ind-AS 107 Para 40 FX (+5% USD/INR PBT Sensitivity)
        fx_theme = ThemeDefinition(
            theme_id="thm_rupee_depreciation",
            theme_name="Rupee Depreciation Net Exporters",
            archetype_id="ARCH_MACROECONOMIC",
            polarity=ThemePolarity.INPUT_OR_MACRO_BENEFICIARY,
            supplier_or_builder_only=False,
            macro_direction_sign=+1,
        )
        fx_spans = (
            PrimaryEvidenceSpan(
                span_id="fx_exp_indas107",
                doc_id="doc_exp_fx",
                company_isin=exp_co.isin,
                theme_id=fx_theme.theme_id,
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 1),
                section_type=SectionType.AUDITED_FINANCIAL_STATEMENT,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.MACRO_INPUT_EXPOSED,
                claim_facet=ClaimFacet.MACRO_SENSITIVITY_PROOF,
                maturity_signal=CommercialMaturity.AT_SCALE,
                verbatim_quote="Ind-AS 107 Para 40: 5% USD appreciation increases PBT by 6.2%.",
                verified_in_source=True,
            ),
            PrimaryEvidenceSpan(
                span_id="fx_imp_indas107",
                doc_id="doc_dom_fx",
                company_isin=dom_co.isin,
                theme_id=fx_theme.theme_id,
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 1),
                section_type=SectionType.AUDITED_FINANCIAL_STATEMENT,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.MACRO_INPUT_EXPOSED,
                claim_facet=ClaimFacet.MACRO_SENSITIVITY_PROOF,
                maturity_signal=CommercialMaturity.AT_SCALE,
                verbatim_quote="Ind-AS 107 Para 40: 5% USD appreciation reduces PBT by 3.8% due to imported raw materials.",
                verified_in_source=True,
            ),
        )
        fx_roster = self.engine.build_variable_roster(
            fx_theme,
            [exp_co, dom_co],
            fx_spans,
            self.as_of,
            macro_by_isin={
                exp_co.isin: MacroSensitivitySnapshot(
                    company_isin=exp_co.isin,
                    fiscal_year="FY26",
                    metric_kind="FX_5PCT_PBT",
                    sensitivity_sign=+1,
                    rm_or_exposure_share_pct=42.0,
                    pbt_impact_pct=+6.2,
                    filing_directional_confirmed=True,
                ),
                dom_co.isin: MacroSensitivitySnapshot(
                    company_isin=dom_co.isin,
                    fiscal_year="FY26",
                    metric_kind="FX_5PCT_PBT",
                    sensitivity_sign=-1,
                    rm_or_exposure_share_pct=30.0,
                    pbt_impact_pct=-3.8,
                    filing_directional_confirmed=True,
                ),
            },
        )
        self.assertEqual([m.nse_symbol for m in fx_roster.active_members], ["EXPCO"])
        self.assertEqual(fx_roster.active_members[0].financial_materiality, FinancialMateriality.PRIMARY)
        fx_excl = {a.nse_symbol: a.primary_reason for a in fx_roster.excluded_audit_log}
        self.assertEqual(fx_excl["DOMCO"], ExclusionReason.SIGN_INVERTED_MACRO_COMMODITY)

        # D. Engine rejects any custom_summary containing banned advisory wording
        with self.assertRaises(LexiconViolationError):
            self.engine.classify_company_theme(
                exp_co,
                china_plus_one,
                corridor_spans,
                self.as_of,
                custom_summary="Precision Export Co is a top pick for export growth.",  # lexicon-ignore
            )

    # ------------------------------------------------------------------
    # 11. Adversarial Red-Team Regression Suite (C1 - C4)
    # ------------------------------------------------------------------
    def test_adversarial_c1_to_c4_fail_closed_and_cross_facet_dedup(self) -> None:
        rob = self.themes["thm_robotics"]
        hype_co = CompanyRecord(
            isin="INE333H01015",
            nse_symbol="HYPECO",
            company_name="Buzzword Industrial",
            legal_name="Buzzword Industrial Limited",
            nse_industry="Industrial Products",
        )

        # C1: Uncorroborated CHAIRMAN_LETTER & explicit Rs. 0 revenue aspirational spans MUST be excluded!
        chair_only = (
            PrimaryEvidenceSpan(
                span_id="c1_chair_fluff",
                doc_id="doc_hype_ar",
                company_isin=hype_co.isin,
                theme_id=rob.theme_id,
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 1),
                section_type=SectionType.CHAIRMAN_LETTER,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                verbatim_quote="We are exploring exciting future opportunities in Robotics and AI.",
                verified_in_source=True,
            ),
        )
        m_c1, a_c1 = self.engine.classify_company_theme(hype_co, rob, chair_only, self.as_of)
        self.assertIsNone(m_c1)
        assert a_c1 is not None
        self.assertEqual(
            a_c1.primary_reason,
            ExclusionReason.ASPIRATIONAL_ONLY_NO_OPERATIONAL_PROOF,
        )

        zero_rev_mda = (
            PrimaryEvidenceSpan(
                span_id="c1_zero_rev",
                doc_id="doc_hype_mda",
                company_isin=hype_co.isin,
                theme_id=rob.theme_id,
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 1),
                section_type=SectionType.MDA,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                disclosed_revenue_inr_cr=0.0,
                dedicated_strategic_vertical=False,
                verbatim_quote="Robotics initiative generated Rs. 0 revenue with no board capex committed.",
                verified_in_source=True,
            ),
        )
        m_c1z, a_c1z = self.engine.classify_company_theme(hype_co, rob, zero_rev_mda, self.as_of)
        self.assertIsNone(m_c1z)
        assert a_c1z is not None
        self.assertEqual(
            a_c1z.primary_reason,
            ExclusionReason.ASPIRATIONAL_ONLY_NO_OPERATIONAL_PROOF,
        )

        # C2: FULL_THEME_EXIT_PENDING_CLOSE must NEVER become positive ACTIVE proof when eff_date <= as_of_date!
        pending_only = (
            PrimaryEvidenceSpan(
                span_id="c2_pending_exit_only",
                doc_id="doc_pending_exit",
                company_isin=hype_co.isin,
                theme_id=rob.theme_id,
                doc_type="REG30_MATERIAL_EVENT",
                fiscal_period="Q1CY26",
                event_effective_date=date(2026, 3, 1),
                publish_date=date(2026, 1, 26),
                section_type=SectionType.REG30_MATERIAL_EVENT,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                corporate_action=CorporateActionType.FULL_THEME_EXIT_PENDING_CLOSE,
                claim_facet=ClaimFacet.CORPORATE_ACTION_EXIT,
                consideration_inr_cr=500.0,
                verbatim_quote="Board approved proposed slump sale of robotics unit expected to close March 1, 2026.",
                verified_in_source=True,
            ),
        )
        m_c2, a_c2 = self.engine.classify_company_theme(
            hype_co, rob, pending_only, date(2026, 3, 5)
        )
        self.assertIsNone(m_c2)
        assert a_c2 is not None
        self.assertEqual(a_c2.primary_reason, ExclusionReason.NO_ELIGIBLE_EVIDENCE)

        # And when paired with an older historical span on 2026-03-05, pending_close_verification_needed=True
        # and the pending exit notice is NEVER cited as a positive membership citation!
        hist_span = PrimaryEvidenceSpan(
            span_id="c2_hist_seg",
            doc_id="doc_hist_ar",
            company_isin=hype_co.isin,
            theme_id=rob.theme_id,
            doc_type="ANNUAL_REPORT",
            fiscal_period="CY25",
            fiscal_period_end_date=date(2025, 12, 31),
            publish_date=date(2026, 2, 10),
            section_type=SectionType.AUDITED_SEGMENT_NOTE,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            disclosed_share_pct=6.0,
            verbatim_quote="Robotics division generated 6% of CY25 revenue prior to proposed divestiture.",
            verified_in_source=True,
        )
        m_c2b, _ = self.engine.classify_company_theme(
            hype_co, rob, (hist_span,) + pending_only, date(2026, 3, 5)
        )
        assert m_c2b is not None
        self.assertNotIn("c2_pending_exit_only", [c.span_id for c in m_c2b.citations])
        assert m_c2b.pending_corporate_action is not None
        self.assertTrue(m_c2b.pending_corporate_action["pending_close_verification_needed"])

        # C3: Fail-closed when audited financial_dna=None or macro_sensitivity=None!
        wc_span_only = (
            PrimaryEvidenceSpan(
                span_id="c3_wc_narrative",
                doc_id="doc_c3_wc",
                company_isin=hype_co.isin,
                theme_id="thm_negative_working_capital",
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 1),
                section_type=SectionType.MDA,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                verbatim_quote="Company aims for efficient working capital cycles.",
                verified_in_source=True,
            ),
        )
        m_c3_wc, a_c3_wc = self.engine.classify_company_theme(
            hype_co,
            self.themes["thm_negative_working_capital"],
            wc_span_only,
            self.as_of,
            financial_dna=None,
        )
        self.assertIsNone(m_c3_wc)
        assert a_c3_wc is not None
        self.assertEqual(
            a_c3_wc.primary_reason,
            ExclusionReason.MISSING_AUDITED_QUANTITATIVE_SNAPSHOT,
        )

        macro_span_only = (
            PrimaryEvidenceSpan(
                span_id="c3_macro_narrative",
                doc_id="doc_c3_macro",
                company_isin=hype_co.isin,
                theme_id="thm_falling_crude_oil",
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 6, 1),
                section_type=SectionType.MDA,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.MACRO_INPUT_EXPOSED,
                verbatim_quote="Crude oil prices fluctuate and impact industrial energy costs.",
                verified_in_source=True,
            ),
        )
        m_c3_mac, a_c3_mac = self.engine.classify_company_theme(
            hype_co,
            self.themes["thm_falling_crude_oil"],
            macro_span_only,
            self.as_of,
            macro_sensitivity=None,
        )
        self.assertIsNone(m_c3_mac)
        assert a_c3_mac is not None
        self.assertEqual(
            a_c3_mac.primary_reason,
            ExclusionReason.MISSING_AUDITED_QUANTITATIVE_SNAPSHOT,
        )

        # C4: Word-for-word identical copy-paste quotes across DIFFERENT facets MUST dedup to 1 citation!
        identical_quote = (
            "Kalyani Strategic Systems secured a Rs. 255 crore Indian Navy autonomous "
            "underwater vehicle order scheduled for delivery in FY26."
        )
        cross_facet_dupes = (
            PrimaryEvidenceSpan(
                span_id="c4_reg30",
                doc_id="doc_c4_1",
                company_isin=hype_co.isin,
                theme_id=rob.theme_id,
                doc_type="REG30_MATERIAL_EVENT",
                fiscal_period="FY26",
                publish_date=date(2026, 2, 12),
                section_type=SectionType.REG30_MATERIAL_EVENT,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                claim_facet=ClaimFacet.ORDER_BOOK_WIN,
                fact_event_key=None,
                maturity_signal=CommercialMaturity.SCALING_ORDER_BOOK,
                disclosed_share_pct=6.0,
                verbatim_quote=identical_quote,
                verified_in_source=True,
            ),
            PrimaryEvidenceSpan(
                span_id="c4_ppt_copy",
                doc_id="doc_c4_2",
                company_isin=hype_co.isin,
                theme_id=rob.theme_id,
                doc_type="INVESTOR_PPT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 3, 31),
                publish_date=date(2026, 5, 10),
                section_type=SectionType.INVESTOR_PPT_SLIDE,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                claim_facet=ClaimFacet.QUANT_REVENUE_SEGMENT,  # Different facet!
                fact_event_key=None,
                maturity_signal=CommercialMaturity.SCALING_ORDER_BOOK,
                verbatim_quote=identical_quote,
                verified_in_source=True,
            ),
        )
        m_c4, _ = self.engine.classify_company_theme(
            hype_co, rob, cross_facet_dupes, self.as_of
        )
        assert m_c4 is not None
        self.assertEqual(len(m_c4.citations), 1)
        self.assertEqual(m_c4.citations[0].span_id, "c4_reg30")

    # ------------------------------------------------------------------
    # 12. Economic Stock-vs-Flow Guard (Reality Auditor Catch #100)
    # ------------------------------------------------------------------
    def test_stock_flow_guard_never_divides_multiyear_order_book_or_capex_by_annual_revenue(self) -> None:
        """Multi-year capex (e.g. Kaynes Rs. 3,307 Cr OSAT vs Rs. 3,626 Cr annual rev)
        or multi-year order book (Sona Comstar Rs. 900 Cr / Rs. 9 bn vs Rs. 4,475 Cr annual rev)
        MUST NEVER be divided by 1-year revenue to falsely yield MEANINGFUL or PRIMARY!
        """
        osat_theme = self.themes["thm_semiconductor_packaging_esdm"]
        kaynes = self.companies["KAYNES"]
        osat_capex_span = (
            PrimaryEvidenceSpan(
                span_id="kaynes_osat_capex_stock_flow",
                doc_id="doc_kaynes_osat_2026",
                company_isin=kaynes.isin,
                theme_id=osat_theme.theme_id,
                doc_type="REG30_MATERIAL_EVENT",
                fiscal_period="Q2FY27",
                event_effective_date=date(2026, 3, 31),
                publish_date=date(2026, 10, 28),
                section_type=SectionType.REG30_MATERIAL_EVENT,
                entity_scope=EntityScope.PARTIAL_SUBSIDIARY_OR_JV,
                ownership_pct=51.0,  # Post-Vishay 49% term sheet dilution
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                claim_facet=ClaimFacet.CAPEX_RD_COMMITMENT,
                maturity_signal=CommercialMaturity.SCALING_ORDER_BOOK,
                disclosed_order_or_capex_inr_cr=3307.0,  # Multi-year ISM capex!
                consolidated_revenue_inr_cr=3626.4,       # 1-year revenue -> naive ratio 91%!
                dedicated_strategic_vertical=True,
                role_scope_label="Kaynes Semicon Sanand OSAT (Commercial Ramp; Vishay 49% Term Sheet)",
                verbatim_quote=(
                    "Kaynes Semicon Sanand OSAT (Rs. 3,307 crore multi-year ISM project) began "
                    "initial commercial billing in Q2 FY27 alongside a Vishay 49% equity term sheet."
                ),
                verified_in_source=True,
            ),
        )
        m_kay, audit = self.engine.classify_company_theme(
            kaynes, osat_theme, osat_capex_span, self.as_of
        )
        self.assertIsNone(audit)
        assert m_kay is not None
        self.assertEqual(m_kay.evidence_certainty, EvidenceCertainty.FILING_DISCLOSED)
        # MUST NOT inflate to PRIMARY (91%) or MEANINGFUL! Capped cleanly at MINOR (<5%)!
        self.assertEqual(m_kay.financial_materiality, FinancialMateriality.MINOR)
        self.assertEqual(m_kay.commercial_maturity, CommercialMaturity.SCALING_ORDER_BOOK)
        self.assertIn("stock-vs-flow", (m_kay.materiality_scope_note or "").lower())

    # ------------------------------------------------------------------
    # 13. End-to-End 500-Company PWA Snapshot Compiler & SQLite 3.54 Pipeline
    # ------------------------------------------------------------------
    def test_pwa_snapshot_builder_end_to_end(self) -> None:
        import json as _json
        from scripts.build_pwa_snapshot import (
            _validate_citation_honesty,
            _validate_primary_source_url,
            build_pwa_snapshot,
        )

        # Hard zero-tolerance primary URL gate rejects generic ticker quote pages & ephemeral BSE AttachLive
        with self.assertRaises(ValueError):
            _validate_primary_source_url(
                {
                    "citationId": "bad_nse_quote",
                    "sourceUrl": "https://www.nseindia.in/get-quote/equity/SIEMENS/Siemens-Limited",
                    "sourceLinkKind": "DIRECT_FILING_PAGE",
                }
            )
        with self.assertRaises(ValueError):
            _validate_primary_source_url(
                {
                    "citationId": "bad_bse_attachlive",
                    "sourceUrl": "https://www.bseindia.com/xml-data/corpfiling/AttachLive/example.pdf#page=1",
                    "sourceLinkKind": "DIRECT_PDF",
                }
            )

        # Hard citation honesty gate rejects VERIFIED_EXCERPT without verifiedVerbatim=True
        with self.assertRaises(ValueError):
            _validate_citation_honesty(
                {
                    "citationId": "fake_verified",
                    "citationMode": "VERIFIED_EXCERPT",
                    "verifiedVerbatim": False,
                }
            )
        with self.assertRaises(ValueError):
            _validate_citation_honesty(
                {
                    "citationId": "bad_summary_flag",
                    "citationMode": "LATTICE_SUMMARY",
                    "verifiedVerbatim": True,
                }
            )

        repo_root = Path(__file__).resolve().parents[3]
        atlas_json = repo_root / "packages" / "ontology" / "data" / "nifty500-atlas.json"
        if not atlas_json.exists():
            self.skipTest("nifty500-atlas.json not present in workspace")

        with tempfile.TemporaryDirectory() as tmpdir:
            tmp = Path(tmpdir)
            sqlite_out = tmp / "lattice_test.sqlite"
            json_out = tmp / "atlas-snapshot.json"
            summary = build_pwa_snapshot(
                repo_root=repo_root,
                sqlite_out=sqlite_out,
                json_out=json_out,
            )
            self.assertEqual(summary["company_count"], 500)
            self.assertEqual(summary["active_business_covered"], 500)
            self.assertEqual(summary["theme_count"], 106)
            self.assertEqual(summary["family_count"], 18)
            self.assertGreaterEqual(summary["active_memberships"], 1000)
            self.assertEqual(summary["exited_memberships"], 2)
            self.assertGreaterEqual(summary["verified_excerpt_citations"], 700)
            self.assertGreaterEqual(summary["direct_pdf_citations"], 1000)
            self.assertGreaterEqual(summary["fts_sona_hits"], 1)
            self.assertGreaterEqual(summary["fts_cupid_hits"], 1)
            self.assertGreaterEqual(summary["cte_robotics_hops"], 5)
            self.assertGreaterEqual(summary["cte_urbanisation_hops"], 12)
            self.assertGreaterEqual(summary["home_juxtapositions"], 4)
            self.assertEqual(summary["money_flow_journeys"], 4)
            self.assertTrue(sqlite_out.exists())
            self.assertTrue(json_out.exists())

            compiled = _json.loads(json_out.read_text(encoding="utf-8"))
            ver = compiled["compilerVerification"]
            self.assertEqual(ver["genericQuotePageCount"], 0)
            self.assertTrue(ver["bidirectionalReachabilityVerified"])
            self.assertEqual(ver["activeBusinessCoveredCount"], 500)
            self.assertEqual(len(compiled["companies"]), 500)
            self.assertEqual(len(compiled["themes"]), 106)
            self.assertIn("thm_urbanisation", compiled["curatedHomepageThemeIds"])
            self.assertIn("thm_negative_wc_pricing_power", compiled["deprecatedThemeRedirects"])
            self.assertGreaterEqual(len(compiled["knownOutsideUniverse"]), 20)
            # Lattice v2+v5 Technical Editorial Realism, White-First Scenarios, Hero Insights & Supply-Chain Purity assertions
            self.assertEqual(compiled.get("redesignVersion"), "2.0.0")
            self.assertEqual(len(compiled.get("superthemes") or []), 12)
            self.assertEqual(len(compiled.get("characteristicGroups") or []), 4)
            self.assertEqual(len(compiled.get("visualStories") or []), 12)
            self.assertEqual(len(compiled.get("interactiveAssemblies") or []), 8)
            self.assertEqual(ver.get("superthemeCount"), 12)
            self.assertEqual(ver.get("visualStoryCount"), 12)
            self.assertEqual(ver.get("interactiveAssemblyCount"), 8)
            self.assertEqual(ver.get("genericEdgeVerbCount"), 0)
            self.assertEqual(ver.get("editorialThemeCount"), 106)
            self.assertEqual(ver.get("threeDThemeCount"), 0)
            self.assertEqual(ver.get("typographyThemeCount"), 0)
            self.assertEqual(ver.get("uniqueAtlasIllustrationPathCount"), 118)
            self.assertEqual(ver.get("singleCardBranchCount"), 0)
            self.assertGreaterEqual(ver.get("structuredFinancialCompanyCount", 0), 306)
            self.assertGreaterEqual(ver.get("structuredFinancialItemCount", 0), 550)
            self.assertGreaterEqual(ver.get("heroInsightCompanyCount", 0), 52)
            self.assertEqual(ver.get("profileIllustrationBespokeCount"), 6)
            self.assertEqual(
                ver.get("profileIllustrationBespokeCount", 0)
                + ver.get("profileIllustrationMatchedCount", 0)
                + ver.get("profileIllustrationOmittedCount", 0),
                500,
            )
            comp_by_sym = {c["nseSymbol"]: c for c in compiled["companies"]}
            self.assertEqual(
                comp_by_sym["IRCTC"].get("profileIllustration"),
                "/illustrations/sketch_railway_modernisation.png",
            )
            self.assertIsNone(comp_by_sym["BLS"].get("profileIllustration"))
            self.assertIsNone(comp_by_sym["REDINGTON"].get("profileIllustration"))
            self.assertEqual(
                comp_by_sym["SONACOMS"].get("businessOverview"),
                "Makes precision gears, EV motors, and railway braking systems, with an emerging robotics business.",
            )
            self.assertEqual(
                comp_by_sym["TITAN"].get("businessOverview"),
                "India's largest organised jewellery and watch retailer, operating Tanishq, CaratLane, Titan, and Eye+.",
            )
            for sym in ("TITAN", "CUPID", "BHEL", "HDFCBANK", "SONACOMS", "MTARTECH", "AMBER", "MUTHOOTFIN", "INDIGO", "ASIANPAINT", "GMRAIRPORT"):
                self.assertIsNotNone(
                    comp_by_sym[sym].get("financialDisclosures"),
                    f"Expected structured financialDisclosures on {sym}",
                )
            for sym in ("TITAN", "BHEL", "SONACOMS", "MUTHOOTFIN", "INDIGO", "ASIANPAINT", "HDFCBANK", "CUPID", "IRCTC", "GMRAIRPORT"):
                self.assertIsNotNone(
                    comp_by_sym[sym].get("heroInsight"),
                    f"Expected verified heroInsight on {sym}",
                )
            self.assertGreaterEqual(ver.get("purifiedSupplyChainEdgeCount", 0), 150)
            self.assertGreaterEqual(ver.get("economicSensitivityCount", 0), 60)
            self.assertGreaterEqual(ver.get("adjacentThemeLinkCount", 0), 80)
            self.assertGreaterEqual(ver.get("roleGroupedThemeCount", 0), 60)


if __name__ == "__main__":
    unittest.main()
