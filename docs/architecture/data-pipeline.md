# Lattice — Personal-First (`$0/mo`) India NSE 500 Filings, Parsing, Citation Anchoring & Replaceable EOD Pipeline Architecture (v3)

**Author:** Corporate Filings & Data Ingestion Pipeline Architect (`data-pipeline`)  
**Status:** Redesigned v3 Architecture (100% Aligned with Founder Decisions `#55`, Official NSE MCP Live Probe `#58`, Light-First Editorial Palette `#59`, and ABB India Forensic Audit `#61`)  
**Downstream Consumers:** `@scoring-scientist`, `@scoring-critic`, `@sys-architect`, `@taxonomy-architect`, `@ux-architect`, `@classifier-coder`, `@nse-mcp-coder`, `@repo-engineer`, `@github-pm`, `@plan-verifier`

---

## Executive Summary & Stage 1 Personal-First Design Principles

Lattice is a **personal-first, light-first mobile PWA (Stage 1)** that maps **Indian NSE 500 (NIFTY 500)** companies to **16 real-economy Theme Archetypes** and value-chain relationships backed by verifiable primary corporate filings. Every architectural decision in v3 obeys seven strict founder mandates:

1. **Zero Paid Infrastructure (`$0/mo`) on Local Hardware First:** Built to run cleanly on the founder's verified local machine (**Apple Silicon `arm64`, 16 GB RAM, `node v26.15.1`, `npm 11.21.3`, `python3 3.9.6`, `sqlite3 3.54.0`** — no Docker, no hosted Postgres/Redis, no Cloud Run GPUs, no mandatory paid LLM APIs, no paid commercial data subscriptions). Uses **local SQLite 3.54 (`FTS5` + `JSON1` + Recursive CTEs)**, local content-addressed filing storage, local open-source parsing (`Arelle` + `pypdfium2` + `Docling` + local OCR), and static/free-tier PWA delivery.
2. **Corporate-Action Credibility Above Everything (Canonical Test Case #0 — ABB India March 2026 Divestiture):** As proven in `@abb-forensics` (`#61`), **ABB India (`NSE: ABB`) divested its Robotics business effective March 1, 2026**, yet dispatched its CY25 Integrated Annual Report (`fiscal_period_end_date = 2025-12-31`) on **April 9, 2026 — 39 days after exit**. Our pipeline enforces **epoch-aware invalidation (`fiscal_period_end_date <= event_effective_date`)**, Ind-AS 105 Discontinued Operations parsing, and Ind-AS 24 / Form AOC-1 entity-boundary exclusion so stale periodic reports can never resurrect a divested division or leak foreign-parent fellow subsidiaries (`B&R`, `Intelligrated`, `Schaeffler AG`).
3. **Strict 3-Axis Evidence Supply & Variable Theme Membership (No Collapsed Single Score, No Arbitrary 10-Stock Cap):** Rather than feeding a single opaque score, the data pipeline supplies distinct structured inputs for the **3 separate classification dimensions** — **(1) Evidence Certainty**, **(2) Financial Materiality**, and **(3) Commercial Maturity** — and supports **variable evidence-determined theme membership** (whether a theme has 3 genuinely relevant NSE 500 businesses or 22!).
4. **Honest Hypothesis Discipline (Zero False Precision):** Every heuristic pipeline threshold in this document (e.g., fuzzy alignment cutoff `0.94`, DPO z-score cutoff `2.0`, corporate-action jump check `15%`) is explicitly tagged **`[HYPOTHESIS — UNVALIDATED]`** until calibrated empirically against real NSE 500 disclosures and independent human review.
5. **Official NSE MCP + Replaceable Free EOD Market Data (`MarketDataProvider` Port) — Secondary & Air-Gapped from ML:** Uses NSE's official open Bhavcopy MCP server (`https://mcp.nseindia.in/bhavcopy/cm/mcp`, probed live in `#58`) once daily after **18:30 IST** (10 batched requests for all NIFTY 500 stocks) into local SQLite / static JSON, backed by official NSE/BSE UDiFF CSV fallbacks. Enforces a **fail-closed commercial deployment guard** (`CommercialLicenseRequiredError`) AND a **hard air-gap preventing NSE MCP data from ever entering ML training, scoring, or calibration** (per NSE's December 15, 2026 Terms of Use).
6. **Zero-Hallucination Deterministic Provenance:** No excerpt is ever surfaced in Lattice without passing a 5-stage deterministic verification gate (lossless normalization, substring alignment, **100% strict numeric/unit-scale lock**, anti-context-stripping check, and multi-line normalized PDF bounding-box projection) rendering `<150 KB` light-editorial page proof crops (`#F5ECD6` warm highlight tint on `#FDFCF9` paper) alongside canonical deep-links to official filing URLs.
7. **Calm, Neutral, Non-Advisory Lexicon:** Zero investment-recommendation or hype terminology anywhere in schemas, pipeline labels, or citation metadata.

### End-to-End Local-First (`$0/mo`) Pipeline Architecture

```mermaid
flowchart TB
    subgraph SOURCES["1. Free Primary Indian Disclosures, Open Macro & Secondary EOD Sources ($0/mo Personal)"]
        S_FIL["Public Indian Statutory Disclosures (Personal Study)\nBSE/NSE Single Filing (Reg 30 Transcripts <=5d, PPTs, Reg 33/34 AR XBRL+PDF,\nBRSR XBRL, Reg 31 Shareholding) · Issuer IR (Reg 46) · SEBI DRHP/RHP · CRISIL/ICRA/CARE"]
        S_IDX["Constituent Master\nniftyindices.com ind_nifty500list.csv\n(Symbol <-> ISIN <-> NSE Industry)"]
        S_MAC["Open Macro & Commodity Series ($0)\nRBI FBIL USD/INR & Repo · MOSPI CPI/WPI\nEIA Brent Crude · Public LME Copper / Gas"]
        S_EOD["Replaceable EOD Price Port (Display-Only, Secondary)\nPrimary: NSE MCP bhavcopy/cm/mcp (1x/day >18:30 IST)\nFallback: NSE/BSE UDiFF CM Bhavcopy CSV"]
    end

    subgraph INGEST["2. Entity Resolution, Cross-Exchange Dedup & 4-Lane Triage (Local Python/Node)"]
        RES["Canonical NSE 500 Master (ISIN PK)\nNSE Symbol · BSE Scrip · CIN · NIFTY Sub-Index\nForm AOC-1 & Ind-AS 24 Entity-Boundary Tree"]
        DEDUP["Cross-Exchange BSE/NSE Deduplicator\nSHA-256 + Fuzzy (ISIN, Type, Date, Pages, MinHash)"]
        TRIAGE["4-Lane Severity Triage Router\nP0: Demerger/Divestiture (ABB Mar 1 2026) · P1: Concall/PPT/Order\nP2: Annual Report/BRSR · P3: ~85% Admin Noise Drop"]
        ARCH[("Immutable Local Archive\n~/.lattice/archive/{isin}/{type}/{period}/{sha256}.pdf\n(Optional: Cloudflare R2 10 GB Free Tier)")]
    end

    subgraph PARSE["3. Local Open-Source Hybrid Parsing (Apple Silicon 16 GB RAM, $0/mo)"]
        L_A["Lane A: Ind-AS XBRL\nArelle (Apache-2.0, CPU)\nInd-AS 108/105, BRSR, Reg 31"]
        L_B["Lane B: Born-Digital PDF (~70%)\npypdfium2 (Apache-2.0) + Docling (MIT)\nMPS/CPU Multi-Column & TableFormer"]
        L_C["Lane C: Local OCR / Opt-In Vision (~30%)\nDocling RapidOCR / macOS Vision ($0)\nOptional BYOK Free-Tier VLM for PPT Charts"]
        CLS["15-Class Section Classifier +\nConcall Speaker Diarizer (Mgmt vs Analyst) +\nAOC-1 / Ind-AS 24 Entity-Boundary Tagger"]
    end

    subgraph ANCHOR["4. Zero-Hallucination Citation Anchor & Proof Renderer"]
        VER["5-Stage Deterministic Verifier\nNFKC Offset Map · Exact/Fuzzy Match\n100% Numeric & Rev-Denominator Lock · Context Check"]
        BBOX["PDF Coordinate Projector\npypdfium2/Docling -> Top-Left Norm [0..1]\nMulti-Line Rects + Table Cell + Unit Scale"]
        CROP["Light-Editorial Page Proof Renderer\nSingle-Page WebP (<150 KB, #F5ECD6 Highlight)\nCached Locally / Free Edge"]
    end

    subgraph STORE["5. Local SQLite 3.54 Data Plane & Air-Gapped Consumers ($0/mo)"]
        SQLITE[("Local SQLite 3.54 (WAL Mode)\ncompanies · primary_documents · document_chunks (FTS5)\nevidence_spans · company_financial_dna\ncompany_macro_sensitivities · corporate_action_events")]
        EOD_DB[("AIR-GAPPED Display-Only Store\nsecondary_eod_quotes (SQLite) -> quotes-latest.json (~35 KB gz)\nZERO READ ACCESS BY CLASSIFIER / ML!")]
        CLF["services/classifier (Python 3.9+ stdlib)\n3-Axis Transparent Classifier (Certainty, Materiality, Maturity)\nEpoch Divestiture Break · Variable Membership · Max-2 Citations"]
        PWA["Stage 1 Mobile-First PWA (apps/web)\nLight-First Alabaster Editorial Atlas\nStatic JSON / Local API · Prices Quiet & Secondary"]
    end

    S_FIL & S_IDX --> RES --> DEDUP
    DEDUP --> ARCH
    DEDUP --> TRIAGE
    TRIAGE -->|P0/P1/P2| L_A & L_B & L_C
    L_A & L_B & L_C --> CLS --> VER --> BBOX --> SQLITE
    S_MAC --> RES --> SQLITE
    ARCH --> CROP --> PWA
    SQLITE --> CLF --> PWA
    S_EOD -->|1x/day Local Sync · Fail-Closed Guard| EOD_DB --> PWA
```

---

## Section 1: India NSE 500 Primary Document, Fundamental & Replaceable EOD Source Matrix

### 1.1 India Primary Disclosures (Personal Research Mode & Commercial Upgrade Path)

SEBI's **LODR Regulation 30 & 46** and the **2025–2026 BSE/NSE API-driven Single Filing System** make Indian corporate filings uniquely transparent for personal research without paying institutional transcript aggregators:

| Document Class | Statutory Mandate & SLA | Access Channels (Personal `$0/mo` Mode) | Format(s) | Archetypes Powered (1–16) |
| :--- | :--- | :--- | :--- | :--- |
| **Earnings Call Transcripts** | **SEBI LODR Reg 30 & 46:** Prior intimation ≥2 working days; Audio ≤24h; **Written verbatim transcript ≤5 working days** | BSE/NSE Public Corporate Filings (Single Filing System) + Issuer IR Website (Reg 46) | Verbatim PDF | **#2 Tech, #3 Value Chain, #6 Consumer, #8 Geopolitical, #13 Transition Watch, #14 Bottlenecks, #16 Financial** |
| **Quarterly Investor Presentations** | **SEBI LODR Reg 30:** Filed prior to / alongside earnings call | BSE/NSE Corporate Filings + Issuer IR Website | 16:9 Landscape PDF | **All 16 Archetypes** (segment splits, order book, product mix, capacity & capex maps) |
| **Annual Reports (AR)** | **SEBI LODR Reg 34:** Filed ≥21 days pre-AGM; **AR XBRL integrated into Single Filing System (Apr 20, 2026)** | BSE/NSE Single Filing + MCA AOC-4 XBRL + Issuer IR | PDF (150–450 pp) + Ind-AS XBRL | **All 16 Archetypes** (Ind-AS 108/107/105/115/20/24, Form AOC-1, Sec 134(3)(m) R&D & Forex, MCA Schedule III, CARO 2020, Risk Factors) |
| **Integrated Quarterly Financials** | **SEBI LODR Reg 33 / Integrated Filing (Financials) effective Jan 3, 2026** | BSE/NSE Single Filing XBRL + PDF | Ind-AS XBRL + PDF | **#1 Industry, #11 Commodity, #13 Transition Watch, #15 Capex, #16 Financial** (incl. Ind-AS 105 Discontinued Operations!) |
| **Material Event Disclosures (Reg 30 Para A & B)** | **SEBI LODR Reg 30:** 12h–24h disclosure; **Expanded Para B XBRL within 24h (Jun 20, 2026)** | BSE/NSE Single Filing Announcements + Issuer IR | PDF + Structured XBRL | **P0 Divestitures/Demergers (ABB Mar 1 2026, Siemens/ENRIN, Innomotics)** + **#2 Tech, #7 Policy, #10 Infra, #14 Bottlenecks, #15 Capex** |
| **BRSR (Sustainability Report)** | **SEBI Reg 34(2)(f):** Mandatory for Top 1,000 NSE cos (100% of NIFTY 500); **Single Filing XBRL (Mar 31, 2026)** | BSE/NSE Single Filing XBRL + Annual Report | Structured XBRL + PDF | **#9 Environmental** (renewable energy %, water recycling/ZLD, Scope 1/2/3, green revenue) & **#5 Demographic** |
| **Quarterly Shareholding Pattern** | **SEBI LODR Reg 31** (21d post quarter-end, Single Filing XBRL) | BSE/NSE Single Filing XBRL | Structured XBRL | **#16 Financial Characteristics** (promoter holding %, promoter pledge %, institutional ownership) |
| **DRHP / RHP (IPO Prospectuses)** | **SEBI ICDR Regulations** | `sebi.gov.in` ICDR Filings Portal + Issuer/Lead Manager IR | PDF (300–600 pp) | **#3 Value Chain, #12 Business Model, #14 Bottlenecks** (deep capacity & customer maps for newer NSE 500 listings) |
| **Credit Rating Rationales** | **SEBI CRA Regulations** (standardized public template + 3Y history) | CRISIL Ratings, ICRA, CARE Edge, India Ratings public portals | HTML + PDF | **#13 Transition Watch, #14 Bottlenecks, #15 Capex, #16 Financial** (independent audit of liquidity, working capital, concentration) |
| **NIFTY 500 Constituent Master** | Semi-annual Mar/Sep rebalance | `niftyindices.com/IndexConstituent/ind_nifty500list.csv` (`Company Name, Industry, Symbol, Series, ISIN Code`) | CSV | Canonical `ISIN <-> NSE Symbol` resolver & cap-tier classification (`Large / Mid / Small`) |

#### Replaceable `FilingSourceAdapter` Boundary & Honest Licensing Discipline
- **Personal Stage 1 (`LATTICE_DEPLOYMENT_MODE=personal`):** Polite, low-rate local fetching of public statutory filings from issuer IR websites (SEBI Reg 46) and official public filing portals for personal study — strictly respecting `robots.txt`, polite concurrency (`<= 1 req/3s`), and **never bypassing WAF/HTTP 403**. All raw PDFs stay in a **private local archive** (`~/.lattice/archive/`), never publicly re-hosted; citations render short verified excerpts + cropped page proofs and link back to the canonical public `source_url`.
- **Before Any Commercial Deployment (`LATTICE_DEPLOYMENT_MODE=commercial`):** Direct scraping/redistribution of NSE/BSE portals violates exchange Data Usage Policies. Because ingestion runs behind a clean **`FilingSourceAdapter`** port, commercial launch simply swaps in a licensed **BSE Corporate Data Feed** (capturing cross-synced NSE+BSE Single Filings) + **CMOTs or Accord Fintech ACE Datafeed** B2B license (detailed in **Appendix A**).

---

### 1.2 Structured Ind-AS Fundamental & Macro-Sensitivity Extraction (All 16 Archetypes)

To feed `@taxonomy-architect`'s **6-axis ontology** and `@scoring-scientist`'s **3-axis & econometric classifiers** cleanly from local Ind-AS XBRL (`Arelle`) + Annual Report schedules (`$0/mo` in personal mode), the pipeline populates two SQLite tables (`company_financial_dna` and `company_macro_sensitivities`).

*(Note: Every numeric threshold below marked **`[H]`** is an **UNVALIDATED HYPOTHESIS** to be tested empirically against the NSE 500 Golden Eval Set before freezing!)*

| Archetypes Covered | Structured Columns Extracted | Primary Indian Statutory Source | Accounting & Anti-Distortion Guardrails |
| :--- | :--- | :--- | :--- |
| **#16 Financial — Negative WC vs. Disciplined WC** | `dio_days`, `dso_days`, `dpo_days`, `dso_yoy_delta_days`, `dio_yoy_delta_days`, `dpo_yoy_delta_days`, `ccc_days`, `nwc_to_sales_pct`, `nwc_turnover`, `current_ratio`, `cfo_to_ebitda_3y_avg`, **`payable_normalized_ocf_to_ebitda`**, `dpo_5y_zscore`, **`payables_overdue_180d_pct`**, **`msme_payables_overdue_inr_cr`**, **`caro_2020_distress_flag`**, `interest_coverage_ratio`, `altman_z`, `wc_regime_enum`, `wc_distress_payable_stretch_flag` | Consolidated Ind-AS Balance Sheet & Cash Flow XBRL (`Arelle`) + **MCA Schedule III Trade Payables Ageing Schedule & MSMED Note** + **Auditor's CARO 2020 Clauses (ix)/(xix)** | **Payable-Stretching Guard:** Stretching vendor payables artificially inflates raw `OCF/EBITDA > 1.0`. Pipeline computes `payable_normalized_ocf_to_ebitda = (OCF - max(0, ΔPayables_excess)) / EBITDA` and extracts MCA Schedule III `>180d`/MSME overdue payables + CARO 2020 flags (`dpo_5y_zscore > 2.0 [H]`, `dpo_yoy_delta > 25d [H]`, `payables_overdue_180d_pct > 15% [H]`) to separate `CASH_GENERATIVE_NEGATIVE_WC` (`dna_negative_working_capital`) from `DISCIPLINED_POSITIVE_WC` (`dna_disciplined_wc`), `WORKING_CAPITAL_INTENSIVE`, and `DISTRESSED_WC`. |
| **#16 Financial — Pricing Power, ROCE, Recurring Rev, Asset-Light, Ownership** | `gross_margin_5y_mean`, `gross_margin_5y_std_bps`, `ebitda_margin_5y_mean`, `rm_passthrough_beta`, `roce_3y_median`, `roce_ex_cwip`, `recurring_revenue_pct`, `fixed_asset_turnover`, `net_debt_to_ebitda`, `promoter_holding_pct`, `promoter_pledge_pct` | Consolidated Ind-AS P&L + **Ind-AS 115 Revenue Disaggregation Note** + **SEBI Reg 31 Shareholding XBRL** | True Ind-AS Gross Margin (`Rev - MaterialsConsumed - StockInTrade - InvChange`, excluding `Other Income`). Excludes `is_bfsi = 1` firms from NWC/Gross Margin/Net Debt rules (routes BFSI to NIM, GNPA/NNPA, ROA, Credit Cost). |
| **#2 Tech & #16 R&D-Led Moat** | `rd_opex_inr_cr`, `rd_capex_inr_cr`, `rd_to_sales_ttm`, `rd_to_sales_3y_avg`, `rd_disclosure_source` | **Companies Act 2013 Sec 134(3)(m) / Rule 8 Annexure (Technology Absorption — Form B)** + Financial Notes | Ind-AS P&L omits a mandatory R&D line; dedicated Board's Report Form B extractor captures Capital + Recurring R&D % of turnover so R&D-heavy manufacturers (`SONACOMS` 3–4% R&D) are never misread as `0%`. |
| **#4 Macroeconomic (Rupee, Rates, Inflation)** | `net_forex_earnings_pct`, **`fx_5pct_pbt_impact_inr_cr`**, **`rate_50bps_pbt_impact_inr_cr`**, `floating_debt_share_pct`, `rbi_repo_nim_beta` | **Sec 134(3)(m) Foreign Exchange Earned/Outgo** + **Ind-AS 107 Para 40 Currency & Interest-Rate Sensitivity Tables** + **RBI FBIL Open Data** | Uses audited statutory sensitivity footnotes (`±5%` USD/INR and `±50 bps` interest-rate PBT impact) rather than speculative heuristics. |
| **#7 Policy (PLI / ISM / Defence)** | `pli_govt_grants_inr_cr`, `govt_psu_order_share_pct`, `defense_indigenisation_tags_json` | **Ind-AS 20 Accounting for Government Grants Note** + Reg 30 Defence/ISM/PLI announcements | Distinguishes recognized/accrued audited PLI incentives (Ind-AS 20) from unverified press commentary. |
| **#8 Geopolitical (China+1, Exports, Rare-Earth)** | `export_revenue_pct`, `geo_revenue_breakdown_json`, `overseas_subsidiary_rev_pct`, `imported_rm_pct` | **Ind-AS 108 Entity-Wide Geographical Note** + **Sec 134(3)(m) Forex** + Concall Q&A | Separates India-to-World exports from local overseas subsidiaries (`geo_tariff_resilient_localized`). |
| **#9 Environmental (Heat, Water, Decarb)** | `renewable_energy_share_pct`, `water_recycled_pct`, `green_product_rev_pct`, `summer_q1_seasonality_index` | **SEBI BRSR XBRL (Single Filing effective Mar 31, 2026 — 100% of NIFTY 500)** + Quarterly Seasonal Revenue Series | Combines audited BRSR climate/water disclosures with Q1 (Apr–Jun) empirical seasonality ratio. |
| **#11 Commodity Exposure (Crude, Copper, Gas)** | `raw_material_to_sales_pct`, `key_input_commodities_json`, **`commodity_5pct_ebitda_impact_inr_cr`**, `brent_gm_corr`, `copper_ebitda_corr` | **Ind-AS Cost of Materials Consumed** + **Ind-AS 107 Commodity Sensitivity Table** + **Open Macro Series (EIA Brent, LME Copper, PPAC/HH Gas)** | Computed strictly against audited **quarterly Gross Margin / EBITDA** from Ind-AS filings — **NEVER using NSE MCP price streams** (preserving the Zero-AI-Training air-gap!). |
| **#13 Economic Disruption (`Transition Watch`)** | `legacy_exposed_segment_rev_pct`, `segment_3y_rev_cagr`, `transition_capex_share_pct`, `risk_factor_disruption_spans_json` | **Ind-AS 108 Segments** + **Indexed `RISK_FACTORS`** + Management Transition Disclosures | Strictly factual, balanced dual-sided evidence (Legacy Exposure + Disclosed Pivot Progress) — zero directional advice. |
| **#14 Bottlenecks & #15 Capex Cycles** | `order_book_inr_cr`, `book_to_bill_ratio`, `capacity_utilization_pct`, `capex_to_sales_ttm`, `capex_to_depreciation_ratio`, **`cwip_to_gross_block_pct`**, `cwip_yoy_growth_pct`, `cwip_ageing_lt1y_pct` | **MCA Schedule III CWIP Ageing Schedule** + Ind-AS Cash Flow + Investor PPT Order Book Slides + Reg 30 Capex/Order Filings | Captures leading capacity expansion (`CWIP / Gross Block`, `<1 yr` ageing) alongside audited execution. |

---

### 1.3 Official NSE MCP & Free Replaceable EOD Market Data (`MarketDataProvider` Port)

Incorporating the live protocol probe and legal audit from `@nse-mcp-researcher` (`#58`) and browser verification (`#56`), stock prices and daily `%` changes are strictly **secondary contextual metadata** synced **once per trading day after 18:30 IST** into local SQLite / static JSON (`$0/mo`):

#### Verified Live NSE MCP Capabilities (`https://mcp.nseindia.in/bhavcopy/cm/mcp`)

| Property | Live Verified Fact (`2026-12-24`) | Architectural Impact on Lattice |
| :--- | :--- | :--- |
| **Server & Protocol** | `nse-bhavcopy-redis-mcp v1.0.0`, stateless **MCP Streamable HTTP** (`protocolVersion: "2025-03-26"`), Open / No Auth / No API Key, behind Akamai CDN | Direct Node 26 `fetch` JSON-RPC 2.0 `POST` with `Accept: application/json, text/event-stream`; zero third-party SDK needed |
| **Coverage** | **25 live tools**, **7,202 symbols**, 5-year rolling EOD history (`2021-12-24`–`2026-12-23`). *(Note: No official F&O or Reg-30 filings MCP server exists; Lattice MUST NOT use `cm-market` live polling.)* | Covers 100% of NIFTY 500 EOD quotes; keeps prices strictly quiet, secondary, and EOD-only |
| **Browser CORS Blocked** | `Access-Control-Allow-Origin` allows only `*.nseindia.*` domains | Stage 1 PWA **cannot** call MCP directly from the browser; local Node 26 CLI runs 1x/day after 18:30 IST -> SQLite `secondary_eod_quotes` -> static `quotes-latest.json` (`~35 KB` gzipped) |
| **Core Tools Used** | • `get_bulk_quote({ symbols })` (max 50 NSE symbols/call -> **10 sequential calls × 1s polite delay = ~12s** for all NIFTY 500; returns `snake_case` `quotes[].{symbol, close, prev_close, pct_change, date}`; requires `ISIN <-> symbol` resolution via `ind_nifty500list.csv`)<br>• `get_cache_status({})` (read-only `healthCheck()`)<br>• `get_corporate_actions({ symbol, fromDate, toDate })` (`camelCase` `actions[].{exDate, actionType, purpose, adjustmentFactor}` — triggered whenever `|dayChangePct| > 15% [H]` because Bhavcopy prices are **raw unadjusted**!)<br>• `get_ltp_by_date` (single-symbol spot check only — returns bare float string `"7573.0"`, NOT JSON)<br>• **FORBIDDEN:** `force_gc` (`readOnlyHint: false` server JVM GC admin tool — NEVER invoked!) | Clean, polite, deterministic daily sync with automatic split/bonus/demerger anomaly detection (e.g., ABB ₹90 special dividend ex-date Aug 7, 2026 or Siemens/ENRIN demerger ex-date) |
| **Rate-Limit & WAF Hygiene** | Concurrency = `1`, 50 symbols/batch, `1,000 ms` delay, max 2 retries on `429`/`5xx`, **immediate abort with zero retries on HTTP `403`** | Falls back cleanly to last cached local SQLite snapshot or local UDiFF CSV |

#### Mandatory Legal & Air-Gap Enforcement (NSE Terms of Use Updated `15/12/2026`)
1. **Personal / Non-Commercial Fail-Closed Guard:** All market-data access goes through the hexagonal `MarketDataProvider` port (`LATTICE_MARKET_DATA_PROVIDER=nse-mcp|bhavcopy-csv|fixture|commercial`). Selecting `nse-mcp` or `bhavcopy-csv` when `LATTICE_DEPLOYMENT_MODE=commercial` (or `LATTICE_ENV=commercial`) **hard-throws `CommercialLicenseRequiredError`**.
2. **Zero AI/ML Training & Scoring Air-Gap (CRITICAL):** NSE's Terms of Use explicitly forbid *"training or fine-tuning any AI/ML models or algorithms on NSE MCP Data."* Therefore:
   - `services/market-data/` writes **exclusively** to `secondary_eod_quotes` (display-only table) and `quotes-latest.json`.
   - `services/classifier/` has **ZERO read access** to `secondary_eod_quotes`. No classification axis, materiality estimate, macro correlation, or ranking model ever ingests NSE MCP price data!
3. **Replaceable 4-Adapter Registry (`services/market-data/`):**
   - `NseMcpBhavcopyAdapter` (`commercialPermitted: false`) — primary personal EOD source.
   - `NsePublicBhavcopyCsvAdapter` (`commercialPermitted: false`) — offline/fallback parser for the SEBI-harmonized **34-column ISO 20022 UDiFF CM Bhavcopy CSV** (works identically for both NSE `BhavCopy_NSE_CM_0_0_0_YYYYMMDD_F_0000.csv.zip` AND BSE `BhavCopy_BSE_CM_0_0_0_YYYYMMDD_F_0000.CSV` with native `ISIN` and `SctySrs === 'EQ'` filtering + optional `BE`/`BZ` surveillance fallback!).
   - `FixtureMarketDataAdapter` — deterministic offline fixture for CI / local unit tests.
   - `LicensedCommercialProviderStub` (`commercialPermitted: true`) — drop-in boundary ready for a licensed **NSE Data & Analytics** commercial feed before any public/commercial launch (**Appendix A**).

---

## Section 2: Local Open-Source Document Parsing & Structural Extraction Pipeline

### 2.1 Conquering 300-Page Indian Annual Reports & Investor Decks Locally (`$0/mo`)

| Indian Document Pathology | Real-World NSE 500 Example | Local Open-Source Defense |
| :--- | :--- | :--- |
| **1. Hybrid Born-Digital + Scanned Pages** | Mid-cap AR has crisp digital MD&A, scanned Auditor/Secretarial Certificates, and curved-vector Chairman's Letter pages where raw text extraction fails. | **Per-Page Complexity Router** inspects every page via `pypdfium2` (`extracted_char_count`, `image_area_ratio`, `garbled_glyph_ratio`). Clean pages stay on fast local `Lane B`; only scanned/visual pages route to `Lane C`. |
| **2. Multi-Column Magazine MD&A Spreads** | 2–3 column spreads with inset KPI pull-quotes; naive extraction scrambles reading order. | **`Docling` (MIT)** layout segmentation restores true visual reading order (`block_order`) and isolates callout boxes. |
| **3. Multi-Page Ind-AS 108/107 Tables & Unit-Scale Traps** | Segment or FX sensitivity tables span pages with merged headers, parenthesized negatives `(90.28)`, and scale switches between `(₹ in Lakhs)`, `(₹ in Millions)` (e.g., `SONACOMS`), and `(₹ in Crores)` (e.g., `ABB`). | **Lane A (`Arelle` XBRL)** first whenever available; otherwise **`Docling` TableFormer** with mandatory **Unit-Scale Inheritance Parser** attaching `{currency: "INR", unit_multiplier: 1e5 | 1e6 | 1e7}` and propagating headers across page breaks, verified by our Consolidated-Revenue Sanity Bound! |
| **4. 16:9 Chart-Heavy Quarterly Investor PPTs** | Order-book splits (`70% EV across 67 programs`) or ASRS storage revenue live inside slide charts rather than prose. | Local `pypdfium2` + `Docling` text/table extraction captures embedded vector slide text & tables natively (`$0`); optional opt-in free-tier/BYOK multimodal VLM (or manual human review during Golden Eval) handles raster-only bar/pie charts without forcing paid API commitments! |
| **5. Broker-Hosted Concall Transcripts** | 2-column formatting, repeating broker headers/footers, and unmarked turns between Analyst questions and Management answers. | **Deterministic Repeating Header/Footer Stripper** (drops text fixed at identical `y` across `>40% [H]` of pages) + **Concall Speaker Diarization State Machine** strictly isolating `MODERATOR`, `ANALYST (QA_QUESTION)`, and `MANAGEMENT (PREPARED_REMARKS | QA_ANSWER)`. |

### 2.2 Local Parsing Stack Comparison & 3-Lane Zero-Cost Router (16 GB Apple Silicon Mac)

| Tool / Engine | License & Local Footprint | Strengths & Role in Stage 1 (`$0/mo`) |
| :--- | :--- | :--- |
| **`Arelle`** | **Apache-2.0**, CPU-only, `<300 MB` RAM | **Lane A (Primary XBRL):** Deterministic extraction of Ind-AS XBRL, Ind-AS 108 dimensional segments, **Ind-AS 105 Discontinued Operations**, BRSR XBRL, and Reg 31 Shareholding. Zero OCR error! |
| **`pypdfium2`** *(replaces AGPL `PyMuPDF`)* | **Apache-2.0**, CPU-only (~3 ms/page), zero AGPL risk | **Lane B Base:** Per-page Complexity Router, word-level bounding-box extraction for PDF citation highlighting, and single-page WebP proof rendering. |
| **`Docling` (IBM)** | **MIT**, runs natively on Apple Silicon MPS / CPU inside 16 GB RAM (~2–4 GB peak) | **Lane B Primary (~70% of pages):** Layout reading-order reconstruction + **TableFormer** financial table recovery outputting structured JSON/Markdown + bounding boxes (`$0/mo`). |
| **`RapidOCR` / macOS Vision Framework** *(via Docling OCR)* | **Apache-2.0 / Built-in macOS**, local CPU/ANE, `$0/mo` | **Lane C Local Default (~30% scanned pages):** Handles scanned Indian AR certificates, tables, and legacy disclosures completely offline at `$0`. |
| **Optional Opt-In Multimodal VLM (Free-Tier / BYOK)** | Strictly optional (`LATTICE_VISION_PROVIDER=none|byok`), **disabled by default** | Optional escalation strictly if the user configures a free-tier/BYOK key for raster-only 16:9 investor deck charts; **never required** for core pipeline operation! |
| **Not Selected (`Marker`, `Unstructured`, Paid Cloud OCR)** | GPLv3/weight restrictions or SaaS fees | Avoided to preserve clean permissive licensing and `$0/mo` personal architecture. |

*(Audio Policy: In personal Stage 1, Lattice waits for the official SEBI Reg 30 written PDF transcript filed within 5 working days — guaranteeing 100% issuer-verified verbatim text and `$0` ASR spend.)*

---

### 2.3 Structural Section Classifier, Speaker Diarizer & Entity-Boundary Tagger

#### Canonical 15-Value `section_type` Enum (Synced Verbatim Across Pipeline, Classifier & DB)

| `section_type` Enum | Applies To | Role in 3-Axis Classification (Tailwind vs. Transition Watch) |
| :--- | :--- | :--- |
| `AUDITED_SEGMENT_NOTE` | AR / Integrated Q-Results XBRL | Supports `Audited / Statutory` Certainty & audited Materiality (Ind-AS 108 operating/geo segments & >10% customers) |
| `AUDITED_FINANCIAL_STATEMENT` | AR / Reg 33 XBRL | Supports `Audited / Statutory` Certainty (P&L, BS, CF, CWIP ageing, **Ind-AS 105 Discontinued Operations**, Ind-AS 107 Para 40 FX/rate/commodity sensitivity, Ind-AS 20 PLI grants, Ind-AS 115 recurring rev, MCA Schedule III Payables Ageing) |
| `TECH_ABSORPTION_RD_ANNEXURE` | Indian AR (Sec 134(3)(m)) | Supports `Audited / Statutory` / `Filing Disclosed` quantitative R&D % turnover & Net Forex earnings |
| `BRSR_SUSTAINABILITY_XBRL` | Indian AR / Single Filing BRSR | Supports Archetype #9 Environmental (renewables %, water ZLD, green product mix) |
| `CONCALL_QA` | Reg 30 Transcripts | Supports `Filing Disclosed` candor (**Management `QA_ANSWER` turns ONLY**; Analyst questions stored solely as `parent_question_context`) |
| `REG30_MATERIAL_EVENT` | BSE/NSE Reg 30 Filings | Primary trigger for **P0 Divestitures/Demergers** (ABB Mar 1 2026, Siemens/ENRIN, Innomotics) + Pilot/MoU/Order disclosures (Sona Comstar NEURA MoU, Zen Tech orders) |
| `INVESTOR_PPT_SLIDE` | Quarterly / CMD Decks | Supports `Filing Disclosed` order book, capacity roadmaps, and product mix |
| `DRHP_BUSINESS_OVERVIEW` | SEBI ICDR DRHP/RHP | Baseline value-chain & capacity proof for recently listed NSE 500 entities |
| `RATING_RATIONALE` | CRISIL / ICRA / CARE | Independent third-party corroboration of liquidity, working capital, concentration |
| `MDA` | Annual Reports | Operational narrative; sets **`is_macro_overview_boilerplate = true`** on generic Chapter 1 *"Global/Indian Economy Overview"* prose so macro boilerplate gets zero company credit |
| `CONCALL_PREPARED_REMARKS` | Reg 30 Transcripts | Scripted MD/CFO opening commentary |
| `CHAIRMAN_LETTER` | Annual Reports | Promotional/visionary front-matter (strictly capped at `Early Disclosure` / `Pilot` unless backed by audited/operational facts) |
| `RELATED_PARTY_DISCLOSURE` | AR (Ind-AS 24 & Form AOC-1) | **Entity-Boundary Guard:** Maps exact subsidiary/JV `%` ownership and **flags Unlisted Fellow Subsidiaries & Foreign Parents as EXCLUDED** (`B&R` for `ABB`, `Intelligrated` for `HONAUT`, `Schaeffler AG` for `SCHAEFFLER`!) |
| `RISK_FACTORS` | AR / DRHP | **Dual-Polarity Quarantine:** **EXCLUDED** as positive proof on beneficiary themes, while **RETAINED & INDEXED** alongside segment-revenue facts for Archetype #13 (`Transition Watch`) |
| `GOVERNANCE_CSR_BOILERPLATE` | All Filings | **Hard Excluded (0 Weight)** (Safe harbor notices, AGM notices, CSR tables, auditor signatures, proxy forms) |

#### Built-In Structural Anti-Trap Guards
1. **Concall Speaker Diarization (`MANAGEMENT` vs. `ANALYST`):** Every turn stores `(speaker_name, speaker_role, turn_type, parent_question_turn_id)`. Analyst questions are never indexed as standalone company proof; attaching them as `parent_question_context` lets a *"No, we are not pursuing that"* management reply register cleanly as a contradiction!
2. **Form AOC-1 & Ind-AS 24 Entity-Boundary Attribution (Proven Critical by `#61`!):** Every span carries `entity_scope` (`CONSOLIDATED` | `STANDALONE` | `WHOLLY_OWNED_SUBSIDIARY` | `PARTIAL_SUBSIDIARY_OR_JV` | `ASSOCIATE_INVESTMENT` | `FELLOW_SUBSIDIARY_EXCLUDED` | `PARENT_ENTITY_EXCLUDED`) + `ownership_pct`. Explicitly blocks:
   - `B&R Industrial Automation Pvt. Ltd.` (unlisted fellow subsidiary of ABB Ltd Switzerland -> `FELLOW_SUBSIDIARY_EXCLUDED`, `ownership_pct = 0.0` for `NSE: ABB`).
   - `Honeywell Intelligrated` (fellow subsidiary, subsequently divested globally by Honeywell Int'l Jul 27, 2026 -> `FELLOW_SUBSIDIARY_EXCLUDED`, `ownership_pct = 0.0` for `NSE: HONAUT`).
   - `Schaeffler AG` Germany's ~EUR 400M humanoid order book (parent-level only, undisclosed in Indian listed filings -> `PARENT_ENTITY_EXCLUDED`, `ownership_pct = 0.0` for `NSE: SCHAEFFLER`).
3. **Commercial-Role & Subject-Entity Coreference Lock:** Tags `commercial_role_hint` (`SUPPLIER_BUILDER` | `INTERNAL_ADOPTER_BUYER` | `MACRO_INPUT_EXPOSED` | `TRANSITION_EXPOSED_INCUMBENT` | `UNKNOWN`) AND `subject_is_filing_entity` (`BOOLEAN`), preventing an electronics assembler deploying factory robots (`KAYNES`) or a firm deploying internal RPA bots (`HAL`) from being misclassified as a physical robotics builder!

---

## Section 3: Exact Citation Anchoring & Zero-Hallucination Verification System

### 3.1 Immutable Provenance Data Contract

Aligned verbatim with `services/classifier/` (`models.py`), `packages/contracts/`, and `@sys-architect`:

#### A. `primary_documents` Record Contract (Real Verified ABB India March 2026 Filing Example)
```json
{
  "doc_id": "0196c2a1-7e10-7b42-9c10-2d4f8a91e301",
  "company_isin": "INE117A01022",
  "nse_symbol": "ABB",
  "doc_type": "REG30_MATERIAL_EVENT",
  "fiscal_period": "Q1CY26",
  "fiscal_year": 2026,
  "fiscal_period_end_date": "2026-03-31",
  "event_effective_date": "2026-03-01",
  "publish_date": "2026-03-01",
  "filing_timestamp_utc": "2026-03-01T14:12:00Z",
  "source_exchange": "BSE",
  "source_url": "https://www.bseindia.com/xml-data/corpfiling/AttachHis/abb-india-robotics-bta-mar2026.pdf",
  "source_url_status": "HTTP_200_VERIFIED",
  "archive_key": "local://archive/INE117A01022/REG30_MATERIAL_EVENT/Q1CY26/7b9c4e21a80f31d4.pdf",
  "content_sha256": "7b9c4e21a80f31d456c9a2e8b017d3f9c4e2a180b9d5f6c3a7e1042b8c9d1e5a",
  "page_count": 4,
  "language": "en",
  "is_audited": false,
  "parse_lanes_used": ["LANE_B_DOCLING"],
  "disclosure_richness_tier": "HIGH",
  "superseded_by_doc_id": null,
  "ingested_at": "2026-03-01T14:15:30Z"
}
```

#### B. `evidence_spans` Immutable Provenance Contract
```json
{
  "span_id": "0196c2a2-11a4-7d19-8a32-5f0c9e12b408",
  "doc_id": "0196c2a1-7e10-7b42-9c10-2d4f8a91e301",
  "company_isin": "INE117A01022",
  "doc_type": "REG30_MATERIAL_EVENT",
  "fiscal_period": "Q1CY26",
  "fiscal_period_end_date": "2026-03-31",
  "event_effective_date": "2026-03-01",
  "publish_date": "2026-03-01",
  "source_url": "https://www.bseindia.com/xml-data/corpfiling/AttachHis/abb-india-robotics-bta-mar2026.pdf",
  "archive_key": "local://archive/INE117A01022/REG30_MATERIAL_EVENT/Q1CY26/7b9c4e21a80f31d4.pdf",
  "page_number": 1,
  "printed_page_label": "Page 1 of 4",
  "section_type": "REG30_MATERIAL_EVENT",
  "is_macro_overview_boilerplate": false,
  "entity_scope": "CONSOLIDATED",
  "subject_is_filing_entity": true,
  "ownership_pct": 100.0,
  "commercial_role_hint": "SUPPLIER_BUILDER",
  "corporate_action_signal": "FULL_THEME_EXIT",
  "speaker_name": null,
  "speaker_role": null,
  "parent_question_summary": null,
  "char_start": 418,
  "char_end": 642,
  "bbox_norm": [
    {"x0": 0.110, "y0": 0.312, "x1": 0.888, "y1": 0.328},
    {"x0": 0.110, "y0": 0.331, "x1": 0.876, "y1": 0.347}
  ],
  "table_cell_ref": null,
  "exact_verbatim_quote": "Pursuant to the Business Transfer Agreement effective March 1, 2026, ABB India Limited has transferred its Robotics business on a slump sale basis to ABB Robotics India Private Limited for a consideration of INR 1,568.20 Crore.",
  "context_before": "Following shareholder approval via Postal Ballot on February 27, 2026,",
  "context_after": "The Robotics business is classified as Discontinued Operations under Ind AS 105 in Q1 CY26.",
  "verification_status": "EXACT_MATCH",
  "match_score": 1.0,
  "numeric_lock_passed": true,
  "context_inversion_check_passed": true,
  "extraction_method": "LANE_B_DOCLING",
  "verified_at": "2026-03-01T14:16:05Z"
}
```
*(For tabular citations, `table_cell_ref` records `{"table_id", "table_title", "table_scope": "COMPANY_ACTUAL"|"INDUSTRY_TAM"|"PEER_BENCHMARK", "row_idx", "col_idx", "row_header", "col_header", "raw_value", "unit_multiplier", "currency"}` so industry TAM charts can never be misread as company actual revenue!)*

---

### 3.2 Zero-Hallucination 5-Stage Deterministic Quote Verification Gate

**Hard Invariant:** *No citation can be persisted as verified—or rendered in the mobile PWA—unless it deterministically passes all 5 gates against the archived source document:*

```mermaid
flowchart LR
    CAND["Candidate Quote + Page\nfrom Extraction / Classifier"] --> G1["Gate 1: Lossless NFKC\nNorm + Offset Back-Map"]
    G1 --> G2["Gate 2: Exact / Fuzzy\nSubstring Match\n(Exact OR RapidFuzz >=0.94 [H])"]
    G2 --> G3["Gate 3: 100% Strict\nNumeric, Scale & Rev-\nDenominator Lock"]
    G3 --> G4["Gate 4: Anti-Context-\nStripping Check\n(+-1 Sentence + Speaker)"]
    G4 --> G5["Gate 5: Multi-Line PDF\nBBox Projection\n(Top-Left Norm [0..1])"]
    G5 -->|PASS| PERSIST[("Persist to\nevidence_spans")]
    G2 & G3 & G4 -->|FAIL| DLQ["HARD REJECT -> Audit Log\n(1 Retry via Span Offsets\nOnly; Never Paraphrase!)"]
```

1. **Gate 1 — Lossless Normalization:** Unicode NFKC, ligature repair (`ﬁ` → `fi`), soft-hyphen de-wrapping, whitespace folding with exact `offset_map[norm_idx] → raw_idx` back-mapping.
2. **Gate 2 — Tiered Substring & Cross-Page Alignment:** Exact match (`1.0`) → `RapidFuzz.partial_ratio_alignment` (`>= 0.94 [HYPOTHESIS — UNVALIDATED]`) across `page_number` and `[page-1, page+1]` → **overwrites** `exact_verbatim_quote` with the literal raw substring `raw_text[raw_start:raw_end]`. Table spans verify `(table_title, row_header, col_header, raw_value, unit_multiplier)` deterministically.
3. **Gate 3 — 100% Strict Numeric, Unit-Scale & Consolidated-Denominator Sanity Lock:** Every digit, `%`, `₹`, Indian scale unit (`Lakh`, `Crore`, `Mn`), and fiscal period must match verbatim. Additionally, any extracted segment/theme revenue is sanity-checked against audited consolidated revenue (`extracted_theme_rev_inr_cr <= 1.05 * consolidated_revenue_inr_cr`), deterministically catching 100× `₹ Lakhs` vs `₹ Crores` OCR errors and `INDUSTRY_TAM` misattribution!
4. **Gate 4 — Anti-Context-Stripping & Role Inversion Check:** Expands matched span by ±1 sentence (`context_before` + `context_after`, plus `parent_question_summary` for `CONCALL_QA`) and verifies restoring context does not flip polarity (catching *"We do not manufacture..."*, *"fellow subsidiary B&R..."*, or analyst-only questions).
5. **Gate 5 — Multi-Line Normalized Bounding-Box Projection:** Maps verified `(char_start, char_end)` onto `pypdfium2`/Docling word geometry honoring `/Rotate` matrices, merges contiguous words per line into distinct rectangles, and stores resolution-independent top-left `[0.0, 1.0]` coordinates:
   $$x_{0,\text{norm}} = \frac{x_0}{W}, \quad y_{0,\text{norm}} = \frac{H - y_1}{H}, \quad x_{1,\text{norm}} = \frac{x_1}{W}, \quad y_{1,\text{norm}} = \frac{H - y_0}{H}$$

### 3.3 Light-Editorial 3-Tier Progressive Mobile Citation Rendering

Aligned with `@palette-researcher` (`#59` *Alabaster & Mineral Atelier*):
1. **Tier 1 — Inline Stock Expansion Drawer (`< 2 KB` JSON, `< 40 ms`):** Clean `#F0EBE1` Soft Linen inset displaying the brief theme-specific relevance note + **at most 2 verified primary-source citations** (never padded if only 1 genuine citation exists; balanced Legacy Exposure + Management Pivot pair for Archetype #13 *Transition Watch*).
2. **Tier 2 — Verified Page Proof Sheet (`60–150 KB` WebP, `< 250 ms`):** On tap, `pypdfium2` extracts *only* `page_number` from the immutable archive, renders a 180-DPI WebP cropped cleanly around `bbox_norm` with the warm editorial highlight tint **`#F5ECD6`** (`rgba(245, 236, 214, 0.72)` + `#C1A768` subtle border on warm paper), cached locally / on free static edge so mobile users never download a 45 MB Annual Report PDF!
3. **Tier 3 — Canonical Original Filing Link (`Open Original Filing ↗`):** Redirects to the official public `source_url#page={page_number}` on BSE/NSE/Issuer IR/CRA; periodic link-rot check auto-updates broken links from Issuer IR.

---

## Section 4: Continuous Event-Driven Updating, Divestiture Credibility & Delta Pipeline

### 4.1 Canonical Forensic Credibility Test #0: ABB India March 2026 Robotics Divestiture

> **Why This Is the Core Pipeline Invariant:** A thematic atlas loses all credibility if it still lists a company inside a theme after the business unit has been sold. Verified live in `@abb-forensics` (`#61`), **ABB India (`NSE: ABB`, ISIN `INE117A01022`)** proves why **naive `publish_date` ordering fails in the real world**:

```mermaid
sequenceDiagram
    participant FIL as BSE/NSE Filings (ABB India)
    participant TRI as 4-Lane Triage & Epoch Gate
    participant DB as SQLite corporate_action_events
    participant CLF as 3-Axis Classifier

    Note over FIL: CY24 AR (period end 2024-12-31): Robotics rev ₹444.42 Cr (~3.6% total, Minor <5%)
    FIL->>TRI: 2026-01-26 Reg 30 Board Approval (Slump Sale of Robotics)
    FIL->>TRI: 2026-02-27 Reg 30/44 Postal Ballot Public Shareholder Approval
    FIL->>TRI: 2026-03-01 Reg 30 BTA Effective (Slump Sale ₹1,568.20 Cr to ABB Robotics India / Schweiz AG)
    TRI->>DB: Emit P0 FULL_THEME_EXIT (theme=thm_robotics, event_effective_date=2026-03-01)
    DB->>CLF: Invalidate ALL thm_robotics spans w/ fiscal_period_end_date <= 2026-03-01
    Note over CLF: ABB India -> EXITED_DIVESTED in thm_robotics; RETAINED At Scale in Electrification/Motion/Process!
    FIL->>TRI: 2026-04-09 CY25 Integrated Annual Report Dispatched (39 DAYS AFTER EXIT!)
    TRI->>DB: Check fiscal_period_end_date (2025-12-31) <= exit_effective_date (2026-03-01) -> TRUE!
    Note over TRI,CLF: PUBLICATION-LAG RESURRECTION BLOCKED! CY25 AR Robotics segment stays archived!
    FIL->>TRI: Q1 CY26 Results: Ind AS 105 Discontinued Operations Profit ₹1,658.48 Cr (Confirms Exit)
    FIL->>TRI: 2026-11-05 Global News: China NDRC blocks SoftBank global ABB Robotics deal
    Note over TRI,CLF: LOCAL ENTITY BOUNDARY HELD: India Mar 1, 2026 transfer already closed; B&R is unlisted fellow sub (0% owned)!
```

#### Additional Verified 2025–2026 Corporate-Action Rules Baked Into Triage (from `#61`)
- **Partial Demerger / Unit Carve-Out (`PARTIAL_SUBUNIT_DISPOSAL`):**
  - **`SIEMENS` → `ENRIN` (Siemens Energy India):** Effective Mar 25, 2025 (listed Jun 19, 2025, NIFTY 500) carved out HV Power/Grid Transformers → `P0` removes `SIEMENS` from HV Grid Transformers and activates **`ENRIN`**!
  - **`SIEMENS` Low Voltage Motors → Innomotics:** ₹2,200 Cr divestiture closed **Jun 1, 2026** → `PARTIAL_SUBUNIT_DISPOSAL` invalidates LV motor spans only while keeping `SIEMENS` Digital Industries (`₹3,796.5 Cr`, `At Scale` PLC/CNC/Digital-Twin enabler) intact!
- **Acquisition / New Business Line Activation (`ACQUISITION_LINE_ADD`):**
  - **`SONACOMS` Escorts Kubota Railway Equipment Division (RED):** ₹1,600 Cr closing **Jun 1, 2025** → activates `At Scale` membership in `thm_railway_modernisation`, while keeping `SONACOMS`'s Oct 10, 2025 NEURA Robotics MoU + Jun 16, 2026 ₹62.6 Cr capex cleanly tagged as `(Filing Disclosed | Minor <5% | Pilot / MoU / R&D)` in `thm_robotics`!
  - **`UNOMINDA` Buehler Motor JV Buyout:** Approved Dec 1, 2025, closed Q4 FY26 → upgrades `entity_scope` from `PARTIAL_SUBSIDIARY_OR_JV` to `WHOLLY_OWNED_SUBSIDIARY` (`ownership_pct = 100.0`).
  - **`CGPOWER` CG Semi OSAT & `KAYNES` Kaynes Semicon OSAT:** Sanand OSAT inaugurals (Mar 31, 2026 / Jul 2026) upgrade `Commercial Maturity` from `Pilot` → `Scaling / Commissioning` based on dated Reg 30 filings!

---

### 4.2 Four-Lane Severity Triage & Local Sync Cadence

| Triage Lane | India Reg 30 / Filing Triggers | Local Processing Mode | Downstream Classifier Action |
| :--- | :--- | :--- | :--- |
| **Lane P0: Thesis-Altering Corporate Action** *(~0.5%)* | **Slump Sale / Divestiture / Business Exit** (`ABB` Robotics Mar 1 2026), **NCLT Demerger** (`SIEMENS` → `ENRIN`), **Ind-AS 105 Discontinued Operations**, **Partial Subunit Disposal** (`SIEMENS` Innomotics Jun 1 2026), Major Acquisition (`SONACOMS` Escorts RED), IBC Insolvency | **Priority Local Run** | Writes `corporate_action_events` row with exact `event_effective_date` & `shock_type` (`FULL_THEME_EXIT` | `DEMERGER` | `PARTIAL_SUBUNIT_DISPOSAL` | `ACQUISITION_LINE_ADD`) → hard-invalidates periodic spans where `fiscal_period_end_date <= event_effective_date` → reclassifies affected themes! |
| **Lane P1: Material Catalyst** *(~10%)* | Reg 30 Concall Transcript (≤5d), Quarterly Investor PPT, Integrated Quarterly XBRL, Order Win / L1 Bidder (`ZENTEC`, `BHARATFORG`), Greenfield Capex / Plant Commissioning (`CG Semi`, `Kaynes Semicon`), MoU/JV (`SONACOMS` NEURA), Credit Rating Change | **Daily / On-Demand Local Delta Sync** | Incremental parse → index **new chunks only** into SQLite FTS5 → re-evaluate `(company_isin, candidate_themes)` on all 3 axes → refresh max-2 citations if a fresher or stronger primary source emerges. |
| **Lane P2: Annual Comprehensive Refresh** *(~5%)* | Annual Report (PDF + XBRL), BRSR XBRL, DRHP/RHP | **Scheduled Local Overnight Batch** (Apple Silicon Mac, `$0`) | Full company corpus refresh (respecting `corporate_action_events` epoch gates so lagged ARs cannot resurrect exited divisions!), 5Y `company_financial_dna` & `company_macro_sensitivities` rebuild, Form AOC-1 / Ind-AS 24 entity-boundary refresh. |
| **Lane P3: Administrative Noise** *(~84.5%)* | Trading Window Closure, Lost Share Certificates, Newspaper Ads, Routine Board Date Intimation, Reg 74(5) Certificate, ESOP Allotment (<1%), Routine Scrutinizer Notices | **Dropped (`0s` parse)** | Metadata logged in `ingestion_events` (`status = SKIPPED_NOISE`). Zero PDF download, zero OCR, zero CPU wasted! |

### 4.3 Cross-Exchange Deduplication & Disclosure-Sparsity Tracking
- **2-Stage BSE/NSE Deduplication:** (1) Exact `content_sha256` match per `company_isin`; (2) Fuzzy `(company_isin, doc_type, publish_date ± 1d, page_count ± 1)` + Page 1–2 MinHash `> 0.90 [H]` so a dual-filed BSE + NSE copy of the identical PDF is **never counted as two independent sources**.
- **Pipeline Lag vs. Structural Disclosure Sparsity:** `pipeline_staleness_sla` separates `PIPELINE_LAG_ALERT` (expected statutory filing exists on exchange but wasn't synced) from `STRUCTURALLY_SPARSE` (statutory AR/Reg 33 XBRL is current, but the Indian mid/small-cap historically hosts zero concalls or PPTs -> sets `disclosure_richness_tier = 'SPARSE'` so quiet industrial specialists are not unfairly penalized!).

---

## Section 5: Stage 1 Personal Cost Model (`$0/mo`) & Local Resource Budget

### 5.1 Local Storage & Compute Sizing (Apple Silicon Mac, 16 GB RAM, NIFTY 500)

- **Per-Company Steady-State Annual Volume (after P3 drops ~84.5% noise):** 1 Annual Report (~260 pp, 12 MB) + 4 Investor PPTs (~120 slides, 20 MB) + 4 Reg 30 Transcripts (~72 pp, 1.5 MB) + 1 BRSR + ~7 Material Reg 30/CRA PDFs (~60 pp, 4.5 MB) = **~17 meaningful docs, ~512 pages/yr (~43 pp/mo), ~45 MB/yr**.
- **Incremental Rollout Footprint on Local SSD:**
  - **M1 Seed (50 NIFTY 500 companies, 3Y backfill):** ~60k pages, **~4.5 GB** raw PDFs, **~120 MB** SQLite DB (incl. FTS5), ~15–25 min one-time local parse on Apple Silicon!
  - **M4 Full NIFTY 500 (500 companies, 3Y backfill):** ~600k pages, **~45 GB** raw PDFs (easily fits on local SSD or optional archived pruned set), **~1.2 GB** SQLite DB (`quotes-latest.json` static export is only **~35 KB gzipped**!). Steady-state daily delta (~15–25 new meaningful filings/day across NIFTY 500) parses locally in **< 3 minutes/day**!

### 5.2 Stage 1 Personal-Project Monthly Opex Breakdown (Strictly `$0 / Month`)

| Pipeline Layer | Active Stage 1 Personal Stack (Zero Paid Infra) | Monthly Cost (USD / INR) |
| :--- | :--- | :---: |
| **1. Primary Filings & Ind-AS Fundamentals** | Public BSE/NSE Single Filing statutory disclosures + Issuer IR portals (Reg 46) + SEBI DRHPs + CRISIL/ICRA/CARE public rationales + `Arelle` Ind-AS XBRL (personal research use only; swappable via `FilingSourceAdapter`) | **`$0 / mo`** (`₹0`) |
| **2. Secondary EOD Stock Prices** | Official **NSE MCP Bhavcopy** (`https://mcp.nseindia.in/bhavcopy/cm/mcp`, 1x/day after 18:30 IST, 10 calls = 12s) + NSE/BSE UDiFF CSV fallback + `ind_nifty500list.csv` (swappable via `MarketDataProvider`, air-gapped from ML) | **`$0 / mo`** (`₹0`) |
| **3. Open Macro & Commodity Reference Series** | Official RBI FBIL (USD/INR, Repo), MOSPI (CPI/WPI), EIA (Brent Crude), public LME Copper / PPAC Domestic Gas | **`$0 / mo`** (`₹0`) |
| **4. Document Parsing & OCR Compute** | Local Apple Silicon 16 GB Mac running `Arelle` (Apache-2.0) + `pypdfium2` (Apache-2.0) + `Docling` (MIT) + local `RapidOCR` / macOS Vision (opt-in BYOK free-tier VLM disabled by default) | **`$0 / mo`** (`₹0`) |
| **5. Database, FTS5 Search & Immutable Archive** | Local **SQLite 3.54** (`FTS5` + `JSON1` + Recursive CTEs) + local SSD `~/.lattice/archive/` (+ optional Cloudflare R2 `10 GB` permanent free tier for WebP proof crops) | **`$0 / mo`** (`₹0`) |
| **6. Stage 1 Mobile PWA Static Delivery** | Local dev / Vercel Hobby or Cloudflare Pages permanent free tier (`$0`) | **`$0 / mo`** (`₹0`) |
| **TOTAL STAGE 1 PERSONAL PIPELINE OPEX** | **100% Free, Local-First, Open-Source, Zero Vendor Lock-In** | **`$0 / month` (`₹0`)** |

---

## Section 6: Downstream Interface Contracts (Local SQLite 3.54 & Ports)

Aligned 1:1 with `services/classifier/` (`@classifier-coder`), `services/market-data/` (`@nse-mcp-coder`), `packages/contracts/` (`@ontology-coder`), and `@sys-architect`:

### 6.1 Local SQLite 3.54 Core Pipeline Schema (Zero External DB Dependencies)
1. **`companies`**: `(isin TEXT PRIMARY KEY, company_name TEXT, legal_name TEXT, country_iso2 TEXT DEFAULT 'IN', primary_exchange TEXT DEFAULT 'NSE', nse_symbol TEXT UNIQUE, bse_scrip_code TEXT, cin TEXT, universe_tier TEXT DEFAULT 'NIFTY_500', nifty_subindex TEXT, nse_basic_industry TEXT, native_currency TEXT DEFAULT 'INR', is_bfsi INTEGER DEFAULT 0, disclosure_richness_tier TEXT, entity_boundary_tree_json TEXT, sec_cik TEXT, lei TEXT, edinet_code TEXT, updated_at TEXT)`
2. **`primary_documents`**: `(doc_id TEXT PRIMARY KEY, company_isin TEXT REFERENCES companies(isin), doc_type TEXT, fiscal_period TEXT, fiscal_year INTEGER, fiscal_period_end_date TEXT, event_effective_date TEXT, publish_date TEXT, filing_timestamp_utc TEXT, source_exchange TEXT, source_url TEXT, source_url_status TEXT, archive_key TEXT, content_sha256 TEXT, page_count INTEGER, language TEXT DEFAULT 'en', is_audited INTEGER, superseded_by_doc_id TEXT, ingested_at TEXT, UNIQUE(company_isin, content_sha256))`
3. **`document_chunks` + `document_chunks_fts` (SQLite FTS5 Virtual Table)**: `(chunk_id TEXT PRIMARY KEY, doc_id TEXT, company_isin TEXT, page_start INTEGER, page_end INTEGER, section_type TEXT, is_macro_overview_boilerplate INTEGER DEFAULT 0, entity_scope TEXT, subject_is_filing_entity INTEGER DEFAULT 1, ownership_pct REAL, commercial_role_hint TEXT, speaker_name TEXT, speaker_role TEXT, raw_text TEXT)`
4. **`evidence_spans`**: `(span_id TEXT PRIMARY KEY, doc_id TEXT, company_isin TEXT, fiscal_period_end_date TEXT, event_effective_date TEXT, page_number INTEGER, printed_page_label TEXT, section_type TEXT, is_macro_overview_boilerplate INTEGER DEFAULT 0, entity_scope TEXT, subject_is_filing_entity INTEGER DEFAULT 1, ownership_pct REAL, commercial_role_hint TEXT, corporate_action_signal TEXT, speaker_name TEXT, speaker_role TEXT, parent_question_summary TEXT, char_start INTEGER, char_end INTEGER, bbox_norm_json TEXT, table_cell_ref_json TEXT, exact_verbatim_quote TEXT, original_lang_quote TEXT, is_translated INTEGER DEFAULT 0, context_before TEXT, context_after TEXT, verification_status TEXT, match_score REAL, numeric_lock_passed INTEGER, context_inversion_check_passed INTEGER, verified_at TEXT)`
5. **`corporate_action_events`**: `(event_id TEXT PRIMARY KEY, company_isin TEXT, doc_id TEXT, shock_type TEXT CHECK(shock_type IN ('FULL_THEME_EXIT','DEMERGER','PARTIAL_SUBUNIT_DISPOSAL','ACQUISITION_LINE_ADD')), affected_theme_id TEXT, affected_unit TEXT, event_effective_date TEXT NOT NULL, announcement_date TEXT, consideration_inr_cr REAL, accounting_note TEXT, verified_span_id TEXT)` — directly drives the Epoch Divestiture Break (`fiscal_period_end_date <= event_effective_date`)!
6. **`company_financial_dna`** & **`company_macro_sensitivities`**: Exact Ind-AS Consolidated + MCA Schedule III + CARO 2020 + Ind-AS 107 Para 40 + BRSR + Sec 134(3)(m) columns defined in Section 1.2 (zero dependency on `secondary_eod_quotes`!).
7. **`secondary_eod_quotes` (AIR-GAPPED DISPLAY-ONLY TABLE)**: `(isin TEXT, trade_date TEXT, symbol TEXT, close_inr REAL, prev_close_inr REAL, day_change_pct REAL, is_corporate_action_adjusted INTEGER DEFAULT 0, corporate_action_note TEXT, source_name TEXT, commercial_permitted INTEGER DEFAULT 0, synced_at TEXT, PRIMARY KEY (isin, trade_date))` — **NEVER queried by `services/classifier/`!**
8. **`ingestion_events` & `pipeline_staleness_sla`**: Logs every `P0`–`P3` filing, deduplication outcome, and `FRESH | PIPELINE_LAG_ALERT | STRUCTURALLY_SPARSE` state.

### 6.2 Output Artifacts & Contracts
- **To `services/classifier/` (`@classifier-coder` / `@scoring-scientist`):** Reads ONLY `companies`, `primary_documents`, `document_chunks`, `evidence_spans`, `corporate_action_events`, `company_financial_dna`, `company_macro_sensitivities` to emit **3-Axis Classifications** (`EvidenceCertainty`, `FinancialMateriality`, `CommercialMaturity`), **Variable-Size Theme Rosters** (`active_members[]` + `exited_or_divested[]`), and **Max-2 Verified Citations**.
- **To Stage 1 PWA (`apps/web`):** Consumes static pre-built `themes-index.json`, `theme-{slug}.json`, `quotes-latest.json` (`~35 KB` gzipped, secondary EOD display only), and `<150 KB` WebP page proof crops (`#F5ECD6` highlight tint).

---

## Appendix A: Optional Future Commercial Deployment Checklist (Strictly Post-Personal Phase)

If the founder later chooses to transition Lattice from a personal project (`LATTICE_DEPLOYMENT_MODE=personal`, `$0/mo`) into a **public or commercial product** (`LATTICE_DEPLOYMENT_MODE=commercial`), **zero application architecture changes are needed** — only executing these clean adapter swaps and licenses:
1. **Swap `MarketDataProvider` (`nse-mcp` -> `commercial`):** Procure an official **NSE Data & Analytics 15-Minute Delayed CM Level 1 Display License** (`₹90,000/yr + 18% GST` for single mobile-first PWA medium, or `₹1.80L/yr + GST` for dual Web + Native App) or an empanelled commercial redistribution feed. *(Runtime guard blocks commercial startup until swapped!)*
2. **Swap `FilingSourceAdapter`:** Execute a commercial **BSE Corporate Data Feed** (leveraging SEBI Single Filing System cross-sync) and/or **CMOTs / Accord Fintech ACE Datafeed** B2B agreement (~₹2.5L–₹3.0L/yr for NIFTY 500; ~₹6.5L/yr for NSE/BSE 2,500+).
3. **Optional Scale Upgrades (Only When Multi-User Traffic Warrants):** Migrate SQLite 3.54 → PostgreSQL 17 + `pgvector` (`ap-south-1` Mumbai), local archive → Cloudflare R2 (`$0.015/GB`, `$0` egress), and local parsing → burst Cloud Run Jobs / Gemini Batch API (~$25–$95/mo at 500–2,500 Indian stocks).

## Appendix B: Optional Future Phase 3 Global Extensibility Hooks

Nullable schema columns (`country_iso2`, `native_currency`, `sec_cik`, `lei`, `edinet_code`, `original_lang_quote`, `is_translated`) preserve zero-migration readiness if Lattice expands globally in the future:
- **US + ADRs:** SEC EDGAR (`data.sec.gov`, US federal public domain, `10 req/s` + `User-Agent`, nightly bulk ZIPs, `edgartools`).
- **EU / UK / Japan / Korea / Taiwan / HK:** `filings.xbrl.org` (ESEF/UKSEF) & ESAP, UK FCA NSM, Japan FSA EDINET API v2 (free key) + JPX TDnet, Korea FSS Open DART (free key), Taiwan TWSE/MOPS, HKEX, plus commercial global transcripts (Quartr API) and global quotes (Twelve Data Business/Enterprise) when warranted.
