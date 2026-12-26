"""Primary-PDF Verified Financial Prose Corrections (§8 Financial Accuracy First).

Applies exact non-verbatim corrections verified by @financial-auditor (#141) against
primary NSE/BSE PDF disclosures for CUPID, BHEL, HDFCBANK, SONACOMS, and AMBER.

NEVER modifies any VERIFIED_EXCERPT citation quote string (SHA-256 byte-locked!).
Only updates Lattice-authored non-verbatim summaries, materialityBasis, plainShareSummary,
contextThesis/contextualThesis, materialityScopeNote, and LATTICE_SUMMARY text where
primary PDFs revealed misattributions or OCR discrepancies.
"""

from __future__ import annotations

from typing import Any, Dict, Tuple

# Keyed by (nseSymbol, themeId) -> non-verbatim field overrides
MEMBER_FINANCIAL_CORRECTIONS: Dict[Tuple[str, str], Dict[str, Any]] = {
    # ------------------------------------------------------------------
    # CUPID (CUPID_11112026190931_SE_Intimation_PR_Q2H1FY27.pdf, pp. 2 & 6)
    # ------------------------------------------------------------------
    ("CUPID", "thm_sexual_reproductive_health"): {
        "plainShareSummary": None,
        "materialityBasis": (
            "International business generated ₹112.73 crore (33% of H1 FY27 consolidated sales), "
            "driven by WHO/UNFPA and institutional contraceptive tenders and exports; domestic "
            "contraceptive sales are reported within total domestic revenue without a standalone product split."
        ),
        "materialityScopeNote": (
            "Company-wide International business was ₹112.73 crore (33% of H1 FY27 sales), driven by "
            "institutional tenders and exports; domestic contraceptive sales are not broken out separately."
        ),
        "contextThesis": (
            "First company globally with WHO/UNFPA prequalification for both male and female condoms, "
            "supplying institutional tenders and exports across 125+ countries. Company-wide international "
            "business contributed ₹112.73 crore (33% of H1 FY27 sales), while domestic contraceptives sit inside domestic revenue."
        ),
        "contextualThesis": (
            "First company globally with WHO/UNFPA prequalification for both male and female condoms, "
            "supplying institutional tenders and exports across 125+ countries. Company-wide international "
            "business contributed ₹112.73 crore (33% of H1 FY27 sales), while domestic contraceptives sit inside domestic revenue."
        ),
    },
    ("CUPID", "thm_diagnostic_test_kits"): {
        "plainShareSummary": None,
        "materialityBasis": (
            "Rapid IVD test kits are confirmed in Q2/H1 FY27 disclosures within Cupid's Consumer "
            "Healthcare & FMCG portfolio (p. 6) without a standalone H1 FY27 product revenue breakout "
            "(FY26 combined IVD kits and personal lubricants was ~₹24.97 crore)."
        ),
        "materialityScopeNote": (
            "Standalone H1 FY27 IVD kit revenue is not separately disclosed (grouped within Cupid's "
            "Consumer Healthcare & FMCG portfolio on p. 6; FY26 combined IVD kits and lubricants was ~₹24.97 crore)."
        ),
        "contextThesis": (
            "Manufactures rapid in vitro diagnostic (IVD) screening test kits as a physical kit maker rather "
            "than a pathology lab operator or fertility clinic. Standalone H1 FY27 IVD kit revenue is not "
            "separately disclosed (grouped within Consumer Healthcare & FMCG; FY26 combined IVD + lubricants ~₹24.97 crore)."
        ),
        "contextualThesis": (
            "Manufactures rapid in vitro diagnostic (IVD) screening test kits as a physical kit maker rather "
            "than a pathology lab operator or fertility clinic. Standalone H1 FY27 IVD kit revenue is not "
            "separately disclosed (grouped within Consumer Healthcare & FMCG; FY26 combined IVD + lubricants ~₹24.97 crore)."
        ),
    },
    ("CUPID", "thm_personal_home_care"): {
        "plainShareSummary": "Consumer Healthcare & FMCG: ₹166.88 Cr (49% of H1 FY27 sales)",
        "materialityBasis": (
            "Cupid's reported Consumer Healthcare & FMCG portfolio generated ₹166.88 crore (49% of H1 FY27 "
            "consolidated sales), spanning fragrances, personal care, wellness products, IVD kits, and lubricants."
        ),
        "materialityScopeNote": (
            "Reported under Cupid's broader Consumer Healthcare & FMCG category (₹166.88 crore / 49% of H1 FY27 "
            "sales), which per p. 6 includes fragrances, personal care, wellness products, IVD kits, and personal lubricants."
        ),
        "contextThesis": (
            "Scaling its domestic branded Consumer Healthcare & FMCG portfolio—which per p. 6 includes "
            "fragrances, deodorants, face wash, personal care, wellness products, IVD kits, and lubricants—"
            "generating ₹166.88 crore (49% of H1 FY27 sales) across retail chains including Style Baazar and V2 Retail."
        ),
        "contextualThesis": (
            "Scaling its domestic branded Consumer Healthcare & FMCG portfolio—which per p. 6 includes "
            "fragrances, deodorants, face wash, personal care, wellness products, IVD kits, and lubricants—"
            "generating ₹166.88 crore (49% of H1 FY27 sales) across retail chains including Style Baazar and V2 Retail."
        ),
    },
    # ------------------------------------------------------------------
    # BHEL (BHEL_14102026151739_Q227suppl.pdf, Standalone, pp. 5, 7, 9)
    # ------------------------------------------------------------------
    ("BHEL", "thm_industrial_machinery_automation"): {
        "plainShareSummary": "₹16,998 Cr H1 FY27 revenue · ₹2,57,571 Cr total order book",
        "materialityBasis": (
            "Company-wide standalone H1 FY27 revenue from operations was ₹16,998 crore (Q2 ₹9,300 crore) "
            "against a ₹2,57,571 crore total order book as of 30 Sep 2026, led by thermal, nuclear, and "
            "heavy industrial power equipment alongside separate non-thermal order-book lines."
        ),
        "materialityScopeNote": (
            "Company-wide standalone H1 FY27 revenue was ₹16,998 crore and total order book ₹2,57,571 crore "
            "(core power & industrial equipment is the main base, distinct from selected non-thermal order-book disclosures)."
        ),
        "contextThesis": (
            "Reported company-wide standalone H1 FY27 revenue from operations of ₹16,998 crore (+31% YoY; "
            "Q2 ₹9,300 crore) against a ₹2,57,571 crore total order book as of 30 Sep 2026, anchored by "
            "thermal, nuclear, and heavy industrial equipment (214+ GW installed) alongside non-thermal verticals."
        ),
        "contextualThesis": (
            "Reported company-wide standalone H1 FY27 revenue from operations of ₹16,998 crore (+31% YoY; "
            "Q2 ₹9,300 crore) against a ₹2,57,571 crore total order book as of 30 Sep 2026, anchored by "
            "thermal, nuclear, and heavy industrial equipment (214+ GW installed) alongside non-thermal verticals."
        ),
    },
    ("BHEL", "thm_transformer_grid_bottlenecks"): {
        "plainShareSummary": "~₹13,600 Cr Transmission order book (~5.3% calc.)",
        "materialityBasis": (
            "Disclosed Transmission order book of ~₹13,600 crore as of 30 Sep 2026 (~5.3% calculated share "
            "of ₹2,57,571 crore total standalone order book; selected non-thermal disclosure)."
        ),
        "materialityScopeNote": (
            "~₹13,600 crore Transmission order book as of 30 Sep 2026 (~5.3% calculated share of ₹2,57,571 crore total order book)."
        ),
    },
    ("BHEL", "thm_railway_modernisation"): {
        "plainShareSummary": "~₹16,400 Cr Transportation order book (~6.4% calc.)",
        "materialityBasis": (
            "Disclosed Transportation order book of ~₹16,400 crore as of 30 Sep 2026 (~6.4% calculated share "
            "of ₹2,57,571 crore total standalone order book; selected non-thermal disclosure)."
        ),
        "materialityScopeNote": (
            "~₹16,400 crore Transportation order book as of 30 Sep 2026 (~6.4% calculated share of ₹2,57,571 crore total order book)."
        ),
    },
    ("BHEL", "thm_defence_aerospace_shipbuilding"): {
        "plainShareSummary": "~₹7,300 Cr Defence order book (~2.8% calc.)",
        "materialityBasis": (
            "Disclosed Defence order book of ~₹7,300 crore as of 30 Sep 2026 (~2.8% calculated share "
            "of ₹2,57,571 crore total standalone order book; selected non-thermal disclosure)."
        ),
        "materialityScopeNote": (
            "~₹7,300 crore Defence order book as of 30 Sep 2026 (~2.8% calculated share of ₹2,57,571 crore total order book)."
        ),
    },
    # ------------------------------------------------------------------
    # HDFCBANK (Q2 FY27 press release & key parameters, Standalone Indian GAAP)
    # ------------------------------------------------------------------
    ("HDFCBANK", "thm_home_loans"): {
        "plainShareSummary": "₹9.21 lakh crore mortgages (27.8% of AUM)",
        "materialityBasis": (
            "Mortgages of ₹9.21 lakh crore accounted for 27.8% of ₹33.07 lakh crore Advances Under Management "
            "as of 30 Sep 2026 (balance-sheet loan mix, distinct from deposit and fee-income denominators)."
        ),
        "materialityScopeNote": (
            "Mortgages of ₹9.21 lakh crore = 27.8% of ₹33.07 lakh crore Advances Under Management as of 30 Sep 2026."
        ),
    },
    # ------------------------------------------------------------------
    # SONACOMS (Q2 FY27 Deck Slide 15 / PDF p. 16: India 51%, Intl 49%)
    # ------------------------------------------------------------------
    ("SONACOMS", "thm_china_plus_one"): {
        "plainShareSummary": "49% international revenue in H1 FY27",
        "materialityBasis": (
            "International markets contributed 49% of H1 FY27 consolidated revenue (North America 25%, "
            "Europe 14%, Asia ex-India 10%; India 51%)"
        ),
        "materialityScopeNote": (
            "International markets contributed 49% of H1 FY27 consolidated revenue (North America 25%, "
            "Europe 14%, Asia ex-India 10%; India 51%)."
        ),
        "contextThesis": (
            "International markets generated 49% of H1 FY27 consolidated revenue (North America 25%, "
            "Europe 14%, Asia ex-India 10%; India 51%), with ₹3,600 crore of new programmes added in "
            "Q2 FY27 including a ₹700 crore global EV differential order and ₹330 crore North American starter-motor order."
        ),
        "contextualThesis": (
            "International markets generated 49% of H1 FY27 consolidated revenue (North America 25%, "
            "Europe 14%, Asia ex-India 10%; India 51%), with ₹3,600 crore of new programmes added in "
            "Q2 FY27 including a ₹700 crore global EV differential order and ₹330 crore North American starter-motor order."
        ),
    },
    # ------------------------------------------------------------------
    # AMBER (Amber-Financial-Results-Q2-FY27.pdf p. 13 Consolidated Segment Results)
    # ------------------------------------------------------------------
    ("AMBER", "thm_cooling_heat_resilience"): {
        "plainShareSummary": "Consumer Durables ₹8,562.86 Cr in FY26 (₹4,054.70 Cr H1 FY27)",
        "materialityBasis": (
            "Audited Consumer Durables Division revenue was ₹8,562.86 crore in FY26 (69.2% of ₹12,366.73 crore "
            "gross segment revenue; net ₹12,186.48 crore) and ₹4,054.70 crore in H1 FY27 (61.6% of ₹6,584.20 crore; Q2 ₹1,251.71 crore)."
        ),
        "materialityScopeNote": (
            "Consumer Durables Division revenue was ₹8,562.86 crore in FY26 (69.2% of ₹12,366.73 crore gross "
            "segment revenue) and ₹4,054.70 crore in H1 FY27 (61.6%; Q2 ₹1,251.71 crore)."
        ),
        "contextThesis": (
            "Consumer Durables is Amber's largest division, supplying room air conditioners and cooling "
            "components to appliance brands. Consolidated segment results report ₹8,562.86 crore in FY26 "
            "(69.2% of gross segment revenue) and ₹4,054.70 crore in H1 FY27 (Q2 ₹1,251.71 crore)."
        ),
        "contextualThesis": (
            "Consumer Durables is Amber's largest division, supplying room air conditioners and cooling "
            "components to appliance brands. Consolidated segment results report ₹8,562.86 crore in FY26 "
            "(69.2% of gross segment revenue) and ₹4,054.70 crore in H1 FY27 (Q2 ₹1,251.71 crore)."
        ),
    },
    ("AMBER", "thm_semiconductor_packaging_esdm"): {
        "plainShareSummary": "Electronics Division ₹2,232.73 Cr in H1 FY27 (33.9%)",
        "materialityBasis": (
            "Electronics Division revenue was ₹2,232.73 crore in H1 FY27 (33.9% of ₹6,584.20 crore gross "
            "segment revenue; Q2 FY27 ₹1,247.89 crore / 47.1%) after ₹3,268.47 crore in FY26."
        ),
        "materialityScopeNote": (
            "Electronics Division revenue was ₹2,232.73 crore in H1 FY27 (33.9%; Q2 ₹1,247.89 crore / 47.1%) "
            "after ₹3,268.47 crore in full-year FY26."
        ),
        "contextThesis": (
            "Subsidiaries IL JIN Electronics, Ascent Circuits, and Ascent-K Circuit manufacture printed "
            "circuit boards and electronic assemblies. The Electronics Division reported ₹2,232.73 crore "
            "in H1 FY27 (Q2 ₹1,247.89 crore / 47.1% of Q2 gross segment revenue) after ₹3,268.47 crore in FY26."
        ),
        "contextualThesis": (
            "Subsidiaries IL JIN Electronics, Ascent Circuits, and Ascent-K Circuit manufacture printed "
            "circuit boards and electronic assemblies. The Electronics Division reported ₹2,232.73 crore "
            "in H1 FY27 (Q2 ₹1,247.89 crore / 47.1% of Q2 gross segment revenue) after ₹3,268.47 crore in FY26."
        ),
    },
}

# Strictly LATTICE_SUMMARY citation text updates ONLY (NEVER touches VERIFIED_EXCERPT!)
LATTICE_SUMMARY_CITATION_CORRECTIONS: Dict[str, str] = {
    "cit_cool_amber_q2fy27": (
        "Consolidated segment disclosures report Consumer Durables Division revenue of ₹8,562.86 crore "
        "in FY26 (69.2% of ₹12,366.73 crore gross segment revenue) and ₹4,054.70 crore in H1 FY27 "
        "(₹1,251.71 crore in Q2 FY27)."
    ),
}

COMPANY_OVERVIEW_CORRECTIONS: Dict[str, str] = {
    "CUPID": (
        "Cupid Limited manufactures male and female condoms, water-based personal lubricants, and rapid "
        "in vitro diagnostic (IVD) test kits alongside its domestic Consumer Healthcare & FMCG portfolio "
        "(fragrances, deodorants, personal care, wellness products, IVD kits, and lubricants). It makes "
        "diagnostic test kits rather than operating pathology labs or fertility clinics. In H1 FY27, "
        "consolidated operating income was ₹342.58 crore, split 67% domestic (₹224.64 crore, including "
        "Consumer Healthcare & FMCG at ₹166.88 crore / 49% of sales) and 33% international business "
        "(₹112.73 crore across WHO/UNFPA, PFSCM, and institutional tenders)."
    ),
}
