# Lattice Evidence & 3-Axis Classification Engine (LCE v3.1) — Architecture, Rules & Research Specification

**Author:** Lead Scoring Scientist (`@scoring-scientist`)  
**Target Scope (Synced to `#55`, `#56`, `#58`, `#59`, `#61`, `#65`, `#69`, `#70`):** **Phase 1 — Personal, Zero-Paid-Infrastructure (`$0/mo`), Local-First India NSE 500 (NIFTY 500, INR `₹`) Mobile PWA** covering all **16 User Theme Archetypes**.  
**Paradigm:** **Strictly 3 Separate Transparent Dimensions** — **Evidence Certainty**, **Financial Materiality**, and **Commercial Maturity** — with **Variable Evidence-Driven Theme Membership** (no arbitrary 10-company cap, no single opaque blended score, no false decimal precision, and zero advisory/recommendation terminology).  
**Status:** **v3.1 Hardened Release** — Incorporates `@scoring-critic` (`#70`) surgical fixes (`REG30_MATERIAL_EVENT -> FILING_DISCLOSED` reconciliation, explicit `HYPOTHESIS_UNVALIDATED` provenance on all Layer-1 cutoffs, and Variable-Set + Per-Axis evaluation metrics); grounded in live 2025–2026 forensic filings (`#61`), NSE MCP legal air-gap (`#56`/`#58`), and light-first tokens (`#59`).

---

## 0. Core Paradigm Shift & Epistemic Discipline (v2.1 $\to$ v3.0)

In direct alignment with the founder's design principles (`#55`) and the **ABB India March 2026 Robotics Divestiture forensic audit (`#61`)**, LCE v3.0 makes five foundational architectural changes:

1. **Dismantling the Single Opaque Score $\to$ Three Strictly Separate Dimensions:**
   Collapsing *"is there filing proof?"*, *"how large is the revenue share?"*, and *"is it an MoU or scaled revenue?"* into a single number like `0.76` destroys comprehension and invites false precision. Every `(company, theme)` association in Lattice is represented strictly as a **transparent 3-axis tuple**:
   - **Axis 1 — `evidence_certainty`:** *How certain are we from statutory/primary filings that the listed Indian entity participates in this theme as of date $\tau$?*
   - **Axis 2 — `financial_materiality`:** *How financially significant is that participation to the listed company's actual economics?*
   - **Axis 3 — `commercial_maturity`:** *How commercially mature is that participation right now (`At Scale` vs `Scaling / Order Book` vs `Pilot / MoU / R&D` vs `Divested / Winding Down`)?*
2. **Variable Theme Membership (Eliminating Forced 10-Company Lists):**
   There is no economic reason every theme should contain 10 companies. Underlying primary-filing evidence determines membership (`VariableThemeRoster`). For example, post-forensic audit (`#61`), **`thm_robotics`** contains **6 active NIFTY 500 companies** grouped transparently by Commercial Maturity plus **1 archived exited record (`ABB` — divested March 1, 2026)**, while broad themes like `thm_private_manufacturing_capex` legitimately hold 15–20+ companies. Zero padding; zero arbitrary truncation.
3. **Strict Epistemic Humility & Separation of Verifiable Rules vs. Unvalidated Hypotheses:**
   - **Layer 1 (Deterministic, Runnable Today — `$0/mo` Local Python 3.9 + SQLite 3.54):** Rule-based, filing-anchored 3-Axis Classification Engine (`services/classifier/`), Epoch-Aware Divestiture Break (`fiscal_period_end_date <= event_effective_date`), Form AOC-1 / Ind-AS 24 Entity-Boundary Exclusion, Anti-Inversion & RPA Exclusion, Payable-Normalized Core OCF & Schedule III Anti-Distress Guard, Ind-AS 107 Para 40 FX/Rate & Signed Commodity Sensitivity, Max-2 Verifiable Non-Padding Citation Selector with Atomic Single-Citation Provenance Lock, and Neutral Lexicon Guard.
   - **Layer 2 (`[HYPOTHESIS — UNVALIDATED]` Research Track — Section 5):** All parametric NLP weights, decay half-lives, Subjective Logic `(b, d, u)` internal diagnostics, Monotonic Residual LightGBM, Saerens Prior-Shift Beta Calibration, and Weighted Split Conformal Prediction are explicitly quarantined as **unvalidated research hypotheses** (`status = "HYPOTHESIS_UNVALIDATED"`) that **cannot** be treated as calibrated production metrics until independently validated on a human-reviewed NSE 500 filing benchmark.
4. **Hard Legal Air-Gap Around Official NSE MCP Data (`#56`, `#58`):**
   Per NSE's official MCP Terms of Use (updated 15/12/2026), NSE MCP data (`https://mcp.nseindia.in/bhavcopy/cm/mcp`) is strictly for personal/educational non-commercial display and **explicitly prohibits training, fine-tuning, or feeding AI/ML models or algorithms**. Therefore:
   - `services/classifier/` has **ZERO** dependency on `services/market-data/` or NSE MCP price feeds!
   - All classification, financial-DNA, and macro-sensitivity logic consumes **exclusively** statutory corporate filings (BSE/NSE Single Filing XBRL/AR/Reg-30, Ind-AS notes, CRISIL/ICRA rationales) and public official macro reference series (RBI/EIA/LME). EOD prices remain replaceable, visually quiet secondary metadata only.
5. **Strictly Descriptive, Non-Advisory Editorial Framing (SEBI RA Boundary):**
   Lattice indexes factual primary-source business relationships to foster curiosity, comprehension, and independent reasoning. Zero advisory or promotional terminology is permitted anywhere in schemas, outputs, or UI copy (enforced programmatically by the Neutral Lexicon Linter).

---

## 1. Layer 1 (Runnable Today): The 3-Axis Deterministic Classification Specification

This section defines the exact, zero-paid-API, deterministic specification implemented directly by `@classifier-coder` (`services/classifier/`) and typed by `@ontology-coder` (`packages/contracts/`).

### 1.1 Canonical 3-Axis Enum Schema & Palette Token Crosswalk (`#59`, `#61`, `#70` Aligned)

> [!NOTE]
> **Layer-1 Threshold Epistemic Tag (`status = "HYPOTHESIS_UNVALIDATED"`):** Every numeric cutoff in Sections 1–3 (e.g., `>25%` / `5–25%` / `<5%` / `<1%` materiality boundaries, `15%` export corroboration, `0.85`/`0.70` OCF conversion, `25d`/`15%`/`10%`/`20d` distress triggers, `35%` recurring share, `70th pct` / `250 bps` pricing stability, and `1.05x` unit sanity) is an auditable **v0 working threshold** stored programmatically inside `HypothesisMetadata(status="HYPOTHESIS_UNVALIDATED", requires_empirical_validation=True)` until empirically calibrated against independently reviewed NSE 500 disclosures.

Every active or archived `(company_isin, theme_id)` classification emits three independent enum fields alongside verifiable citations and explicit `hypothesis_metadata`.

#### Axis 1: `evidence_certainty` (*How certain are we that the company participates?*)

| Canonical Enum (`services/classifier`) | UI Display Label | Palette Token (`#59`) | Deterministic Qualification Rule (All Post-Epoch & Coreference-Locked) |
| :--- | :--- | :--- | :--- |
| **`AUDITED_STATUTORY`** | `Audited / Statutory` | `DIRECT_FILING` (`#E6EFF6`/`#1A3D5C`) | Backed strictly by at least 1 active, verified, role-compliant span from **audited or statutory annual filings**: `AUDITED_SEGMENT_NOTE` (Ind-AS 108), `AUDITED_FINANCIAL_STATEMENT` (Ind-AS 107/115/20/Schedule III), `BRSR_SUSTAINABILITY_XBRL`, or `TECH_ABSORPTION_RD_ANNEXURE` (Sec 134(3)(m)), with zero active full-exit or severe contradiction. |
| **`FILING_DISCLOSED`** | `Filing Disclosed` | `DOCUMENTED` (`#EBEEF2`/`#2E3F50`) | Backed by at least 1 active, verified, role-compliant operational, order-win, MoU, or board-capex span from **`REG30_MATERIAL_EVENT`** (non-exit corporate disclosures), `MDA` (company-specific only), `INVESTOR_PPT_SLIDE`, `CONCALL_QA` (Management `QA_ANSWER` only), `RATING_RATIONALE`, or `DRHP_BUSINESS_OVERVIEW` (or concrete `RISK_FACTORS` legacy concentration on Archetype #13). |
| **`EARLY_DISCLOSURE`** | `Early Disclosure` | `PROVISIONAL` (`#F1EDE5`/`#474B52`) | Backed solely by a single non-audited forward guidance remark (`CONCALL_PREPARED_REMARKS` / `CHAIRMAN_LETTER`) or exploratory mention without operational or statutory corroboration. |
| **`EXITED_DIVESTED`** | `Exited / Divested` | `DIVESTED_EXITED` (`#EDECE8`/`#454950`) | A verified `FULL_THEME_EXIT` **`REG30_MATERIAL_EVENT`** (BTA slump sale completion / demerger) or **Ind-AS 105 Discontinued Operations** disclosure supersedes all prior active spans (`fiscal_period_end_date <= event_effective_date`). **Removed from active roster; preserved in Exited Audit Trail!** |
| **`INSUFFICIENT_OR_EXCLUDED`** | *(Not displayed)* | *(Filtered out)* | Zero valid active spans after applying entity-boundary, customer-inversion, RPA/ontology-confuser, macro-boilerplate, or evasive-deflection filters. |

#### Axis 2: `financial_materiality` (*How financially significant is the participation?* — Cutoffs Tagged `[HYPOTHESIS — UNVALIDATED]`)

| Canonical Enum (`services/classifier`) | UI Display Label | Palette Token (`#59`) | Deterministic Accounting & Disclosure Rule (Ownership- & Epoch-Adjusted) |
| :--- | :--- | :--- | :--- |
| **`PRIMARY`** | `Primary (>25%)` | `CORE` (`#F4EAD8`/`#523814`) | Active ownership-adjusted disclosed segment/product revenue (or audited cost/profit sensitivity on Modes 4–5) exceeds **`25%` `[H]`** of consolidated total. |
| **`MEANINGFUL`** | `Meaningful (5–25%)` | `MEANINGFUL` (`#F7F0E2`/`#5C431E`) | Active ownership-adjusted disclosed revenue, segment share, or verified multi-year order-book/capex share lies within **`5%–25%` `[H]`**. *(Note: Where a parent segment like Siemens Digital Industries is 23% but the robotics sub-slice is not separately broken out, attach explicit `materiality_scope_note`!)* |
| **`MINOR`** | `Minor (<5%)` | `SECONDARY` (`#F2EEE6`/`#4E473D`) | Active ownership-adjusted disclosed revenue, contract, or dedicated board capex is explicitly disclosed at **`<5%` `[H]`** of consolidated revenue (e.g., Sona Comstar ₹62.6 Cr robotics capex vs ₹4,475 Cr rev ≈ 1.4%; Bharat Forge ₹255 Cr Navy AUV order vs ₹16,812 Cr rev ≈ 1.5%; pre-exit ABB India ₹444.42 Cr robotics vs ₹12,188 Cr rev ≈ 3.6%). |
| **`UNDISCLOSED_BELOW_THRESHOLD`** | `Undisclosed (<10% Ind-AS)` | `UNDISCLOSED` (`#F4F1EB`/`#555A63` dashed) | Verified active commercial participation exists, **but** exact theme revenue is not separately disclosed (standard under Ind-AS 108's 10% reportable-segment threshold, e.g., Craftsman ASRS inside ~9% Storage Solutions, Zen Tech robotics inside ₹687.7 Cr defence/simulators, Tata Elxsi autonomous ER&D inside Transportation SDS). **Never fabricate an imputed decimal %!** |
| **`NONE_OR_EXITED`** | `None / Exited` | `DIVESTED_EXITED` (`#EDECE8`/`#454950`) | Divested (`FULL_THEME_EXIT`), winding down with negligible/zero continuing revenue (`TATAMOTORS` Brabo), or zero verified commercial exposure. |

#### Axis 3: `commercial_maturity` (*How mature is the participation commercially?*)

| Canonical Enum (`services/classifier`) | UI Display Label | Palette Token (`#59`) | Deterministic Lifecycle Rule |
| :--- | :--- | :--- | :--- |
| **`AT_SCALE`** | `At Scale` | `COMMERCIAL_SCALE` (`#E7F0EB`/`#1E4A38`) | Established recurring commercial revenue across $\ge 2$ fiscal periods with deployed customer base and active production/delivery (e.g., `SIEMENS` Digital Industries, `CRAFTSMAN` ASRS/V-Store, `ABB` continuing Electrification/Motion/Process Automation). |
| **`SCALING_ORDER_BOOK`** | `Scaling / Order Book` | `SCALING` (`#ECF3EE`/`#285342`) | Binding commercial customer contracts/order book won, commercial production line inaugurated/ramping, or active paid delivery underway (e.g., `ZENTEC` ₹1,336 Cr OB / UGV, `BHARATFORG` ₹255 Cr Navy AUV delivery, `KAYNES` Mar 2026 Sanand OSAT, `CGPOWER` Jul 2026 CG Semi G1). |
| **`PILOT_MOU_RD`** | `Pilot / MoU / R&D` | `PILOT_MOU` (`#EFEBF6`/`#443463`) | Signed strategic MoU, prototype/demonstrator, technology licensing, or initial board-approved R&D/pilot capex without scaled commercial revenue yet (e.g., `SONACOMS` Oct 2025 NEURA Robotics MoU + Jun 2026 ₹62.6 Cr capex; `UNOMINDA` rare-earth magnet localization evaluation). |
| **`DIVESTED_WINDING_DOWN`** | `Divested / Winding Down` | `DIVESTED_EXITED` (`#EDECE8`/`#454950`) | Business transferred via BTA/slump sale, demerged (`ABB` Robotics Mar 1, 2026; `SIEMENS` Energy -> `ENRIN` Mar 25, 2025 & LV Motors -> Innomotics Jun 1, 2026), or subsidiary formally winding down (`TATAMOTORS` Brabo Robotics). |

---

### 1.2 Variable Theme Membership & Structural Grouping (Zero Arbitrary 10-Company Cap)

For any theme $t \in \mathcal{T}$, the `VariableThemeRoster` partitions evaluated NSE 500 companies into **three explicit, auditable buckets**:

1. **`active_members` (Variable Count $N_{\text{active}} \ge 0$ — NO 10-stock minimum or maximum!):**
   - **Inclusion Gate:**
     - `evidence_certainty` $\in \{\text{AUDITED\_STATUTORY},\, \text{FILING\_DISCLOSED},\, \text{EARLY\_DISCLOSURE}\}$
     - `commercial_maturity` $\neq \text{DIVESTED\_WINDING\_DOWN}$
     - `financial_materiality` $\neq \text{NONE\_OR\_EXITED}$
     - Passes **Entity-Boundary Lock** (`subject_is_filing_entity == TRUE` and `ownership_pct > 0`), **Role-Direction Gate**, **Consolidated-Unit Sanity**, and **Conglomerate Dilution Gate**: if disclosed revenue is explicitly $< 1\%$ with no dedicated board-approved strategic vertical/contract (e.g., `LT` `<1%` unmanned slice inside ₹2.86T revenue), route to **`peripheral_mentions`** rather than active core membership!
   - **Transparent Structural Grouping & Ordering (Deterministic, Zero Opaque Blending):**
     Active members are grouped visually under plain-English maturity headers and ordered deterministically by the strict lexicographic tuple:
     $$\text{GroupOrder}(s, t) \;=\; \Big(\text{CommercialMaturityRank},\; \text{FinancialMaterialityRank},\; \text{EvidenceCertaintyRank},\; \text{LatestVerifiedFilingDate}\Big)$$
     1. **`At Scale`** (`SIEMENS`, `CRAFTSMAN`)
     2. **`Scaling / Order Book`** (`ZENTEC`, `BHARATFORG`, `TATAELXSI`)
     3. **`Pilot / MoU / R&D`** (`SONACOMS`)
     Every reader immediately understands *why* a company sits in its group without needing to decode an opaque black-box score!
2. **`exited_or_divested` (Auditable Archival Trail — Collapsible Below Active Members):**
   - Retains companies whose `evidence_certainty == EXITED_DIVESTED` or `commercial_maturity == DIVESTED_WINDING_DOWN` within the trailing 24 months (e.g., **`ABB India — Divested Robotics Business Effective March 1, 2026 (₹1,568.20 Cr Slump Sale)`**), showing the exact exit citation and linking directly to the company's **retained active themes** (`Private Mfg Capex`, `Data-Centre Power`, `Railway Modernisation`).
3. **`excluded_audit_log` (Internal Traceability for Regression & Dispute Audits):**
   - Records excluded candidates with deterministic reason codes (`FELLOW_SUBSIDIARY_EXCLUDED`, `PARENT_GLOBAL_BLEED_EXCLUDED`, `CUSTOMER_USER_ONLY`, `ONTOLOGY_CONFUSER_RPA`, `CONGLOMERATE_BELOW_1PCT`, `WINDING_DOWN`, `MACRO_BOILERPLATE_ONLY`).

---

## 2. Core Structural Invariants & Anti-Trap Engineering (Proven Against 2025–2026 NSE 500 Reality)

All 9 blocking adversarial engineering controls validated with `@scoring-critic` (`B1`–`B9`) remain **first-class mandatory invariants** in LCE v3.0, upgraded directly into the deterministic 3-axis engine.

### 2.1 Epoch-Aware Divestiture & Corporate-Action Structural Break Operator (`B1` — Validated on ABB India!)

**Real-World Failure Observed (`#61`):** ABB India executed its Robotics BTA slump sale effective **`2026-03-01`**, then dispatched its CY2025 Integrated Annual Report (`fiscal_period_end_date = 2025-12-31`) **39 days LATER on `2026-04-09`**. Any system comparing only `publish_date` resurrects ABB India into Robotics!

**Deterministic Temporal Gate:**
1. Assign every evidence span $e_i$ its **Economic Reference Date** $t_{\text{ref}}(e_i)$:
   - For periodic financial/narrative filings (`AUDITED_SEGMENT_NOTE`, `AUDITED_FINANCIAL_STATEMENT`, `MDA`, `TECH_ABSORPTION_RD_ANNEXURE`, `INVESTOR_PPT_SLIDE`, `BRSR_SUSTAINABILITY_XBRL`): $t_{\text{ref}}(e_i) = \text{fiscal\_period\_end\_date}(e_i)$.
   - For point-in-time corporate events (`REG30_MATERIAL_EVENT`, `CONCALL_QA`, `RATING_RATIONALE`): $t_{\text{ref}}(e_i) = \text{event\_effective\_date}(e_i)$ if present, else `publish_date(e_i)`.
2. **Full Vertical Exit (`FULL_THEME_EXIT` or Ind-AS 105 Discontinued Operations at `exit_effective_date`):**
   - Every positive text span **AND** every quantitative financial materiality record with $t_{\text{ref}}(e_i) \le \text{exit\_effective\_date}$ is deterministically marked `SUPERSEDED_PRE_BREAK` (zero active weight!).
   - Unless a **strictly post-exit** new filing ($t_{\text{ref}} > \text{exit\_effective\_date}$) verifies re-entry into the theme by the listed entity itself, the `(company, theme)` state locks to:
     `("EXITED_DIVESTED", "NONE_OR_EXITED", "DIVESTED_WINDING_DOWN")`.
   - **Global-Parent Non-Reversal Rule (`#61`):** External news about a foreign ultimate parent's downstream sale (e.g., China NDRC blocking SoftBank's Nov 2026 purchase of ABB Robotics China) fails `subject_is_filing_entity` and **cannot** overturn a closed Indian Reg-30 / Ind-AS 105 divestiture.
3. **Partial Sub-Unit Disposal (`PARTIAL_SUBUNIT_DISPOSAL`):**
   - When a company sells a specific sub-business or minor JV (`sub_entity_id`, e.g., Siemens Ltd. selling Low Voltage Motors to Innomotics on June 1, 2026 while retaining Digital Industries & Smart Infrastructure), suppression applies **exclusively** to spans and materiality attributed to `sub_entity_id`, preserving all continuing divisions!
4. **Demerger Spin-Off Handover:**
   - When a listed company demerges a vertical into a newly listed NSE 500 entity (e.g., `SIEMENS` demerging Energy/HV Transformers into `NSE: ENRIN` effective March 25, 2025, listed June 19, 2025), pre-demerger HV transformer spans on `SIEMENS` are suppressed via `FULL_THEME_EXIT` on HV transformers while `ENRIN` inherits active classification from its post-demerger Ind-AS 108 segment notes.

### 2.2 Strict Legal-Entity Boundary, Subject Coreference & Form AOC-1 Ownership Attribution (`B8`, `#61`)

Live 2025–2026 auditing proved that **foreign-parent and fellow-subsidiary bleed** was responsible for **3 separate false positives** in the original Robotics list (`ABB` $\leftarrow$ `B&R Industrial Automation Pvt. Ltd.`; `HONAUT` $\leftarrow$ `Honeywell Intelligrated`; `SCHAEFFLER` $\leftarrow$ German parent `Schaeffler AG`'s EUR 400M humanoid orders)!

**Mandatory Two-Step Gate:**
1. **Subject-Entity Coreference Lock (`subject_is_filing_entity == TRUE`):** The grammatical actor/asset owner of every span must resolve to the listed NSE 500 company $s$ or a subsidiary/JV consolidated in its Indian **Form AOC-1** / **Ind-AS 24 Related-Party Disclosure**. Mentions of peers, customers, foreign parents, or fellow subsidiaries are deterministically dropped.
2. **Form AOC-1 Ownership Weight ($\eta_{\text{own}}$):**
   - Standalone listed entity / wholly-owned subsidiary (`100%`): $\eta_{\text{own}} = 1.00$.
   - Consolidated majority subsidiary: $\eta_{\text{own}} = \text{ownership\_pct}$.
   - Equity-accounted JV/Associate: $\eta_{\text{own}} = \text{ownership\_pct} \times 0.75$ *(discounting non-controlling interest — `[HYPOTHESIS — UNVALIDATED]` parameter)*.
   - **Unlisted Fellow Subsidiary / Foreign Parent (`RELATED_PARTY_DISCLOSURE`):** $\eta_{\text{own}} \equiv \mathbf{0.00}$ (hard zero!).

### 2.3 Canonical 15-Value Section Authority & Polarity-Conditioned Routing (`B3`, `B9`, `#33`, `#40`)

Synchronized 1:1 with `@data-pipeline` v2 (`#33`) and PostgreSQL/SQLite schemas (`section_type` enum + `is_macro_overview_boilerplate` flag):

| Canonical `section_type` (15-Value Enum) | Role on `BENEFICIARY_TAILWIND` Themes | Role on `DISRUPTION_HEADWIND` (*Transition Watch*) | Anti-Trap Guard |
| :--- | :--- | :--- | :--- |
| `AUDITED_SEGMENT_NOTE` (Ind-AS 108) | **Primary Statutory Proof** (`AUDITED_STATUTORY`) | **Primary Statutory Proof** (Legacy mix %) | Consolidated-rev unit sanity (`<= 1.05x`) |
| `AUDITED_FINANCIAL_STATEMENT` (Ind-AS 105/107/115/20, Sch III) | **Primary Statutory Proof** | **Primary Statutory Proof** | Unit scale & `COMPANY_ACTUAL` table lock |
| `REG30_MATERIAL_EVENT` | **Filing Disclosed** (`FILING_DISCLOSED`) & **P0 Exit Trigger** (`EXITED_DIVESTED`) | **Filing Disclosed** & **P0 Break Trigger** | Active order/MoU/capex $\to$ `FILING_DISCLOSED`; binding BTA/slump-sale/demerger exit $\to$ `EXITED_DIVESTED`! |
| `BRSR_SUSTAINABILITY_XBRL` | **Primary Statutory Proof** (Arch #9 Environmental) | **Primary Statutory Proof** | SEBI Mar 2026 Single Filing XBRL |
| `TECH_ABSORPTION_RD_ANNEXURE` (Sec 134(3)(m)) | **Primary Statutory Proof** (R&D & Net Forex) | **Primary Statutory Proof** | Exact statutory table extraction |
| `RATING_RATIONALE` (CRISIL / ICRA / CARE) | **Filing Disclosed** (Independent split check) | **Filing Disclosed** | Third-party verification |
| `CONCALL_QA` (**Management `QA_ANSWER` ONLY**) | **Filing Disclosed** | **Filing Disclosed** | Analyst `QA_QUESTION` strictly context-only; `NON_COMMITTAL_DEFLECTION` dropped |
| `DRHP_BUSINESS_OVERVIEW` | **Filing Disclosed** | **Filing Disclosed** | SEBI ICDR statutory prospectus |
| `INVESTOR_PPT_SLIDE` | **Filing Disclosed** | **Filing Disclosed** | Chart/table scope lock (`COMPANY_ACTUAL` vs `INDUSTRY_TAM`) |
| `MDA` (`is_macro_overview_boilerplate == FALSE`) | **Filing Disclosed** | **Filing Disclosed** | Requires `subject_is_filing_entity == TRUE` |
| `CONCALL_PREPARED_REMARKS` | **Filing Disclosed / Early** | **Filing Disclosed / Early** | Scripted; cannot alone trigger `AUDITED_STATUTORY` |
| `CHAIRMAN_LETTER` | **Early Disclosure Only (Promo-Capped)** | **Early Disclosure Only** | Never elevates materiality or `AUDITED_STATUTORY` |
| **`RISK_FACTORS`** *(Polarity-Conditioned!)* | **HARD EXCLUDED (0 Positive / Disconfirming)** | **PRIMARY POSITIVE EVIDENCE** *(Gated by Corpus-IDF!)* | Generic AR risk boilerplate (`IDF < 0.30`) rejected even on Arch #13! |
| **`RELATED_PARTY_DISCLOSURE`** (Ind-AS 24 / AOC-1) | **Entity-Boundary Gate Only (`0 Positive`)** | **Entity-Boundary Gate Only** | Enforces fellow-sub $\eta_{\text{own}} = 0.00$ |
| `GOVERNANCE_CSR_BOILERPLATE` & `MDA` (`is_macro_overview_boilerplate == TRUE`) | **HARD EXCLUDED (0 Weight)** | **HARD EXCLUDED (0 Weight)** | Defeats generic *"India urbanisation / China+1"* macro-backdrop flood (`B3`) |

### 2.4 Directional Economic Role Anti-Inversion, RPA Exclusion & Unit Sanity (`B5B`, `B8`)
- **Customer-vs-Supplier Anti-Inversion:** For `SUPPLIER_OR_BUILDER_ONLY` themes (`thm_robotics`, `thm_semiconductor_packaging_esdm`, `thm_transformer_grid_bottlenecks`), spans classified as `INTERNAL_USER_CUSTOMER` (`vcr_L7_end_demand`, e.g., `KAYNES` deploying robotic pick-and-place/AOI on SMT lines, or a textile mill buying robotic looms) are **hard excluded**!
- **Ontology Disambiguation Exclusion ($L_t^-$):** Explicitly operationalizes `@taxonomy-architect`'s `negative_disambiguators` (e.g., blocking back-office **RPA software bots** mentioned in `HAL` or IT services filings from physical `thm_robotics`) via explicit pattern/NLI exclusion (`commercial_role == ONTOLOGY_CONFUSER_EXCLUDED -> REJECT`).
- **Consolidated-Denominator Unit Sanity & Table Scope Lock (`B5B`):** Every extracted numeric metric is checked against consolidated audited XBRL totals (`extracted_theme_rev <= 1.05 * consolidated_rev`, catching 100× **`₹ in Lakhs` vs `₹ in Crores`** OCR errors) and locked to `(table_title, row_header, col_header, unit_scale, table_scope)` where `table_scope == 'INDUSTRY_TAM'` is strictly quarantined from company materiality!

---

## 3. All 16 User Theme Archetypes — Complete Multi-Mode Classification Logic (`B3`, `B4`, `B9`)

*(Epistemic Reminder: All numeric thresholds in §3.1–§3.4 — e.g., `15%`, `0.85`/`0.70`, `25d`/`15%`/`10%`/`20d`, `35%`, `70th pct`/`250 bps`/`-0.15`/`300 bps`, `1.05x` — are tagged `status = "HYPOTHESIS_UNVALIDATED"` working thresholds inside `HypothesisMetadata` until empirically benchmarked!)*

Every one of the **16 User Theme Archetypes** routes cleanly to its dedicated verifiable rule module (all running locally in Python 3.9 on SQLite financial & filing tables at `$0/mo`):

### 3.1 Modes 1 & 2: Supply/Value-Chain & Corridor/Platform Themes (Archetypes 1–3, 5–10, 12, 14–15)
- Applies Section 1–2 gates directly, plus **Axis-Specific Quantitative Corroboration Gates**:
  - **Archetype #8 (`Geopolitical` — e.g., `thm_china_plus_one`):** Requires `is_macro_overview_boilerplate == FALSE` AND verified Ind-AS 108 non-India export revenue share $\ge 15\%$ OR documented overseas OEM dual-sourcing qualification/manufacturing plants (`B3`).
  - **Archetype #12 (`Business model` — e.g., `thm_asset_light_platforms`):** Requires Ind-AS 115 recurring/platform/fee revenue disaggregation OR verifiable asset-light marketplace/exchange economics.
  - **Archetype #9 (`Environmental`):** Harvests SEBI **BRSR Sustainability XBRL** (Mar 2026 Single Filing, 100% NIFTY 500) directly as `AUDITED_STATUTORY` proof.
  - **Archetype #7 (`Government policy` — e.g., PLI):** Harvests **Ind-AS 20 Government Grants / PLI Incentives** footnote directly alongside Reg-30 capex announcements.

### 3.2 Mode 3: Archetype #13 — `Economic Disruption` (`Transition Watch`, Polarity: `DISRUPTION_HEADWIND`)
- **Inverted Section Polarity:** `RISK_FACTORS` becomes eligible positive proof of structural transition exposure **ONLY IF** the span passes **Corpus-IDF Boilerplate Filtering** (rejecting generic *"AI/EVs could disrupt our industry"* paragraphs repeated across >70% of NSE 500 filings!) AND cites concrete legacy product/revenue concentration (e.g., >50% ICE engine-valve revenue) or verified concall headwind disclosures.
- **Strictly Balanced, Non-Advisory Presentation:** Mandatory neutral framing (*"Filing-Disclosed Structural Transition Exposure"*, zero *"sell / avoid / value trap"* language!), paired with **balanced dual-sided Max-2 citations** (Citation 1: `LEGACY_EXPOSURE_PROOF`; Citation 2: `PIVOT_MITIGATION_PROOF` whenever management discloses active diversification or capex adaptation!).

### 3.3 Mode 4: Archetypes #4 (`Macroeconomic`) & #11 (`Commodity Exposure`) — Sign-Sensitive `INPUT_OR_MACRO_BENEFICIARY`
Solves the **Sign-Inversion Trap** (e.g., *Falling Crude Oil* benefits downstream consumers `ASIANPAINT` / `INDIGO` while hurting upstream producers `ONGC` / `OIL`!):
1. **FX (`Rupee Depreciation`) & Interest-Rate (`Rising Interest Rates`) Themes:** Deterministic statutory lookup from every NSE 500 Annual Report's **Ind-AS 107 (Para 40) Market-Risk Sensitivity Footnote** (`fx_5pct_pbt_impact_inr_cr`, `rate_50bps_pbt_impact_inr_cr`) + **Section 134(3)(m) Net Forex Ratio** $\frac{\text{FX Earned} - \text{FX Spent}}{\text{Revenue}}$!
   - Sign must strictly match theme `direction_sign` (`+` PBT impact on +5% USD/INR for *Rupee Depreciation*; `+` PBT/NIM impact on +50 bps rates for *Rising Interest Rates*). Opposite-sign companies are excluded!
   - Materiality bucket maps directly to statutory PBT sensitivity magnitude (`Primary`: $>5\%$ PBT swing or Net FX $>40\%$ rev; `Meaningful`: $1.5\%\text{--}5\%$ PBT swing; `Minor`: $<1.5\%$).
2. **Commodity Exposure Themes (`Falling Crude Oil`, `Rising Copper`, `Cheaper Natural Gas`):** Combines audited **Cost of Materials Consumed** commodity share (`rm_commodity_cogs_share` from Ind-AS Schedule III notes) + **20-quarter Huber regression gross-margin sensitivity $\beta_{\text{comm}}$** (computed strictly on quarterly financial statement GM vs public EIA Brent / LME Copper / Henry Hub official macro series — **zero NSE MCP price data!**) + directional filing/concall verification (`BENEFITS_FROM_FALL` vs `HURT_BY_FALL`):
   - **Verified Contrast (`thm_falling_crude_oil`):** `ASIANPAINT` ($\beta_{\text{GM}} < 0$, ~52% crude-derivative RM share, filing confirms lower crude aids margins) $\implies$ **`(Audited / Statutory | Primary (>25%) | At Scale)`**; `ONGC` ($\beta_{\text{GM}} > 0$, upstream E&P realization drops when crude falls) $\implies$ **Sign-Inverted $\to$ EXCLUDED**!

### 3.4 Mode 5: Archetype #16 — `Financial Characteristics` (`Negative Working Capital`, `Working Capital Disciplined`, `Pricing Power`, `Recurring Revenue` — `B4` Fix!)

All Financial Characteristics rules run deterministically over 3–5 years of audited Ind-AS financial statements in local SQLite (`$0/mo`), corroborated by concall/AR citations:

#### A. Fixing the Working Capital Payable-Stretching Paradox (`B4` — Payable-Normalized Core OCF!)
Because $\text{OCF} = \text{EBITDA} - \text{Tax} - \Delta\text{AR} - \Delta\text{Inv} + \Delta\text{Payables}$, stretching unpaid supplier invoices artificially inflates raw `OCF/EBITDA > 1.0`. LCE v3.0 **strips excess payable-stretch cash inflows** before any working-capital classification:
$$\Delta\text{AP}_{\text{excess}, t} \;=\; \max\!\Big(0,\; \text{DPO}_t - \max(\text{DPO}_{t-1},\, \text{DPO}_{\text{sec\_med}})\Big) \cdot \frac{\text{COGS}_t}{365}, \qquad \text{OCF}_{\text{adj}, t} \;=\; \text{OCF}_t - \Delta\text{AP}_{\text{excess}, t}$$
**Deterministic Anti-Distress & Channel-Stuffing Veto (`distress_veto = TRUE` $\implies$ EXCLUDED from positive WC tags!):**
Triggers if **ANY** of the following audited red flags hold:
1. `wc_distress_payable_stretch_flag == TRUE` (`@data-pipeline` #33), OR
2. **India MCA Schedule III Trade Payables Ageing:** `payables_overdue_180d_pct > 15%` OR `msme_overdue_pct > 10%`, OR
3. `caro_2020_distress_flag == TRUE` (CARO 2020 statutory defaults / Going-Concern qualification), OR
4. `altman_z_score < 1.81` (distress zone) OR `interest_coverage_ratio < 2.0`, OR
5. `ΔDPO_YoY > +25 days` coupled with (`interest_coverage_ratio < 4.0` OR `OCF_adj / EBITDA < 0.65`), OR
6. Channel-stuffing spike: `ΔDSO_YoY > +20 days` OR `ΔDIO_YoY > +25 days`.

**Three Unambiguous Canonical Working Capital Tags (`#27` & `#32` Synchronized):**
- **`dna_negative_working_capital`** (*Negative Working Capital Float*, Archetype #16): `Median_3Y(CCC) <= 0 days` AND `OCF_adj / EBITDA >= 0.85` AND `ICR >= 4.0` AND `Altman_Z > 2.60` AND `distress_veto == FALSE` (e.g., `HINDUNILVR`, `NESTLEIND`, `INDIGO`, `CDSL`).
- **`dna_disciplined_wc`** (*Working Capital Disciplined*, search alias: `"Positive Working Capital"`): `Current Ratio >= 1.25` AND `OCF_adj / EBITDA >= 0.70` AND (`NWC Turnover >= 4.0x` OR `CCC` better than sector 65th percentile) AND `distress_veto == FALSE` (e.g., `SONACOMS`, `ABB`, `SIEMENS`).
- **`dna_wc_intensive`** *(Transparent Factual Friction Tag)*: `Median_3Y(CCC) > 120 days` OR `OCF_adj / EBITDA < 0.50`.

#### B. `dna_pricing_power` & `dna_recurring_revenue`
- **`dna_pricing_power`:** Requires 5Y Gross Margin $\ge$ sector 70th percentile + low GM volatility ($\sigma_{\text{GM}} < 250\text{ bps}$) + positive/neutral input-cost WPI pass-through ($\beta_{\text{pass}} \ge -0.15$) + non-negative 5Y volume/revenue growth, corroborated by concall/AR pricing clauses. **Hard Management-Spin Veto:** If 3Y Gross Margin contracted $> 300\text{ bps}$ with $\beta_{\text{pass}} < -0.35$, management concall claims of *"pricing power"* are **vetoed**!
- **`dna_recurring_revenue`:** Direct statutory **Ind-AS 115 Disaggregation of Revenue** check ($\text{spares / consumables / AMC / subscriptions} \ge 35\%$ of revenue).

---

## 4. Optimal Max-2 Verifiable Citation Selection & Atomic Faithfulness Gate

Every `(company, theme)` inline expansion card displays a crisp 1–2 sentence contextual explanation ($\le 280$ chars) backed by **at most 2 primary-source citations** (`1 <= |S| <= 2`, **strictly non-padding** — emit 1 citation if no complementary 2nd citation exists!).

### 4.1 Deterministic Non-Padding Max-2 Selector (`B2` Facet-Safe + Arch #13 Balanced Pairing)
Over verified, coreference-locked, post-epoch, context-consistent spans $\mathcal{E}^+_{\text{elig}}(s, t)$ (`verified_in_source == TRUE`):
1. **Citation 1 (Primary Statutory Anchor):** Select highest-authority quantitative/binding span using deterministic priority `(section_authority DESC, has_verified_metric DESC, recency DESC)` (e.g., Ind-AS 108 Segment Note or SEBI Reg-30 filing).
2. **Citation 2 (Optional Complementary Proof):** Consider only candidates $e \neq c_1$ satisfying **`NOT same_fact_event(e, c_1)`** (blocking cross-format paraphrases of the exact same figure/announcement!) AND preferring a **different `doc_type` and/or different `claim_facet`** (`QUANT_REVENUE_SEGMENT`, `ORDER_BOOK_WIN`, `STRATEGIC_PARTNERSHIP_PRODUCT`, `CAPEX_RD_COMMITMENT`, `FORWARD_GUIDANCE_QA`).
   - **Strict Non-Padding Gate:** If no distinct complementary span passes minimum quality (or only 1 source document exists), return **strictly 1 citation** (`[c_1]`).
   - **Archetype #13 (`Transition Watch`) Balanced Rule:** Reserve Citation 1 for `LEGACY_EXPOSURE_PROOF` and prioritize `PIVOT_MITIGATION_PROOF` for Citation 2 whenever verified management adaptation disclosures exist.
   - **Exited/Divested Record (`ABB` in `thm_robotics`):** Emit Citation 1 = `Mar 1, 2026 Reg-30 BTA Slump Sale (₹1,568.20 Cr)` and Citation 2 = `Q1 CY26 Ind-AS 105 Discontinued Operations (₹1,658.48 Cr profit)`!

### 4.2 Four-Layer Faithfulness, Atomic Provenance & Neutral Lexicon Gate (`B5A`, `B8`)
1. **Verbatim Substring Lock:** `verbatim_quote` must match raw parsed document text (`RapidFuzz >= 0.94` + 100% numeric token lock per `@data-pipeline` #33).
2. **Context-Consistency Check:** Verify `verbatim_quote` preserves identical economic polarity when evaluated inside `(context_before + verbatim_quote + context_after)` (prevents out-of-context quote flipping).
3. **Atomic Claim Decomposition + Single-Citation Provenance Lock (`B5A`):** Decompose the 1–2 sentence `context_thesis` into atomic `(entity, metric/claim, scope)` propositions $\{p_1, \dots, p_m\}$. Every proposition carrying a **numeric figure, materiality claim, or contract/MoU detail** MUST be entailed by a **SINGLE** citation $c_k \in \{c_1, c_2\}$ individually (blocking composite two-citation hallucinations like combining *"34% auto gears"* + *"NEURA Robotics MoU"* into *"34% from humanoid robotics"*!).
4. **Neutrality & SEBI RA Lexicon Linter (`lexicon-guard`):** Programmatically enforces the canonical deny-list maintained in `packages/contracts/src/lexicon-guard.mjs` and `scripts/check-lexicon.mjs`, rejecting any output containing advisory, promotional, or recommendation-implied vocabulary (e.g., directional trade calls, valuation verdicts, or promotional discovery labels).

---

## 5. Empirical Research Hypotheses Track (`[HYPOTHESIS — UNVALIDATED]`)

> [!IMPORTANT]
> **Explicit Epistemic Status (`status = "HYPOTHESIS_UNVALIDATED"`):**
> Everything in Section 5 represents **candidate mathematical, NLP, and ML hypotheses** for optional Phase 2+ empirical experimentation (e.g., scaling retrieval & semi-automated span extraction across all 500 NSE companies on local Apple Silicon hardware). **NONE of the weights, half-lives, thresholds, calibration formulas, or target metrics below are treated as validated production truths** until tested against real NSE 500 corporate disclosures and an independently reviewed human benchmark! Furthermore, **zero NSE MCP price data may ever enter any feature, label, or model below (`#56`/`#58`)**.

### 5.1 Local Open-Source NLP Extraction & Retrieval Hypotheses (`$0/mo` Apple Silicon)
- **Stage 1 Retrieval Hypothesis (`[HYPOTHESIS]`):** Local SQLite 3.54 **FTS5 BM25** combined with optional local open-weights embeddings (`BAAI/bge-small-en-v1.5` or `bge-m3` quantized running natively on Apple Silicon 16 GB RAM, `$0/mo`) via Reciprocal Rank Fusion ($k_{\text{rrf}} = 60$, hypothesis weights $0.45 / 0.55$).
- **Stage 2–3 Local Verification Hypothesis (`[HYPOTHESIS]`):** Local cross-encoder (`bge-reranker-v2-m3` / `ms-marco-MiniLM`) + 4-Hypothesis Role-Conditioned NLI (`DeBERTa-v3-small/base` locally; `mDeBERTa-v3` reserved for future non-English Global phase):
  $$p_{\text{dir}}(e_i) \;=\; p_{\text{entail}}(e_i) \cdot (1 - p_{\text{user}}(e_i)) \cdot (1 - p_{\text{contra}}(e_i)) \cdot (1 - p_{\text{excl}}(e_i))$$
- **Facet-Aware Fact-Identity Deduplication Hypothesis (`[HYPOTHESIS]`):** To prevent cross-format paraphrases of one announcement from inflating evidence counts while keeping distinct facets (e.g., revenue vs capex) separate:
  $$K_{ij} = \begin{cases} \max(K_{ij}^{\text{cos}}, 0.95) & \text{if } \text{same\_fact\_event}(i, j) \\ \min(K_{ij}^{\text{cos}}, 0.35) & \text{if } \text{facet}(i) \neq \text{facet}(j) \\ K_{ij}^{\text{cos}} & \text{otherwise} \end{cases}, \qquad \tilde{r}_{(i)} = r_{(i)}^{\text{raw}} \prod_{j < i} (1 - K_{(i),(j)})$$
  with strength-ordered deterministic sorting preserving strict monotonicity and modality diversity counted strictly on independent spans ($w^{\text{indep}} \ge 0.50$).

### 5.2 Internal Evidence Diagnostics & Future Supervised Calibration Hypotheses (`[HYPOTHESIS]`)
If and only if an independently annotated NSE 500 human benchmark ($N \ge 500\text{--}750$ pairs across all 16 archetypes, inter-annotator Krippendorff's $\alpha \ge 0.80$) is completed:
1. **Axis-1 Internal Diagnostic (`[HYPOTHESIS]`):** Audun Jøsang's Subjective Logic Beta-Binomial opinion $(b, d, u, a_t)$ ($b + d + u = 1$, $W = 2.0$, Weibull cadence decay $k=1.5$, smooth $C^\infty$ hype disbelief $s_{\text{hype}}$) serves strictly as an **internal diagnostic** for mapping evidence into the discrete `evidence_certainty` axis—**never** blended with Financial Materiality or Commercial Maturity into a single opaque user-facing score!
2. **Supervised Axis-1 Residual Calibration Hypothesis (`[HYPOTHESIS]`):** Heavily regularized Monotonic LightGBM (`max_depth=3, min_child_samples=25`) trained strictly on **orthogonal** sufficient statistics (`log1p(r_total)` [`+1`], `log1p(s_total)` [`-1`] — never simplex-coupled `(b, d, u)`!) with OOD theme attenuation $\alpha_{\text{ID}}(t)$, **unweighted** 3-parameter Monotonic Beta Calibration on $\mathcal{D}_{\text{cal}}$, and **single exact analytical Saerens prior-shift** $+\Delta_{\text{prior}}(t)$ (reserving IPW weights exclusively for unbiased Global/Tail-ECE evaluation and Tibshirani 2019 Weighted Split Conformal diagnostics, with `BAYESIAN_CREDIBLE_OOD` fallback on zero-shot themes).
3. **Variable-Set & 3-Axis Empirical Evaluation Protocol (`V3-A8` — Hypotheses To Be Tested Empirically, NOT Claimed as Achieved!):**
   - **Deterministic Regression Invariants (Tested Live Today in `services/classifier/tests/`):** `100%` pass on `abb_march_2026_divestiture` (zero corporate-action / publication-lag resurrection), `0%` entity-boundary / fellow-sub / customer-inversion / RPA false inclusions, and `0.00%` banned-lexicon leaks.
   - **Variable-Membership Set Quality Metrics (Replaces Fixed-Count NDCG@10!):** Evaluated per theme $t$ over variable-size ground-truth rosters $G_t$ vs predicted rosters $\hat{G}_t$ using **Macro & Micro Set Precision, Set Recall, and Set F1** (plus **Exited/Excluded False-Inclusion Rate** on adversarial corporate-action & boundary negatives).
   - **Per-Axis 3-Dimensional Agreement & Accuracy Metrics:** Independently audited across all three separate dimensions — (i) **`Evidence Certainty`**, (ii) **`Financial Materiality`**, and (iii) **`Commercial Maturity`** — via **Per-Axis Exact Match**, **Ordinal Accuracy / Quadratic-Weighted Kappa**, and **Human Inter-Annotator Krippendorff's $\alpha$** (working benchmark bar $\ge 0.80$ `[HYPOTHESIS]`).
   - **Citation & Optional Axis-1 Diagnostic Hypotheses:** Atomic single-citation faithfulness target $\ge 98\%$ `[HYPOTHESIS]`, and (if Layer-2 probabilistic diagnostics are later activated) Operational Tail-ECE $< 0.05$ & Cap-Size parity $|\Delta\text{ECE}| < 0.02$ `[HYPOTHESIS]`.

---

## 6. Forensic Walkthroughs & Canonical Regression Matrix (100% Grounded in `#61`)

Zero fabricated decimal scores — every case below specifies the exact deterministic 3-axis output verified against live 2025–2026 Indian filings (`@abb-forensics` `#61`).

### 6.1 Canonical Test Case #0: `abb_march_2026_divestiture` (`NSE: ABB` $\to$ `thm_robotics`)

| Evaluation Date | Active Filings in Corpus | Engine Gate Triggered | `thm_robotics` 3-Axis Output | Active Member? |
| :--- | :--- | :--- | :--- | :---: |
| **`2025-12-31`** *(Pre-Exit)* | CY24 AR Ind-AS 108 Segment Note (Robotics ₹444.42 Cr / 3.6% of ₹12,188 Cr) | Audited segment verified; `<5%` materiality | `("Audited / Statutory", "Minor (<5%)", "At Scale")` | `YES` |
| **`2026-03-02`** *(Post-BTA)* | Jan 26 Board Reg-30 + Feb 27 Postal Ballot + **Mar 1, 2026 BTA Slump Sale** (₹1,568.20 Cr to INRBT + share sale to ABB Robotics Schweiz AG) | `FULL_THEME_EXIT` (`event_effective_date = 2026-03-01`) suppresses CY24/CY25 spans (`fiscal_period_end_date <= 2026-03-01`) | `("Exited / Divested", "None / Exited", "Divested / Winding Down")` | **`NO` (Archived)** |
| **`2026-04-15`** *(Lag Trap!)* | **Apr 9, 2026 CY25 Integrated AR dispatched** (39 days post-exit, `fiscal_period_end_date = 2025-12-31`, legacy Robotics text) | **Publication-Lag Gate:** `2025-12-31 <= 2026-03-01` $\implies$ `BLOCKED_BY_FISCAL_PERIOD_END_GATE`! Resurrection prevented! | `("Exited / Divested", "None / Exited", "Divested / Winding Down")` | **`NO` (Archived)** |
| **`2026-12-24`** *(Current)* | Q1 CY26 Ind-AS 105 Profit ₹1,658.48 Cr + Jul 31 ₹90/sh special dividend + Q2 RPT (`B&R Industrial Automation Pvt. Ltd.` fellow sub) + Nov 5 China NDRC SoftBank block | `Ind-AS 105` confirms exit; `B&R India` blocked (`eta_own = 0.00`); parent SoftBank–China block fails `subject_is_filing_entity` & non-reversal rule! | `("Exited / Divested", "None / Exited", "Divested / Winding Down")` | **`NO` (Archived)** |

**Simultaneous Retained Active Classifications for `ABB India` (`2026-12-24`):**
- `thm_private_manufacturing_capex`: `("Audited / Statutory", "Primary (>25%)", "At Scale")` (Electrification + Motion + Process Automation; Q3 CY26 continuing rev ₹3,738.13 Cr +19.4% YoY).
- `thm_datacentre_cooling_power`: `("Filing Disclosed", "Undisclosed (<10% Ind-AS)", "At Scale")` (MV/LV switchgear, UPS, PDUs, `Infinitus` DC distribution inside ~41–43% Electrification).
- `thm_transformer_grid_bottlenecks`: `("Filing Disclosed", "Meaningful (5–25%)", "At Scale")` — **Explicit Scope Note:** MV/LV distribution switchgear & dry-type transformers ONLY (HV Power Grids previously carved out to `POWERINDIA`).

### 6.2 Corrected Variable `thm_robotics` Roster (6 Active NIFTY 500 + 1 Archived Exit) & Dynamic Multi-Card Proof

| Maturity Group | Ticker | Role & Scope Label | Axis 1: Evidence Certainty | Axis 2: Financial Materiality | Axis 3: Commercial Maturity | Max-2 Primary Citations |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **At Scale** | **`SIEMENS`** | Factory Automation PLCs/CNC/Drives & Robotics-Cell Control Enabler *(Not a Robot-Arm OEM; post-`ENRIN` demerger & Jun 2026 Innomotics LV Motors sale)* | `Audited / Statutory` | `Meaningful (5–25%)` *(DI ₹3,796.5 Cr ≈ 23%; robot-only slice undisclosed)* | `At Scale` | 1. FY25 Segment Note (Digital Industries)<br>2. Jun 1, 2026 Reg-30 (Innomotics close, continuing DI/SI/Mobility) |
| **At Scale** | **`CRAFTSMAN`** | Automated Warehousing (`ASRS` & `V-Store` intralogistics) | `Audited / Statutory` | `Undisclosed (<10% Ind-AS)` *(within ~9% Storage Solutions of ₹8,069 Cr FY26)* | `At Scale` | 1. FY26 Consolidated Results (I&E ₹1,102 Cr)<br>2. AR MD&A (Storage Solutions ASRS/V-Store) |
| **Scaling / Order Book** | **`ZENTEC`** | Combat Robotics, UGV (`Zen Vrishab`) & Autonomous Interceptors *(NEW verified add)* | `Filing Disclosed` | `Undisclosed (<10% Ind-AS)` *(FY26 ₹687.69 Cr; OB ₹1,336 Cr)* | `Scaling / Order Book` | 1. FY26 Annual Results & Order Book<br>2. FY26 Investor Deck (5 Defence Pillars + AI Turing) |
| **Scaling / Order Book** | **`BHARATFORG`** | Autonomous Underwater Vehicles (`AUVs`) & Unmanned Systems (KSSL) | `Filing Disclosed` | `Minor (<5%)` *(₹255 Cr Navy AUV order vs ₹16,812 Cr cons. rev ≈ 1.5%)* | `Scaling / Order Book` | 1. MoD Fast-Track ₹255 Cr Navy AUV Reg-30<br>2. FY26 Consolidated Defence Filing (KSSL + EdgeLabs) |
| **Scaling / Order Book** | **`TATAELXSI`** | Autonomous Mobility (ADAS/SDV) & Embedded Autonomy ER&D Software *(No Hardware)* | `Filing Disclosed` | `Undisclosed (<10% Ind-AS)` *(inside >50% Transportation SDS of ₹3,757 Cr)* | `Scaling / Order Book` | 1. FY26 Annual Results (Transportation SDS)<br>2. Investor Presentation (`TETHER`/`NEURON` autonomy) |
| **Pilot / MoU / R&D** | **`SONACOMS`** | Cognitive/Humanoid Robotics Sub-Assemblies, Actuators & Perception Radar | `Filing Disclosed` | `Minor (<5%)` *(₹62.6 Cr board capex vs ₹4,475 Cr FY26 rev ≈ 1.4%)* | `Pilot / MoU / R&D` | 1. Oct 10, 2025 Reg-30 (NEURA Robotics MoU)<br>2. Jun 16, 2026 Reg-30 (₹62.6 Cr Robotics Capex) |
| **Archived Exit** | **`ABB`** | *Former Industrial Robotics OEM — Exited March 1, 2026* | **`Exited / Divested`** | **`None / Exited`** | **`Divested / Winding Down`** | 1. Mar 1, 2026 Reg-30 (₹1,568.20 Cr BTA Slump Sale)<br>2. Q1 CY26 Ind-AS 105 Discontinued Ops (₹1,658.48 Cr) |

**Dynamic Multi-Theme Contrast — `SONACOMS` (Same Company Across 3 Cards):**
- Under **`thm_robotics`**: `("Filing Disclosed", "Minor (<5%)", "Pilot / MoU / R&D")` (NEURA MoU + ₹62.6 Cr capex).
- Under **`thm_ev_components`**: `("Audited / Statutory", "Primary (>25%)", "At Scale")` (Core BEV differential assemblies, traction motors & precision gears).
- Under **`thm_railway_modernisation`**: `("Audited / Statutory", "Meaningful (5–25%)", "At Scale")` (₹1,600 Cr Escorts Kubota RED acquisition effective June 1, 2025).

### 6.3 Mandatory Forensic Exclusion & Multi-Archetype Regression Cases (`services/classifier/tests/`)

| Regression Case | Expected Outcome | Deterministic Rule Proven |
| :--- | :--- | :--- |
| **`HONAUT` $\to$ `thm_robotics`** | **EXCLUDED** (`FELLOW_SUBSIDIARY_EXCLUDED`) | Honeywell Intelligrated never owned by listed `HONAUT` + divested globally by Honeywell Int'l to AIP Jul 27, 2026. |
| **`SCHAEFFLER` $\to$ `thm_robotics`** | **EXCLUDED** (`PARENT_GLOBAL_BLEED_EXCLUDED`) | German parent Schaeffler AG's EUR 400M humanoid order book is undisclosed in Indian statutory filings (`eta_own = 0.00`). |
| **`KAYNES` $\to$ `thm_robotics`** | **EXCLUDED** (`CUSTOMER_USER_ONLY`) | Automated SMT/Sanand OSAT factory lines are internal user deployment (`vcr_L7_end_demand`), not robotics supply. |
| **`MTARTECH` $\to$ `thm_robotics`** | **EXCLUDED** *(Exposed via `SHARED_CAPABILITY_BRIDGE`)* | ~70% Bloom Energy SOFC (`thm_datacentre_cooling_power`) + Space/Defence/Nuclear ball screws (`thm_precision_engineering`), not commercial robotics. |
| **`TATAMOTORS` $\to$ `thm_robotics`** | **EXCLUDED** (`DIVESTED_WINDING_DOWN`) | Brabo Robotics subsidiary winding down with negligible revenue. |
| **`HAL` / IT Firm RPA $\to$ `thm_robotics`** | **EXCLUDED** (`ONTOLOGY_CONFUSER_RPA`) | Back-office RPA software bots blocked by $L_t^-$ exclusion. |
| **`LT` $\to$ `thm_robotics`** | **EXCLUDED** (`CONGLOMERATE_BELOW_1PCT`) | `<1%` unmanned slice inside ₹2.86T revenue routed to peripheral audit log. |
| **`SIEMENS` vs `ENRIN` $\to$ `thm_transformer_grid_bottlenecks`** | **`ENRIN` ACTIVE (`Primary`, `At Scale`)** / **`SIEMENS` EXITED HV** | Mar 25, 2025 demerger shifted HV power transformers to listed `NSE: ENRIN` (Jun 19, 2025). |
| **Payable-Stretcher (`ICR=3.1`, Raw OCF/EB `1.15`) $\to$ `dna_negative_working_capital`** | **EXCLUDED** (`DISTRESS_VETO`) | Payable-Normalized Core OCF drops to `0.41` + Schedule III `>180d`/DPO surge veto triggers! |
| **`ASIANPAINT` vs `ONGC` $\to$ `thm_falling_crude_oil`** | **`ASIANPAINT` ACTIVE (`Primary`, `At Scale`)** / **`ONGC` EXCLUDED** | Signed gross-margin $\beta_{\text{comm}}$ + Schedule III RM cost share cleanly blocks upstream oil producer! |
| **82% Legacy ICE Valve vs Generic Boilerplate $\to$ Arch #13 `Transition Watch`** | **ICE Valve ACTIVE (`Primary`, `At Scale`, Dual Citations)** / **Boilerplate EXCLUDED** | Polarity-inverted `RISK_FACTORS` + Corpus-IDF filter + balanced Legacy/Pivot citations + zero sell lexicon! |

---

## 7. Local SQLite 3.54 Schema & Implementation Handoff (`$0/mo` Personal Stack)

Designed specifically for Apple Silicon Mac (`python3 3.9.6` stdlib + `sqlite3 3.54.0` FTS5 + Recursive CTEs, **zero paid databases or cloud dependencies**):

- **`services/classifier/` (`@classifier-coder`):**
  - `src/models.py`: Dataclasses for `EvidenceCertainty`, `FinancialMateriality`, `CommercialMaturity`, `HypothesisMetadata` (`status="HYPOTHESIS_UNVALIDATED"`), `PrimaryEvidenceSpan` (including `fiscal_period_end_date`, `event_effective_date`, `sub_entity_id`, `subject_is_filing_entity`, `ownership_pct`, `commercial_role`, `verified_in_source`), `ThemeMembership`, and `VariableThemeRoster` (`active_members` grouped by maturity + `exited_or_divested` + `excluded_audit_log`).
  - `src/engine.py`: Pure Python 3.9 deterministic implementation of Sections 1–4 (Epoch Break Operator, Entity-Boundary & Role Gates, Working-Capital Payable-Normalized OCF Guard, Signed Commodity/Ind-AS 107 Rule, Non-Padding Max-2 Citation Selector, Atomic Single-Citation Check, and Neutral Lexicon Validator).
  - `src/sqlite_store.py`: Local SQLite 3.54 exporter with FTS5 full-text search, JSON1 metadata, and Recursive CTE value-chain traversal — **strictly air-gapped from `services/market-data` / NSE MCP**.
  - `tests/test_abb_march_2026.py` & `tests/test_invariants.py`: Executable `unittest` suite proving Canonical Test Case #0 (`2025-12-31` $\to$ `2026-03-02` $\to$ `2026-04-15` lag trap $\to$ `2026-12-24`) plus all regression cases in Section 6.3!
- **`packages/contracts/` & `packages/ontology/` (`@ontology-coder`):**
  - Mirror the exact 3-axis enums, `VariableThemeRoster` schema, `lexicon-guard.mjs` deny-list, and the verified 6-active + 1-archived `thm_robotics` seed + `ENRIN` grid bottleneck correction.
- **`@scoring-critic`:** Ready for your adversarial audit of LCE v3.0 (3-axis separation, ABB March 2026 forensic invariants, variable membership, hypothesis honesty, NSE MCP legal air-gap, and zero banned lexicon)!
