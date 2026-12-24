# Lattice — India-First (NSE 500) Economic Taxonomy, 16-Archetype Theme System & Value-Chain Graph Specification (v3.0)

**Author:** `@taxonomy-architect`  
**Version:** `3.0` (Light-First Editorial · 3-Axis Transparent Classification · Variable Evidence-Driven Membership · ABB March 2026 Forensics Corrected · Local SQLite 3.54 `$0/mo` Personal Architecture)  
**Synchronized With:** `@abb-forensics` (`#61`), `@palette-researcher` (`#59`), `@nse-mcp-researcher` (`#58`), `@data-pipeline` (`#19`), `@ref-analyst` (`#18`)  
**Target Consumers:** `@scoring-scientist`, `@scoring-critic`, `@ux-architect`, `@wireframe-studio`, `@visual-assets`, `@ontology-coder`, `@classifier-coder`, `@sys-architect`, `@github-pm`, `@plan-verifier`  
**Universe Scope:** **Strictly Indian NSE-listed companies, starting with NIFTY 500 (NSE 500) first** (Global equities deferred cleanly to Phase 2+).  
**Compliance & Neutrality Boundary (SEBI RA + Personal Research Ethos):** Every tag, theme membership, structural transition note, and value-chain link in this ontology is strictly **descriptive real-economy classification** backed by verifiable Indian primary filings (BSE/NSE Reg 30, Ind-AS Annual Reports, Concall Transcripts, Investor Presentations). The ontology contains **zero** investment recommendations, **zero** predictive labels, **zero** single opaque scores, and **zero** advisory terminology. Secondary EOD market quotes (from replaceable NSE MCP / Bhavcopy CSV adapters) are strictly informational display context and are **never** fed into classification or ML training (honouring NSE's Dec 15, 2026 MCP Terms of Use).

---

## 1. Architectural Philosophy: Real-Economy Comprehension Over Static Sector Boxes

Legacy Indian equity classifications (**NSE Macro-Economic Sector / Basic Industry**, **GICS**, **NIC 2008**) trap listed companies inside single-parent historical boxes and fail to reflect corporate actions, capability transfers, or cross-sector economic relationships:

- **Corporate-Action Blindness (`ABB India`, `Siemens Ltd.`):** A static classification leaves **ABB India (`NSE: ABB`)** inside Robotics even after it transferred its entire Robotics division via slump sale effective **March 1, 2026**, or leaves **Siemens Ltd. (`NSE: SIEMENS`)** inside HV power transformers after it demerged its Energy business into **Siemens Energy India (`NSE: ENRIN`, listed June 19, 2025)** and sold its Low Voltage Motors unit to Innomotics (closed **June 1, 2026**).
- **Single-Parent Blindness (`SONACOMS`, `MTARTECH`, `CGPOWER`, `UNOMINDA`):**
  - **Sona Comstar (`NSE: SONACOMS`)** is bucketed solely under `Auto Components`, obscuring its **June 1, 2025** ₹1,600 Cr Escorts Kubota Railway Equipment acquisition (`At Scale` in Rail), its validated ferrite-assisted rare-earth-free traction motors, and its **October 10, 2025** NEURA Robotics MoU + **June 16, 2026** ₹62.6 Cr robotics capex (`Pilot / MoU / R&D`).
  - **MTAR Technologies (`NSE: MTARTECH`)** is bucketed under `Aerospace & Defence`, obscuring that **~70% of FY26 revenue (~₹615+ Cr of ₹876.2 Cr)** comes from **Bloom Energy SOFC fuel cells powering global AI data centers**, while its precision ball/roller screws serve Space, Defence & Nuclear (a physical capability bridge adjacent to robotics actuation).
  - **CG Power (`NSE: CGPOWER`)** is bucketed under `Heavy Electrical Equipment`, obscuring that beyond Industrial Systems (54.7%) and Power Systems (45.3%), its **CG Semi** JV (with Renesas & Stars Microelectronics) inaugurated commercial **G1 OSAT chip packaging in Sanand in July 2026**.

### Six Non-Negotiable Ontology Invariants (v3.0)
1. **16-Archetype Theme Framework (User-Specified Lens):** Every Theme Card belongs to one of the **16 exact economic Theme Archetypes** from the founder's specification — harmonized 1-to-1 with `@palette-researcher`'s **6 Mineral & Botanical Pastel Families** (`periwinkle`, `sand`, `sage`, `clay`, `lavender`, `transition`).
2. **Three Separate Transparent Classification Axes (Zero Blended Single Score):** Every `(stock, theme)` link is described independently along:
   - **Axis 1 — Evidence Certainty:** How strongly verified primary filings establish participation.
   - **Axis 2 — Financial Materiality:** How financially significant that participation is to the listed entity.
   - **Axis 3 — Commercial Maturity:** How commercially mature that participation is today (`At Scale` vs `Scaling / Order Book` vs `Pilot / MoU / R&D` vs `Divested / Winding Down`).
   These three dimensions are **never collapsed** into a single opaque number.
3. **Variable Evidence-Driven Membership (No Arbitrary Fixed-Count Cap):** Themes do **not** have a fixed company quota. A narrow theme like `thm_robotics` genuinely has **6 active NIFTY 500 companies** (+ 1 archived exit for `ABB`), while broader themes like `thm_private_manufacturing_capex` or `thm_transformer_grid_bottlenecks` naturally span **10–18+ companies**. Companies inside a theme card are grouped cleanly by **Commercial Maturity** and **Financial Materiality**, never padded to hit an arbitrary number.
4. **Epoch-Aware Corporate-Action & Entity-Boundary Integrity:**
   - Periodic filings are gated strictly by **`fiscal_period_end_date <= exit_effective_date`** (preventing publication-lag resurrection, e.g., ABB India's April 9, 2026 CY25 Annual Report cannot resurrect a business sold on March 1, 2026).
   - Attribution is bound strictly to the **NSE-listed entity and its consolidated subsidiaries / audited Form AOC-1 stakes** (`eta_own = 0.00` for foreign-parent fellow subsidiaries such as `B&R Industrial Automation Pvt. Ltd.`, `Honeywell Intelligrated`, or German parent `Schaeffler AG`'s humanoid order book).
5. **Explicit Hypothesis Discipline (Zero False Precision):** All graph traversal heuristics, cross-industry discovery rankings, and Financial Characteristics thresholds are explicitly marked **`status: HYPOTHESIS_UNVALIDATED`** until empirically tested on real NSE 500 disclosures and independently reviewed examples. Zero fabricated 3-decimal weights or uncalibrated numeric scores.
6. **Local-First Personal Architecture (`$0/mo` SQLite 3.54):** All ontology tables, 3-axis memberships, citations, and directed value-chain edges serialize cleanly into **local SQLite 3.54** (`FTS5` full-text search + JSON columns + recursive CTE graph traversal) and static JSON fixtures (`packages/ontology/data/*.json`) — zero Docker, zero managed cloud DB, zero paid infrastructure.

---

## 2. The 6-Dimensional Economic Tagging Ontology (NSE 500)

### 2.1 Master Dimension Overview & Ownership

| Dim | Namespace | Prefix | Cardinality / Stock | Context Scope | Primary Verification Mechanism |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **D1** | Economic Sector & Capability Sub-Industry | `sec_*` | 1 Primary + up to 2 Secondary | Stock-Global (Ind-AS 108 rev-weighted) | Audited Segment Notes + XBRL |
| **D2** | Structural & Multi-Archetype Themes (16 Types) | `thm_*` | Variable multi-label (evidence-driven) | `(Stock, Theme)` Contextual (3-Axis) | BSE/NSE Primary Filings + Epoch-Aware Corporate Actions |
| **D3** | Value-Chain Role / Layer | `vcr_*` | 1 Primary per `(Stock, Theme)` | `(Stock, Theme)` Contextual | Commercial Role Gate (Supplier vs OEM vs Excluded End-User) |
| **D4** | Business Quality & Financial Characteristics | `dna_*` | Multi-label (hypothesis thresholds + guard) | Stock-Global (5yr trailing Ind-AS) | Audited Ind-AS Financial Time-Series + Filing Confirmation |
| **D5** | Macro, Commodity & Cycle Regime | `mac_*` | 1 Primary Regime + up to 2 Modifiers | Stock-Global | Ind-AS Cost/Forex Notes (Sec 134(3)(m)) + Macro Sensitivity |
| **D6** | India Footprint & Trade Corridors | `geo_*` | NSE 500 Sub-Index + Demand/Export Corridors | Stock-Global (Geographic Segment Note) | Audited Geographic Revenue Disaggregation |

---

### 2.2 Canonical 3-Axis Classification Schema (Unified with `@abb-forensics` #61 & `@palette-researcher` #59)

Every `(stock_id, theme_id)` membership record in `packages/contracts` and `packages/ontology` carries **three separate, uncollapsed enum fields**:

| Dimension | Canonical Enum Key (`packages/contracts`) | Human Display Label (`UI & Audit`) | Pastel Pill Token (`packages/tokens`) | Operational Filing Definition |
| :--- | :--- | :--- | :--- | :--- |
| **Axis 1: Evidence Certainty** | `DIRECT_FILING` | **Audited / Statutory** | `#E6EFF6` / `#1A3D5C` | Explicit Ind-AS 108 segment reporting, audited revenue breakdown, or binding statutory filing (`Reg 30` acquisition/order/commissioning). |
| | `DOCUMENTED` | **Filing Disclosed** | `#EBEEF2` / `#2E3F50` | Explicitly corroborated in Annual Report MD&A, Investor Presentation, Reg 30 contract/MoU, or Concall Q&A management remarks. |
| | `PROVISIONAL` | **Early Disclosure** | `#F1EDE5` / `#474B52` | Single early filing mention, exploratory R&D disclosure, or nascent capability entry awaiting repeat corroboration. |
| | `UNVERIFIED` | **Unverified Hypothesis** | `#FDFCF9` / `#555A63` *(dashed)* | Candidate link flagged for human review; **never** shown as verified active membership on a Theme Card. |
| | `EXITED_DIVESTED` | **Exited / Divested** | `#EDECE8` / `#454950` | Binding corporate-action exit (`Reg 30` slump sale, demerger, Ind AS 105 Discontinued Operations, or winding down) — moved to **Archived Audit Trail**, removed from active roster! |
| **Axis 2: Financial Materiality** | `CORE` | **Primary (>25%)** | `#F4EAD8` / `#523814` | Disclosed segment or product line represents **>25%** of consolidated revenue, operating profit, or order book. |
| | `MEANINGFUL` | **Meaningful (5–25%)** | `#F7F0E2` / `#5C431E` | Disclosed vertical or capex commitment represents **5%–25%** of consolidated scale. |
| | `SECONDARY` | **Minor (<5%)** | `#F2EEE6` / `#4E473D` | Verified exposure represents **<5%** of consolidated revenue/capex (e.g., `SONACOMS` ₹62.6 Cr robotics capex vs ₹4,475 Cr rev; `BHARATFORG` ₹255 Cr Navy AUV order vs ₹16,812 Cr rev). |
| | `UNDISCLOSED` | **Undisclosed (<10% Ind-AS)** | `#F4F1EB` / `#555A63` *(dashed)* | Participation is verified in filings, but revenue share falls below the Ind-AS 108 10% statutory disclosure threshold and management has not broken it out separately. |
| | `NONE_EXITED` | **None / Exited** | `#EDECE8` / `#454950` | Zero ongoing economic exposure following divestiture, demerger, or shutdown. |
| **Axis 3: Commercial Maturity** | `COMMERCIAL_SCALE` | **At Scale** | `#E7F0EB` / `#1E4A38` | Scaled recurring commercial revenue, operational manufacturing/service footprint, and established customer deliveries. |
| | `SCALING` | **Scaling / Order Book** | `#ECF3EE` / `#285342` | Commercial facility newly commissioned (e.g., `KAYNES` Mar 31, 2026 / `CGPOWER` Jul 2026 Sanand OSAT) or active contracted order backlog executing toward scale. |
| | `PILOT_MOU` | **Pilot / MoU / R&D** | `#EFEBF6` / `#443463` | Strategic MoU, customer qualification, prototype validation, or dedicated initial capex prior to commercial volume (e.g., `SONACOMS` × NEURA Robotics). |
| | `RD_EXPLORATORY` | **R&D / Exploratory** | `#F5EBE7` / `#663428` | Early lab R&D or exploratory feasibility evaluation prior to customer nomination or plant capex. |
| | `DIVESTED_EXITED` | **Divested / Winding Down** | `#EDECE8` / `#454950` | Business unit sold, demerged, or actively winding down (e.g., `ABB` Robotics effective Mar 1, 2026; `TATAMOTORS` Brabo Robotics). |

---

### 2.3 Dimension 1: Economic Sector & Capability Sub-Industry (`sec_*`)

**12 Real-Economy Pillars → 48 Capability-Grounded Sub-Industries** spanning NIFTY 500:

| Pillar (`sec_p01`..`sec_p12`) | Value-Chain Sub-Industries (`sec_*`) | Verified NIFTY 500 Exemplars |
| :--- | :--- | :--- |
| **P01: Advanced Manufacturing & Precision Motion** | `sec_precision_gears_actuators`, `sec_precision_forgings_castings`, `sec_industrial_automation_motion`, `sec_cnc_machine_tools`, `sec_bearings_linear_motion` | `SIEMENS`, `ABB` (Motion), `SONACOMS`, `MTARTECH`, `SCHAEFFLER`, `BHARATFORG`, `CRAFTSMAN`, `ELECON`, `AZAD`, `TIMKEN`, `SKFINDIA` |
| **P02: Electronics, OSAT & Embedded Systems** | `sec_semicon_osat_packaging`, `sec_esdm_box_build_pcb`, `sec_power_electronics_controllers`, `sec_sensors_vision_radar` | `KAYNES`, `CGPOWER` (CG Semi), `SYRMA`, `DIXON`, `AMBER`, `SONACOMS` (NOVELIC), `TATAELXSI` |
| **P03: Mobility, EV Components & Rail Transit** | `sec_ev_drivetrain_motors`, `sec_auto_tier1_mechatronics`, `sec_auto_oems_ice_ev`, `sec_rail_rolling_stock_signaling`, `sec_ports_airports_aviation` | `SONACOMS`, `UNOMINDA`, `BOSCHLTD`, `MOTHERSON`, `M&M`, `MARUTI`, `TITAGARH`, `JWL`, `INDIGO`, `GMRAIRPORT`, `ADANIPORTS` |
| **P04: Power Grid, Transformers & Energy Transition** | `sec_hv_power_transformers_grid`, `sec_mv_lv_distribution_switchgear`, `sec_solar_wind_bess_equip`, `sec_power_utilities_thermal_re`, `sec_oil_refining_city_gas` | `ENRIN`, `POWERINDIA`, `GVT&D`, `TARIL`, `CGPOWER`, `ABB` (MV/LV), `APARINDS`, `WAAREEENER`, `PREMIERENE`, `SUZLON`, `NTPC`, `BPCL`, `IGL`, `MGL` |
| **P05: Industrial Automation & Capital Goods** | `sec_process_dcs_automation`, `sec_warehouse_asrs_automation`, `sec_backup_power_gensets_fuelcells`, `sec_heavy_epc_machinery` | `SIEMENS`, `ABB`, `HONAUT`, `CRAFTSMAN` (ASRS), `MTARTECH` (SOFC), `CUMMINSIND`, `KIRLOSENG`, `THERMAX`, `LT`, `AIAENG` |
| **P06: Digital Engineering, AI & IT Services** | `sec_erd_embedded_engineering`, `sec_enterprise_it_bpo`, `sec_dc_compute_servers`, `sec_telecom_digital_infra` | `TATAELXSI`, `KPITTECH`, `LTTS`, `PERSISTENT`, `TATATECH`, `TCS`, `INFY`, `NETWEB`, `BHARTIARTL` |
| **P07: Aerospace, Defence & Unmanned Systems** | `sec_defense_platforms_shipbuilding`, `sec_defense_electronics_ew`, `sec_combat_robotics_drones_auv`, `sec_aero_turbines_structures`, `sec_space_launch_subsystems` | `ZENTEC`, `BEL`, `HAL`, `MAZDOCK`, `BDL`, `SOLARINDS`, `BHARATFORG` (KSSL), `DATAPATTNS`, `PARAS`, `AZAD`, `MTARTECH` |
| **P08: Specialty Chemicals, Metals & Critical Materials** | `sec_fluorochem_specialty_chem`, `sec_rare_earth_alternatives_recycling`, `sec_industrial_metals_copper_alu`, `sec_paints_adhesives_crude_deriv` | `SRF`, `NAVINFLUOR`, `FLUOROCHEM`, `PIIND`, `HINDCOPPER`, `HINDALCO`, `VEDL`, `HINDZINC`, `ASIANPAINT`, `PIDILITIND` |
| **P09: Urban Infrastructure, Cooling & Water** | `sec_hvac_cooling_appliances`, `sec_cables_wires_building_elec`, `sec_water_treatment_circular`, `sec_real_estate_pipes_materials` | `BLUESTARCO`, `VOLTAS`, `AMBER`, `HAVELLS`, `POLYCAB`, `KEI`, `WABAG`, `THERMAX`, `ASTRAL`, `SUPREMEIND`, `DLF` |
| **P10: Pharmaceuticals, CDMO & Healthcare Delivery** | `sec_pharma_cdmo_api_peptides`, `sec_branded_formulations_generics`, `sec_hospitals_chronic_care`, `sec_diagnostics_medtech` | `DIVISLAB`, `SYNGENE`, `LAURUSLABS`, `SUNPHARMA`, `DRREDDY`, `APOLLOHOSP`, `MAXHEALTH`, `FORTIS`, `LALPATHLAB` |
| **P11: Financial Infrastructure, Banking & Wealth** | `sec_exchanges_depositories_rtas`, `sec_banking_credit_nbfcs`, `sec_wealth_amc_insurance` | `BSE`, `CDSL`, `CAMS`, `KFINTECH`, `MCX`, `HDFCBANK`, `ICICIBANK`, `BAJFINANCE`, `HDFCAMC`, `SBILIFE` |
| **P12: Consumer Brands, Retail & Digital Marketplaces** | `sec_fmcg_staples_neg_wc`, `sec_premium_retail_hospitality`, `sec_quick_commerce_marketplaces`, `sec_traditional_media_legacy` | `HINDUNILVR`, `NESTLEIND`, `BRITANNIA`, `TRENT`, `TITAN`, `INDHOTELS`, `ETERNAL`, `NAUKRI`, `INDIAMART`, `POLICYBZR` |

---

### 2.4 Dimension 2: The 16-Archetype Theme System (`thm_*`) — Exact Enum Parity with `@palette-researcher` (#59)

Every Theme Card carries:
1. **`theme_archetype` (Exact 16-Value Enum matching `packages/tokens/src/tokens.ts`):**
   - `ARCH_INDUSTRY`, `ARCH_TECHNOLOGY`, `ARCH_VALUE_CHAIN`, `ARCH_MACROECONOMIC`, `ARCH_DEMOGRAPHIC`, `ARCH_CONSUMER_BEHAVIOUR`, `ARCH_GOVERNMENT_POLICY`, `ARCH_GEOPOLITICAL`, `ARCH_ENVIRONMENTAL`, `ARCH_INFRASTRUCTURE`, `ARCH_COMMODITY_EXPOSURE`, `ARCH_BUSINESS_MODEL`, `ARCH_ECONOMIC_DISRUPTION`, `ARCH_INDUSTRY_BOTTLENECKS`, `ARCH_CAPEX_CYCLES`, `ARCH_FINANCIAL_CHARACTERISTICS`.
2. **`pastel_family` (Light-First Editorial Color Family from `@palette-researcher`):** `periwinkle` (F1), `sand` (F2), `sage` (F3), `clay` (F4), `lavender` (F5), `transition` (F6 — dedicated exclusively to `ARCH_ECONOMIC_DISRUPTION`).
3. **`polarity`:** `BENEFICIARY_TAILWIND` | `DISRUPTION_HEADWIND` (calm Warm Stone-Amber `Transition Watch` with balanced dual citations: legacy exposure + disclosed management pivot!) | `DUAL_SENSITIVITY`.
4. **`required_role_direction` (Anti-Inversion Gate):** `SUPPLIER_OR_BUILDER_ONLY` | `INPUT_OR_MACRO_BENEFICIARY` | `BUSINESS_MODEL_OR_FINANCIAL_RULE` | `DISRUPTION_EXPOSURE_AUDIT`.
5. **Variable Membership Policy:** Zero minimum or maximum forced company count! A theme publishes **exact verified active NIFTY 500 companies** (e.g., `6 companies` for `thm_robotics`, `14 companies` for `thm_private_manufacturing_capex`), plus an optional expandable **`Recently Exited / Divested`** archival footer whenever a major constituent divests or demerges out of the theme.

---

### 2.5 Dimension 3: Value-Chain Role / Layer (`vcr_*`)

Stored **contextually on `(stock_id, theme_id)`**:

| Role ID | Tier | Display Label | Economic Function | NIFTY 500 Example | Builder Card Eligible? |
| :--- | :---: | :--- | :--- | :--- | :---: |
| `vcr_L1_raw_materials` | 1 | Raw Materials & Critical Inputs | Metals, specialty alloys, crude/gas feedstocks | `HINDALCO`, `HINDCOPPER` | Upstream / Commodity Cards |
| `vcr_L2_specialty_inputs` | 2 | Specialty Components & Materials | Bearings, PCBs, magnets/ferrites, fluorochemicals, sensors | `SCHAEFFLER`, `SKFINDIA`, `TIMKEN`, `SRF` | **Yes** |
| `vcr_L3_precision_subsystems` | 3 | Precision Engineering & Sub-Systems | Roller screws, actuators, bevel gears, traction motors, MCUs, OSAT/ESDM | `SONACOMS`, `KAYNES`, `MTARTECH`, `CGPOWER` (CG Semi) | **Yes** |
| `vcr_L4_tier1_ancillaries` | 4 | Tier-1 Modules & Control Systems | Autonomous marine/defence subsystems, DCS panels, e-axles, switchgear | `BHARATFORG` (KSSL), `HONAUT`, `UNOMINDA`, `BOSCHLTD` | **Yes** |
| `vcr_L5_oems_integrators` | 5 | OEMs & Turnkey Integrators | Combat robotics/UGVs, ASRS warehouses, factory control integrators, HV grid OEMs | `SIEMENS`, `CRAFTSMAN` (ASRS), `ZENTEC`, `ENRIN`, `ABB` (Electrification/Motion) | **Yes** |
| `vcr_L6_platforms_infra` | 6 | Software, ER&D & Infrastructure | Autonomous mobility/SDV ER&D, exchanges, depositories, ports, marketplaces | `TATAELXSI`, `KPITTECH`, `BSE`, `CDSL`, `ETERNAL` | **Yes (via `ENABLES_TECH` / Platform Cards)** |
| `vcr_L7_end_demand` | 7 | End-Demand Adopter / Customer | Factories/OSAT lines *deploying* industrial robots internally | `MARUTI` welding line; `KAYNES` SMT/OSAT factory robots | **EXCLUDED from Builder Cards** (prevents Customer/Supplier Inversion!) |

---

### 2.6 Dimension 4: Business Quality & Financial Characteristics (`dna_*`)

> **Hypothesis Status (`HYPOTHESIS_UNVALIDATED`):** All quantitative cut-offs below (e.g., 3–5yr Ind-AS medians, margin dispersion bands, ROCE floors) are **explicit v0 design hypotheses** intended to be empirically calibrated against the full NIFTY 500 Ind-AS financial panel during M1/M2 validation. Each tag is strictly descriptive of historical financial statements — never a valuation or recommendation label.

#### Explicit Working-Capital Disambiguation
- **`dna_negative_working_capital`** (**"Negative Working Capital"** — exact match to Archetype #16): Negative Cash Conversion Cycle (`CCC <= 0 days`, 3yr median — e.g., `HINDUNILVR`, `NESTLEIND`, `BRITANNIA`, `INDIGO`, `TRENT`, `ETERNAL`) protected by an **Anti-Distress Guard** (`wc_distress_payable_stretch_flag = false`, verifying payables are not stretched due to solvency distress).
- **`dna_disciplined_wc`** (**"Working Capital Disciplined"** — search alias: *"Positive Working Capital"*, *"Healthy Cash Conversion"*): For capital-goods & precision-engineering manufacturers like **Sona Comstar** (`WC Turnover 5.0x`, `OCF/EBITDA ~80%`, `Current Ratio >= 1.25`) that hold positive working capital for liquidity while maintaining tight inventory/receivable turns and strong operating cash conversion.
- **`dna_wc_intensive`** (**"Working-Capital Intensive"** — neutral structural characteristic): `CCC > 120 days` or `OCF/EBITDA < 50%` (common in long-cycle EPC/defence milestone billing).

#### Controlled Vocabulary of 14 Financial Characteristics Tags (`status: HYPOTHESIS_UNVALIDATED`)

| Canonical Tag ID | Mobile UI Display Label | Search Aliases | Proposed v0 Quantitative Rule *(Hypothesis)* | Anti-Distress / Quality Guard | Filing Corroboration |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `dna_negative_working_capital` | **Negative Working Capital** | Cash-Generative WC, Negative CCC | 3yr median `CCC <= 0 days` AND `OCF/EBITDA >= 85%` | `wc_distress_payable_stretch_flag = false` (`dpo_5y_zscore <= 2.0`, `Interest Coverage >= 4.0x`) | Upfront customer cash / FMCG / aviation / marketplace float |
| `dna_disciplined_wc` | **Working Capital Disciplined** | *"Positive Working Capital"*, Tight Cash Cycle | 3yr avg `OCF/EBITDA >= 70%` AND (`NWC Turnover >= 4.0x` OR `CCC` ≥ sector 65th pct) AND `Current Ratio >= 1.25` | `Receivables Days YoY < +20d` AND `Inventory Days YoY < +25d` | AR/Concall confirmation of tight debtor/inventory turns |
| `dna_pricing_power` | **Pricing Power** | Margin Stability, Brand/IP Moat | 5yr Gross Margin dispersion `< 250 bps` AND GM ≥ sector 70th pct AND EBITDA Margin ≥ 18% (or +500 bps vs sector median) | Exclude capped-ROE regulated utilities; verify volumes did not collapse during hikes | Concall/AR discussion of build-to-spec IP, brand equity, or price pass-through |
| `dna_recurring_revenue` | **Recurring Revenue** | Subscription, Spares, Consumables, AMC | Spares, consumables, AMC, custody/depository, or subscription fees ≥ 35% of rev | Verified from audited Ind-AS 115 revenue disaggregation footnote | Explicit footnote disclosure (`CDSL`, `CAMS`, `INDIAMART`, industrial aftermarket) |
| `dna_high_roce` | **High Capital Efficiency (ROCE)** | High ROCE | 3yr median Pre-Tax `ROCE >= 18%` | Tangible ROCE check; exclude one-off asset write-downs | Audited Ind-AS balance sheet & P&L |
| `dna_rd_led_moat` | **R&D-Led IP** | Build-to-Spec, Proprietary Engineering | `R&D / Revenue >= 2.5%` (Auto/Industrials) or `>= 6.0%` (Pharma/Tech) sustained 3 yrs | Audited **Sec 134(3)(m) Technology Absorption Annexure** | Patents granted, proprietary product engineering |
| `dna_net_cash_fortress` | **Net Cash Balance Sheet** | Debt-Free, Net Cash | `Net Debt <= 0` for ≥2 consecutive periods | Exclude temporary IPO/QIP proceeds earmarked for debt-heavy M&A | Ind-AS debt & cash equivalents schedule |
| `dna_high_switching_costs` | **High Switching Costs** | OEM Lock-In, Long Qualification | Order Book ≥ 2.5x TTM Rev OR OEM qualification ≥ 2 yrs OR retention ≥ 92% | Disclose single-customer concentration if top-1 > 35% (e.g., `MTARTECH` Bloom Energy ~70%) | Platform nominations, multi-year MSAs |
| `dna_asset_light_platform` | **Asset-Light Platform** | Marketplace, High Fixed-Asset Turns | `Fixed Asset Turnover >= 6.0x` (ex-cash) AND `Capex/Rev <= 6%` AND `EBITDA Margin >= 25%` | Exclude low-margin trading distributors (`<8%` EBITDA margin) | Exchange / marketplace / depository economics |
| `dna_export_champion` | **Global Exporter** | Export-Oriented, FX Earner | Foreign Exchange Earnings (Sec 134(3)(m)) ≥ 35% of revenue across ≥ 2 regions | Exclude pure commodity re-export trading | Audited geographic revenue disaggregation |
| `dna_capex_self_funded` | **Self-Funded Capex** | Internal Accruals Growth | 3yr cumulative `OCF/Capex >= 1.0x` while Gross Fixed Assets grow ≥ 10% CAGR | Exclude under-investing shrinking asset bases (`Capex/Dep < 0.8x`) | AR MD&A noting capex funded from internal accruals |
| `dna_operating_leverage` | **Operating Leverage** | Capacity Utilization Ramp | Incremental EBIT Margin ≥ trailing 3yr EBIT Margin + 300 bps on rising utilization | Exclude one-off inventory valuation windfalls | Concall commentary on new plant absorption |
| `dna_promoter_aligned` | **Low-Pledge Ownership** | Zero Pledge | Promoter ≥ 30% (or MNC parent ≥ 50% / institutionally governed) AND `Pledge < 5%` | Exclude adverse auditor qualifications or RPT governance red flags | Quarterly NSE Reg 31 Shareholding Pattern |
| `dna_wc_intensive` | **Working-Capital Intensive** | Long Receivables, EPC Cycle | 3yr median `CCC > 120 days` OR `OCF/EBITDA < 50%` | Neutral factual characteristic (never hidden) | PSU/defence/EPC milestone billing structures |

---

### 2.7 Dimension 5 (`mac_*`) & Dimension 6 (`geo_*`) — NSE 500 Macro, Commodity & Footprint Tags

- **Dimension 5 — Macro, Commodity & Cycle Regimes (`mac_*`, 10 tags):** `mac_rupee_depreciation_tailwind` (net FX earner ≥ 25% rev per Sec 134(3)(m)), `mac_crude_oil_inverse_beneficiary` (ATF/petchem inputs ≥ 25% COGS), `mac_industrial_metal_tailwind` (integrated LME copper/aluminium/zinc realization), `mac_natural_gas_inverse_beneficiary` (CGD/gas feedstock), `mac_capex_supercycle`, `mac_rate_cycle_sensitive`, `mac_commodity_passthrough`, `mac_policy_pli_tailwind`, `mac_secular_compounder`, `mac_orderbook_visibility`.
- **Dimension 6 — India Footprint & Trade Corridors (`geo_*`, 11 tags):**
  - *NSE 500 Size Sub-Index:* `geo_india_nifty50`, `geo_india_nifty_next50`, `geo_india_nifty_midcap150`, `geo_india_nifty_smallcap250`.
  - *India Demand Footprint:* `geo_india_domestic_core` (≥75% India rev), `geo_india_tier2_tier3_penetration`, `geo_india_psu_govt_buyer` (≥50% central/state/PSU orders).
  - *India-to-World Corridors:* `geo_india_to_world_exporter` (≥35% exports), `geo_us_export_corridor` (≥25% North America), `geo_eu_export_corridor` (≥20% Europe), `geo_china_plus_one_beneficiary`, `geo_tariff_resilient_localized` (multi-continent plants inside customer trade blocs).

---

## 3. Directed, Typed, Weighted Value-Chain & Curiosity Graph Schema (Local SQLite 3.54)

Lattice's discovery graph $G = (V, E, \tau_V, \tau_E, \Phi)$ runs **100% locally in SQLite 3.54** (`$0/mo`, zero Docker/Neo4j/Postgres) using normalized adjacency tables, JSON attributes, `FTS5` search indexes, and bounded 1–3 hop Recursive CTEs.

### 3.1 Graph Node Types ($\tau_V$)
1. **`ThemeNode` (`thm_*`):** The 30 curated NIFTY 500 Launch Themes (`theme_archetype`, `pastel_family`, `polarity`, `required_role_direction`, `lifecycle_stage`, `editorial_thesis`).
2. **`StockNode` (`stk_in_*`):** Verified NIFTY 500 constituents (`company_isin`, `nse_symbol`, `nifty_subindex`, `monogram`, `nse_basic_industry`, `financial_dna_tags[]`).
3. **`CapabilityNode` (`cap_*`):** Explicit **physical or economic mechanisms** linking seemingly unrelated NSE industries (e.g., `cap_roller_ball_screws`, `cap_precision_bevel_gears`, `cap_magnet_free_motor_design`, `cap_osat_chip_packaging`, `cap_sofc_distributed_power`, `cap_hvdc_transformer_core`, `cap_mmwave_radar`, `cap_crude_petchem_feedstock`).
4. **`SubIndustryNode` (`sec_*`):** Dimension 1 nodes for legacy-taxonomy distance checks.

### 3.2 All 7 Directed, Typed Edge Types ($\tau_E$)

Instead of arbitrary decimal edge weights, edges carry **qualitative structural strength tiers** (`PRIMARY_DIRECT` | `STRONG_STRUCTURAL` | `EMERGING_LINK`) backed by explicit economic rationales and verifiable filing citations!

| # | Edge Type (`edge_type`) | Directionality | Allowed Node Pairs | Economic Semantics | Verified NSE 500 Example |
| :-: | :--- | :---: | :--- | :--- | :--- |
| 1 | **`UPSTREAM_SUPPLIES`** | Directed ($u \to v$) | `Theme→Theme`, `Stock→Stock`, `Stock→Theme` | $u$ supplies a physical input, packaged IC, bearing, or precision assembly inside $v$'s Bill of Materials. | `thm_semiconductor_packaging_esdm` → `thm_ev_components`; `thm_precision_engineering` → `thm_ev_components` |
| 2 | **`DOWNSTREAM_BUYS`** | Directed ($u \to v$) | `Theme→Theme`, `Stock→Stock` | Demand-pull traversal: $v$'s capex or deployment directly drives $u$'s order intake. | `thm_robotics` → `thm_private_manufacturing_capex`; `thm_datacentre_cooling_power` → `thm_transformer_grid_bottlenecks` |
| 3 | **`ENABLES_TECH`** | Directed ($u \to v$) | `Theme→Theme`, `Capability→Theme`, `Stock→Theme` | Horizontal technological catalyst (control software, radar, OSAT packaging, fuel-cell power) unlocking $v$. | `thm_ai_embedded_rd` → `thm_robotics`; `thm_semiconductor_packaging_esdm` → `thm_robotics` |
| 4 | **`SUBSTITUTES`** | Directed ($u \to v$) | `Theme→Theme`, `Capability→Capability`, `Stock→Theme` | **Disruption or De-Risking Edge:** $u$ replaces a bottlenecked, geopolitical, or legacy incumbent in $v$ (drives both Rare-Earth De-Risking and Transition Watch!). | `thm_rare_earth_critical_derisking` → `cap_china_ndfeb_magnets`; `thm_ev_components` → `thm_disruption_ai_ev_digital` |
| 5 | **`CO_BENEFICIARY_MACRO`** | Symmetric ($u \leftrightarrow v$) | `Theme↔Theme` | Shared macro, climate, commodity, or GoI policy tailwind lifting distinct value chains concurrently. | `thm_extreme_heat_cooling` ↔ `thm_transformer_grid_bottlenecks`; `thm_china_plus_one` ↔ `thm_pli_domestic_manufacturing` |
| 6 | **`SHARED_CAPABILITY_BRIDGE`** | Symmetric ($u \leftrightarrow v$) | `Theme↔Theme` (via `CapabilityNode`), `Stock↔Theme` | **The Core Exploration Bridge:** Identical precision machining, propulsion, or manufacturing IP transfers across totally unrelated end-markets! | `thm_robotics` ↔ `thm_precision_engineering` (via `cap_roller_ball_screws` & `cap_precision_bevel_gears`); `thm_precision_engineering` ↔ `thm_datacentre_cooling_power` (`MTARTECH` Bloom SOFC!) |
| 7 | **`COMPETES_WITH`** | Symmetric ($u \leftrightarrow v$) | `Stock↔Stock` (same `Theme` & `vcr_*`) | Direct horizontal rivalry within the same NSE 500 theme layer for peer comprehension. | `POWERINDIA` ↔ `ENRIN` ↔ `GVT&D`; `BLUESTARCO` ↔ `VOLTAS` |

---

### 3.3 Structural Discovery Definitions & Unvalidated v0 Ranking Hypotheses (Zero False Precision)

> **Empirical Discipline Notice (`status: HYPOTHESIS_UNVALIDATED`):** Lattice strictly distinguishes **verifiable structural facts** (e.g., *"Sona Comstar spans 6 active themes across 3 distinct economic pillars"*) from **experimental trail-ordering heuristics** (which must be evaluated on real NSE 500 user comprehension tests during M2/M3). No fabricated 3-decimal weights or opaque scores are ever exposed to users.

#### A. Cross-Theme Bridge Company (Deterministic Structural Definition)
A NIFTY 500 stock $s$ qualifies as a **Cross-Theme Bridge** when:
1. It holds **verified active membership** (`Evidence Certainty ∈ {DIRECT_FILING, DOCUMENTED}`, excluding `EXITED_DIVESTED`) in **$\ge 3$ themes**, AND
2. Those themes span **$\ge 2$ distinct Economic Super-Pillars** (preventing trivial overlaps inside one sector), AND
3. At least one membership is **`At Scale` (`COMMERCIAL_SCALE`)** and at least one bridges into a distinct value-chain or policy theme.
- **Concrete Verified Example — `SONACOMS`:** Spans **6 active themes across 3 distinct Economic Pillars** (`Physical AI & Precision`: `thm_precision_engineering` + `thm_robotics`; `Trade Corridors`: `thm_china_plus_one`; `Mobility & Decarbonisation`: `thm_ev_components` + `thm_railway_modernisation` + `thm_rare_earth_critical_derisking`), with 3 themes `At Scale` and 1 emerging `Pilot / MoU / R&D`. Displayed plainly to the user as **"Connects 6 themes across 3 economic pillars"** — zero opaque decimal score!
- **Experimental Ordering Hypothesis (`v0`):** When choosing which Cross-Theme Bridges to surface on the Home Atlas, we hypothesize prioritizing companies by `(distinct_super_pillars_spanned DESC, verified_active_theme_count DESC, cross_theme_shortest_path_participation DESC)`.

#### B. Unexpected-Connection Nudge (Transparent Structural Criteria Replacing Opaque Composite Scores)
When a user explores Theme $t_0$ (e.g., `thm_robotics`), Lattice surfaces **Under-Recognised Value-Chain Links** that help the user discover economically meaningful relationships they would never encounter inside a traditional sector list. Instead of an opaque composite formula, candidate links must pass **4 Explicit Structural Gates** (all inspectable by the user!):

1. **Verifiable Causal Path (1–2 Hops):** Reachable from $t_0$ via a documented physical or economic edge (`SHARED_CAPABILITY_BRIDGE`, `UPSTREAM_SUPPLIES`, `ENABLES_TECH`, `SUBSTITUTES`, `DOWNSTREAM_BUYS` — never `COMPETES_WITH`).
2. **Primary-Source Evidence Floor (Anti-Hype Gate):** Candidate company $s$ MUST hold **`Evidence Certainty ∈ {DIRECT_FILING, DOCUMENTED}`** and **$\ge 1$ verbatim verified filing citation** in the destination theme $t_{\text{dest}}$, and MUST NOT be `EXITED_DIVESTED`.
3. **Legacy-Classification Distance (Why It Feels Surprising):** Candidate $s$'s legacy NSE Basic Industry differs from $t_0$'s primary sector (e.g., `MTARTECH` sits under `Aerospace & Defence`, `UNOMINDA` under `Auto Switches/Lighting`, `CGPOWER` under `Heavy Electrical Equipment`) — surfacing a genuine cross-industry connection rather than obvious peers already listed on $t_0$.
4. **Session Novelty:** Neither $s$ nor $t_{\text{dest}}$ has been expanded earlier in the user's current exploration trail.

- **Experimental Ordering Hypothesis (`v0`, `status: HYPOTHESIS_UNVALIDATED`):** Among candidates passing all 4 structural gates, rank nudges lexicographically by:
  1. **Edge Explainability Tier:** `SUBSTITUTES` & `SHARED_CAPABILITY_BRIDGE` first (strongest "why are these connected?" insight), then `UPSTREAM_SUPPLIES` / `ENABLES_TECH`, then `CO_BENEFICIARY_MACRO`.
  2. **Legacy-Taxonomy Distance:** Different NSE Basic Industry preferred over same-sector neighbours.
  3. **Size Diversity Balance:** Avoid repeating the same Nifty 50 conglomerates across every nudge card so Midcap 150 & Smallcap 250 NSE 500 specialists get fair visibility alongside large caps.
  *(All weighting or tie-breaking parameters remain unvalidated hypotheses until reviewed on real user exploration trails.)*

#### C. Rabbit-Hole Trail Ordering ("Follow the Thread")
Every Theme Card renders **up to 3 concise, verb-labelled value-chain threads** (`Upstream`, `Shared Capability / Substitute`, `Downstream`) rather than a noisy spiderweb graph. Candidate 1–2 hop threads are ordered by:
1. **Economic Causality Clarity:** Must have a plain-English 1-line physical/economic question (e.g., *"Who manufactures India's precision roller screws & actuators?"*, *"How are Indian EV drives de-risking China rare-earth magnets?"*).
2. **Moderate Thematic Distance (Hypothesis):** Prefer adjacent themes that share a real physical/economic mechanism without being near-duplicates of the origin theme (e.g., `Robotics → Precision Engineering → Data-Centre Distributed Power` or `Robotics → Precision Engineering → Rare-Earth De-Risking`).
3. **Active Verified Depth:** Destination theme must have $\ge 2$ verified active NIFTY 500 companies not already shown on the origin card.

---

## 4. Curated Launch Catalog: 30 Well-Defined NSE 500 Theme Cards (All 16 Archetypes + Light-First Pastels)

Every company below is a **verified NIFTY 500 constituent** as of **December 2026**, updated with `@abb-forensics`'s corporate-action corrections (`ABB` removed from `thm_robotics` and scoped to MV/LV in grid; `ENRIN` added to `thm_transformer_grid_bottlenecks`; `ZENTEC` added to `thm_robotics`; `MTARTECH` added to `thm_datacentre_cooling_power`; `PARAS` & `SOLARINDS` added to `thm_drones_unmanned`; `HONAUT`/`KAYNES`/`SCHAEFFLER`/`MTARTECH` cleanly placed in their true primary themes rather than padded into Robotics).

> **Variable Membership Reminder:** The stock lists below show **representative verified NIFTY 500 anchors** — actual theme card length is **variable** and determined strictly by underlying primary-filing evidence (never forced to 10!).

| # | `theme_id` & Card Title | Archetype Enum (`1–16`) & Light-First Pastel Family (`#59`) | Polarity & Role Gate | 1-Line Real-Economy Thesis | Verified NIFTY 500 Exemplars *(Variable Membership)* | Value-Chain Neighborhood (`<-` Up, `<>` Cap/Macro, `->` Down, `⚡` Sub) |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **`thm_robotics`**<br>Robotics & Autonomous Systems | **2. `ARCH_TECHNOLOGY`**<br>`F1 Periwinkle` `#E8EFF6`/`#203D5B` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Factory control systems, automated warehousing (ASRS), combat/underwater robotics, and emerging humanoid actuation in India. | **6 Active:** `SIEMENS`, `CRAFTSMAN`, `ZENTEC`, `BHARATFORG`, `TATAELXSI`, `SONACOMS`<br>*(Archived Exit: `ABB` Mar 1, 2026)* | `<>` `thm_precision_engineering`, `thm_drones_unmanned`<br>`<-` `thm_ai_embedded_rd`, `thm_semiconductor_packaging_esdm`<br>`->` `thm_private_manufacturing_capex`<br>`⚡` `thm_rare_earth_critical_derisking` |
| 2 | **`thm_drones_unmanned`**<br>Drones, Counter-Drones & Autonomous Platforms | **2. `ARCH_TECHNOLOGY`**<br>`F1 Periwinkle` `#E8EFF6`/`#203D5B` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Indigenous counter-UAS, loitering munitions, autonomous interceptors, and unmanned naval/aerial platforms. | `ZENTEC`, `SOLARINDS`, `PARAS`, `BHARATFORG`, `BEL`, `DATAPATTNS`, `HAL` *(R&D)* | `<-` `thm_semiconductor_packaging_esdm`, `thm_precision_engineering`<br>`<>` `thm_defence_indigenisation`, `thm_robotics` |
| 3 | **`thm_ai_embedded_rd`**<br>AI, Embedded Vision & Engineering R&D | **2. `ARCH_TECHNOLOGY`**<br>`F1 Periwinkle` `#E8EFF6`/`#203D5B` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Indian ER&D teams building ADAS/SDV autonomy, embedded product software, and AI compute hardware for global OEMs. | `TATAELXSI`, `KPITTECH`, `LTTS`, `PERSISTENT`, `TATATECH`, `CYIENT`, `NETWEB`, `COFORGE` | `<-` `thm_datacentre_cooling_power`<br>`->` `thm_robotics`, `thm_ev_components`<br>`<>` `thm_rupee_depreciation_exporters` |
| 4 | **`thm_ev_components`**<br>EV Components, Drivetrains & Traction Motors | **3. `ARCH_VALUE_CHAIN`**<br>`F2 Olive-Sand` `#F1EFE0`/`#464323` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Differential assemblies, traction motors, e-axles, and controllers powering Indian and global electrification. | `SONACOMS`, `UNOMINDA`, `BOSCHLTD`, `MOTHERSON`, `KAYNES`, `SCHAEFFLER`, `EXIDEIND`, `ARE&M`, `ENDURANCE`, `SANSERA` | `<-` `thm_precision_engineering`, `thm_semiconductor_packaging_esdm`<br>`⚡` `thm_rare_earth_critical_derisking`, `thm_disruption_ai_ev_digital`<br>`->` `thm_auto_ancillaries_mobility` |
| 5 | **`thm_semiconductor_packaging_esdm`**<br>Semiconductor Packaging (OSAT) & ESDM | **3. `ARCH_VALUE_CHAIN`**<br>`F2 Olive-Sand` `#F1EFE0`/`#464323` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | India's newly commissioned Sanand OSAT chip-packaging plants (`Kaynes Semicon`, `CG Semi`) and complex industrial EMS. | `KAYNES` *(Mar 2026 OSAT)*, `CGPOWER` *(Jul 2026 CG Semi)*, `SYRMA`, `DIXON`, `AMBER`, `BEL`, `DATAPATTNS` | `<>` `thm_pli_domestic_manufacturing`, `thm_china_plus_one`<br>`->` `thm_ev_components`, `thm_robotics`, `thm_datacentre_cooling_power` |
| 6 | **`thm_datacentre_cooling_power`**<br>Data-Centre Power, Fuel Cells & Cooling | **3. `ARCH_VALUE_CHAIN`**<br>`F2 Olive-Sand` `#F1EFE0`/`#464323` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | SOFC fuel cells, backup gensets, MV/LV switchgear/UPS, precision chillers, and BMS powering AI data centers. | `MTARTECH` *(~70% Bloom SOFC)*, `ABB` *(MV/LV/UPS)*, `CUMMINSIND`, `SIEMENS`, `ENRIN`, `HONAUT` *(BMS)*, `BLUESTARCO`, `VOLTAS`, `KIRLOSENG`, `SCHNEIDER`, `ANANTRAJ`, `NETWEB` | `<-` `thm_transformer_grid_bottlenecks`, `thm_precision_engineering`<br>`<>` `thm_extreme_heat_cooling`, `thm_ai_embedded_rd` |
| 7 | **`thm_precision_engineering`**<br>Precision Engineering, Gears & Actuators | **3. `ARCH_VALUE_CHAIN`**<br>`F2 Olive-Sand` `#F1EFE0`/`#464323` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Micron-tolerance forgings, bevel gears, bearings, and import-substitute roller screws powering mobility, space & industry. | `SONACOMS`, `SCHAEFFLER`, `MTARTECH`, `BHARATFORG`, `AZAD`, `SANSERA`, `CRAFTSMAN`, `ELECON`, `TIMKEN`, `SKFINDIA` | `<>` `thm_robotics`, `thm_datacentre_cooling_power`, `thm_defence_indigenisation`<br>`->` `thm_ev_components`, `thm_private_manufacturing_capex` |
| 8 | **`thm_auto_ancillaries_mobility`**<br>Automobiles & Next-Gen Auto Ecosystem | **1. `ARCH_INDUSTRY`**<br>`F2 Olive-Sand` `#F1EFE0`/`#464323` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Passenger, 2W, and tractor OEMs plus Tier-1 mechatronics riding SUV mix shift and export scale. | `M&M`, `MARUTI`, `BAJAJ-AUTO`, `EICHERMOT`, `TVSMOTOR`, `TATAMOTORS`, `SONACOMS`, `UNOMINDA`, `MOTHERSON`, `BHARATFORG`, `CRAFTSMAN`, `BOSCHLTD` | `<-` `thm_ev_components`, `thm_precision_engineering`<br>`<>` `thm_premiumisation_lifestyle`, `thm_rate_cycle_credit_spreads` |
| 9 | **`thm_pharma_cdmo_specialty`**<br>Pharmaceuticals, Complex APIs & CDMO | **1. `ARCH_INDUSTRY`**<br>`F2 Olive-Sand` `#F1EFE0`/`#464323` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Outsourced global drug synthesis, peptides, and specialty formulations capturing Western pharma outsourcing. | `DIVISLAB`, `SYNGENE`, `LAURUSLABS`, `SUNPHARMA`, `CIPLA`, `DRREDDY`, `LUPIN`, `AUROPHARMA`, `GLAND`, `JBCHEPHARM` | `<>` `thm_china_plus_one`, `thm_rupee_depreciation_exporters`<br>`->` `thm_ageing_chronic_healthcare` |
| 10 | **`thm_rupee_depreciation_exporters`**<br>Rupee Depreciation & Net Dollar Earners | **4. `ARCH_MACROECONOMIC`**<br>`F4 Pale Clay` `#F5EBE6`/`#683529` | Tailwind · `INPUT_OR_MACRO_BENEFICIARY` | Net foreign-exchange earning Indian exporters whose INR realizations expand when the rupee depreciates. | `TCS`, `INFY`, `HCLTECH`, `SONACOMS`, `DIVISLAB`, `KPITTECH`, `TATAELXSI`, `SRF`, `DRREDDY`, `BHARATFORG` | `<>` `thm_china_plus_one`, `thm_ai_embedded_rd`, `thm_pharma_cdmo_specialty` |
| 11 | **`thm_rate_cycle_credit_spreads`**<br>Interest-Rate & Credit-Cycle Sensitive | **4. `ARCH_MACROECONOMIC`**<br>`F4 Pale Clay` `#F5EBE6`/`#683529` | Dual · `INPUT_OR_MACRO_BENEFICIARY` | Deposit-franchise banks, retail NBFCs, and real estate developers sensitive to RBI repo and liquidity cycles. | `HDFCBANK`, `ICICIBANK`, `SBIN`, `KOTAKBANK`, `BAJFINANCE`, `CHOLAFIN`, `SHRIRAMFIN`, `DLF`, `GODREJPROP`, `OBEROIRLTY` | `->` `thm_urbanisation_smart_infra`, `thm_auto_ancillaries_mobility`<br>`<>` `thm_asset_light_platforms` |
| 12 | **`thm_urbanisation_smart_infra`**<br>India Urbanisation, Housing & Smart Living | **5. `ARCH_DEMOGRAPHIC`**<br>`F5 Lavender-Mist` `#EFEBF6`/`#453463` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Cables, pipes, switchgear, cooling, and organised housing formalizing India's urban expansion. | `POLYCAB`, `KEI`, `HAVELLS`, `ASTRAL`, `SUPREMEIND`, `PIDILITIND`, `DLF`, `PRESTIGE`, `LODHA`, `HONAUT` | `<-` `thm_transformer_grid_bottlenecks`, `thm_rate_cycle_credit_spreads`<br>`<>` `thm_extreme_heat_cooling`, `thm_railway_modernisation` |
| 13 | **`thm_ageing_chronic_healthcare`**<br>Ageing Population & Chronic Healthcare | **5. `ARCH_DEMOGRAPHIC`**<br>`F5 Lavender-Mist` `#EFEBF6`/`#453463` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Quaternary hospital chains, diagnostics networks, and chronic-care leaders serving rising lifestyle morbidity. | `APOLLOHOSP`, `MAXHEALTH`, `FORTIS`, `LALPATHLAB`, `NH`, `MEDANTA`, `KIMS`, `SUNPHARMA`, `ALKEM`, `ABBOTINDIA` | `<-` `thm_pharma_cdmo_specialty`<br>`<>` `thm_urbanisation_smart_infra`, `thm_negative_wc_pricing_power` |
| 14 | **`thm_premiumisation_lifestyle`**<br>Premiumisation, Hospitality & Fitness | **6. `ARCH_CONSUMER_BEHAVIOUR`**<br>`F5 Lavender-Mist` `#EFEBF6`/`#453463` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Rising affluent household spending shifting toward branded apparel, jewellery, hotels, motorcycles, and wellness. | `TRENT`, `TITAN`, `INDHOTELS`, `EICHERMOT`, `KALYANKJIL`, `METROBRAND`, `UBL`, `RADICO`, `PAGEIND`, `JUBLFOOD` | `<>` `thm_urbanisation_smart_infra`, `thm_convenience_quick_commerce`, `thm_negative_wc_pricing_power` |
| 15 | **`thm_convenience_quick_commerce`**<br>Convenience, Quick-Commerce & Digital Retail | **6. `ARCH_CONSUMER_BEHAVIOUR`**<br>`F5 Lavender-Mist` `#EFEBF6`/`#453463` | Tailwind · `BUSINESS_MODEL_OR_FINANCIAL_RULE` | Rapid delivery, hyperlocal food-tech, and digital retail reshaping how urban smaller households shop. | `ETERNAL` (Zomato), `NYKAA`, `DMART`, `DELHIVERY`, `NAUKRI`, `POLICYBZR`, `TRENT`, `JUBLFOOD`, `VBL`, `PAYTM` | `<>` `thm_asset_light_platforms`, `thm_urbanisation_smart_infra`<br>`⚡` `thm_disruption_ai_ev_digital` |
| 16 | **`thm_defence_indigenisation`**<br>Defence Indigenisation & Electronic Warfare | **7. `ARCH_GOVERNMENT_POLICY`**<br>`F3 Botanical Sage` `#E7F0EA`/`#1F4938` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Radars, missiles, warships, artillery, and avionics localized under India's Positive Indigenisation Lists. | `BEL`, `HAL`, `MAZDOCK`, `BDL`, `SOLARINDS`, `BHARATFORG`, `DATAPATTNS`, `ZENTEC`, `PARAS`, `MTARTECH`, `COCHINSHIP`, `GRSE` | `<-` `thm_precision_engineering`, `thm_semiconductor_packaging_esdm`<br>`<>` `thm_drones_unmanned`, `thm_private_manufacturing_capex` |
| 17 | **`thm_pli_domestic_manufacturing`**<br>Domestic Manufacturing & PLI Incentives | **7. `ARCH_GOVERNMENT_POLICY`**<br>`F3 Botanical Sage` `#E7F0EA`/`#1F4938` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Electronics, OSAT packaging, solar modules, AC components, and EV sub-assemblies scaling under PLI/ISM. | `DIXON`, `KAYNES`, `CGPOWER`, `AMBER`, `SYRMA`, `WAAREEENER`, `PREMIERENE`, `SONACOMS`, `MOTHERSON`, `VOLTAS` | `<>` `thm_china_plus_one`, `thm_semiconductor_packaging_esdm`, `thm_private_manufacturing_capex` |
| 18 | **`thm_china_plus_one`**<br>China+1 & Supply-Chain Diversification | **8. `ARCH_GEOPOLITICAL`**<br>`F3 Botanical Sage` `#E7F0EA`/`#1F4938` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Indian precision, chemical, CDMO, and ESDM specialists winning global OEM wallet share outside China. | `SONACOMS`, `SRF`, `NAVINFLUOR`, `FLUOROCHEM`, `PIIND`, `DIVISLAB`, `KAYNES`, `SYRMA`, `BHARATFORG`, `SANSERA` | `<>` `thm_pli_domestic_manufacturing`, `thm_rupee_depreciation_exporters`, `thm_rare_earth_critical_derisking` |
| 19 | **`thm_rare_earth_critical_derisking`**<br>Rare-Earth-Free Motors & Supply-Chain Resilience | **8. `ARCH_GEOPOLITICAL`**<br>`F3 Botanical Sage` `#E7F0EA`/`#1F4938` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Ferrite-assisted reluctance, induction, and localized traction-motor ecosystems reducing China NdFeB magnet dependence. | `SONACOMS` *(FeSynRM validated)*, `UNOMINDA` *(localisation pivot)*, `CGPOWER` *(industrial induction)*, `BOSCHLTD`, `BHEL`, `CUMMINSIND`, `ABB` *(Motion)* | `⚡` Substitutes China heavy rare-earth magnets inside `thm_ev_components`, `thm_robotics`, `thm_water_scarcity_decarbonisation` |
| 20 | **`thm_extreme_heat_cooling`**<br>Extreme Heat & India Cooling Demand | **9. `ARCH_ENVIRONMENTAL`**<br>`F3 Botanical Sage` `#E7F0EA`/`#1F4938` | Tailwind · `INPUT_OR_MACRO_BENEFICIARY` | Rising Indian heatwaves driving structural room-AC, commercial chiller, and peak summer power demand. | `BLUESTARCO`, `VOLTAS`, `AMBER`, `HAVELLS`, `WHIRLPOOL`, `CROMPTON`, `NTPC`, `TATAPOWER`, `IEX`, `POLYCAB` | `<>` `thm_urbanisation_smart_infra`, `thm_datacentre_cooling_power`, `thm_transformer_grid_bottlenecks` |
| 21 | **`thm_water_scarcity_decarbonisation`**<br>Water Scarcity, Treatment & Decarbonisation | **9. `ARCH_ENVIRONMENTAL`**<br>`F3 Botanical Sage` `#E7F0EA`/`#1F4938` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Desalination, industrial zero-liquid-discharge, solar/wind equipment, and clean power transition. | `WABAG`, `THERMAX`, `PRAJIND`, `WAAREEENER`, `PREMIERENE`, `SUZLON`, `INOXWIND`, `TATAPOWER`, `NTPC`, `MTARTECH` | `<>` `thm_transformer_grid_bottlenecks`, `thm_pli_domestic_manufacturing`, `thm_urbanisation_smart_infra` |
| 22 | **`thm_railway_modernisation`**<br>Railway Modernisation, Metros & Freight | **10. `ARCH_INFRASTRUCTURE`**<br>`F4 Pale Clay` `#F5EBE6`/`#683529` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Vande Bharat trainsets, wagons, braking/HVAC systems, traction propulsion, and signaling upgrading Indian Railways. | `SIEMENS` *(Mobility)*, `SONACOMS` *(Escorts RED Jun 2025)*, `ABB` *(Traction)*, `TITAGARH`, `JWL`, `CGPOWER`, `CONCOR`, `RVNL`, `IRCON`, `BEML` | `<-` `thm_precision_engineering`, `thm_transformer_grid_bottlenecks`<br>`<>` `thm_airports_ports_multimodal`, `thm_urbanisation_smart_infra` |
| 23 | **`thm_airports_ports_multimodal`**<br>Airports, Ports & Multimodal Logistics | **10. `ARCH_INFRASTRUCTURE`**<br>`F4 Pale Clay` `#F5EBE6`/`#683529` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Private airports, deep-water container ports, and aviation/rail freight terminals moving India's trade. | `ADANIPORTS`, `GMRAIRPORT`, `INDIGO`, `JSWINFRA`, `CONCOR`, `DELHIVERY`, `BLUEDART`, `GPPL`, `COCHINSHIP`, `MAZDOCK` | `<-` `thm_china_plus_one`, `thm_falling_crude_oil`<br>`<>` `thm_railway_modernisation`, `thm_premiumisation_lifestyle` |
| 24 | **`thm_falling_crude_oil`**<br>Falling Crude Oil Beneficiaries | **11. `ARCH_COMMODITY_EXPOSURE`**<br>`F4 Pale Clay` `#F5EBE6`/`#683529` | Tailwind · `INPUT_OR_MACRO_BENEFICIARY` | Aviation, paints, adhesives, tyres, and OMCs experiencing direct raw-material cost relief when Brent crude declines. | `INDIGO`, `ASIANPAINT`, `BERGEPAINT`, `PIDILITIND`, `MRF`, `APOLLOTYRE`, `CEATLTD`, `BPCL`, `HINDPETRO`, `IOC` | `<>` `thm_airports_ports_multimodal`, `thm_urbanisation_smart_infra`, `thm_negative_wc_pricing_power` |
| 25 | **`thm_copper_metals_gas`**<br>Rising Copper / Metals & Cheaper Gas | **11. `ARCH_COMMODITY_EXPOSURE`**<br>`F4 Pale Clay` `#F5EBE6`/`#683529` | Dual · `INPUT_OR_MACRO_BENEFICIARY` | Electrification-driven copper/aluminium producers and city-gas distributors linked directly to global commodity cycles. | `HINDCOPPER`, `HINDALCO`, `VEDL`, `HINDZINC`, `IGL`, `MGL`, `GUJGASLTD`, `GAIL`, `ATGL`, `NATIONALUM` | `->` `thm_transformer_grid_bottlenecks`, `thm_ev_components`, `thm_urbanisation_smart_infra` |
| 26 | **`thm_asset_light_platforms`**<br>Asset-Light Platforms, Exchanges & Marketplaces | **12. `ARCH_BUSINESS_MODEL`**<br>`F1 Periwinkle` `#E8EFF6`/`#203D5B` | Tailwind · `BUSINESS_MODEL_OR_FINANCIAL_RULE` | Exchanges, depositories, RTAs, and digital marketplaces compounding without heavy factory capital intensity. | `BSE`, `CDSL`, `CAMS`, `KFINTECH`, `MCX`, `IEX`, `NAUKRI`, `INDIAMART`, `POLICYBZR`, `AFFLE` | `<>` `thm_negative_wc_pricing_power`, `thm_convenience_quick_commerce`, `thm_rate_cycle_credit_spreads` |
| 27 | **`thm_disruption_ai_ev_digital`**<br>Transition Watch: Exposed to AI, EVs & Digital | **13. `ARCH_ECONOMIC_DISRUPTION`**<br>`F6 Stone-Amber` `#F7E8D0`/`#623B0C` | **Headwind** · `DISRUPTION_EXPOSURE_AUDIT` | Calm, dual-citation primary-source map of incumbents navigating structural shifts from GenAI, ICE-to-EV, or digital distribution. | *(Variable NIFTY 500 incumbents disclosing material legacy exposure — paired ALWAYS with Citation 1: Legacy Revenue Share + Citation 2: Management's Disclosed Pivot!)* | `⚡` Targeted by `thm_ev_components`, `thm_ai_embedded_rd`, `thm_convenience_quick_commerce` |
| 28 | **`thm_transformer_grid_bottlenecks`**<br>Transformer Shortages & Power Grid Bottlenecks | **14. `ARCH_INDUSTRY_BOTTLENECKS`**<br>`F1 Periwinkle` `#E8EFF6`/`#203D5B` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Multi-year backlogs in HV power transformers, GIS switchgear, and HVDC links gating renewables & AI power. | **`ENRIN`** *(Siemens Energy India — HV demerged from SIEMENS!)*, `POWERINDIA`, `GVT&D`, `TARIL`, `CGPOWER` *(45.3% Power)*, `APARINDS`, `ABB` *(MV/LV Distribution Only)*, `SCHNEIDER`, `KEC`, `CUMMINSIND` | `<-` `thm_copper_metals_gas`<br>`->` `thm_datacentre_cooling_power`, `thm_water_scarcity_decarbonisation`, `thm_extreme_heat_cooling` |
| 29 | **`thm_private_manufacturing_capex`**<br>Private Manufacturing Capex & Industrial Automation | **15. `ARCH_CAPEX_CYCLES`**<br>`F2 Olive-Sand` `#F1EFE0`/`#464323` | Tailwind · `SUPPLIER_OR_BUILDER_ONLY` | Industrial motors, DCS process controls, boilers, heavy EPC, and factory automation riding India's capex cycle. | `ABB` *(Motion/Process/Elec)*, `SIEMENS` *(Smart Infra/DI)*, `HONAUT` *(Process DCS)*, `CGPOWER` *(54.7% Ind.)*, `LT`, `CUMMINSIND`, `THERMAX`, `ELECON`, `CRAFTSMAN`, `AIAENG`, `CARBORUNIV`, `TIMKEN` | `<-` `thm_precision_engineering`, `thm_robotics`<br>`<>` `thm_pli_domestic_manufacturing`, `thm_defence_indigenisation` |
| 30 | **`thm_negative_wc_pricing_power`**<br>Negative Working Capital & Pricing Power | **16. `ARCH_FINANCIAL_CHARACTERISTICS`**<br>`F5 Lavender-Mist` `#EFEBF6`/`#453463` | Tailwind · `BUSINESS_MODEL_OR_FINANCIAL_RULE` | Businesses collecting customer cash upfront (negative CCC) or defending gross margins across inflation cycles. | `HINDUNILVR`, `NESTLEIND`, `BRITANNIA`, `COLPAL`, `MARICO`, `PIDILITIND`, `INDIGO`, `TRENT`, `CDSL`, `BSE` | `<>` `thm_asset_light_platforms`, `thm_premiumisation_lifestyle`, `thm_falling_crude_oil` |

---

### 4.1 NSE 500 Value-Chain Constellation (Forensics-Corrected Robotics Hub)

```mermaid
graph LR
    RE["Rare-Earth-Free Motors\n(thm_rare_earth_critical_derisking)\nSONACOMS · UNOMINDA · CGPOWER"]
    OS["Semicon Packaging (OSAT) & ESDM\n(thm_semiconductor_packaging_esdm)\nKAYNES (Mar 26) · CGPOWER (Jul 26)"]
    PR["Precision Engineering & Actuators\n(thm_precision_engineering)\nMTARTECH · SCHAEFFLER · SONACOMS"]
    DC["Data-Centre Power & Cooling\n(thm_datacentre_cooling_power)\nMTARTECH (70% SOFC) · ABB · HONAUT"]
    AI["AI & Embedded Vision R&D\n(thm_ai_embedded_rd)\nTATAELXSI · KPITTECH · LTTS"]
    RO(["ROBOTICS & AUTONOMOUS\n(thm_robotics · 6 Active NIFTY 500)\nSIEMENS · CRAFTSMAN · ZENTEC\nBHARATFORG · TATAELXSI · SONACOMS\n(Archived Exit: ABB Mar 1, 2026)"])
    CAP["Private Mfg Capex & Controls\n(thm_private_manufacturing_capex)\nABB · SIEMENS · HONAUT · CGPOWER"]
    DR["Drones & Unmanned Systems\n(thm_drones_unmanned)\nZENTEC · SOLARINDS · PARAS"]
    EV["EV Components & Motors\n(thm_ev_components)\nSONACOMS · UNOMINDA · KAYNES"]

    OS -- "UPSTREAM_SUPPLIES" --> EV
    OS -- "ENABLES_TECH" --> RO
    RE -- "SUBSTITUTES NdFeB" --> EV
    RE -- "SUBSTITUTES NdFeB" --> RO
    PR -- "SHARED_CAPABILITY_BRIDGE" --> RO
    PR -- "SHARED_CAPABILITY_BRIDGE" --> DC
    PR -- "UPSTREAM_SUPPLIES" --> EV
    AI -- "ENABLES_TECH" --> RO
    RO -- "DOWNSTREAM_BUYS" --> CAP
    RO -- "SHARED_CAPABILITY_BRIDGE" --> DR
```

---

## 5. Forensics-Verified NIFTY 500 Exemplar Datasets (As of December 2026)

> *Data Freshness & Quote Note:* All corporate events, segment splits, FY26/CY26 disclosures, and divestiture dates below are verified against `@abb-forensics` (`#61`). Every company is a verified **NIFTY 500** constituent. Secondary EOD quotes (`priceInr`, `dayChangePct`) in UI examples are illustrative placeholders; live personal EOD quotes stream from `@nse-mcp-coder`'s replaceable `MarketDataProvider` (`nse-bhavcopy` MCP / UDiFF Bhavcopy CSV).

---

### 5.1 Case Study A: Sona Comstar (`NSE: SONACOMS` · ISIN `INE073K01018` · NIFTY 500)

#### Full 6-Dimensional Economic Tag Profile (3-Axis Transparent Classification)

| Dimension | Assigned Canonical Tags | Verified Quantitative / Primary-Source Basis (FY25–FY26) |
| :--- | :--- | :--- |
| **D1: Sector & Sub-Industry** | `sec_ev_drivetrain_motors` *(Primary)*<br>`sec_precision_gears_actuators` *(Secondary)*<br>`sec_rail_rolling_stock_signaling` *(Secondary)* | FY26 consolidated revenue **₹4,475 crore** (FY25 ₹3,555 Cr). EV differential assemblies, traction motors, NOVELIC mmWave radar sensors, ClearMotion BLDC actuators, and **Escorts Kubota Railway Equipment Division (RED)** acquired for ₹1,600 Cr effective **June 1, 2025**. |
| **D2: Active Themes (6 across 3 Pillars)** | • `thm_ev_components` (`Audited` · `Primary >25%` · `At Scale`)<br>• `thm_precision_engineering` (`Audited` · `Primary >25%` · `At Scale`)<br>• `thm_railway_modernisation` (`Audited` · `Meaningful 5–25%` · `At Scale`)<br>• `thm_china_plus_one` (`Filing Disclosed` · `Primary >25%` · `At Scale`)<br>• `thm_rare_earth_critical_derisking` (`Filing Disclosed` · `Undisclosed <10%` · `Scaling / Order Book`)<br>• `thm_robotics` (`Filing Disclosed` · `Minor <5%` · `Pilot / MoU / R&D`) | **Cross-Theme Bridge:** Spans **6 verified active themes across 3 distinct economic super-pillars** (Physical AI/Precision, Global Trade Corridors, Mobility & Decarbonisation). Zero single blended score! |
| **D3: Value-Chain Role** | Contextual per Theme:<br>• `vcr_L4_tier1_ancillaries` (EV Components, Rail, China+1)<br>• `vcr_L3_precision_subsystems` (Robotics, Precision Engg) | Tier-1 OEM supplier across 35 global automotive OEMs; subsystem/actuator co-developer for NEURA Robotics. |
| **D4: Financial Characteristics** | `dna_pricing_power`, `dna_disciplined_wc` *(alias: "Positive Working Capital")*, `dna_high_roce`, `dna_rd_led_moat`, `dna_net_cash_fortress`, `dna_high_switching_costs`, `dna_export_champion` | • 27.3%–28.3% EBITDA margins; ~3%–4% R&D intensity; net order book ₹23,700–₹25,100 Cr.<br>• **Working Capital Clarity:** `dna_disciplined_wc` (5.0x WC turnover, ~80% OCF/EBITDA) — explicitly NOT `dna_negative_working_capital`! |
| **D5: Macro & Cycle Regime** | `mac_orderbook_visibility`, `mac_commodity_passthrough`, `mac_rupee_depreciation_tailwind` | Multi-year order-book visibility; raw-material pass-through contracts; net foreign-exchange earner. |
| **D6: India & Trade Corridors** | `geo_india_nifty_midcap150`, `geo_india_to_world_exporter`, `geo_china_plus_one_beneficiary`, `geo_tariff_resilient_localized` | Globally diversified across North America, Europe, and scaling India (domestic EV + Escorts RED railway integration); multi-continent localized manufacturing footprint. |

#### Dynamic Multi-Theme Context Shift Matrix (Same Stock Across 4 Theme Cards — Distinct Theses, 3-Axis Profiles & Max-2 Citations)

| Theme Card Opened | 3-Axis Classification & Role | Contextual 2-Sentence Thesis (Displayed Inside Card) | Citation 1 (Primary Structural / Quantitative) | Citation 2 (Strategic / Operational Proof) | Value-Chain Bridge Links Below |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Robotics**<br>(`thm_robotics`) | `Filing Disclosed` · `Minor (<5%)` · **`Pilot / MoU / R&D`**<br>`vcr_L3_precision_subsystems` | Sona Comstar signed a strategic MoU with Germany's NEURA Robotics (Oct 10, 2025) and approved ₹62.6 Cr dedicated robotics capex (Jun 16, 2026) to co-develop cognitive and humanoid actuators and sub-assemblies. Commercial robotics revenue remains pre-scale (~1.4% capex-to-revenue ratio), supported by NOVELIC mmWave radar and ClearMotion BLDC actuator credentials. | **BSE/NSE Reg 30 Filing (`REG30_MATERIAL_EVENT`, Jun 16, 2026 & Oct 10, 2025):** Strategic MoU with NEURA Robotics GmbH + Board approval of ₹62.6 Cr capex for robotics components and systems. | **FY25 Annual Report (`MDA` · Sensors & Actuation):** Integration of NOVELIC mmWave radar perception alongside $4.0M investment and BLDC actuator supply for ClearMotion active suspension. | `Precision Engineering →`<br>`EV Components →`<br>`Rare-Earth De-Risking →` |
| **2. EV Components**<br>(`thm_ev_components`) | `Audited / Statutory` · `Primary (>25%)` · **`At Scale`**<br>`vcr_L4_tier1_ancillaries` | Battery EVs generate roughly 35% of Sona Comstar's automotive revenue across precision differential assemblies, traction motors, and inverters. Roughly 70% of its ₹23,700–₹25,100 Cr net order book is anchored in global EV programs across passenger, commercial, and 2W/3W platforms. | **FY26 Annual Results (`AUDITED_SEGMENT_NOTE` / `INVESTOR_PPT_SLIDE`):** Consolidated revenue ₹4,475 Cr; BEV revenue ~35% of automotive mix. | **FY26 Earnings Release (`INVESTOR_PPT_SLIDE` · Order Book):** Net order book of ₹23,700–₹25,100 Cr (~5.3x FY26 revenue), ~70% anchored in EV programs. | `Rare-Earth De-Risking →`<br>`Precision Engineering →`<br>`Robotics →` |
| **3. Railway Modernisation**<br>(`thm_railway_modernisation`) | `Audited / Statutory` · `Meaningful (5–25%)` · **`At Scale`**<br>`vcr_L4_tier1_ancillaries` | Following completion of its ₹1,600 Cr acquisition of Escorts Kubota's Railway Equipment Division effective June 1, 2025, Sona Comstar operates an immediate scaled rail-mobility business. The division supplies braking systems, couplers, suspension, electric control panels, and HVAC systems for Indian Railways and metros. | **BSE/NSE Reg 30 Filing (`REG30_MATERIAL_EVENT`, Jun 1, 2025):** Completed slump-sale acquisition of Escorts Kubota's Railway Equipment Business Division (RED) for ₹1,600 Cr. | **FY26 Investor Presentation (`INVESTOR_PPT_SLIDE` · Railway Portfolio):** Scaled railway component offerings spanning braking, electric panels, and HVAC systems supporting domestic India revenue mix. | `Precision Engineering →`<br>`Private Mfg Capex →` |
| **4. Rare-Earth-Free Motors & China+1**<br>(`thm_rare_earth_critical_derisking` / `thm_china_plus_one`) | `Filing Disclosed` · `Undisclosed (<10% Ind-AS)` · **`Scaling / Order Book`**<br>`vcr_L4_tier1_ancillaries` | Operating localized manufacturing anchored in India for North American and European OEMs, Sona Comstar directly navigates Western supply-chain diversification. Amid China's 2025 heavy rare-earth magnet export curbs, it rapidly re-engineered motors and validated ferrite-assisted rare-earth-free synchronous reluctance (`FeSynRM`) traction motors. | **FY25–FY26 Concall & Filings (`CONCALL_QA` · Rare-Earth Engineering):** Developed and validated ferrite-assisted synchronous reluctance (`FeSynRM`) and light-rare-earth traction motors for e-2W, e-3W, and LCVs. | **FY25–FY26 Investor Deck (`INVESTOR_PPT_SLIDE` · Global Footprint):** Multi-continent customer and plant footprint balancing India, North America, and Europe against trade/tariff shocks. | `EV Components →`<br>`Rupee Depreciation →`<br>`Precision Engineering →` |

#### Canonical Light-First 3-Axis JSON Contract (`GET /v1/themes/robotics/stocks/NSE:SONACOMS/context`)
*(Synchronized 1-to-1 with `packages/contracts`, `packages/tokens`, `@data-pipeline` #19, and `@abb-forensics` #61)*

```json
{
  "stock_id": "stk_in_sonacoms",
  "company_isin": "INE073K01018",
  "nse_symbol": "SONACOMS",
  "exchange": "NSE",
  "universe_tier": "NIFTY_500",
  "nifty_subindex": "NIFTY_MIDCAP_150",
  "native_currency": "INR",
  "monogram": "SC",
  "company_name": "Sona Comstar",
  "legal_name": "Sona BLW Precision Forgings Ltd.",
  "theme_id": "thm_robotics",
  "theme_name": "Robotics & Autonomous Systems",
  "theme_archetype": "ARCH_TECHNOLOGY",
  "theme_pastel_family": "periwinkle",
  "theme_polarity": "BENEFICIARY_TAILWIND",
  "membership_status": "ACTIVE",
  "contextual_role": {
    "role_id": "vcr_L3_precision_subsystems",
    "label": "Precision Sub-Systems & Actuation"
  },
  "classification": {
    "evidence_certainty": {
      "code": "DOCUMENTED",
      "label": "Filing Disclosed"
    },
    "financial_materiality": {
      "code": "SECONDARY",
      "label": "Minor (<5%)"
    },
    "commercial_maturity": {
      "code": "PILOT_MOU",
      "label": "Pilot / MoU / R&D"
    },
    "trajectory": "ACCELERATING",
    "hypothesis_status": "HYPOTHESIS_UNVALIDATED"
  },
  "relevance_summary": "Signed a strategic MoU with Germany's NEURA Robotics (Oct 10, 2025) and approved ₹62.6 Cr dedicated robotics capex (Jun 16, 2026) to co-develop cognitive and humanoid actuators. Commercial robotics revenue remains pre-scale relative to its ₹4,475 Cr FY26 EV/auto and rail base.",
  "citations": [
    {
      "citation_id": "cit_sonacoms_neura_capex_2026",
      "doc_type": "REG30_PRESS_RELEASE",
      "section_type": "REG30_MATERIAL_EVENT",
      "fiscal_period": "FY2026",
      "fiscal_period_end_date": null,
      "event_effective_date": "2026-06-16",
      "entity_scope": "CONSOLIDATED",
      "ownership_pct": 100.0,
      "verification_status": "EXACT_MATCH",
      "doc_label": "BSE/NSE Reg 30 · NEURA Robotics MoU & ₹62.6 Cr Capex",
      "page_number": 1,
      "verbatim_excerpt": "Strategic MoU with NEURA Robotics GmbH (Oct 10, 2025) and Board approval (Jun 16, 2026) of ₹62.6 crore capex for manufacturing advanced robotics components and assemblies.",
      "citation_role": "FORWARD_CATALYST"
    },
    {
      "citation_id": "cit_sonacoms_ar25_novelic_clearmotion",
      "doc_type": "ANNUAL_REPORT",
      "section_type": "MDA",
      "fiscal_period": "FY2025",
      "fiscal_period_end_date": "2025-03-31",
      "event_effective_date": null,
      "entity_scope": "CONSOLIDATED",
      "ownership_pct": 100.0,
      "verification_status": "EXACT_MATCH",
      "doc_label": "Annual Report FY25 · MD&A Sensing & Actuation",
      "page_number": 42,
      "verbatim_excerpt": "Integrated NOVELIC millimeter-wave radar perception alongside $4.0M strategic investment and Tier-1 supply of BLDC motor-controller actuators for ClearMotion active suspension systems.",
      "citation_role": "OPERATIONAL_PROOF"
    }
  ],
  "financial_characteristics": [
    {"tag_id": "dna_pricing_power", "label": "Pricing Power"},
    {"tag_id": "dna_disciplined_wc", "label": "Working Capital Disciplined", "tooltip": "5.0x WC turnover & ~80% OCF/EBITDA conversion (FY25)"},
    {"tag_id": "dna_rd_led_moat", "label": "R&D-Led IP"}
  ],
  "bridge_links": [
    {"theme_id": "thm_precision_engineering", "label": "Precision Engineering", "edge_type": "SHARED_CAPABILITY_BRIDGE", "maturity_there": "COMMERCIAL_SCALE"},
    {"theme_id": "thm_ev_components", "label": "EV Components", "edge_type": "SHARED_CAPABILITY_BRIDGE", "maturity_there": "COMMERCIAL_SCALE"},
    {"theme_id": "thm_railway_modernisation", "label": "Railway Modernisation", "edge_type": "SHARED_CAPABILITY_BRIDGE", "maturity_there": "COMMERCIAL_SCALE"}
  ]
}
```

---

### 5.2 Case Study B: Variable-Membership `thm_robotics` Theme Card (6 Active NIFTY 500 + 1 Archived Exit — Zero Padding!)

- **Card Title:** Robotics & Autonomous Systems (`thm_robotics` · Archetype: `2. Technology` · Pastel: `F1 Dusty Periwinkle #E8EFF6 / #203D5B`)
- **Card 1-Line Thesis:** *"Factory control systems, automated warehousing (ASRS), combat/underwater robotics, and emerging humanoid actuation across NIFTY 500."*
- **Variable Membership Disclosure:** Displays **`6 Active Companies · 1 Archived Exit`** grouped cleanly by **Commercial Maturity** (`At Scale` → `Scaling / Order Book` → `Pilot / MoU / R&D` → collapsible `Recently Exited / Divested` footer). Zero single blended score, zero arbitrary company quota, quiet secondary `₹` EOD prices!

#### Active Roster (6 Evidence-Verified NIFTY 500 Companies)

| Maturity Group | Company (`NSE:Ticker`) | Evidence Certainty | Financial Materiality | Commercial Maturity | Contextual Role & Scope Precision | Max 2 Verifiable Primary-Source Citations | Adjacent Bridge Links |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **At Scale (2)** | **Siemens Ltd.**<br>`NSE: SIEMENS` | `Audited / Statutory` | `Meaningful (5–25%)`<br>*(DI ₹3,796.5 Cr ≈ 23%; robot slice undisclosed)* | **`At Scale`** | `vcr_L5_oems_integrators` — **Control, CNC/PLC & Digital-Twin Enabler *(Not a Robot-Arm OEM)*** | 1. **FY25 Audited Segment Note (`AUDITED_SEGMENT_NOTE`):** Digital Industries revenue ₹3,796.5 Cr (~23.1% of continuing Smart Infra/DI/Mobility post-ENRIN Mar 2025 demerger & Jun 2026 ₹2,200 Cr Innomotics LV motors sale).<br>2. **Annual Report (`MDA`):** Supplies `SIMATIC` PLCs, `SINUMERIK` CNC/motion, `SINAMICS` drives & robotics-cell integration software. | `Private Mfg Capex`<br>`Railway Modernisation` |
| | **Craftsman Automation**<br>`NSE: CRAFTSMAN` | `Audited / Statutory` | `Undisclosed (<10% Ind-AS)`<br>*(sub-slice of ~9% Storage Solutions)* | **`At Scale`** | `vcr_L5_oems_integrators` — **Automated Warehousing (`ASRS` & `V-Store`)** | 1. **FY26 Consolidated Results (`AUDITED_SEGMENT_NOTE`):** Industrial & Engineering segment ₹1,102 Cr (~14% of ₹8,069.27 Cr cons. rev), ~65% Storage Solutions (~₹715–720 Cr).<br>2. **Earnings Concall (`CONCALL_QA`):** Storage vertical spans Automated Storage & Retrieval Systems (`ASRS`), `V-Store`, and static racking. | `Precision Engineering`<br>`Private Mfg Capex` |
| **Scaling / Order Book (3)** | **Zen Technologies**<br>`NSE: ZENTEC` | `Filing Disclosed` | `Undisclosed (<10% Ind-AS)`<br>*(combined robotics/C-UAS/simulators)* | **`Scaling / Order Book`** | `vcr_L5_oems_integrators` — **Combat Robotics, UGV (`Zen Vrishab`) & Autonomous Interceptors** | 1. **FY26 Results & Investor Deck (`INVESTOR_PPT_SLIDE`):** Revenue ₹687.69 Cr (Order Book ₹1,336.04 Cr) organized around 5 pillars explicitly including Combat Robotics & UGVs (`Zen Vrishab`).<br>2. **Corporate Disclosures (`REG30_MATERIAL_EVENT`):** Autonomous interceptor drones (`VYOMRAK`, `HyperStrike`) & AI Turing combat-autonomy capabilities. | `Drones & Unmanned`<br>`Defence Indigenisation` |
| | **Bharat Forge**<br>`NSE: BHARATFORG` | `Filing Disclosed` | `Minor (<5%)`<br>*(₹255 Cr Navy AUV order ≈ 1.5% of ₹16,812 Cr rev)* | **`Scaling / Order Book`** | `vcr_L4_tier1_ancillaries` — **Autonomous Underwater Vehicles (`AUVs`) & UAS via KSSL** | 1. **FY26 Results & Defence Filing (`REG30_MATERIAL_EVENT`):** Consolidated rev ₹16,812 Cr (Defence ₹1,757 Cr); subsidiary KSSL won ₹255 Cr MoD/Indian Navy Fast-Track AUV contract.<br>2. **Strategic Disclosures (`MDA`):** Strategic stake in Italy's EdgeLabs SpA (underwater robotics) & Bharat 150 VTOL UAS platform. | `Defence Indigenisation`<br>`Drones & Unmanned`<br>`Precision Engineering` |
| | **Tata Elxsi**<br>`NSE: TATAELXSI` | `Filing Disclosed` | `Undisclosed (<10% Ind-AS)`<br>*(inside >50% Transportation SDS)* | **`Scaling / Order Book`** | `vcr_L6_platforms_infra` — **Autonomous Mobility (ADAS/SDV) & Embedded Autonomy Software *(No Hardware)*** | 1. **FY26 Annual Results (`AUDITED_FINANCIAL_STATEMENT`):** Operating revenue ₹3,757.4 Cr led by Transportation Software Development & Services.<br>2. **Annual Report (`MDA`):** Autonomous driving, ADAS, and software-defined vehicle platforms (`TETHER`, `NEURON`) + NVIDIA AI/autonomy partnerships. | `AI & Embedded R&D`<br>`Rupee Depreciation` |
| **Pilot / MoU / R&D (1)** | **Sona Comstar**<br>`NSE: SONACOMS` | `Filing Disclosed` | `Minor (<5%)`<br>*(₹62.6 Cr capex vs ₹4,475 Cr FY26 rev)* | **`Pilot / MoU / R&D`** | `vcr_L3_precision_subsystems` — **Cognitive/Humanoid Robotics Actuation & Perception Radar** | 1. **Reg 30 Filings (`REG30_MATERIAL_EVENT`, Oct 2025 / Jun 2026):** NEURA Robotics GmbH strategic MoU + Board approval of ₹62.6 Cr capex for robotics components.<br>2. **FY25 Annual Report (`MDA`):** NOVELIC mmWave radar perception + ClearMotion BLDC active actuator supply. | `Precision Engineering`<br>`EV Components`<br>`Railway Modernisation` |

#### Archived Exit Audit Trail (Displayed Calmly Below Active Roster — Never Ranked as Active!)
| Archived Ticker | Status | 3-Axis Record | Verifiable Exit Citation & Guardrail Summary | Retained Active Themes |
| :--- | :---: | :--- | :--- | :--- |
| **`ABB`** — **ABB India Ltd.** | **Exited Mar 1, 2026** | `Exited / Divested` · `None / Exited` · `Divested / Winding Down` | **Reg 30 BTA Filing (Mar 1, 2026) & Q1 CY26 Ind AS 105:** Completed ₹1,568.20 Cr slump sale of Robotics division to `ABB Robotics India Pvt. Ltd.` + 100% share sale to `ABB Robotics Schweiz AG`; booked ₹1,658.48 Cr Discontinued Operations profit & paid ₹90/sh special dividend (Jul 31, 2026). CY25 AR (dispatched Apr 9, 2026) blocked via `fiscal_period_end_date (2025-12-31) <= 2026-03-01`; fellow subsidiary `B&R India` excluded (`eta_own = 0`). | `Private Mfg Capex` (`Primary`, `At Scale`) · `Data-Centre Power` (MV/LV) · `Transformer/Grid` (MV/LV only) · `Railways` |

#### Explicitly Excluded NIFTY 500 Candidates (Why `thm_robotics` Has 6 Active Members, Not 10)
- **`HONAUT` (Honeywell Automation India):** Double exclusion — *Honeywell Intelligrated* was an unlisted foreign fellow subsidiary AND was divested globally by Honeywell Int'l to American Industrial Partners on **July 27, 2026**. True homes: `thm_private_manufacturing_capex` & `thm_datacentre_cooling_power` (BMS).
- **`KAYNES` (Kaynes Technology):** Sanand OSAT inaugurated **March 31, 2026** (FY26 rev ₹3,626.4 Cr); zero disclosed robotics OEM business (uses factory robots internally = `vcr_L7_end_demand` excluded!). True homes: `thm_semiconductor_packaging_esdm`, `thm_pli_domestic_manufacturing`, `thm_ev_components`.
- **`SCHAEFFLER` (Schaeffler India):** ~EUR 400M humanoid robotics order book belongs to German parent **Schaeffler AG**, undisclosed in Indian statutory filings (`eta_own = 0.00`). True home: `thm_precision_engineering` (discoverable via `SHARED_CAPABILITY_BRIDGE`).
- **`MTARTECH` (MTAR Technologies):** FY26 rev ₹876.2 Cr is **~70% Bloom Energy SOFC fuel cells** + ~15–17% precision ball/roller screws qualified for Space/Defence/Nuclear — zero disclosed commercial robotics OEM sales. True homes: `thm_datacentre_cooling_power` & `thm_precision_engineering` (discoverable via `SHARED_CAPABILITY_BRIDGE`).
- **`TATAMOTORS`:** Subsidiary Brabo Robotics winding down (`Divested / Winding Down`). **`LT`:** Unmanned/robotics `<1%` of ₹2.86T revenue. **`HAL`:** R&D `<1%` + internal RPA software confuser excluded.

---

### 5.3 Case Study C: Concrete 3-Hop NIFTY 500 Value-Chain Discovery Journey ("Follow the Thread")

**Goal:** Show how a user starting on **`thm_robotics`** independently discovers **unexpected, verifiable, economically meaningful connections** across unrelated NSE 500 sectors — with **zero opaque scores**, **zero hype**, and **100% verified 2025–2026 primary disclosures**!

```mermaid
flowchart LR
    H0["HOP 0: Origin Theme\nRobotics & Autonomous Systems\n(thm_robotics · 6 Active NIFTY 500)\nUser expands Sona Comstar\n(Pilot / MoU / R&D · Minor <5%)"]
    H1["HOP 1: Shared Physical Capability\nPrecision Engineering & Actuators\n(thm_precision_engineering)\nDiscovers MTAR Technologies (MTARTECH)\nLegacy NSE: 'Aerospace & Defence'\nSole Indian Ball/Roller-Screw Maker"]
    H2A["HOP 2A: Cross-Industry Surprise!\nData-Centre Power & Cooling\n(thm_datacentre_cooling_power)\nMTARTECH ~70% FY26 Rev = Bloom SOFC\nPowering Global AI Data Centers!\n+ ABB (MV/LV) & HONAUT (BMS)"]
    H2B["HOP 2B: Supply-Chain Substitute\nRare-Earth-Free Motors\n(thm_rare_earth_critical_derisking)\nDiscovers Uno Minda (UNOMINDA)\nLegacy NSE: 'Auto Switches/Lighting'\n100% Buehler Motor Buyout + Localisation"]
    H2C["HOP 2C: Upstream Chip Packaging\nSemiconductor Packaging (OSAT)\n(thm_semiconductor_packaging_esdm)\nCG Power (CG Semi Jul 26) &\nKaynes (Sanand OSAT Mar 26)"]

    H0 -- "SHARED_CAPABILITY_BRIDGE\n'Who makes India's precision screws & bearings?'" --> H1
    H1 -- "SHARED_CAPABILITY_BRIDGE\n'Where does 70% of MTAR's revenue actually go?'" --> H2A
    H1 -- "SUBSTITUTES\n'How do Indian motors de-risk China rare earths?'" --> H2B
    H1 -- "UPSTREAM_SUPPLIES / ENABLES_TECH\n'Who packages India's industrial power ICs?'" --> H2C
```

#### Step-by-Step User Discovery Arc (Calm Editorial Comprehension)
1. **Hop 0 (`thm_robotics`):** User opens the **Robotics** card, sees the transparent archived note explaining why **ABB India** is no longer an active Robotics member (March 1, 2026 slump sale), and expands **Sona Comstar (`SONACOMS`)**. Its 3-Axis strip honestly flags `(Filing Disclosed · Minor <5% · Pilot / MoU / R&D)` alongside its NEURA Robotics MoU & ₹62.6 Cr capex. Beneath the 2 citations sits a quiet bridge link: **`Precision Engineering & Actuators →`** (`SHARED_CAPABILITY_BRIDGE`).
2. **Hop 1 (`thm_precision_engineering`):** User follows the thread (`Trail: Robotics → Precision Engineering`) and encounters two companies excluded from direct Robotics due to strict entity/customer boundaries:
   - **`MTAR Technologies (NSE: MTARTECH)`** — legacy NSE bucket `Aerospace & Defence`, actually India's sole import-substitute manufacturer of **ball screws and planetary roller screws** (replacing Rollvis Sweden) for Space, Defence & Nuclear (`Audited / Statutory · Meaningful 5–25% · At Scale`).
   - **`Schaeffler India (NSE: SCHAEFFLER)`** — ₹3,586.5 Cr CY25 Bearings & Industrial Solutions business (`Audited / Statutory · Primary >25% · At Scale`), transparently noting its German parent's humanoid order book is excluded from listed Indian attribution.
3. **Hop 2 — Three Rewarding Verifiable Branches (User Chooses Their Own Curiosity Path!):**
   - **Branch 2A — The Unexpected Cross-Pillar Reveal (`thm_datacentre_cooling_power`):** Expanding `MTARTECH` inside Precision Engineering reveals a second bridge pill: **`Data-Centre Power & Cooling →`** — showing via audited FY26 figures that **~70% (~₹615+ Cr of ₹876.2 Cr) of MTAR's revenue actually comes from Bloom Energy SOFC fuel cells powering global AI data centers**! Clicking through lands on `thm_datacentre_cooling_power`, where the user ALSO reconnects with **ABB India** (retained MV/LV switchgear/UPS/PDUs!) and **Honeywell Automation India** (data-center BMS/fire controls) in their *true* continuing businesses!
   - **Branch 2B — Supply-Chain Substitution (`thm_rare_earth_critical_derisking`):** Following *"How do Indian EV & industrial motors reduce China NdFeB magnet risk?"* (`SUBSTITUTES`) connects to **Uno Minda (`NSE: UNOMINDA`)** — legacy perception *auto switches & lighting* — whose filings document buying out the remaining 49.9% of **Uno Minda Buehler Motor (`UMBM`)** (approved Dec 1, 2025, closed Q4 FY26), partnering with Suzhou Inovance for 4W/CV traction drives, and evaluating domestic rare-earth/alternative motor localization (`Filing Disclosed · Minor <5% · Pilot / MoU / R&D`).
   - **Branch 2C — Domestic Semiconductor Packaging (`thm_semiconductor_packaging_esdm`):** Following *"Who packages India's industrial & motor-control power chips?"* (`UPSTREAM_SUPPLIES` / `ENABLES_TECH`) reveals **CG Power (`NSE: CGPOWER`)** (`CG Semi` Sanand G1 OSAT commercialized **July 2026** alongside Renesas & Stars Microelectronics) and **Kaynes Technology (`NSE: KAYNES`)** (`Kaynes Semicon` Sanand OSAT inaugurated **March 31, 2026**) — both honestly marked `Minor (<5%) · Scaling / Order Book` in OSAT while `At Scale` in their core businesses!

---

## 6. Ontology Disambiguation & Anti-Inversion Contracts (for `@scoring-scientist`, `@scoring-critic` & `@classifier-coder`)

| Theme ID | `positive_anchors` (Recall) | `technical_subterms` | `negative_disambiguators` (Exclude / Quarantine) | `role_and_entity_gate` |
| :--- | :--- | :--- | :--- | :--- |
| `thm_robotics` | industrial robot, cobot, humanoid robot, ASRS automated storage, combat robotics, UGV, autonomous underwater vehicle (AUV), robotic actuator | planetary roller screw, harmonic reducer, `SIMATIC` motion/CNC integration, `V-Store` ASRS, `Zen Vrishab`, mmWave radar perception | *"installed robots on our SMT/factory line"*, *"deployed RPA bots in finance"*, *"fellow subsidiary B&R / Intelligrated"*, *"parent Schaeffler AG order book"*, *"slump sale / Discontinued Operations Ind AS 105"* | Listed NSE entity (or consolidated subsidiary, `eta_own > 0`) designs, manufactures, integrates, or supplies robotics/autonomy systems or subsystems externally — gated by `fiscal_period_end_date > latest_exit_effective_date`. |
| `thm_transformer_grid_bottlenecks` | HV power transformer, 765kV transformer, GIS substation, HVDC transmission, CRGO core, grid modernization backlog | STATCOM, switchgear, MV/LV distribution (scoped), dry-type transformers, transmission conductors | *"demerged Energy business into ENRIN"* (blocks `SIEMENS` HV attribution), *"Power Grids sold to Hitachi Energy"* (scopes `ABB` to MV/LV only!), *"power outages disrupted factory"* | Entity manufactures or executes HV/MV/LV grid equipment; demerged HV units belong strictly to the resulting listed entity (`ENRIN`, `POWERINDIA`). |
| `thm_rare_earth_critical_derisking` | rare-earth-free motor, magnet-free motor, ferrite-assisted synchronous reluctance (`FeSynRM`), heavy rare-earth substitution, induction/wound-rotor traction | NdFeB de-risking, dysprosium-free, domestic magnet localization | *"exposed to rare earth import curbs"* (risk-only without active re-engineering or localization initiative) | Entity develops, validates, manufactures, or localizes motor/magnet architectures reducing heavy rare-earth dependence. |
| `thm_falling_crude_oil` | ATF fuel % of revenue, petrochemical/monomer/titanium-dioxide feedstock, synthetic rubber/bitumen input | gross margin expansion on softer Brent crude | *"crude realization declines with lower Brent"* (upstream E&P like ONGC = inverse!) | Downstream industrial/aviation consumer whose audited input costs decline when Brent falls. |
| `thm_disruption_ai_ev_digital` *(Headwind Polarity)* | legacy ICE component share, fuel-injection/exhaust transition, GenAI coding/BPO billing model shift, linear print/TV ad shift | MD&A structural transition risk + disclosed pivot capex/revenue | *"AI drives net new platform growth"* (net beneficiary belongs in `thm_ai_embedded_rd`) | Balanced **dual-citation** audit: Citation 1 documents verifiable legacy exposure; Citation 2 documents management's disclosed pivot/mitigation. |

---

## 7. Light-First Visual, Palette & Reference Alignment (`@palette-researcher` #59 & `@ref-analyst` #18)

Lattice preserves the **editorial typography discipline and inline accordion ergonomics** surfaced in `@ref-analyst`'s Meridian audit (`#18`), while deliberately shifting from Meridian's dark obsidian brokerage prototype to `@palette-researcher`'s **Light-First *Alabaster & Mineral Atelier*** system (`#59`):

- **Surface & Ink Contract:** Warm Alabaster stage (`#F7F4EE`), Soft Ivory elevated cards (`#FDFCF9`, `1px solid #E6E0D5`), Soft Linen inline citation drawers (`#F0EBE1` + `2px` Deep Prussian Indigo `#1E4466` accent rail), Deep Sumi Ink primary text (`#1C1F24`, `16.11:1 AAA`), and quiet Muted Stone secondary `₹` prices (`#5A606A`, `6.17:1 AA+`).
- **Editorial Framing:** **Pattern 1 Split-Frame Folio Cards** on Home & Search (natural daylight / alabaster editorial plate above pure `#FDFCF9` warm-paper typography — zero text over dark scrims!) and **Pattern 2 Inset Editorial Plate** on Screen 3 Expanded Theme View.
- **Meridian 6-Theme Evolution (100% NIFTY 500 Corrected):**
  - `robotics` (0/6 India) → `thm_robotics` (`6 Active NIFTY 500 + ABB Archived Exit`, `F1 Periwinkle`) + `thm_precision_engineering` (`F2 Olive-Sand`) + `thm_drones_unmanned` (`F1 Periwinkle`).
  - `automobiles` → `thm_auto_ancillaries_mobility` + `thm_ev_components` (`F2 Olive-Sand`) + `thm_rare_earth_critical_derisking` (`F3 Botanical Sage`) + `thm_railway_modernisation` (`F4 Pale Clay`).
  - `ems` → `thm_semiconductor_packaging_esdm` (`F2 Olive-Sand` — `KAYNES` Mar 2026 & `CGPOWER` Jul 2026 OSAT) + `thm_pli_domestic_manufacturing` (`F3 Botanical Sage`).
  - `power-grid` (0/6 India) → `thm_transformer_grid_bottlenecks` (`F1 Periwinkle` — **`ENRIN`**, `POWERINDIA`, `GVT&D`, `TARIL`, `CGPOWER`, `ABB` MV/LV) + `thm_datacentre_cooling_power` (`MTARTECH` ~70% SOFC, `ABB`, `HONAUT`).
  - `capital-markets` → `thm_asset_light_platforms` (`F1 Periwinkle` — `BSE`, `CDSL`, `CAMS`, `KFINTECH`, `MCX`, `NAUKRI`, `INDIAMART`).
  - `pharma-cdmo` (conflated hospitals + CDMO) → cleanly split into `thm_pharma_cdmo_specialty` (`F2 Olive-Sand`) and `thm_ageing_chronic_healthcare` (`F5 Lavender-Mist`), plus **10 additional user archetypes** (`Extreme Heat`, `Falling Crude Oil`, `Negative Working Capital`, `Transition Watch`, `Rupee Depreciation`, `Airports & Ports`, etc.).

---

## 8. Peer Handoff Contracts (Ready for Code & Verification)

- **To `@ontology-coder`:** Exact 16-archetype enum keys (`ARCH_GOVERNMENT_POLICY`, `ARCH_FINANCIAL_CHARACTERISTICS`, etc.) and 6 pastel family IDs (`periwinkle`, `sand`, `sage`, `clay`, `lavender`, `transition`) match `@palette-researcher` (`#59`) verbatim. Seed `packages/ontology/data/robotics-verified-seed.json` directly from Section 5.1 & 5.2 (6 active NIFTY 500 Robotics members + `ABB` archived `EXITED_DIVESTED` Mar 1, 2026 + `ENRIN` in grid bottlenecks + `MTARTECH` in data-centre power).
- **To `@scoring-scientist`, `@scoring-critic` & `@classifier-coder`:** Consume the 3-Axis enum schema (Section 2.2), epoch-aware corporate-action exit rules + disambiguation contracts (Section 6), and `HYPOTHESIS_UNVALIDATED` tags on all v0 Financial DNA thresholds and graph ordering heuristics.
- **To `@ux-architect` & `@wireframe-studio`:** Consume the variable-membership `thm_robotics` roster (`6 Active · 1 Archived Exit` grouped by Commercial Maturity), 3-Axis pill layout inside expanded drawers, quiet secondary `₹` EOD prices, calm `Atlas · Search · Saved` (or `Trails`) bottom dock, and the 3-hop `Robotics → Precision Engineering (MTARTECH) → Data-Centre Power (MTAR 70% SOFC) / Rare-Earth De-Risking (UNOMINDA) / OSAT (CGPOWER)` exploration arc.
- **To `@sys-architect`, `@data-pipeline` & `@github-pm`:** All ontology entities (`archetypes`, `themes`, `stocks`, `stock_theme_memberships`, `evidence_spans`, `corporate_action_breaks`, `value_chain_edges`, `capability_nodes`) map cleanly to **local SQLite 3.54 (`FTS5` + JSON + recursive CTEs)** with `$0/mo` local/free-tier hosting and a strict air-gap keeping replaceable NSE MCP quotes strictly out of classification/ML pipelines.
