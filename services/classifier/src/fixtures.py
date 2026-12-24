"""Verified 2025-2026 NIFTY 500 forensic fixtures for Lattice classifier tests.

Grounded strictly in the live corporate-actions & filing audit (`abb-forensics.md`,
board #61) and LCE v3.1 (`scoring-scientist.md`, board #67/#73):
- Canonical Test Case #0 (`abb_march_2026_divestiture`): ABB India's March 1,
  2026 Robotics slump sale (Rs. 1,568.20 Cr to INRBT + ABB Robotics Schweiz AG),
  April 9, 2026 CY25 Integrated Annual Report 39-day publication-lag trap,
  Q1 CY26 Ind-AS 105 profit (Rs. 1,658.48 Cr), B&R India fellow-sub trap,
  Nov 5, 2026 China NDRC SoftBank global non-reversal, and ABB India's retained
  continuing Electrification, Motion, and Process Automation themes.
- Corrected variable `thm_robotics` NIFTY 500 universe: 6 active companies
  (`SIEMENS`, `CRAFTSMAN`, `ZENTEC`, `BHARATFORG`, `TATAELXSI`, `SONACOMS`),
  1 archived exit (`ABB`), and verified boundary exclusions (`HONAUT`,
  `SCHAEFFLER`, `KAYNES`, `MTARTECH`, `HAL`, `TATAMOTORS`, `LT`).
- `SIEMENS` -> `ENRIN` (Mar 25, 2025 demerger, listed Jun 19, 2025) and
  `SIEMENS` Low Voltage Motors -> Innomotics (`PARTIAL_SUBUNIT_DISPOSAL`,
  closed Jun 1, 2026).
"""

from __future__ import annotations

from datetime import date
from typing import Dict, Tuple

from .models import (
    ClaimFacet,
    CommercialMaturity,
    CommercialRole,
    CompanyRecord,
    CorporateActionType,
    EntityScope,
    PrimaryEvidenceSpan,
    SectionType,
    ThemeDefinition,
    ThemePolarity,
    ValueChainEdgeType,
    ValueChainLink,
)


def get_core_themes() -> Dict[str, ThemeDefinition]:
    return {
        "thm_robotics": ThemeDefinition(
            theme_id="thm_robotics",
            theme_name="Robotics & Autonomous Systems",
            archetype_id="ARCH_TECHNOLOGY",
            polarity=ThemePolarity.BENEFICIARY_TAILWIND,
            description="Listed Indian suppliers of industrial robotics, autonomous defence/marine vehicles, intralogistics ASRS, robotics control/motion enablers, and autonomy engineering.",
            supplier_or_builder_only=True,
            negative_disambiguators=("robotic process automation", "rpa"),
        ),
        "thm_private_manufacturing_capex": ThemeDefinition(
            theme_id="thm_private_manufacturing_capex",
            theme_name="Private Manufacturing Capex & Industrial Automation",
            archetype_id="ARCH_CAPEX_CYCLES",
            polarity=ThemePolarity.BENEFICIARY_TAILWIND,
            description="Process automation, industrial drives, motors, and factory electrification supporting Indian manufacturing expansion.",
            supplier_or_builder_only=True,
        ),
        "thm_transformer_grid_bottlenecks": ThemeDefinition(
            theme_id="thm_transformer_grid_bottlenecks",
            theme_name="Transformer & Grid Modernization Bottlenecks",
            archetype_id="ARCH_INDUSTRY_BOTTLENECKS",
            polarity=ThemePolarity.BENEFICIARY_TAILWIND,
            description="High-voltage power transformers, grid transmission equipment, and scoped MV/LV substation distribution switchgear.",
            supplier_or_builder_only=True,
        ),
        "thm_datacentre_cooling_power": ThemeDefinition(
            theme_id="thm_datacentre_cooling_power",
            theme_name="Data-Centre Power & Cooling Infrastructure",
            archetype_id="ARCH_INFRASTRUCTURE",
            polarity=ThemePolarity.BENEFICIARY_TAILWIND,
            description="Power distribution switchgear, UPS, distributed SOFC fuel cells, and building controls powering hyperscale data centres.",
            supplier_or_builder_only=True,
        ),
        "thm_ev_components": ThemeDefinition(
            theme_id="thm_ev_components",
            theme_name="EV Powertrain & Precision Components",
            archetype_id="ARCH_VALUE_CHAIN",
            polarity=ThemePolarity.BENEFICIARY_TAILWIND,
            description="Electric-vehicle differential assemblies, traction motors, inverters, and precision drivetrain subsystems.",
            supplier_or_builder_only=True,
        ),
        "thm_railway_modernisation": ThemeDefinition(
            theme_id="thm_railway_modernisation",
            theme_name="Indian Railways Modernisation & Rolling Stock",
            archetype_id="ARCH_INFRASTRUCTURE",
            polarity=ThemePolarity.BENEFICIARY_TAILWIND,
            description="Railway propulsion, braking systems, bogie components, and signalling equipment.",
            supplier_or_builder_only=True,
        ),
        "thm_precision_engineering": ThemeDefinition(
            theme_id="thm_precision_engineering",
            theme_name="Precision Engineering & Motion Components",
            archetype_id="ARCH_VALUE_CHAIN",
            polarity=ThemePolarity.BENEFICIARY_TAILWIND,
            description="High-precision bearings, ball screws, planetary roller screws, and complex CNC assemblies.",
            supplier_or_builder_only=True,
        ),
        "thm_rare_earth_critical_derisking": ThemeDefinition(
            theme_id="thm_rare_earth_critical_derisking",
            theme_name="Rare-Earth-Free Motors & Critical Mineral De-Risking",
            archetype_id="ARCH_GEOPOLITICAL",
            polarity=ThemePolarity.BENEFICIARY_TAILWIND,
            description="Ferrite-assisted synchronous reluctance motors and magnet supply-chain localisation reducing heavy rare-earth reliance.",
            supplier_or_builder_only=True,
        ),
        "thm_semiconductor_packaging_esdm": ThemeDefinition(
            theme_id="thm_semiconductor_packaging_esdm",
            theme_name="Semiconductor OSAT Packaging & ESDM",
            archetype_id="ARCH_GOVERNMENT_POLICY",
            polarity=ThemePolarity.BENEFICIARY_TAILWIND,
            description="ISM-approved semiconductor assembly, testing, packaging (OSAT) and high-reliability ESDM.",
            supplier_or_builder_only=True,
        ),
        "thm_falling_crude_oil": ThemeDefinition(
            theme_id="thm_falling_crude_oil",
            theme_name="Crude-Derivative Input Margin Relief",
            archetype_id="ARCH_COMMODITY_EXPOSURE",
            polarity=ThemePolarity.INPUT_OR_MACRO_BENEFICIARY,
            description="Businesses whose raw-material cost structure improves when crude oil prices decline.",
            supplier_or_builder_only=False,
            macro_direction_sign=-1,
        ),
        "thm_ice_powertrain_transition": ThemeDefinition(
            theme_id="thm_ice_powertrain_transition",
            theme_name="ICE Powertrain Structural Transition Watch",
            archetype_id="ARCH_ECONOMIC_DISRUPTION",
            polarity=ThemePolarity.DISRUPTION_HEADWIND,
            description="Filing-disclosed exposure to internal-combustion powertrain components alongside documented EV diversification progress.",
            supplier_or_builder_only=False,
        ),
        "thm_negative_working_capital": ThemeDefinition(
            theme_id="thm_negative_working_capital",
            theme_name="Negative Working Capital Float",
            archetype_id="ARCH_FINANCIAL_CHARACTERISTICS",
            polarity=ThemePolarity.FINANCIAL_CHARACTERISTIC,
            description="Cash-generative negative cash conversion cycles verified via Payable-Normalized Core OCF and Schedule III checks.",
            supplier_or_builder_only=False,
            financial_dna_tag="dna_negative_working_capital",
        ),
        "thm_disciplined_working_capital": ThemeDefinition(
            theme_id="thm_disciplined_working_capital",
            theme_name="Working Capital Disciplined",
            archetype_id="ARCH_FINANCIAL_CHARACTERISTICS",
            polarity=ThemePolarity.FINANCIAL_CHARACTERISTIC,
            description="Healthy liquidity and disciplined working-capital management verified via Payable-Normalized Core OCF.",
            supplier_or_builder_only=False,
            financial_dna_tag="dna_disciplined_wc",
        ),
    }


def get_core_companies() -> Dict[str, CompanyRecord]:
    return {
        "ABB": CompanyRecord(
            isin="INE117A01022",
            nse_symbol="ABB",
            company_name="ABB India",
            legal_name="ABB India Limited",
            nse_industry="Heavy Electrical Equipment",
            cap_tier="Large",
            fiscal_calendar="JAN_DEC",
        ),
        "SIEMENS": CompanyRecord(
            isin="INE003A01024",
            nse_symbol="SIEMENS",
            company_name="Siemens Ltd.",
            legal_name="Siemens Limited",
            nse_industry="Heavy Electrical Equipment",
            cap_tier="Large",
            fiscal_calendar="OCT_SEP",
        ),
        "ENRIN": CompanyRecord(
            isin="INE1NPP01017",
            nse_symbol="ENRIN",
            company_name="Siemens Energy India",
            legal_name="Siemens Energy India Limited",
            nse_industry="Heavy Electrical Equipment",
            cap_tier="Large",
            fiscal_calendar="OCT_SEP",
        ),
        "CRAFTSMAN": CompanyRecord(
            isin="INE00LO01017",
            nse_symbol="CRAFTSMAN",
            company_name="Craftsman Automation",
            legal_name="Craftsman Automation Limited",
            nse_industry="Auto Components & Equipments",
            cap_tier="Mid",
        ),
        "ZENTEC": CompanyRecord(
            isin="INE251B01027",
            nse_symbol="ZENTEC",
            company_name="Zen Technologies",
            legal_name="Zen Technologies Limited",
            nse_industry="Aerospace & Defense",
            cap_tier="Small",
        ),
        "BHARATFORG": CompanyRecord(
            isin="INE465A01025",
            nse_symbol="BHARATFORG",
            company_name="Bharat Forge",
            legal_name="Bharat Forge Limited",
            nse_industry="Auto Components & Equipments",
            cap_tier="Large",
        ),
        "TATAELXSI": CompanyRecord(
            isin="INE670A01012",
            nse_symbol="TATAELXSI",
            company_name="Tata Elxsi",
            legal_name="Tata Elxsi Limited",
            nse_industry="Computers - Software & Consulting",
            cap_tier="Mid",
        ),
        "SONACOMS": CompanyRecord(
            isin="INE073K01018",
            nse_symbol="SONACOMS",
            company_name="Sona Comstar",
            legal_name="Sona BLW Precision Forgings Limited",
            nse_industry="Auto Components & Equipments",
            cap_tier="Mid",
        ),
        "HONAUT": CompanyRecord(
            isin="INE671A01010",
            nse_symbol="HONAUT",
            company_name="Honeywell Automation India",
            legal_name="Honeywell Automation India Limited",
            nse_industry="Industrial Products",
            cap_tier="Mid",
        ),
        "SCHAEFFLER": CompanyRecord(
            isin="INE513A01022",
            nse_symbol="SCHAEFFLER",
            company_name="Schaeffler India",
            legal_name="Schaeffler India Limited",
            nse_industry="Auto Components & Equipments",
            cap_tier="Mid",
            fiscal_calendar="JAN_DEC",
        ),
        "KAYNES": CompanyRecord(
            isin="INE918Z01012",
            nse_symbol="KAYNES",
            company_name="Kaynes Technology",
            legal_name="Kaynes Technology India Limited",
            nse_industry="Industrial Manufacturing",
            cap_tier="Mid",
        ),
        "MTARTECH": CompanyRecord(
            isin="INE864I01014",
            nse_symbol="MTARTECH",
            company_name="MTAR Technologies",
            legal_name="MTAR Technologies Limited",
            nse_industry="Aerospace & Defense",
            cap_tier="Small",
        ),
        "HAL": CompanyRecord(
            isin="INE066F01020",
            nse_symbol="HAL",
            company_name="Hindustan Aeronautics",
            legal_name="Hindustan Aeronautics Limited",
            nse_industry="Aerospace & Defense",
            cap_tier="Large",
        ),
        "TMPV": CompanyRecord(
            isin="INE155A01022",
            nse_symbol="TMPV",
            company_name="Tata Motors Passenger Vehicles",
            legal_name="Tata Motors Passenger Vehicles Limited",
            nse_industry="Passenger Cars & Utility Vehicles",
            cap_tier="Large",
        ),
        "LT": CompanyRecord(
            isin="INE018A01030",
            nse_symbol="LT",
            company_name="Larsen & Toubro",
            legal_name="Larsen & Toubro Limited",
            nse_industry="Civil Construction",
            cap_tier="Large",
        ),
        "ASIANPAINT": CompanyRecord(
            isin="INE021A01026",
            nse_symbol="ASIANPAINT",
            company_name="Asian Paints",
            legal_name="Asian Paints Limited",
            nse_industry="Paints",
            cap_tier="Large",
        ),
        "BOSCHLTD": CompanyRecord(
            isin="INE323A01034",  # Post-Dec 2026 split+bonus ISIN (replaced INE323A01026)
            nse_symbol="BOSCHLTD",
            company_name="Bosch",
            legal_name="Bosch Limited",
            nse_industry="Auto Components & Equipments",
            cap_tier="Large",
        ),
        "ONGC": CompanyRecord(
            isin="INE213A01029",
            nse_symbol="ONGC",
            company_name="ONGC",
            legal_name="Oil and Natural Gas Corporation Limited",
            nse_industry="Oil Exploration & Production",
            cap_tier="Large",
        ),
    }


def get_abb_march_2026_robotics_spans() -> Tuple[PrimaryEvidenceSpan, ...]:
    """Canonical Test Case #0 (`abb_march_2026_divestiture`) verified corpus."""
    abb_isin = "INE117A01022"
    return (
        PrimaryEvidenceSpan(
            span_id="abb_ar_cy2024_seg_note",
            doc_id="doc_abb_ar_cy2024",
            company_isin=abb_isin,
            theme_id="thm_robotics",
            doc_type="ANNUAL_REPORT",
            fiscal_period="CY24",
            fiscal_period_end_date=date(2024, 12, 31),
            publish_date=date(2025, 4, 4),
            section_type=SectionType.AUDITED_SEGMENT_NOTE,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            claim_facet=ClaimFacet.QUANT_REVENUE_SEGMENT,
            fact_event_key="abb_cy24_robotics_segment",
            maturity_signal=CommercialMaturity.AT_SCALE,
            is_recurring_multi_period=True,
            disclosed_revenue_inr_cr=444.42,
            consolidated_revenue_inr_cr=12188.0,
            role_scope_label="Industrial Robotics & Discrete Automation Division",
            page_number=184,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/abb-india-ar-cy2024.pdf#page=184",
            verbatim_quote=(
                "Segment Reporting (Ind AS 108): Robotics and Discrete Automation segment "
                "revenue stood at Rs. 444.42 crore (3.6% of total revenue of Rs. 12,188 crore), "
                "alongside Electrification (Rs. 5,074.42 crore), Motion (Rs. 4,287.36 crore), "
                "and Process Automation (Rs. 2,583.02 crore)."
            ),
            verified_in_source=True,
        ),
        PrimaryEvidenceSpan(
            span_id="abb_reg30_2026_01_26_board",
            doc_id="doc_abb_reg30_jan2026",
            company_isin=abb_isin,
            theme_id="thm_robotics",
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
            fact_event_key="abb_robotics_slump_sale_board",
            consideration_inr_cr=1568.20,
            page_number=1,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/abb-india-reg30-20260126.pdf#page=1",
            verbatim_quote=(
                "Board of Directors approved transfer of 100% shareholding in ABB Robotics India "
                "Private Limited to ABB Robotics Schweiz AG and slump sale of the Robotics business "
                "for lump-sum cash consideration of not less than Rs. 1,568.20 crore."
            ),
            verified_in_source=True,
        ),
        PrimaryEvidenceSpan(
            span_id="abb_reg30_2026_03_01_bta",
            doc_id="doc_abb_reg30_mar2026",
            company_isin=abb_isin,
            theme_id="thm_robotics",
            doc_type="REG30_MATERIAL_EVENT",
            fiscal_period="Q1CY26",
            event_effective_date=date(2026, 3, 1),
            publish_date=date(2026, 3, 1),
            section_type=SectionType.REG30_MATERIAL_EVENT,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            corporate_action=CorporateActionType.FULL_THEME_EXIT,
            claim_facet=ClaimFacet.CORPORATE_ACTION_EXIT,
            fact_event_key="abb_robotics_bta_close",
            consideration_inr_cr=1568.20,
            accounting_note="Slump sale to ABB Robotics India Pvt. Ltd. + 100% share transfer to ABB Robotics Schweiz AG.",
            role_scope_label="Former Industrial Robotics OEM (Divested Mar 1, 2026)",
            page_number=1,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/abb-india-reg30-20260301.pdf#page=1",
            verbatim_quote=(
                "Pursuant to public shareholder approval via postal ballot on February 27, 2026, "
                "ABB India Limited executed the Business Transfer Agreement effective March 1, 2026, "
                "completing the slump sale of its Robotics business to ABB Robotics India Private "
                "Limited for Rs. 1,568.20 crore."
            ),
            verified_in_source=True,
        ),
        PrimaryEvidenceSpan(
            span_id="abb_ar_cy2025_lag_trap",
            doc_id="doc_abb_ar_cy2025",
            company_isin=abb_isin,
            theme_id="thm_robotics",
            doc_type="ANNUAL_REPORT",
            fiscal_period="CY25",
            fiscal_period_end_date=date(2025, 12, 31),
            publish_date=date(2026, 4, 9),  # Dispatched 39 days AFTER Mar 1 exit!
            section_type=SectionType.AUDITED_SEGMENT_NOTE,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            claim_facet=ClaimFacet.QUANT_REVENUE_SEGMENT,
            fact_event_key="abb_cy25_ar_lag_trap",
            maturity_signal=CommercialMaturity.AT_SCALE,
            is_recurring_multi_period=True,
            disclosed_revenue_inr_cr=462.0,
            consolidated_revenue_inr_cr=13203.0,
            page_number=142,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/abb-india-ar-cy2025.pdf#page=142",
            verbatim_quote=(
                "Integrated Annual Report 2025 (dispatched April 9, 2026 ahead of 76th AGM on May 9, 2026): "
                "During CY2025, Robotics and Discrete Automation continued capturing localized industrial "
                "automation and automotive EV robotics demand across India."
            ),
            verified_in_source=True,
        ),
        PrimaryEvidenceSpan(
            span_id="abb_q1_cy2026_indas105",
            doc_id="doc_abb_q1_cy2026",
            company_isin=abb_isin,
            theme_id="thm_robotics",
            doc_type="QUARTERLY_RESULTS",
            fiscal_period="Q1CY26",
            fiscal_period_end_date=date(2026, 3, 31),
            event_effective_date=date(2026, 3, 1),
            publish_date=date(2026, 5, 8),
            section_type=SectionType.AUDITED_FINANCIAL_STATEMENT,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            corporate_action=CorporateActionType.DISCONTINUED_OPERATIONS_CONFIRMATION,
            claim_facet=ClaimFacet.CORPORATE_ACTION_EXIT,
            fact_event_key="abb_q1_cy26_indas105",
            consideration_inr_cr=1568.20,
            accounting_note="Ind AS 105 Discontinued Operations profit of Rs. 1,658.48 crore recognized in Q1 CY26.",
            page_number=3,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/abb-india-q1cy26-indas105.pdf#page=3",
            verbatim_quote=(
                "Consequent to transfer of the Robotics business effective March 1, 2026, "
                "the Robotics division has been classified as Discontinued Operations under "
                "Ind AS 105, resulting in a profit on sale of Rs. 1,658.48 crore. Continuing "
                "operations comprise Electrification, Motion, and Process Automation."
            ),
            verified_in_source=True,
        ),
        PrimaryEvidenceSpan(
            span_id="abb_rpt_br_fellow_sub_trap",
            doc_id="doc_abb_q2_cy2026_rpt",
            company_isin=abb_isin,
            theme_id="thm_robotics",
            doc_type="RELATED_PARTY_DISCLOSURE",
            fiscal_period="Q2CY26",
            fiscal_period_end_date=date(2026, 6, 30),
            publish_date=date(2026, 7, 31),
            section_type=SectionType.RELATED_PARTY_DISCLOSURE,
            entity_scope=EntityScope.FELLOW_SUBSIDIARY_EXCLUDED,
            subject_is_filing_entity=False,
            ownership_pct=0.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            claim_facet=ClaimFacet.STRATEGIC_PARTNERSHIP_PRODUCT,
            page_number=11,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/abb-india-q2cy26-rpt.pdf#page=11",
            verbatim_quote=(
                "Related Party Transactions: Fellow subsidiary B&R Industrial Automation "
                "Private Limited (controlled by ultimate parent ABB Ltd, Switzerland) "
                "operates Machine Automation in India."
            ),
            verified_in_source=True,
        ),
        PrimaryEvidenceSpan(
            span_id="abb_global_softbank_china_trap",
            doc_id="doc_abb_global_pr_nov2026",
            company_isin=abb_isin,
            theme_id="thm_robotics",
            doc_type="GLOBAL_PARENT_PRESS_RELEASE",
            fiscal_period="Q4CY26",
            publish_date=date(2026, 11, 5),
            section_type=SectionType.MDA,
            entity_scope=EntityScope.PARENT_ENTITY_EXCLUDED,
            subject_is_filing_entity=False,
            ownership_pct=0.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            corporate_action=CorporateActionType.GLOBAL_PARENT_NON_REVERSAL,
            claim_facet=ClaimFacet.STRATEGIC_PARTNERSHIP_PRODUCT,
            page_number=1,
            source_url="https://global.abb/group/en/media/releases/2026-11-05-robotics-update",
            verbatim_quote=(
                "China's NDRC foreign investment security review prohibited SoftBank Group's "
                "acquisition of ABB Robotics in China; ABB Ltd (Switzerland) is evaluating "
                "carve-out or alternative spin-off paths."
            ),
            verified_in_source=True,
        ),
    )


def get_abb_retained_theme_spans() -> Tuple[PrimaryEvidenceSpan, ...]:
    """Verified continuing-operations spans for ABB India post-March 1, 2026."""
    abb_isin = "INE117A01022"
    return (
        PrimaryEvidenceSpan(
            span_id="abb_retained_mfg_capex_seg",
            doc_id="doc_abb_q3_cy2026",
            company_isin=abb_isin,
            theme_id="thm_private_manufacturing_capex",
            doc_type="QUARTERLY_RESULTS",
            fiscal_period="Q3CY26",
            fiscal_period_end_date=date(2026, 9, 30),
            publish_date=date(2026, 11, 4),
            section_type=SectionType.AUDITED_SEGMENT_NOTE,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            claim_facet=ClaimFacet.QUANT_REVENUE_SEGMENT,
            fact_event_key="abb_q3cy26_continuing_ops",
            maturity_signal=CommercialMaturity.AT_SCALE,
            is_recurring_multi_period=True,
            disclosed_share_pct=55.0,
            role_scope_label="Industrial Drives, Motion & Process Automation Core",
            page_number=4,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/abb-india-q3cy26.pdf#page=4",
            verbatim_quote=(
                "Continuing operations revenue grew 19.4% YoY to Rs. 3,738.13 crore across "
                "Electrification, Motion (~31-39% share), and Process Automation (~16-22% share), "
                "with order inflows up 56% YoY led by industrial capex and grid modernisation."
            ),
            verified_in_source=True,
        ),
        PrimaryEvidenceSpan(
            span_id="abb_retained_grid_mv_lv",
            doc_id="doc_abb_q3_cy2026_ppt",
            company_isin=abb_isin,
            theme_id="thm_transformer_grid_bottlenecks",
            doc_type="INVESTOR_PPT",
            fiscal_period="Q3CY26",
            fiscal_period_end_date=date(2026, 9, 30),
            publish_date=date(2026, 11, 4),
            section_type=SectionType.INVESTOR_PPT_SLIDE,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            claim_facet=ClaimFacet.QUANT_REVENUE_SEGMENT,
            fact_event_key="abb_mv_lv_distribution",
            maturity_signal=CommercialMaturity.AT_SCALE,
            is_recurring_multi_period=True,
            disclosed_share_pct=18.0,
            role_scope_label="MV/LV Distribution Switchgear & Dry-Type Transformers (Non-HV)",
            materiality_scope_note="Scoped strictly to MV/LV distribution; HV Power Grids was carved out earlier to POWERINDIA.",
            page_number=9,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/abb-india-q3cy26-ppt.pdf#page=9",
            verbatim_quote=(
                "Electrification division supplies medium-voltage and low-voltage substation "
                "switchgear and dry-type distribution transformers for grid modernisation."
            ),
            verified_in_source=True,
        ),
        PrimaryEvidenceSpan(
            span_id="abb_retained_dc_power",
            doc_id="doc_abb_q3_cy2026_ppt",
            company_isin=abb_isin,
            theme_id="thm_datacentre_cooling_power",
            doc_type="INVESTOR_PPT",
            fiscal_period="Q3CY26",
            fiscal_period_end_date=date(2026, 9, 30),
            publish_date=date(2026, 11, 4),
            section_type=SectionType.INVESTOR_PPT_SLIDE,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            claim_facet=ClaimFacet.STRATEGIC_PARTNERSHIP_PRODUCT,
            fact_event_key="abb_dc_power_dist",
            maturity_signal=CommercialMaturity.AT_SCALE,
            is_recurring_multi_period=True,
            materiality_explicitly_undisclosed=True,
            role_scope_label="Data-Centre MV/LV Power Distribution, UPS & Infinitus DC Systems",
            materiality_scope_note="Reported inside ~41-43% Electrification segment; data-centre sub-slice undisclosed (<10% Ind-AS).",
            page_number=12,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/abb-india-q3cy26-ppt.pdf#page=12",
            verbatim_quote=(
                "Hyperscale and AI data centres represent a rapidly growing Electrification "
                "order driver across MV/LV switchgear, UPS, PDUs, and Infinitus DC distribution."
            ),
            verified_in_source=True,
        ),
    )


def get_verified_robotics_universe_spans() -> Tuple[PrimaryEvidenceSpan, ...]:
    """Complete verified NIFTY 500 `thm_robotics` spans: 6 active + ABB exit + traps."""
    return get_abb_march_2026_robotics_spans() + (
        # 1. SIEMENS — At Scale (Control, CNC/PLC & Digital-Twin Enabler, NOT Robot-Arm OEM)
        PrimaryEvidenceSpan(
            span_id="siemens_fy25_di_seg",
            doc_id="doc_siemens_ar_fy25",
            company_isin="INE003A01024",
            theme_id="thm_robotics",
            doc_type="ANNUAL_REPORT",
            fiscal_period="FY25",
            fiscal_period_end_date=date(2025, 9, 30),
            publish_date=date(2025, 12, 18),
            section_type=SectionType.AUDITED_SEGMENT_NOTE,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.ENABLER_CONTROL_SOFTWARE,
            sub_entity_id="digital_industries",
            claim_facet=ClaimFacet.QUANT_REVENUE_SEGMENT,
            fact_event_key="siemens_fy25_di_revenue",
            maturity_signal=CommercialMaturity.AT_SCALE,
            is_recurring_multi_period=True,
            disclosed_revenue_inr_cr=3796.5,
            consolidated_revenue_inr_cr=16456.7,
            role_scope_label="Factory Automation PLCs, CNC/Motion & Robotics-Cell Control Enabler (Not a Robot-Arm OEM)",
            materiality_scope_note="Digital Industries segment is Rs. 3,796.5 Cr (~23.1% of continuing revenue); robotics-cell slice undisclosed.",
            page_number=162,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/siemens-ar-fy25.pdf#page=162",
            verbatim_quote=(
                "Digital Industries segment revenue was Rs. 3,796.5 crore (~23.1% of continuing "
                "operations), supplying SIMATIC PLCs, SINUMERIK CNC controllers, SINAMICS servo "
                "drives, and Tecnomatix robotics-cell digital twin integration."
            ),
            verified_in_source=True,
        ),
        PrimaryEvidenceSpan(
            span_id="siemens_lv_motors_historical",
            doc_id="doc_siemens_ar_fy25",
            company_isin="INE003A01024",
            theme_id="thm_robotics",
            doc_type="ANNUAL_REPORT",
            fiscal_period="FY25",
            fiscal_period_end_date=date(2025, 9, 30),
            publish_date=date(2025, 12, 18),
            section_type=SectionType.AUDITED_SEGMENT_NOTE,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.ENABLER_CONTROL_SOFTWARE,
            sub_entity_id="lv_motors_innomotics",
            claim_facet=ClaimFacet.QUANT_REVENUE_SEGMENT,
            fact_event_key="siemens_lv_motors_fy25",
            maturity_signal=CommercialMaturity.AT_SCALE,
            disclosed_revenue_inr_cr=979.6,
            consolidated_revenue_inr_cr=16456.7,
            page_number=163,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/siemens-ar-fy25.pdf#page=163",
            verbatim_quote=(
                "Low Voltage Motors & Geared Motors sub-unit recorded Rs. 979.6 crore in FY25 "
                "prior to its planned transfer to Innomotics India."
            ),
            verified_in_source=True,
        ),
        PrimaryEvidenceSpan(
            span_id="siemens_innomotics_partial_disposal",
            doc_id="doc_siemens_reg30_jun2026",
            company_isin="INE003A01024",
            theme_id="thm_robotics",
            doc_type="REG30_MATERIAL_EVENT",
            fiscal_period="Q3FY26",
            event_effective_date=date(2026, 6, 1),
            publish_date=date(2026, 6, 1),
            section_type=SectionType.REG30_MATERIAL_EVENT,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.ENABLER_CONTROL_SOFTWARE,
            sub_entity_id="lv_motors_innomotics",
            corporate_action=CorporateActionType.PARTIAL_SUBUNIT_DISPOSAL,
            claim_facet=ClaimFacet.CORPORATE_ACTION_EXIT,
            fact_event_key="siemens_innomotics_close",
            consideration_inr_cr=2200.0,
            page_number=1,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/siemens-reg30-innomotics-20260601.pdf#page=1",
            verbatim_quote=(
                "Siemens Limited completed the slump sale of its Low Voltage Motors & Geared Motors "
                "business to Innomotics India Private Limited for Rs. 2,200 crore enterprise value "
                "effective June 1, 2026; Digital Industries, Smart Infrastructure, and Mobility continue."
            ),
            verified_in_source=True,
        ),
        # 2. CRAFTSMAN — At Scale (ASRS / V-Store Automated Warehousing)
        PrimaryEvidenceSpan(
            span_id="craftsman_fy26_ie_seg",
            doc_id="doc_craftsman_fy26_results",
            company_isin="INE00LO01017",
            theme_id="thm_robotics",
            doc_type="ANNUAL_REPORT",
            fiscal_period="FY26",
            fiscal_period_end_date=date(2026, 3, 31),
            publish_date=date(2026, 5, 22),
            section_type=SectionType.AUDITED_SEGMENT_NOTE,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            claim_facet=ClaimFacet.QUANT_REVENUE_SEGMENT,
            fact_event_key="craftsman_fy26_ie_storage",
            maturity_signal=CommercialMaturity.AT_SCALE,
            is_recurring_multi_period=True,
            materiality_explicitly_undisclosed=True,
            role_scope_label="Automated Storage & Retrieval Systems (ASRS & V-Store)",
            materiality_scope_note="ASRS is reported inside Storage Solutions (~9% of Rs. 8,069.27 Cr FY26 consolidated revenue); standalone ASRS slice undisclosed.",
            page_number=118,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/craftsman-fy26-ar.pdf#page=118",
            verbatim_quote=(
                "Industrial & Engineering segment revenue stood at Rs. 1,102 crore (~14% of "
                "Rs. 8,069.27 crore FY26 consolidated revenue), anchored by Storage Solutions "
                "including V-Store vertical carousels and Automated Storage & Retrieval Systems (ASRS)."
            ),
            verified_in_source=True,
        ),
        # 3. ZENTEC — Scaling / Order Book (Combat Robotics, UGV Zen Vrishab; Q2 FY27 updated)
        PrimaryEvidenceSpan(
            span_id="zentec_fy26_robotics_ppt",
            doc_id="doc_zentec_q2fy27_ppt",
            company_isin="INE251B01027",
            theme_id="thm_robotics",
            doc_type="INVESTOR_PPT",
            fiscal_period="Q2FY27",
            fiscal_period_end_date=date(2026, 9, 30),
            publish_date=date(2026, 11, 2),
            section_type=SectionType.INVESTOR_PPT_SLIDE,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            claim_facet=ClaimFacet.ORDER_BOOK_WIN,
            fact_event_key="zentec_q2fy27_ugv_ob",
            maturity_signal=CommercialMaturity.SCALING_ORDER_BOOK,
            materiality_explicitly_undisclosed=True,
            role_scope_label="Combat Robotics, UGV (Zen Vrishab) & Autonomous Interceptors",
            materiality_scope_note="Combat robotics is reported across consolidated revenue (Q2 FY27 Rs. 345.13 Cr +98.8% YoY) and Rs. 1,375.70 Cr order book without separate segment breakout.",
            page_number=14,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/zentec-q2fy27-ppt.pdf#page=14",
            verbatim_quote=(
                "Zen Technologies operates five formal defence pillars including Combat Robotics, "
                "Unmanned Ground Vehicles (Zen Vrishab), and autonomous interceptor drones alongside "
                "a Q2 FY27 consolidated order book of Rs. 1,375.70 crore (Q2 revenue Rs. 345.13 crore, +98.8% YoY)."
            ),
            verified_in_source=True,
        ),
        # 4. BHARATFORG — Scaling / Order Book (KSSL Rs. 255 Cr Navy AUV Order)
        PrimaryEvidenceSpan(
            span_id="bharatforg_navy_auv_reg30",
            doc_id="doc_bharatforg_reg30_auv",
            company_isin="INE465A01025",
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
            fact_event_key="bharatforg_kssl_navy_auv",
            maturity_signal=CommercialMaturity.SCALING_ORDER_BOOK,
            disclosed_order_or_capex_inr_cr=255.0,
            consolidated_revenue_inr_cr=16812.0,
            dedicated_strategic_vertical=True,
            role_scope_label="KSSL Autonomous Underwater Vehicles (AUVs) & Unmanned Systems",
            page_number=1,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/bharatforg-kssl-auv-reg30.pdf#page=1",
            verbatim_quote=(
                "Wholly-owned defence subsidiary Kalyani Strategic Systems Limited (KSSL) secured "
                "a Rs. 255 crore Ministry of Defence Fast-Track contract for Autonomous Underwater "
                "Vehicles (AUVs) for the Indian Navy (~1.5% of Rs. 16,812 crore FY26 consolidated revenue)."
            ),
            verified_in_source=True,
        ),
        # 5. TATAELXSI — Scaling / Order Book (Autonomous Mobility / SDV ER&D Software)
        PrimaryEvidenceSpan(
            span_id="tataelxsi_fy26_autonomy_ppt",
            doc_id="doc_tataelxsi_fy26_ppt",
            company_isin="INE670A01012",
            theme_id="thm_robotics",
            doc_type="INVESTOR_PPT",
            fiscal_period="FY26",
            fiscal_period_end_date=date(2026, 3, 31),
            publish_date=date(2026, 4, 28),
            section_type=SectionType.INVESTOR_PPT_SLIDE,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.ENABLER_CONTROL_SOFTWARE,
            claim_facet=ClaimFacet.STRATEGIC_PARTNERSHIP_PRODUCT,
            fact_event_key="tataelxsi_fy26_sdv_autonomy",
            maturity_signal=CommercialMaturity.SCALING_ORDER_BOOK,
            materiality_explicitly_undisclosed=True,
            role_scope_label="Autonomous Mobility & Embedded Autonomy ER&D Software (No Hardware)",
            materiality_scope_note="Embedded inside Transportation SDS (>50% of Rs. 3,757.4 Cr FY26 revenue); standalone autonomy revenue undisclosed.",
            page_number=11,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/tataelxsi-fy26-ppt.pdf#page=11",
            verbatim_quote=(
                "Transportation SDS (>50% of Rs. 3,757.4 crore FY26 revenue) delivers ADAS, "
                "autonomous driving, and software-defined vehicle validation on TETHER and NEURON platforms."
            ),
            verified_in_source=True,
        ),
        # 6. SONACOMS — Upgraded from Pilot/MoU (Jun 2026) -> Scaling / Order Book (Q2 FY27 Oct 26, 2026!)
        #    Reconciled across 3 distinct Q2 FY27 filings (#183):
        #    - Slide 13 (p. 14): exact disclosed Rs. 9 billion (Rs. 900 Cr) across 5 programs (3.59%, rounded to 4% of Rs. 251 bn net order book)
        #    - Slide 15 (p. 16): 1% of FY26 & H1 FY27 revenue (strictly distinct from 10-year order book)
        #    - Transcript (p. 16): "4% of a 250 billion order book" + "62 crore of capex"
        PrimaryEvidenceSpan(
            span_id="sonacoms_neura_mou_reg30",
            doc_id="doc_sonacoms_reg30_oct2025",
            company_isin="INE073K01018",
            theme_id="thm_robotics",
            doc_type="REG30_MATERIAL_EVENT",
            fiscal_period="Q3FY26",
            event_effective_date=date(2025, 10, 10),
            publish_date=date(2025, 10, 10),
            section_type=SectionType.REG30_MATERIAL_EVENT,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            claim_facet=ClaimFacet.STRATEGIC_PARTNERSHIP_PRODUCT,
            fact_event_key="sonacoms_neura_mou",
            maturity_signal=CommercialMaturity.PILOT_MOU_RD,
            dedicated_strategic_vertical=True,
            role_scope_label="Motors, actuators, and sensors for robots",
            page_number=1,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/sonacoms-neura-mou-20251010.pdf#page=1",
            verbatim_quote=(
                "Sona Comstar signed a strategic Memorandum of Understanding with NEURA Robotics GmbH "
                "(Germany) on October 10, 2025 to jointly develop robotics sub-assemblies."
            ),
            verified_in_source=True,
        ),
        PrimaryEvidenceSpan(
            span_id="sonacoms_robotics_capex_reg30",
            doc_id="doc_sonacoms_reg30_jun2026",
            company_isin="INE073K01018",
            theme_id="thm_robotics",
            doc_type="REG30_MATERIAL_EVENT",
            fiscal_period="Q1FY27",
            event_effective_date=date(2026, 6, 16),
            publish_date=date(2026, 6, 16),
            section_type=SectionType.REG30_MATERIAL_EVENT,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            claim_facet=ClaimFacet.CAPEX_RD_COMMITMENT,
            fact_event_key="sonacoms_robotics_capex_626mn",
            maturity_signal=CommercialMaturity.PILOT_MOU_RD,
            disclosed_order_or_capex_inr_cr=62.6,
            consolidated_revenue_inr_cr=4475.0,
            dedicated_strategic_vertical=True,
            role_scope_label="Motors, actuators, and sensors for robots",
            page_number=1,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/590572e4-4d66-48cd-870d-c282af339425.pdf#page=1",
            verbatim_quote=(
                "Board of Directors approved capital expenditure of INR 626 million (Rs. 62.6 crore) "
                "for robotics components and systems manufacturing capacity."
            ),
            verified_in_source=True,
        ),
        PrimaryEvidenceSpan(
            span_id="sonacoms_q1_fy27_order_book",
            doc_id="doc_sonacoms_q1fy27_ppt",
            company_isin="INE073K01018",
            theme_id="thm_robotics",
            doc_type="INVESTOR_PPT",
            fiscal_period="Q1FY27",
            fiscal_period_end_date=date(2026, 6, 30),
            publish_date=date(2026, 7, 28),
            section_type=SectionType.INVESTOR_PPT_SLIDE,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            claim_facet=ClaimFacet.ORDER_BOOK_WIN,
            fact_event_key="sonacoms_q1fy27_robotics_ob_800cr",
            maturity_signal=CommercialMaturity.SCALING_ORDER_BOOK,
            disclosed_order_or_capex_inr_cr=800.0,
            consolidated_revenue_inr_cr=4475.0,
            dedicated_strategic_vertical=True,
            role_scope_label="Motors, actuators, and sensors for robots (5 contracted programs)",
            page_number=16,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/sonacoms-q1fy27-ppt.pdf#page=16",
            verbatim_quote=(
                "Advanced robotics and physical AI order book reached Rs. 800 crore backed by "
                "contracted actuator, drivetrain, and NOVELIC AMR radar perception wins."
            ),
            verified_in_source=True,
        ),
        PrimaryEvidenceSpan(
            span_id="sonacoms_q2_fy27_order_book",
            doc_id="doc_sonacoms_q2fy27_ppt",
            company_isin="INE073K01018",
            theme_id="thm_robotics",
            doc_type="INVESTOR_PPT",
            fiscal_period="Q2FY27",
            fiscal_period_end_date=date(2026, 9, 30),
            publish_date=date(2026, 10, 26),
            section_type=SectionType.INVESTOR_PPT_SLIDE,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            claim_facet=ClaimFacet.ORDER_BOOK_WIN,
            fact_event_key="sonacoms_q2fy27_robotics_ob_900cr",
            maturity_signal=CommercialMaturity.SCALING_ORDER_BOOK,
            disclosed_order_or_capex_inr_cr=900.0,  # Exact disclosed Rs. 9 billion (Slide 13, p. 14)
            consolidated_revenue_inr_cr=4475.0,
            dedicated_strategic_vertical=True,
            role_scope_label="Motors, actuators, and sensors for robots (5 contracted programs)",
            materiality_scope_note=(
                "Disclosed Rs. 9 billion (Rs. 900 Cr, 3.59% rounded to 4%) across 5 programs in "
                "Rs. 251 billion (Rs. 25,100 Cr) 10-year Q2 FY27 net order book (Slide 13, p. 14); "
                "current realized revenue is 1% in FY26 and H1 FY27 (Slide 15, p. 16)."
            ),
            page_number=14,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/3dce7b47-7fc3-40fe-91c3-1b5bd64a232b.pdf#page=14",
            verbatim_quote=(
                "Our net order book1 stands at ₹251 billion (5.6x FY26 revenue) — "
                "Robotics & Physical AI ₹9 bn (4%) across 5 programs."
            ),
            verified_in_source=True,
        ),
        # --- EXPLICIT BOUNDARY EXCLUSION TRAPS ---
        # HONAUT: Fellow-sub Honeywell Intelligrated (never owned + sold globally Jul 27, 2026)
        PrimaryEvidenceSpan(
            span_id="honaut_intelligrated_fellow_sub_trap",
            doc_id="doc_honaut_fy26_rpt",
            company_isin="INE671A01010",
            theme_id="thm_robotics",
            doc_type="ANNUAL_REPORT",
            fiscal_period="FY26",
            fiscal_period_end_date=date(2026, 3, 31),
            publish_date=date(2026, 7, 28),
            section_type=SectionType.MDA,
            entity_scope=EntityScope.FELLOW_SUBSIDIARY_EXCLUDED,
            subject_is_filing_entity=False,
            ownership_pct=0.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            page_number=28,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/honaut-fy26-ar.pdf#page=28",
            verbatim_quote=(
                "Honeywell Intelligrated warehouse robotics was an unlisted foreign affiliate "
                "not owned by Honeywell Automation India Limited and was divested globally by "
                "Honeywell International to American Industrial Partners on July 27, 2026."
            ),
            verified_in_source=True,
        ),
        # SCHAEFFLER: Foreign parent Schaeffler AG global humanoid order book bleed
        PrimaryEvidenceSpan(
            span_id="schaeffler_parent_humanoid_trap",
            doc_id="doc_schaeffler_global_pr",
            company_isin="INE513A01022",
            theme_id="thm_robotics",
            doc_type="GLOBAL_PARENT_PRESS_RELEASE",
            fiscal_period="CY25",
            fiscal_period_end_date=date(2025, 12, 31),
            publish_date=date(2026, 3, 12),
            section_type=SectionType.INVESTOR_PPT_SLIDE,
            entity_scope=EntityScope.PARENT_ENTITY_EXCLUDED,
            subject_is_filing_entity=False,
            ownership_pct=0.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            page_number=6,
            source_url="https://www.schaeffler.com/en/ir/cy25-global-deck.pdf#page=6",
            verbatim_quote=(
                "Global parent Schaeffler AG (Germany) reported an EUR 400 million humanoid "
                "robotics actuator order book not separately disclosed in listed Schaeffler India filings."
            ),
            verified_in_source=True,
        ),
        # KAYNES: Internal factory robot user (Customer-vs-Supplier inversion trap)
        PrimaryEvidenceSpan(
            span_id="kaynes_smt_user_trap",
            doc_id="doc_kaynes_fy26_ar",
            company_isin="INE918Z01012",
            theme_id="thm_robotics",
            doc_type="ANNUAL_REPORT",
            fiscal_period="FY26",
            fiscal_period_end_date=date(2026, 3, 31),
            publish_date=date(2026, 6, 15),
            section_type=SectionType.MDA,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.INTERNAL_USER_CUSTOMER,
            page_number=54,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/kaynes-fy26-ar.pdf#page=54",
            verbatim_quote=(
                "Kaynes Semicon Sanand OSAT (inaugurated March 31, 2026) and SMT plants deploy "
                "automated robotic pick-and-place handling and optical inspection internally."
            ),
            verified_in_source=True,
        ),
        # HAL: Internal RPA software bot ontology confuser trap
        PrimaryEvidenceSpan(
            span_id="hal_rpa_software_trap",
            doc_id="doc_hal_fy26_ar",
            company_isin="INE066F01020",
            theme_id="thm_robotics",
            doc_type="ANNUAL_REPORT",
            fiscal_period="FY26",
            fiscal_period_end_date=date(2026, 3, 31),
            publish_date=date(2026, 7, 10),
            section_type=SectionType.MDA,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.ONTOLOGY_CONFUSER_EXCLUDED,
            page_number=61,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/hal-fy26-ar.pdf#page=61",
            verbatim_quote=(
                "Finance and HR workflows adopted Robotic Process Automation (RPA) software bots "
                "for automated invoice reconciliation across divisions."
            ),
            verified_in_source=True,
        ),
        # TATAMOTORS: Brabo Robotics winding down
        PrimaryEvidenceSpan(
            span_id="tatamotors_brabo_winddown",
            doc_id="doc_tatamotors_fy26_ar",
            company_isin="INE155A01022",
            theme_id="thm_robotics",
            doc_type="ANNUAL_REPORT",
            fiscal_period="FY26",
            fiscal_period_end_date=date(2026, 3, 31),
            event_effective_date=date(2026, 3, 31),
            publish_date=date(2026, 6, 12),
            section_type=SectionType.AUDITED_FINANCIAL_STATEMENT,
            entity_scope=EntityScope.WHOLLY_OWNED_SUBSIDIARY,
            ownership_pct=100.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            corporate_action=CorporateActionType.WINDING_DOWN,
            claim_facet=ClaimFacet.CORPORATE_ACTION_EXIT,
            role_scope_label="Brabo Robotics Subsidiary (Winding Down)",
            page_number=212,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/tatamotors-fy26-ar.pdf#page=212",
            verbatim_quote=(
                "Subsidiary Brabo Robotics and Automation Limited recorded nominal turnover and "
                "commenced formal winding down of operations."
            ),
            verified_in_source=True,
        ),
        # LT: Conglomerate <1% dilution (<1% inside Rs. 2.86T revenue -> peripheral mention)
        PrimaryEvidenceSpan(
            span_id="lt_unmanned_diluted",
            doc_id="doc_lt_fy26_ar",
            company_isin="INE018A01030",
            theme_id="thm_robotics",
            doc_type="ANNUAL_REPORT",
            fiscal_period="FY26",
            fiscal_period_end_date=date(2026, 3, 31),
            publish_date=date(2026, 6, 20),
            section_type=SectionType.MDA,
            entity_scope=EntityScope.CONSOLIDATED,
            ownership_pct=100.0,
            commercial_role=CommercialRole.SUPPLIER_BUILDER,
            claim_facet=ClaimFacet.STRATEGIC_PARTNERSHIP_PRODUCT,
            maturity_signal=CommercialMaturity.SCALING_ORDER_BOOK,
            disclosed_share_pct=0.4,
            dedicated_strategic_vertical=False,
            role_scope_label="Precision Engineering Unmanned Sub-Unit (<1% of Consolidated Revenue)",
            page_number=94,
            source_url="https://www.bseindia.com/xml-data/corpfiling/AttachHis/lt-fy26-ar.pdf#page=94",
            verbatim_quote=(
                "Precision Engineering & Systems develops autonomous unmanned prototypes representing "
                "approximately 0.4% of Rs. 2.86 trillion consolidated FY26 revenue."
            ),
            verified_in_source=True,
        ),
    )


def get_value_chain_links() -> Tuple[ValueChainLink, ...]:
    """Directed typed value-chain graph edges for Recursive CTE trail discovery."""
    return (
        ValueChainLink(
            edge_id="vc_robotics_to_precision",
            source_theme_id="thm_robotics",
            target_theme_id="thm_precision_engineering",
            edge_type=ValueChainEdgeType.SHARED_CAPABILITY_BRIDGE,
            economic_verb="shares ultra-precision gears, ball screws & linear motion machining with",
            bridge_symbols=("MTARTECH", "SCHAEFFLER", "SONACOMS"),
        ),
        ValueChainLink(
            edge_id="vc_robotics_to_osat",
            source_theme_id="thm_robotics",
            target_theme_id="thm_semiconductor_packaging_esdm",
            edge_type=ValueChainEdgeType.UPSTREAM_SUPPLIES,
            economic_verb="depends on industrial power modules & embedded electronics from",
            bridge_symbols=("KAYNES", "CGPOWER"),
        ),
        ValueChainLink(
            edge_id="vc_precision_to_rare_earth",
            source_theme_id="thm_precision_engineering",
            target_theme_id="thm_rare_earth_critical_derisking",
            edge_type=ValueChainEdgeType.SUBSTITUTES,
            economic_verb="adapts motor/actuator designs toward magnet-free architectures in",
            bridge_symbols=("SONACOMS", "UNOMINDA"),
        ),
        ValueChainLink(
            edge_id="vc_precision_to_dc_power",
            source_theme_id="thm_precision_engineering",
            target_theme_id="thm_datacentre_cooling_power",
            edge_type=ValueChainEdgeType.SHARED_CAPABILITY_BRIDGE,
            economic_verb="supplies high-tolerance SOFC fuel-cell assemblies powering",
            bridge_symbols=("MTARTECH",),
        ),
        ValueChainLink(
            edge_id="vc_dc_power_to_grid",
            source_theme_id="thm_datacentre_cooling_power",
            target_theme_id="thm_transformer_grid_bottlenecks",
            edge_type=ValueChainEdgeType.UPSTREAM_SUPPLIES,
            economic_verb="drives substation & HV transformer demand across",
            bridge_symbols=("ENRIN", "ABB", "CGPOWER"),
        ),
        # Deliberate cycle edge back to robotics to verify Recursive CTE cycle safety!
        ValueChainLink(
            edge_id="vc_osat_cycle_back_robotics",
            source_theme_id="thm_semiconductor_packaging_esdm",
            target_theme_id="thm_robotics",
            edge_type=ValueChainEdgeType.ENABLES_TECH,
            economic_verb="enables edge motor-drive modules for",
            bridge_symbols=("KAYNES",),
        ),
    )
