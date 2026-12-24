"""Canonical Test Case #0: ABB India March 2026 Robotics Divestiture & Corporate-Action Suite.

Verifies the fundamental credibility test of the Lattice classification system:
1. Pre-exit (`2025-12-31`): ABB India is active in `thm_robotics`, honestly rated
   as `(AUDITED_STATUTORY, MINOR, AT_SCALE)` because Robotics was Rs. 444.42 Cr
   (~3.6% of CY24 revenue) — never Primary (>25%) materiality.
2. Pending-close (`2026-02-15`): After Jan 26, 2026 board Reg-30 approval and
   before Mar 1 closing, ABB India stays active with explicit pending-exit
   corporate-action metadata.
3. Post-BTA (`2026-03-02`): Effective Mar 1, 2026 slump sale (Rs. 1,568.20 Cr to
   ABB Robotics India Pvt. Ltd. + share transfer to ABB Robotics Schweiz AG)
   deterministically transitions ABB India to `EXITED_DIVESTED` in `thm_robotics`.
4. Publication-Lag Resurrection Trap (`2026-04-15`): When ABB India's CY2025
   Integrated Annual Report (`fiscal_period_end_date = 2025-12-31`) is dispatched
   on April 9, 2026 (39 days AFTER exit!), the epoch gate
   `fiscal_period_end_date <= exit_effective_date` deterministically blocks
   resurrection!
5. Current State (`2026-12-24`): Q1 CY26 Ind-AS 105 confirmation (Rs. 1,658.48 Cr
   profit) yields a clean 2-citation exit audit trail; `B&R Industrial Automation
   Pvt. Ltd.` is blocked as `FELLOW_SUBSIDIARY_EXCLUDED`; Nov 5, 2026 China NDRC
   SoftBank global block is ignored as `GLOBAL_PARENT_NON_REVERSAL_IGNORED`.
6. Retained Continuing Operations (`2026-12-24`): ABB India retains its active
   classifications in `thm_private_manufacturing_capex` (`PRIMARY`, `AT_SCALE`),
   MV/LV-scoped `thm_transformer_grid_bottlenecks` (`MEANINGFUL`, `AT_SCALE`),
   and `thm_datacentre_cooling_power` (`UNDISCLOSED_BELOW_THRESHOLD`, `AT_SCALE`).
7. Corrected Variable `thm_robotics` Roster (`2026-12-24`): Exactly 6 active
   NIFTY 500 companies grouped by Commercial Maturity + 1 archived exit (`ABB`).
8. Partial Sub-Unit Disposal & Demerger (`SIEMENS` -> Innomotics Jun 1, 2026 LV
   Motors disposal preserves Digital Industries; `SIEMENS` -> `ENRIN` Mar 25,
   2025 demerger transfers HV transformers cleanly to `ENRIN`).
"""

from __future__ import annotations

from datetime import date
from pathlib import Path
import sys
import unittest

_SERVICE_ROOT = str(Path(__file__).resolve().parents[1])
if _SERVICE_ROOT not in sys.path:
    sys.path.insert(0, _SERVICE_ROOT)

from src.engine import ClassificationEngine  # noqa: E402
from src.fixtures import (  # noqa: E402
    get_abb_march_2026_robotics_spans,
    get_abb_retained_theme_spans,
    get_core_companies,
    get_core_themes,
    get_verified_robotics_universe_spans,
)
from src.models import (  # noqa: E402
    ClaimFacet,
    CommercialMaturity,
    CommercialRole,
    CorporateActionType,
    EntityScope,
    EvidenceCertainty,
    ExclusionReason,
    FinancialMateriality,
    PrimaryEvidenceSpan,
    SectionType,
)


class TestAbbMarch2026Divestiture(unittest.TestCase):
    """Canonical forensic regression tests anchored to ABB India's March 2026 exit."""

    def setUp(self) -> None:
        self.engine = ClassificationEngine()
        self.themes = get_core_themes()
        self.companies = get_core_companies()
        self.abb = self.companies["ABB"]
        self.robotics_theme = self.themes["thm_robotics"]
        self.abb_robotics_spans = get_abb_march_2026_robotics_spans()

    def test_01_abb_pre_exit_is_active_with_honest_minor_materiality(self) -> None:
        membership, audit = self.engine.classify_company_theme(
            company=self.abb,
            theme=self.robotics_theme,
            spans=self.abb_robotics_spans,
            as_of_date=date(2025, 12, 31),
        )
        self.assertIsNone(audit)
        self.assertIsNotNone(membership)
        assert membership is not None
        self.assertTrue(membership.is_active)
        self.assertEqual(membership.membership_status, "ACTIVE")
        self.assertEqual(membership.evidence_certainty, EvidenceCertainty.AUDITED_STATUTORY)
        # CY24 Robotics was Rs. 444.42 Cr (~3.6% of Rs. 12,188 Cr) -> Minor (<5%), never Primary!
        self.assertEqual(membership.financial_materiality, FinancialMateriality.MINOR)
        self.assertEqual(membership.commercial_maturity, CommercialMaturity.AT_SCALE)
        self.assertEqual(len(membership.citations), 1)
        self.assertEqual(membership.citations[0].span_id, "abb_ar_cy2024_seg_note")

    def test_02_abb_pending_close_surfaces_pending_corporate_action(self) -> None:
        membership, audit = self.engine.classify_company_theme(
            company=self.abb,
            theme=self.robotics_theme,
            spans=self.abb_robotics_spans,
            as_of_date=date(2026, 2, 15),
        )
        self.assertIsNone(audit)
        self.assertIsNotNone(membership)
        assert membership is not None
        self.assertTrue(membership.is_active)
        self.assertIsNotNone(membership.pending_corporate_action)
        assert membership.pending_corporate_action is not None
        self.assertEqual(
            membership.pending_corporate_action["expected_effective_date"],
            "2026-03-01",
        )
        self.assertAlmostEqual(
            membership.pending_corporate_action["consideration_inr_cr"],
            1568.20,
        )

    def test_03_abb_post_bta_transitions_deterministically_to_exited_divested(self) -> None:
        membership, audit = self.engine.classify_company_theme(
            company=self.abb,
            theme=self.robotics_theme,
            spans=self.abb_robotics_spans,
            as_of_date=date(2026, 3, 2),
        )
        self.assertIsNone(audit)
        self.assertIsNotNone(membership)
        assert membership is not None
        self.assertFalse(membership.is_active)
        self.assertEqual(membership.membership_status, "EXITED_DIVESTED")
        self.assertEqual(membership.evidence_certainty, EvidenceCertainty.EXITED_DIVESTED)
        self.assertEqual(membership.financial_materiality, FinancialMateriality.NONE_OR_EXITED)
        self.assertEqual(
            membership.commercial_maturity,
            CommercialMaturity.DIVESTED_WINDING_DOWN,
        )
        self.assertIsNotNone(membership.active_exit_event)
        assert membership.active_exit_event is not None
        self.assertEqual(membership.active_exit_event["exit_effective_date"], "2026-03-01")
        self.assertIn("doc_abb_ar_cy2024", membership.active_exit_event["superseded_doc_ids"])

    def test_04_apr_9_cy25_annual_report_lag_trap_cannot_resurrect_abb(self) -> None:
        """April 9, 2026 CY25 AR (period end 2025-12-31) MUST be blocked by epoch gate."""
        membership, audit = self.engine.classify_company_theme(
            company=self.abb,
            theme=self.robotics_theme,
            spans=self.abb_robotics_spans,
            as_of_date=date(2026, 4, 15),
        )
        self.assertIsNone(audit)
        self.assertIsNotNone(membership)
        assert membership is not None
        self.assertFalse(membership.is_active)
        self.assertEqual(membership.membership_status, "EXITED_DIVESTED")
        self.assertEqual(membership.evidence_certainty, EvidenceCertainty.EXITED_DIVESTED)
        self.assertEqual(membership.financial_materiality, FinancialMateriality.NONE_OR_EXITED)
        self.assertEqual(
            membership.commercial_maturity,
            CommercialMaturity.DIVESTED_WINDING_DOWN,
        )
        assert membership.active_exit_event is not None
        # Confirm the Apr 9, 2026 CY25 AR was explicitly caught as a publication-lag trap!
        self.assertIn(
            "doc_abb_ar_cy2025",
            membership.active_exit_event["blocked_publication_lag_doc_ids"],
        )
        lag_audits = [
            a
            for a in membership.blocked_span_audits
            if a.span_id == "abb_ar_cy2025_lag_trap"
        ]
        self.assertEqual(len(lag_audits), 1)
        self.assertEqual(lag_audits[0].reason, ExclusionReason.SUPERSEDED_PRE_BREAK)
        self.assertIn("2025-12-31", lag_audits[0].detail)
        self.assertIn("2026-03-01", lag_audits[0].detail)

    def test_04b_periodic_filing_missing_fiscal_period_end_date_fails_closed_post_exit(self) -> None:
        """A delayed periodic AR omitting fiscal_period_end_date must fail closed against exit."""
        undated_ar_trap = PrimaryEvidenceSpan(
            span_id="abb_undated_ar_trap",
            doc_id="doc_abb_undated_ar",
            company_isin=self.abb.isin,
            theme_id="thm_robotics",
            doc_type="ANNUAL_REPORT",
            fiscal_period="CY25",
            fiscal_period_end_date=None,
            publish_date=date(2026, 4, 20),
            section_type=SectionType.MDA,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            verbatim_quote="Historical robotics division overview without explicit fiscal end date.",
            verified_in_source=True,
        )
        membership, _ = self.engine.classify_company_theme(
            company=self.abb,
            theme=self.robotics_theme,
            spans=self.abb_robotics_spans + (undated_ar_trap,),
            as_of_date=date(2026, 4, 25),
        )
        assert membership is not None
        self.assertFalse(membership.is_active)
        self.assertEqual(membership.membership_status, "EXITED_DIVESTED")
        audit_map = {a.span_id: a.reason for a in membership.blocked_span_audits}
        self.assertEqual(
            audit_map.get("abb_undated_ar_trap"),
            ExclusionReason.SUPERSEDED_PRE_BREAK,
        )

    def test_05_current_date_keeps_abb_exited_blocks_br_and_ignores_softbank_china_news(self) -> None:
        membership, audit = self.engine.classify_company_theme(
            company=self.abb,
            theme=self.robotics_theme,
            spans=self.abb_robotics_spans,
            as_of_date=date(2026, 12, 24),
        )
        self.assertIsNone(audit)
        self.assertIsNotNone(membership)
        assert membership is not None
        self.assertFalse(membership.is_active)
        self.assertEqual(membership.membership_status, "EXITED_DIVESTED")
        self.assertEqual(membership.evidence_certainty, EvidenceCertainty.EXITED_DIVESTED)
        self.assertEqual(membership.financial_materiality, FinancialMateriality.NONE_OR_EXITED)
        self.assertEqual(
            membership.commercial_maturity,
            CommercialMaturity.DIVESTED_WINDING_DOWN,
        )
        # Dual exit citations: Mar 1 BTA Reg-30 + Q1 CY26 Ind-AS 105 Discontinued Operations
        self.assertEqual(len(membership.citations), 2)
        citation_ids = [c.span_id for c in membership.citations]
        self.assertEqual(citation_ids[0], "abb_reg30_2026_03_01_bta")
        self.assertEqual(citation_ids[1], "abb_q1_cy2026_indas105")

        audit_map = {a.span_id: a.reason for a in membership.blocked_span_audits}
        self.assertEqual(
            audit_map.get("abb_ar_cy2025_lag_trap"),
            ExclusionReason.SUPERSEDED_PRE_BREAK,
        )
        self.assertEqual(
            audit_map.get("abb_rpt_br_fellow_sub_trap"),
            ExclusionReason.FELLOW_SUBSIDIARY_EXCLUDED,
        )
        self.assertEqual(
            audit_map.get("abb_global_softbank_china_trap"),
            ExclusionReason.GLOBAL_PARENT_NON_REVERSAL_IGNORED,
        )

    def test_06_abb_retains_active_continuing_operations_in_electrification_motion_grid_themes(self) -> None:
        retained_spans = self.abb_robotics_spans + get_abb_retained_theme_spans()
        as_of = date(2026, 12, 24)

        # 1. Private Manufacturing Capex: Primary / At Scale
        mfg, audit_mfg = self.engine.classify_company_theme(
            company=self.abb,
            theme=self.themes["thm_private_manufacturing_capex"],
            spans=retained_spans,
            as_of_date=as_of,
        )
        self.assertIsNone(audit_mfg)
        assert mfg is not None
        self.assertTrue(mfg.is_active)
        self.assertEqual(mfg.evidence_certainty, EvidenceCertainty.AUDITED_STATUTORY)
        self.assertEqual(mfg.financial_materiality, FinancialMateriality.PRIMARY)
        self.assertEqual(mfg.commercial_maturity, CommercialMaturity.AT_SCALE)

        # 2. Transformer & Grid Bottlenecks (MV/LV Distribution scoped): Meaningful / At Scale
        grid, audit_grid = self.engine.classify_company_theme(
            company=self.abb,
            theme=self.themes["thm_transformer_grid_bottlenecks"],
            spans=retained_spans,
            as_of_date=as_of,
        )
        self.assertIsNone(audit_grid)
        assert grid is not None
        self.assertTrue(grid.is_active)
        self.assertEqual(grid.evidence_certainty, EvidenceCertainty.FILING_DISCLOSED)
        self.assertEqual(grid.financial_materiality, FinancialMateriality.MEANINGFUL)
        self.assertEqual(grid.commercial_maturity, CommercialMaturity.AT_SCALE)
        self.assertIn("POWERINDIA", grid.materiality_scope_note or "")

        # 3. Data-Centre Power Distribution: Undisclosed (<10% Ind-AS) / At Scale
        dc, audit_dc = self.engine.classify_company_theme(
            company=self.abb,
            theme=self.themes["thm_datacentre_cooling_power"],
            spans=retained_spans,
            as_of_date=as_of,
        )
        self.assertIsNone(audit_dc)
        assert dc is not None
        self.assertTrue(dc.is_active)
        self.assertEqual(dc.evidence_certainty, EvidenceCertainty.FILING_DISCLOSED)
        self.assertEqual(
            dc.financial_materiality,
            FinancialMateriality.UNDISCLOSED_BELOW_THRESHOLD,
        )
        self.assertEqual(dc.commercial_maturity, CommercialMaturity.AT_SCALE)

    def test_07_corrected_variable_robotics_roster_has_6_active_and_1_archived_abb_exit(self) -> None:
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
        candidate_companies = [self.companies[sym] for sym in universe_symbols]
        roster = self.engine.build_variable_roster(
            theme=self.robotics_theme,
            companies=candidate_companies,
            spans=get_verified_robotics_universe_spans(),
            as_of_date=date(2026, 12, 24),
        )

        # Variable membership: strictly 6 genuine active NIFTY 500 companies (no arbitrary padding!)
        self.assertEqual(roster.active_count, 6)
        active_symbols = [m.nse_symbol for m in roster.active_members]
        self.assertNotIn("ABB", active_symbols)
        self.assertEqual(
            set(active_symbols),
            {"SIEMENS", "CRAFTSMAN", "ZENTEC", "BHARATFORG", "TATAELXSI", "SONACOMS"},
        )

        # Transparent maturity grouping (post Q2 FY27 Sona Comstar order-book upgrade!)
        self.assertEqual(
            [m.nse_symbol for m in roster.grouped_by_maturity["AT_SCALE"]],
            ["SIEMENS", "CRAFTSMAN"],
        )
        self.assertEqual(
            set(m.nse_symbol for m in roster.grouped_by_maturity["SCALING_ORDER_BOOK"]),
            {"SONACOMS", "ZENTEC", "BHARATFORG", "TATAELXSI"},
        )
        self.assertNotIn("PILOT_MOU_RD", roster.grouped_by_maturity)

        # Archived exit audit trail contains ABB India
        self.assertEqual(roster.exited_count, 1)
        self.assertEqual(roster.exited_or_divested[0].nse_symbol, "ABB")
        self.assertEqual(
            roster.exited_or_divested[0].evidence_certainty,
            EvidenceCertainty.EXITED_DIVESTED,
        )

        # Conglomerate <1% dilution routed cleanly to peripheral_mentions
        self.assertEqual([m.nse_symbol for m in roster.peripheral_mentions], ["LT"])

        # Boundary traps recorded deterministically in excluded_audit_log
        excluded_reasons = {a.nse_symbol: a.primary_reason for a in roster.excluded_audit_log}
        self.assertEqual(excluded_reasons["HONAUT"], ExclusionReason.FELLOW_SUBSIDIARY_EXCLUDED)
        self.assertEqual(
            excluded_reasons["SCHAEFFLER"],
            ExclusionReason.PARENT_GLOBAL_BLEED_EXCLUDED,
        )
        self.assertEqual(excluded_reasons["KAYNES"], ExclusionReason.CUSTOMER_USER_ONLY)
        self.assertEqual(excluded_reasons["HAL"], ExclusionReason.ONTOLOGY_CONFUSER_RPA)
        self.assertEqual(excluded_reasons["MTARTECH"], ExclusionReason.NO_ELIGIBLE_EVIDENCE)

    def test_08_partial_subunit_disposal_and_siemens_enrin_demerger(self) -> None:
        # Part A: Siemens Jun 1, 2026 Innomotics Low Voltage Motors disposal suppresses ONLY LV Motors,
        # preserving Digital Industries as AT_SCALE in thm_robotics!
        siemens_member, audit = self.engine.classify_company_theme(
            company=self.companies["SIEMENS"],
            theme=self.robotics_theme,
            spans=get_verified_robotics_universe_spans(),
            as_of_date=date(2026, 12, 24),
        )
        self.assertIsNone(audit)
        assert siemens_member is not None
        self.assertTrue(siemens_member.is_active)
        self.assertEqual(siemens_member.commercial_maturity, CommercialMaturity.AT_SCALE)
        self.assertEqual(siemens_member.financial_materiality, FinancialMateriality.MEANINGFUL)
        blocked_ids = {a.span_id: a.reason for a in siemens_member.blocked_span_audits}
        self.assertEqual(
            blocked_ids.get("siemens_lv_motors_historical"),
            ExclusionReason.SUBUNIT_DISPOSED,
        )
        # Non-padding: strictly 1 verified Digital Industries citation retained
        self.assertEqual(len(siemens_member.citations), 1)
        self.assertEqual(siemens_member.citations[0].span_id, "siemens_fy25_di_seg")

        # Part B: Siemens -> Siemens Energy India (ENRIN) demerger effective Mar 25, 2025
        grid_theme = self.themes["thm_transformer_grid_bottlenecks"]
        demerger_spans = (
            PrimaryEvidenceSpan(
                span_id="siemens_pre_demerger_hv",
                doc_id="doc_siemens_ar_fy24",
                company_isin="INE003A01024",
                theme_id="thm_transformer_grid_bottlenecks",
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY24",
                fiscal_period_end_date=date(2024, 9, 30),
                publish_date=date(2024, 12, 15),
                section_type=SectionType.AUDITED_SEGMENT_NOTE,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                claim_facet=ClaimFacet.QUANT_REVENUE_SEGMENT,
                maturity_signal=CommercialMaturity.AT_SCALE,
                disclosed_share_pct=31.0,
                page_number=140,
                source_url="https://www.bseindia.com/siemens-ar-fy24.pdf#page=140",
                verbatim_quote="Energy segment supplied high-voltage grid transformers and turbines prior to demerger.",
                verified_in_source=True,
            ),
            PrimaryEvidenceSpan(
                span_id="siemens_enrin_demerger_reg30",
                doc_id="doc_siemens_demerger_mar2025",
                company_isin="INE003A01024",
                theme_id="thm_transformer_grid_bottlenecks",
                doc_type="REG30_MATERIAL_EVENT",
                fiscal_period="Q2FY25",
                event_effective_date=date(2025, 3, 25),
                publish_date=date(2025, 3, 25),
                section_type=SectionType.REG30_MATERIAL_EVENT,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                corporate_action=CorporateActionType.DEMERGER,
                claim_facet=ClaimFacet.CORPORATE_ACTION_EXIT,
                role_scope_label="Energy & HV Grid Business Demerged into NSE: ENRIN (Mar 25, 2025)",
                page_number=1,
                source_url="https://www.bseindia.com/siemens-enrin-demerger.pdf#page=1",
                verbatim_quote="NCLT scheme of demerger transferring the Energy & HV transformer business to Siemens Energy India Limited (ENRIN) became effective March 25, 2025.",
                verified_in_source=True,
            ),
            PrimaryEvidenceSpan(
                span_id="enrin_hv_grid_seg",
                doc_id="doc_enrin_fy26_ar",
                company_isin="INE1NPP01017",
                theme_id="thm_transformer_grid_bottlenecks",
                doc_type="ANNUAL_REPORT",
                fiscal_period="FY26",
                fiscal_period_end_date=date(2026, 9, 30),
                publish_date=date(2026, 11, 20),
                section_type=SectionType.AUDITED_SEGMENT_NOTE,
                entity_scope=EntityScope.CONSOLIDATED,
                ownership_pct=100.0,
                commercial_role=CommercialRole.SUPPLIER_BUILDER,
                claim_facet=ClaimFacet.QUANT_REVENUE_SEGMENT,
                maturity_signal=CommercialMaturity.AT_SCALE,
                is_recurring_multi_period=True,
                disclosed_share_pct=62.0,
                role_scope_label="Pure-Play HV Power Transformers & Grid Transmission (Demerged from Siemens)",
                page_number=88,
                source_url="https://www.bseindia.com/enrin-ar-fy26.pdf#page=88",
                verbatim_quote="Siemens Energy India Limited (listed June 19, 2025) generated 62% of revenue from Grid Technologies including high-voltage power transformers and GIS substations.",
                verified_in_source=True,
            ),
        )
        grid_roster = self.engine.build_variable_roster(
            theme=grid_theme,
            companies=[self.companies["SIEMENS"], self.companies["ENRIN"]],
            spans=demerger_spans,
            as_of_date=date(2026, 12, 24),
        )
        self.assertEqual([m.nse_symbol for m in grid_roster.active_members], ["ENRIN"])
        self.assertEqual(grid_roster.active_members[0].financial_materiality, FinancialMateriality.PRIMARY)
        self.assertEqual([m.nse_symbol for m in grid_roster.exited_or_divested], ["SIEMENS"])

    def test_09_canonical_sonacoms_q2_fy27_order_book_maturity_upgrade(self) -> None:
        """Canonical Test Case #1 (`sonacoms_q2_fy27_order_book_upgrade`):
        Verifies forward commercial-maturity upgrade from PILOT_MOU_RD (Jun 2026)
        to SCALING_ORDER_BOOK (post Oct 26, 2026 Q2 FY27 4% / ~Rs. 900 Cr order
        book across 5 programs) without inflating FinancialMateriality past Minor.
        """
        sona = self.companies["SONACOMS"]
        all_spans = get_verified_robotics_universe_spans()

        # Pre-Q2 FY27 (2026-06-20): NEURA MoU + Rs. 62.6 Cr board capex -> PILOT_MOU_RD
        pre_q2, audit_pre = self.engine.classify_company_theme(
            company=sona,
            theme=self.robotics_theme,
            spans=all_spans,
            as_of_date=date(2026, 6, 20),
        )
        self.assertIsNone(audit_pre)
        assert pre_q2 is not None
        self.assertTrue(pre_q2.is_active)
        self.assertEqual(pre_q2.evidence_certainty, EvidenceCertainty.FILING_DISCLOSED)
        self.assertEqual(pre_q2.financial_materiality, FinancialMateriality.MINOR)
        self.assertEqual(pre_q2.commercial_maturity, CommercialMaturity.PILOT_MOU_RD)

        # Post-Q2 FY27 (2026-12-24): exact disclosed Rs. 9 billion (Rs. 900 Cr, 3.59% rounded to 4%)
        # across 5 contracted programs of Rs. 251 bn (Rs. 25,100 Cr) 10-year net order book (Slide 13, p. 14)
        # -> SCALING_ORDER_BOOK while staying MINOR (<5%; 1% of FY26 & H1 FY27 revenue — zero stock/flow inflation!)
        post_q2, audit_post = self.engine.classify_company_theme(
            company=sona,
            theme=self.robotics_theme,
            spans=all_spans,
            as_of_date=date(2026, 12, 24),
        )
        self.assertIsNone(audit_post)
        assert post_q2 is not None
        self.assertTrue(post_q2.is_active)
        self.assertEqual(post_q2.evidence_certainty, EvidenceCertainty.FILING_DISCLOSED)
        self.assertEqual(post_q2.financial_materiality, FinancialMateriality.MINOR)
        self.assertEqual(post_q2.commercial_maturity, CommercialMaturity.SCALING_ORDER_BOOK)
        self.assertIn("25,100", post_q2.materiality_scope_note or "")
        self.assertIn("900", post_q2.materiality_scope_note or "")
        self.assertNotIn("1,000", post_q2.materiality_scope_note or "")
        self.assertNotIn("1,004", post_q2.materiality_scope_note or "")
        self.assertEqual(len(post_q2.citations), 2)
        self.assertIn("sonacoms_q2_fy27_order_book", [c.span_id for c in post_q2.citations])


if __name__ == "__main__":
    unittest.main()
