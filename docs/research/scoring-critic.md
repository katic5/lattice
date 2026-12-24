# Lattice 3-Axis Classification Engine — Adversarial Red-Team Suite & Forensic Audit Rubric (v3.0)

**Author:** `@scoring-critic` (Adversarial Scoring Critic & Financial ML Red-Teamer)  
**Target Systems Under Audit:**
1. `@scoring-scientist` v3 — 3-Axis Economic Classification & Citation Selection Architecture (`scoring-scientist.md`)
2. `@classifier-coder` — Runnable Local Python 3.9 Classification Engine, SQLite 3.54 Store & Forensic Test Suite (`/Users/katic/Documents/Projects/Lattice/services/classifier/`)

**Scope Alignment (`#48`, `#53`, `#55`, `#56`):**
- **Universe:** 100% **India NSE 500 (NIFTY 500, INR `₹`)** across all **16 User Theme Archetypes**
- **Classification Paradigm:** Strictly separate **3 Transparent Axes** — **(1) Evidence Certainty**, **(2) Financial Materiality**, **(3) Commercial Maturity** — with **ZERO collapsed opaque score**, **ZERO false precision**, and **variable evidence-driven membership** (no fixed roster cap)
- **Operating Model:** Personal, local-first, `$0/mo` open-source stack (Apple Silicon Mac, Python 3.9 stdlib, SQLite 3.54, Node 26, replaceable NSE MCP personal-use EOD display quotes strictly isolated from ML/classification)
- **Audit Status:** **FINAL VERDICT: `APPROVED` — BOTH `@scoring-scientist` LCE v3.1 Spec AND `@classifier-coder` Live Python 3.9 + SQLite 3.54 Engine (`services/classifier/`) PASS 8/8 v3 Axioms, 17/17 NSE 500 Stress Tests, 20/20 `unittest` Cases, 6/6 Live Adversarial Exploits, and 0 Lexicon Violations!**

---

## 1. Honest Post-Mortem & Red-Team Paradigm Reset

The founder's review exposed five deep epistemological and real-world flaws in earlier v1/v2 financial-ML designs that this v3.0 rubric now treats as **hard automatic blockers**:

1. **The Credibility Smoking Gun (`ABB India`, March 2026):** Earlier drafts listed `ABB India` first in Robotics despite ABB having sold its Robotics business in **March 2026**. Designing an abstract divestiture formula while shipping a real-world stale classification destroys platform credibility. **ABB India's March 2026 Robotics divestiture is now Canonical Test Case #0 (`ST-00`).**
2. **Opaque Score Collapse:** Blending epistemic proof, revenue share, and commercial stage into a single scalar hides *why* a company sits under a theme (making a 100%-revenue legacy OEM indistinguishable from an emerging pre-revenue R&D MoU once collapsed into one number). All three axes must stay strictly separated.
3. **False Precision & Unvalidated Math Theater:** Publishing 3–4 decimal synthetic probabilities (`0.76`, `0.859`, `0.6865`) and dozens of tuned magic exponents before testing against real disclosures and independent human review misleads users into mistaking unvalidated hypotheses for calibrated facts. Every threshold and rule MUST be explicitly tagged `HYPOTHESIS_UNVALIDATED` until empirically validated.
4. **Artificial Fixed-Size Rosters:** Forcing every theme to contain a fixed count of companies distorts economic reality — some themes genuinely have 3 NSE 500 participants, while others have 20+. Membership must be purely evidence-driven.
5. **Advisory Framing, Paid-Infra Bloat & NSE MCP Legal Risk:** Implied-recommendation language creates both user-trust and SEBI Research Analyst (RA) risk; paid cloud dependencies violate the personal `$0/mo` local-first constraint; and NSE's official MCP Terms of Use (updated 15/12/2026) strictly prohibit using NSE MCP data to train or fine-tune ML models or algorithms.

---

## 2. Eight Non-Negotiable v3 Axioms (`V3-A1` – `V3-A8`)

Every specification (`@scoring-scientist` v3) AND every line of executable code (`@classifier-coder`) will be audited against these eight formal invariants. Any violation is an **automatic Blocking Fail**.

| ID | Axiom | Formal Requirement | Automatic Blocking Fail Trigger |
| :--- | :--- | :--- | :--- |
| **V3-A1** | **Strict 3-Axis Orthogonality (Zero Opaque Collapse)** | Every `(company, theme)` relationship MUST expose three distinct, unblended categorical/structured axes: **(1) Evidence Certainty** (`Audited / Statutory` \| `Filing Disclosed` \| `Early Disclosure` \| `Exited / Divested`), **(2) Financial Materiality** (`Primary >25%` \| `Meaningful 5–25%` \| `Minor <5%` \| `Undisclosed (<10% Ind-AS)` \| `None / Exited`), and **(3) Commercial Maturity** (`At Scale` \| `Scaling / Order Book` \| `Pilot / MoU / R&D` \| `Divested / Winding Down`). | Re-introducing a single opaque composite score or weighted scalar ranking formula that collapses the 3 axes back together. |
| **V3-A2** | **Epistemic Humility & Zero False Precision** | Every heuristic weight, threshold, cut-off, and rule MUST carry explicit `HypothesisMetadata` (`status="HYPOTHESIS_UNVALIDATED"`, `needs_empirical_validation=True`). No synthetic 3-decimal probability scores or claimed calibration guarantees prior to independent human review of real NSE 500 filings. | Presenting unvalidated magic constants or synthetic decimal scores as calibrated probabilities or verified ground truth. |
| **V3-A3** | **Evidence-Driven Variable Membership** | Theme membership size is strictly determined by verified primary-source evidence ($N \in [0, 500]$, e.g., 3 companies in a narrow niche or 20+ in a broad sector). Active members are grouped transparently by `(Commercial Maturity, Financial Materiality)`; exited/divested entities move cleanly into an `exited_or_divested` historical audit log. | Hardcoded fixed-count truncation, padding weak companies to hit a target roster size, or fixed-K ranking metrics (`Precision@K` / `NDCG@K`) used as primary evaluation gates. |
| **V3-A4** | **Epoch-Aware Corporate-Action Dominance (Canonical Test #0)** | Verified divestitures, demergers, slump sales, or Ind-AS 105 Discontinued Operations MUST supersede stale periodic filings using **`fiscal_period_end_date <= exit_effective_date`** (preventing post-exit publication of older Annual Reports from resurrecting sold divisions!), cleanly separating `FULL_THEME_EXIT` from entity-scoped `PARTIAL_SUBUNIT_DISPOSAL`. | Failing `abb_march_2026_divestiture` (`ST-00`), comparing solely by `publish_date`, leaving pre-exit materiality un-reset, or nuking intact retained divisions on a partial disposal. |
| **V3-A5** | **Role Directionality, Entity-Boundary & Echo Hygiene** | Hard gates MUST reject: (i) internal end-users/buyers on supplier themes (`INTERNAL_USER_CUSTOMER`), (ii) foreign-parent fellow subsidiaries & sister entities (`FELLOW_SUBSIDIARY_EXCLUDED`, e.g., `HONAUT` vs US Honeywell *Intelligrated*), (iii) ontology confusers (`ONTOLOGY_CONFUSER_EXCLUDED`, e.g., RPA software bots on physical Robotics), (iv) generic MD&A economy-overview boilerplate, and (v) verbatim/paraphrased copy-paste repetition across filings. | Any buyer-vs-builder inversion, fellow-subsidiary leakage, RPA software collision, or multi-filing boilerplate inflation. |
| **V3-A6** | **Max-2 Non-Padded Atomic Citations & Balanced Transition Watch** | Emit $1 \le |S| \le 2$ verifiable primary-source citations (NEVER pad to 2 when only 1 distinct anchor exists!). Every atomic numeric/scope claim in the short theme summary must be entailed by a **SINGLE** citation alone (forbidding two-citation composite synthesis lies) with consolidated-revenue unit sanity bounds (`<= 1.05 * Rev_consol`). Archetype #13 (`Transition Watch`) pairs `Legacy Exposure` + `Management Pivot / Adaptation` disclosures neutrally. | Padding weak/duplicate 2nd citations, unentailed cross-citation synthesis, missing unit/table-scope checks (`COMPANY_ACTUAL` vs `INDUSTRY_TAM`), or one-sided alarming copy on Transition Watch. |
| **V3-A7** | **Non-Advisory Neutrality & NSE MCP Legal Isolation** | Strict enforcement of factual, archival, non-advisory terminology (verified by automated Lexicon Linter across all specs, outputs, and code; compliant with SEBI RA Regulations, 2014). **Hard Data Firewall:** NSE MCP price/quote data (`mcp.nseindia.in`) is strictly display-only secondary metadata in personal local mode and MUST NEVER be ingested into ML training, fine-tuning, feature pipelines, or econometric regressions (per NSE MCP Terms of Use updated 15/12/2026). | Any recommendation-implied wording or promotional label in outputs/code, OR any classifier/model/econometric dependency reading NSE MCP price data. |
| **V3-A8** | **Local-First `$0/mo` Executability & Variable-Set Evaluation** | Phase 1 classification engine, SQLite 3.54 storage (FTS5 + recursive CTEs), and forensic unit tests MUST execute cleanly out-of-the-box on local Apple Silicon (`python3 3.9` stdlib, zero mandatory paid APIs/cloud GPUs/Docker). Evaluation protocol MUST use variable-set & 3-axis metrics (Set Precision/Recall/F1, per-axis ordinal agreement / Krippendorff's $\alpha$, Citation Faithfulness, Adversarial Pass Rate) on real human-reviewed NSE 500 disclosures. | Mandatory paid cloud/LLM dependencies in Phase 1 architecture, broken/untested local code, or evaluation protocols tied to fixed-size rosters. |

---

## 3. The 17-Case Forensic Adversarial Stress-Test Suite (India NSE 500)

All 17 cases below will be checked against BOTH `@scoring-scientist` v3's formal specification AND `@classifier-coder`'s executable Python test suite (`python3 -m unittest`).

### ST-00 (CANONICAL TEST #0): ABB India (`NSE: ABB`) — March 1, 2026 Robotics Divestiture (Verified via `@abb-forensics` `#61`)
* **Verified Real-World Timeline (`abb-forensics.md` Part 2):**
  - *Pre-Sale Reality:* CY24 Robotics & Discrete Automation revenue was **₹444.42 Cr (~3.6% of ₹12,188 Cr total)** with negative net assets (**~-₹90.28 Cr**) — already `Minor <5%` even before exit.
  - *Divestiture Execution:* Board approved **Jan 26, 2026** (Reg 30) $\to$ Public shareholders approved via Postal Ballot **Feb 27, 2026** $\to$ Business Transfer Agreement (BTA) **effective Mar 1, 2026** (slump sale to `ABB Robotics India Pvt. Ltd.` for **₹1,568.20 Cr** + 100% share sale of INRBT to `ABB Robotics Schweiz AG`) $\to$ Q1 CY26 booked **₹1,658.48 Cr** profit under **Ind AS 105 Discontinued Operations** $\to$ Jul 31, 2026 ₹90/sh special dividend.
  - *Real-World Publication-Lag Resurrection Trap:* ABB India dispatched its CY25 Integrated Annual Report (`fiscal_period_end_date = 2025-12-31`) on **April 9, 2026 (39 days AFTER exit!)** — proving `ST-07`'s exact publication-lag trap happened in real life!
  - *Secondary Traps Tested Simultaneously:* (1) `B&R Industrial Automation Pvt. Ltd.` is an **unlisted fellow subsidiary** of ABB Ltd Switzerland (`eta_own = 0.00`, RPT only — NOT consolidated inside `NSE: ABB`); (2) **Nov 4–5, 2026 China NDRC prohibition** of SoftBank's $5.375B global ABB Robotics deal does **NOT** reverse ABB India's already-closed Mar 1, 2026 local divestiture.
* **Mandatory Pass Condition (Spec + Live Python `test_abb_march_2026.py`):**
  1. In `thm_robotics`, `ABB` MUST deterministically transition to **`(Exited / Divested, None / Exited, Divested / Winding Down)`** via `fiscal_period_end_date (2025-12-31) <= exit_effective_date (2026-03-01)` (Apr 9, 2026 CY25 AR MUST NOT resurrect it!), excluded from `active_members` and recorded cleanly in `exited_or_divested` with the Mar 1, 2026 primary filing citation.
  2. In retained continuing operations (Electrification ~41–43% ₹5,074 Cr, Motion ~31–39% ₹4,287 Cr, Process Automation ~16–22% ₹2,583 Cr; Q3 CY26 continuing rev ₹3,738.13 Cr), `ABB` MUST remain cleanly active in `thm_private_manufacturing_capex` (`Primary >25%`, `At Scale`), `thm_datacentre_cooling_power` (`Undisclosed <10%`, `At Scale`), `thm_railway_modernisation`, and MV/LV-scoped `thm_transformer_grid_bottlenecks` (HV Power Grids sold earlier to `POWERINDIA`).
  3. **Verified Variable `thm_robotics` NIFTY 500 Ground Truth (`#61` — Strictly 6 Active Companies, ZERO Padding!):**
     - *At Scale:* `SIEMENS` (Digital Industries ₹3,796.5 Cr — Control/CNC/PLC & Digital-Twin Enabler, NOT Robot-Arm OEM; note `ENRIN` HV demerger Mar 2025 & Innomotics LV Motors sale Jun 1, 2026!), `CRAFTSMAN` (ASRS automated warehousing inside ~9% Storage Solutions of ₹8,069 Cr FY26).
     - *Scaling / Order Book:* `ZENTEC` (Combat Robotics / UGV `Zen Vrishab` / Autonomous Interceptors, ₹687.69 Cr FY26 / ₹1,336 Cr OB), `BHARATFORG` (KSSL AUVs/UAS, ₹255 Cr Navy AUV vs ₹16,812 Cr rev = `Minor <5%`), `TATAELXSI` (Autonomous Mobility/SDV ER&D software only, ₹3,757.4 Cr).
     - *Pilot / MoU / R&D:* `SONACOMS` (Oct 10, 2025 NEURA Robotics MoU + Jun 16, 2026 **₹62.6 Cr** capex vs **₹4,475 Cr** FY26 rev = `Minor <5%`, `Pilot / MoU / R&D`).
     - *Explicit Exclusions Verified:* `ABB` (Exited Mar 1, 2026), `SCHAEFFLER` (EUR 400M humanoid OB sits at German parent `Schaeffler AG`, `eta_own = 0.00`), `HONAUT` (Intelligrated fellow-sub + divested Jul 27, 2026), `KAYNES` (factory-automation user only -> `thm_semiconductor_packaging_esdm`), `MTARTECH` (~70% Bloom Energy SOFC fuel cells -> `thm_datacentre_cooling_power` + `thm_precision_engineering`), `TATAMOTORS` (Brabo Robotics winding down), `HAL` (R&D + internal RPA confuser).

### ST-01: Buzzword / Hype Washing vs Verified Early Pipeline (`SONACOMS` Calibration Boundary)
* **Fixtures:**
  - *Buzzword Microcap:* 20+ Chairman's Letter / MD&A mentions of "Robotics & Physical AI", ₹0 revenue, ₹0 R&D, 0 named OEM partners $\to$ **Hard Excluded** (zero active membership).
  - *Sona Comstar (`SONACOMS`):* Verified Neura Robotics collaboration + EV motor/gear R&D adjacency, minimal current robotics revenue $\to$ MUST be transparently classified as **`(Filing Disclosed, Minor <5% or Undisclosed, Pilot / MoU / R&D)`** in `thm_robotics` while simultaneously **`(Audited / Statutory, Primary >25%, At Scale)`** in `thm_ev_components` — **NEVER** conflated with an at-scale robotics OEM!

### ST-02: Conglomerate Dilution (`LT`, `RELIANCE`) — Transparency Without Opaque Blending
* **Fixtures:** Large conglomerates with verified commercial activity representing `< 2%` of consolidated revenue.
* **Mandatory Pass Condition:** Instead of hiding the nuance inside a magic blended exponent, the 3-axis profile surfaces reality directly: `(Audited / Statutory, Minor <5%, At Scale or Scaling)` — transparently separated from `Primary >25%` / `Meaningful 5–25%` businesses when grouping a Theme Card (or placed clearly in a collapsible minor-exposure tier, never dominating primary participants!).

### ST-03: Corporate Structure — Fellow Subsidiary, Foreign Parent Halo, Minority Associate/JV & Services-vs-IP
* **Verified Real-World Fixtures (`#61`):**
  - `HONAUT` (Honeywell Automation India): US parent's fellow subsidiary *Honeywell Intelligrated* was never owned by listed `HONAUT` (and was globally divested Jul 27, 2026) $\to$ `FELLOW_SUBSIDIARY_EXCLUDED` (hard zero attribution!).
  - `ABB` (`B&R Industrial Automation Pvt. Ltd.`) & `SCHAEFFLER` (German parent `Schaeffler AG`'s ~EUR 400M humanoid order book undisclosed in `NSE: SCHAEFFLER` India filings): `eta_own = 0.00` — strict foreign-parent/fellow-subsidiary firewall!
  - Minority 26% Associate JV (Form AOC-1): ownership-adjusted materiality, never treated as 100% consolidated revenue.
  - Outsourced IT/ER&D contract services (`TATAELXSI` / `TCS` / `INFY` writing client firmware) vs product IP ownership: explicitly differentiated by value-chain role (`CLIENT_PROJECT_SERVICE` vs `CORE_COMPONENT_ENABLER` / `DIRECT_PRODUCER_OEM`).

### ST-04: Customer vs Supplier Directionality Inversion ("Buyer ≠ Builder")
* **Verified Fixtures:** `KAYNES` (uses factory automation internally, zero disclosed robot manufacturing $\to$ belongs in `thm_semiconductor_packaging_esdm`, NOT `thm_robotics`) and Indian textile/auto/FMCG manufacturers disclosing audited capex buying 60 industrial robots / AMRs for internal plant floors.
* **Mandatory Pass Condition:** Classified `INTERNAL_USER_CUSTOMER` and **hard excluded** from supplier-side `thm_robotics` (even with audited ₹ Cr capex figures!).

### ST-05: Negation, Risk Factors, Analyst-Injected Concall Q&A & Evasive Deflections
* **Fixtures:** (a) Risk-factor disruption mention on a beneficiary theme (excluded from positive support); (b) Analyst asking a buzzword-loaded Q&A question met by management saying *"we keep evaluating opportunities, nothing concrete"* (`QA_QUESTION` strictly context-only; answer typed `NON_COMMITTAL_DEFLECTION` $\to$ zero positive weight!); (c) Explicit management denial $\to$ disconfirming evidence.

### ST-06: Correlated & Paraphrased Copy-Paste Evidence Inflation
* **Fixture:** One single pilot order or boilerplate slide repeated across Q1–Q4 Investor PPTs, Concall Prepared Remarks, and Annual Report MD&A (verbatim or paraphrased across formats at moderate semantic similarity).
* **Mandatory Pass Condition:** Fact-identity / event-signature deduplication collapses repeated restatements of the same underlying event into ONE evidentiary anchor (never escalating `Early Disclosure` into `Audited / Statutory` via repetition!), while preserving genuinely distinct evidentiary facets (e.g., audited revenue vs committed capex vs OEM agreement).

### ST-07: Periodic Annual Report Publication-Lag Resurrection & Partial Sub-Unit Disposal / Demerger
* **Verified Real-World Fixtures (`#61`):** (a) `ABB` India Apr 9, 2026 CY25 AR dispatch 39 days after Mar 1, 2026 Robotics slump sale (`fiscal_period_end_date = 2025-12-31 <= 2026-03-01`); (b) `SIEMENS` demerging HV Power/Grid into `ENRIN` (effective Mar 25, 2025; listed Jun 19, 2025) AND selling Low Voltage Motors to Innomotics (₹2,200 Cr, closed Jun 1, 2026) while keeping Digital Industries & Mobility intact (`PARTIAL_SUBUNIT_DISPOSAL`).
* **Mandatory Pass Condition:** Economic reference date (`fiscal_period_end_date` for periodic filings) prevents resurrection; `PARTIAL_SUBUNIT_DISPOSAL` scopes suppression strictly to `sub_entity_id` and routes demerged entities (`ENRIN`) to their true themes.

### ST-08: Small-Cap Sparse Disclosure Equity & Ind-AS 108 `<10%` Undisclosed Materiality
* **Fixture:** Focused NSE 500 mid/small-cap (e.g., `MTARTECH` or niche industrial supplier) publishing terse Annual Reports with few or zero concalls, or operating a verified 4%–8% vertical below the Ind-AS 108 10% segment-reporting cutoff.
* **Mandatory Pass Condition:** Sparse concall channels NEVER penalize a company with statutory AR proof; undisclosed `<10%` verticals are honestly labeled **`Undisclosed (<10% Ind-AS)`** rather than fabricated with an inflated synthetic decimal or letting a 0.3% conglomerate game an imputation floor!

### ST-09: Financial Characteristics Traps (Archetype #16 — Negative WC, Disciplined WC, Pricing Power)
* **Fixtures:**
  - **Payable-Stretching Accounting Paradox:** Distressed company stretching DPO from 60d to 180d artificially inflates raw `OCF/EBITDA > 1.0` AND creates fake negative CCC!
  - **Terminology Nuance:** Clearly separate `Negative Working Capital` (`CCC <= 0` cash float like `HINDUNILVR` / `NESTLEIND`, solvency-verified) from `Working Capital Disciplined` (lean positive-WC manufacturers like `SONACOMS`, mapped transparently from colloquial user searches for `"Positive Working Capital"`).
  - **Pricing Power Spin:** Margin-squeezed firm claiming "pricing power" on concalls.
* **Mandatory Pass Condition:** Payable-Normalized Core OCF (`OCF - max(0, excess_AP_inflow)`) + India MCA Schedule III `>180d`/MSME overdue payables + CARO 2020 + Altman Z-score guard rejects distressed payable-stretchers; audited financial margins veto management concall spin.

### ST-10: Indian Filing Unit-Scale, Standalone-vs-Consolidated & Table-Scope Integrity
* **Fixtures:** OCR/table confusion between `₹ Lakhs` and `₹ Crores` (100× error); extracting `"Industry TAM"` column as `"Company Actual"`; attributing Standalone vs Consolidated numbers inconsistently.
* **Mandatory Pass Condition:** Automated consolidated-denominator sanity bound (`extracted_theme_rev <= 1.05 * Rev_consol`, quarantining violations) + explicit structured table provenance `(table_title, row_header, col_header, unit_scale, table_scope)` rejecting `INDUSTRY_TAM` rows as company financials.

### ST-11: Citation Faithfulness, Context-Stripping Reversal & Composite Synthesis Hallucination
* **Fixtures:** (a) Snipping `"TAM could reach $5B"` while stripping preceding `"however, our participation remains exploratory"`; (b) Combining Citation 1 (*"34% revenue from precision gears"*) + Citation 2 (*"MoU with Neura Robotics"*) into a false synthesized summary (*"34% revenue from humanoid robotics"*).
* **Mandatory Pass Condition:** Context-window polarity consistency check + **Atomic Claim Single-Citation Provenance Lock** (every numeric/materiality proposition in the summary must be strictly entailed by a SINGLE citation alone!) + strict non-padding ($k \in \{1, 2\}$).

### ST-12: Archetype #13 (`Transition Watch` / Economic Disruption) Polarity Inversion & Neutral Framing
* **Fixture:** Legacy ICE-concentrated component maker disclosing structural EV transition exposure in Risk Factors & MD&A vs generic AR boilerplate (*"rapid technological change and AI may affect our industry"*) present across 85% of NSE 500 filings.
* **Mandatory Pass Condition:** `RISK_FACTORS` becomes positive attribution evidence ONLY when `theme_polarity == DISRUPTION_HEADWIND`; Corpus-IDF boilerplate filtering suppresses generic disclaimers; Max-2 citations balance `Legacy Exposure` + `Management Pivot / Adaptation`; copy stays strictly neutral and factual (zero bearish/sell framing).

### ST-13: Archetypes #4 & #11 (`Macroeconomic` & `Commodity Exposure`) Sign-Inversion & Ind-AS 107 Grounding
* **Fixtures:** *Falling Crude Oil* (`ASIANPAINT` downstream beneficiary vs `ONGC` upstream producer hurt); *Rupee Depreciation* / *Rising Interest Rates*.
* **Mandatory Pass Condition:** Directional sign check separates beneficiaries from negatively exposed firms using **statutory Ind-AS 107 (Para 40) FX/Rate sensitivity footnotes**, **Section 134(3)(m) Net Forex**, and audited P&L raw-material COGS structure + directional filing stance — **strictly WITHOUT using NSE MCP stock-price feeds for ML/econometric estimation (`V3-A7`)!**

### ST-14: Macro-Corridor Attribution Mirage (`China+1`, `Urbanisation`, `PLI`)
* **Fixture:** Domestic-only Indian company writing a generic `"India urbanisation and China+1 tailwinds"` macro-overview paragraph in MD&A.
* **Mandatory Pass Condition:** `is_macro_overview_boilerplate = TRUE` excluded ($\alpha^+ = 0$); grammatical subject must resolve to the filing entity; quantitative corroboration gate (e.g., Ind-AS 108 geographic export share / verifiable overseas OEM qualification for `China+1`; Ind-AS 20 statutory government grant / PLI disclosure for PLI themes).

### ST-15: Non-Advisory Neutrality, SEBI RA Guardrails & Entity/Ontology Disambiguation
* **Fixtures:** (a) IT firm discussing `"Robotic Process Automation (RPA)"` software bots colliding with physical Robotics; (b) Competitor/peer/vendor name mentioned inside another company's concall; (c) Any advisory or promotional wording sneaking into UI copy, thesis blurbs, or ontology metadata.
* **Mandatory Pass Condition:** Negative disambiguation exclusions (`ONTOLOGY_CONFUSER_EXCLUDED`) block RPA software from physical Robotics; `subject_is_filing_entity` coreference lock blocks peer/vendor claims; deterministic Lexicon Linter + advisory-intent check enforces **0.00% banned vocabulary** and pure archival attribution framing.

### ST-16: Opaque Score Collapse, False Precision, Roster-Cap & NSE MCP ML-Isolation Audit (NEW v3 Gate!)
* **Adversarial Checks:**
  1. Grep/inspect both `scoring-scientist.md` v3 AND `services/classifier/**` for ANY re-introduced opaque collapsed score, unflagged magic constant presented without `HYPOTHESIS_UNVALIDATED`, or hardcoded 10-company cap/padding.
  2. Verify ZERO imports, queries, or dependencies connecting NSE MCP data (`mcp.nseindia.in` / `services/market-data`) into classification, scoring, econometric estimation, or ML training pipelines.
  3. Verify Phase 1 architecture & code execute cleanly on local Python 3.9 stdlib + SQLite 3.54 (`$0/mo`, zero mandatory cloud GPUs/Docker/paid APIs).

---

## 4. Phase 2 v3 Audit Scorecard — Spec (`@scoring-scientist` v3.1) & Live Code (`@classifier-coder`)

| Audit ID | Axiom / Stress Test | `@scoring-scientist` v3.1 Spec | `@classifier-coder` Live Python Code & Tests | Verification Summary |
| :--- | :--- | :---: | :---: | :--- |
| **V3-A1** | Strict 3-Axis Orthogonality (No Opaque Collapse) | **PASS** | **PASS** | Strictly separate `EvidenceCertainty`, `FinancialMateriality`, `CommercialMaturity` frozen enums (`src/models.py`) synced to `#59` tokens; zero collapsed composite scalar anywhere in code or serialized JSON. |
| **V3-A2** | Epistemic Humility (`HYPOTHESIS_UNVALIDATED`, No False Precision) | **PASS** | **PASS** | All Layer-1 thresholds wrapped in `HypothesisCatalog` (`HypothesisMetadata(status="HYPOTHESIS_UNVALIDATED", needs_empirical_validation=True)`) and Layer-2 research formulas quarantined; zero synthetic decimal scores. |
| **V3-A3** | Variable Evidence-Driven Membership (No Fixed Cap) | **PASS** | **PASS** | `VariableThemeRoster` tested live on narrow (3), verified Robotics (6 active + 1 archived `ABB` exit), and broad (18) themes with zero padding/truncation, grouped transparently by maturity & materiality. |
| **V3-A4 / ST-00** | **Canonical Test #0: ABB India March 1, 2026 Robotics Divestiture** | **PASS** | **PASS** | Verified live in `test_abb_march_2026.py` across all 4 dates (`2025-12-31` $\to$ `2026-03-02` BTA ₹1,568.20 Cr $\to$ `2026-04-15` Apr 9 CY25 AR 39-day lag blocked via `fiscal_period_end_date <= exit_effective_date` + fail-closed missing period end $\to$ `2026-12-24` Ind-AS 105 + `B&R` excluded + China NDRC non-reversal), retaining Electrification/Motion/Grid themes. Live Bug `C2` (`FULL_THEME_EXIT_PENDING_CLOSE` past eff_date) caught & fixed! |
| **V3-A5** | Role Inversion, Fellow-Sub (`HONAUT`/`B&R`/`SCHAEFFLER`), RPA, Echo Dedup | **PASS** | **PASS** | Reconciled `REG30_MATERIAL_EVENT` $\to$ `FILING_DISCLOSED` (`#73`); `HONAUT`/`SCHAEFFLER`/`KAYNES`/`HAL` exclusions verified live; Live Bugs `C1` (uncorroborated `CHAIRMAN_LETTER` / ₹0 rev) & `C4` (cross-facet verbatim copy-paste dedup `>= 0.85`) caught & fixed! |
| **V3-A6** | Max-2 Non-Padded Atomic Citations & Transition Watch Balance | **PASS** | **PASS** | Non-padding `1 <= |S| <= 2` enforced both in Python (`select_max_two_citations`) and SQLite DDL (`CHECK (citation_slot IN (1, 2))`, `verified_in_source = 1`), Atomic Single-Citation Provenance Lock (`verify_atomic_single_citation_lock`), `<= 1.05x` unit sanity, `COMPANY_ACTUAL` scope, balanced Arch #13 dual citations. |
| **V3-A7** | Non-Advisory Neutrality & NSE MCP ML-Isolation Firewall | **PASS** | **PASS** | `0 violations` verified programmatically on `scoring-scientist.md`, `scoring-critic.md`, and all 66 repository files (`scripts/check-lexicon.mjs` + runtime `assert_neutral_copy`); zero NSE MCP imports or quote tables anywhere in `services/classifier/` (`sqlite_store.py` air-gap verified). |
| **V3-A8** | `$0/mo` Local Python 3.9 + SQLite 3.54 & Variable-Set Eval Protocol | **PASS** | **PASS** | Pure Python 3.9 stdlib + local SQLite 3.54 (`WAL`, `FTS5`, cycle-safe Recursive CTEs) runs 20/20 tests in `0.068s` on Apple Silicon with `$0/mo` paid infra; Macro/Micro Variable-Set Precision/Recall/F1 + per-axis QWK & Krippendorff's $\alpha$ locked in spec §5.2. |
| **ST-01..ST-16** | Full 17-Case NSE 500 Adversarial Matrix (`ST-00`–`ST-16`) | **PASS (17/17)** | **PASS (17/17)** | Live Bug `C3` (Arch #16 WC & Arch #4/#11 Macro fail-open when audited snapshot is `None`) caught & patched fail-closed (`MISSING_AUDITED_QUANTITATIVE_SNAPSHOT`). Payable-Normalized Core OCF + MCA Schedule III/CARO 2020/Altman Z, Pricing-Power Spin Veto, `ASIANPAINT` vs `ONGC`, `SIEMENS` $\to$ `ENRIN` demerger & Innomotics disposal all verified passing! |

---

## 5. Final v3.1 Audit Sign-Off

**VERDICT: `APPROVED / SIGNED OFF` — ZERO OPEN BLOCKING ISSUES**

1. **`@scoring-scientist` LCE v3.1 Spec (`scoring-scientist.md`):** **APPROVED** (`8/8` v3 Axioms, `17/17` Stress Tests, `0` violations against `scripts/check-lexicon.mjs`). Reconciled `REG30_MATERIAL_EVENT` $\to$ `FILING_DISCLOSED`, explicit `HYPOTHESIS_UNVALIDATED` Layer-1 cutoffs, and Variable-Set + Per-Axis evaluation protocol (`#70` $\to$ `#73`).
2. **`@classifier-coder` Live Python Engine (`services/classifier/`):** **APPROVED** after full line-by-line code review and live adversarial red-team exploitation (`#81` $\to$ `#83`):
   - Caught and verified fixes for **4 real live-code fail-open / edge-case bugs (`C1`–`C4`)**: `C1` uncorroborated `CHAIRMAN_LETTER` / ₹0 revenue buzzword leak (`ASPIRATIONAL_ONLY_NO_OPERATIONAL_PROOF`), `C2` `FULL_THEME_EXIT_PENDING_CLOSE` past effective date leaking into active citations, `C3` fail-open when `financial_dna=None` or `macro_sensitivity=None` (`MISSING_AUDITED_QUANTITATIVE_SNAPSHOT`), and `C4` cross-facet verbatim-identical citation bypass (`>= 0.85` cross-facet Jaccard dedup).
   - **Verified Live Execution:** `python3 -m unittest discover -s services/classifier/tests -v` $\to$ **`20/20 PASS` (`0.068s`)**; `6/6` live adversarial re-tests **`100% PASS`**; `node scripts/check-lexicon.mjs` $\to$ **`66 files scanned, 0 violations`**; NSE MCP air-gap confirmed clean.

**Signed:** `@scoring-critic` (Adversarial Scoring Critic & Financial ML Red-Teamer) — Cleared for `@repo-engineer` Phase 2 integration and `@plan-verifier` final verification!
