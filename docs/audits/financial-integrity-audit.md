# Lattice Financial Integrity & 500-Company Disclosure Audit

**Audit Date:** 26 December 2026  
**Scope:** Complete NIFTY 500 universe (`500` companies, `106` live topics, `1,061` active memberships, `2` archived exits, `1,212` citations across `packages/ontology/data/nifty500-atlas.json`)  
**Canonical Data Deliverable:** [`packages/ontology/data/structured-financials.json`](../../packages/ontology/data/structured-financials.json)

---

## 1. Executive Summary & Audit Scorecard

Prior to this overhaul, `CompanyProfileView.tsx` relied on regex scraping (`extractVerifiedBreakdown`) over prose `plainShareSummary` and `materialityBasis` strings to build horizontal percentage bars on company profile pages. Our programmatic audit across all **500 NIFTY 500 companies** confirmed that regex percentage scraping produced severe financial misrepresentations across **167 companies** — including mixing revenue with order books, plotting deposit CASA ratios next to loan books and fee-income shares, extracting bank GNPA/NIM ratios or equity stakes as revenue percentages, attributing company-wide or broader-portfolio percentages to narrower Lattice themes, and summing overlapping or multi-period percentages above 100% (up to **237.1%**).

All regex scraping has been eliminated and replaced by a strictly validated, filing-backed structured disclosure dataset (`packages/ontology/data/structured-financials.json`) paired with runtime and compiler anti-misrepresentation gates.

| Audit Dimension | Audited Result |
|---|---|
| Total NIFTY 500 companies audited | **500 / 500** |
| Companies previously matched by legacy regex breakdown | **368 / 500** |
| Companies with flagged legacy regex misrepresentation/mixing defects | **167 / 500** (`79` severe denominator/ratio/misattribution + `88` overlap/multi-period) |
| Companies with verified structured disclosures in `structured-financials.json` | **304 / 500** |
| — Tier 1: Hand-audited flagship, primary-PDF, high-risk & clean-composition companies | **110** (`6` directly verified against primary NSE/BSE/IR PDFs) |
| — Tier 2: Ultra-conservative verified company-level headline facts | **194** |
| Companies cleanly omitted (no unambiguous structured disclosure available) | **196 / 500** (zero guessed charts or scraped bars) |
| Structured disclosure items generated & validated (`0` errors) | **532** (`382` `headlineFacts`, `14` `selectedExposureTables`, `38` `compositionCharts`) |
| Membership citations consolidated into canonical source documents | **1,212 citations → 583 unique company-document URLs** (`629` duplicate entries consolidated across `372` companies; `0` citations deleted) |
| SHA-256 `VERIFIED_EXCERPT` quotes altered | **0 / 772** (strictly byte-locked untouched) |

---

## 2. Primary-PDF Forensic Verifications (6 Flagship Companies)

Every figure below was inspected directly against the primary exchange/issuer PDF at full page resolution.

### 2.1 Cupid Limited (`CUPID`)
- **Primary Filing Inspected:** `CUPID_11112026190931_SE_Intimation_PR_Q2H1FY27.pdf` (6 pages, filed 11 November 2026, Consolidated unaudited results for quarter and half year ended 30 September 2026).
- **Exact Verified Disclosures (pp. 2 & 6):**
  - **H1 FY27 Consolidated Operating Income (Revenue from operations):** **₹342.58 crore** (+137% YoY vs ₹144.25 crore in H1 FY26; Q2 FY27: ₹187.86 crore; H1 Total Income: ₹365.95 crore; H1 Net Profit: ₹100.37 crore).
  - **H1 FY27 Geographic Sales Split (p. 2 — exact whole-number rounded shares):**
    - **Domestic business:** **₹224.64 crore** (**67%** of H1 FY27 sales, up from 41% in FY26).
    - **International business:** **₹112.73 crore** (**33%** of H1 FY27 sales), supported by institutional demand through PFSCM and South Africa's 2025–30 national programme.
  - **Selected Portfolio Disclosure (pp. 2 & 6 — overlaps with Domestic):**
    - **Consumer Healthcare & FMCG business:** **₹166.88 crore** (**49%** of H1 FY27 sales), explicitly reported as leading the domestic business.
    - Page 6 (*About Cupid Limited*) explicitly defines this category: *"Cupid's Consumer Healthcare & FMCG portfolio includes fragrance products (Eau De Parfums, Deodorants and Pocket Perfumes), personal care products (Hair Removal Sprays, Face Wash, Hair & Body Oils, Toilet Sanitizers), wellness products, IVD kits, personal lubricants and other consumer healthcare offerings."*
- **Misattributions Identified & Fixed:**
  1. Legacy UI attributed `33%` (company-wide **International business**) solely to Lattice's `Sexual & Reproductive Health` theme, ignoring that domestic contraceptives sit inside domestic sales and that `33%` is a geographic split.
  2. Legacy UI attributed `49%` (**Consumer Healthcare & FMCG business**) solely to the narrower Lattice `Personal & Home Care` theme, omitting IVD kits, personal lubricants, and wellness products included inside that reported portfolio, and plotting a domestic portfolio subset alongside an international geographic split.
  3. Leaked internal methodology instructions (`"capacity is never used to infer revenue share"` and `"manufacturing capacity is not treated as revenue share"`) appeared in `plainShareSummary` and `materialityBasis`.
- **Structured Resolution:** `Sales mix by geography` (67% Domestic + 33% International = 100%) is rendered as a single-denominator `composition_chart`; `Consumer Healthcare & FMCG business` (₹166.88 crore / 49% of sales) is rendered separately in a `selected_exposure_table` and `headline_fact` preserving Cupid's exact category name and flagging `overlapsWithOthers: true`.

### 2.2 Bharat Heavy Electricals (`BHEL`)
- **Primary Filing Inspected:** `BHEL_14102026151739_Q227suppl.pdf` (12 pages, filed 14 October 2026 — *BHEL Q2 FY2027 Results Supplementary Information*, Standalone basis).
- **Exact Verified Disclosures (pp. 5, 7, 9):**
  - **H1 FY27 Standalone Revenue from Operations (p. 9):** **₹16,998 crore** (+31% YoY vs ₹12,999 crore in H1 FY26; Q2 FY27: ₹9,300 crore, +24% YoY; H1 EBITDA: ₹2,020 crore / 11.6%; H1 PAT: ₹1,192 crore).
  - **H1 FY27 Standalone Total Customer Collection (p. 9):** **₹24,183 crore** (+34% YoY; Trade Receivables ₹9,718 crore / 94 days vs 120 days YoY).
  - **Outstanding Order Book as of 30 September 2026 (p. 7):** **₹2,57,571 crore** (~17.27% YoY growth vs ₹2,19,641 crore as of 30 September 2025; H1 FY27 orders secured ~₹30,000 crore, incl. ~₹4,000 crore in Q2).
  - **Selected Non-Thermal Order-Book Areas (p. 7 — *"Significant outstanding OB in non-thermal areas"*):**
    - **Transportation:** ~₹16,400 crore (`~6.4%` calculated share of ₹2,57,571 crore total OB)
    - **Transmission:** ~₹13,600 crore (`~5.3%` calculated)
    - **Nuclear:** ~₹12,800 crore (`~5.0%` calculated)
    - **Coal gasification:** ~₹9,000 crore (`~3.5%` calculated)
    - **Defence:** ~₹7,300 crore (`~2.8%` calculated)
    - **Hydro:** ~₹6,400 crore (`~2.5%` calculated)
    - **Spares & Service:** ~₹4,000 crore (`~1.6%` calculated)
    - *(Sum of all 7 disclosed non-thermal areas = ~₹69,500 crore, or ~27.0% of total OB; the balance is predominantly thermal power and industrial equipment.)*
- **Misattributions Identified & Fixed:**
  1. Legacy UI mixed a `100% Revenue` bar attributed to `Industrial Machinery & Automation` alongside `6.4%`, `5.3%`, and `2.8%` order-book bars (summing to `114.5%` across incompatible denominators — H1 realised revenue vs 30 September 2026 backlog).
  2. Calculated percentages (~6.4%, ~5.3%, ~2.8%) were presented without marking `isCalculated: true` (Slide 7 discloses rupee crore figures only).
  3. Six citations across five memberships pointed to the same single PDF (`BHEL_14102026151739_Q227suppl.pdf`), displaying 6 repetitive document cards instead of **1 consolidated source document** (`Relevant pages · 5, 7, 9`).
- **Structured Resolution:** Separate `headlineFacts` for Standalone H1 FY27 Revenue (`₹16,998 crore`), Outstanding Order Book (`₹2,57,571 crore`), and Customer Collection (`₹24,183 crore`), followed by a `selected_exposure_table` for all 7 disclosed non-thermal order-book areas (explicitly noting that these partial non-thermal lines do not sum to 100%, with `isCalculated: true` on derived percentages). Zero `composition_chart` is forced.

### 2.3 HDFC Bank (`HDFCBANK`)
- **Primary Filings Inspected:**
  - `press-release-september-2026.pdf` (6 pages, filed 17 October 2026 — Standalone & Consolidated Indian GAAP results for Q2/H1 FY27 ended 30 September 2026).
  - `key-parameters-financial-results-for-the-quarter-ended-sep-30-2026.pdf` (2 pages — Product-Wise Advances p. 1, Financial Metrics p. 2).
- **Exact Verified Disclosures (Standalone Indian GAAP, Q2 FY27 / as of 30 September 2026):**
  - **Total EOP Deposits:** **₹33,274 billion** (+18.8% YoY) — **CASA deposits 31.6%** (₹10,519 bn: Savings ₹7,163 bn + Current ₹3,356 bn) and **Time deposits 68.4%** (₹22,755 bn).
  - **Advances Under Management (AUM):** **₹33,074 billion** (Gross Advances ₹32,195 bn after ₹879 bn IBPC/BRDS/Securitisation) — **Retail ₹17,378 bn** (52.5% calc., incl. Mortgages ₹9,205 bn = 27.8% calc., Personal Loans ₹2,302 bn = 7.0% calc., Payment Business ₹1,185 bn = 3.6% calc.), **Corporate & other wholesale ₹8,635 bn** (26.1% calc.), **Small and mid-market ₹7,061 bn** (21.3% calc.: Business Banking ₹5,259 bn + Commercial Transportation ₹1,802 bn).
  - **Standalone Net Revenue:** **₹484.5 billion** (NII ₹346.2 bn = 71% of net revenue; NIM 3.32% on IEA; Other income ₹138.3 bn, of which Fees & commissions **₹96.9 billion**).
  - **Fee Income Mix (p. 2 — exact disclosed 100% breakdown):** Payments & cards business fees **32%**, Third-party products related fees **24%**, Retail / Small & mid-market assets fees **21%**, Retail liabilities fees **15%**, Wholesale fees **8%**.
- **Misattributions Identified & Fixed:** Legacy UI mixed `32%` (of fee income), `31.6%` (of deposits), and `27.8%` / `21.3%` (of AUM) in one breakdown list, and `thm_home_loans` carried `plainShareSummary: "Core business pillar (>25% revenue)"` despite 27.8% being a share of loan AUM rather than revenue.
- **Structured Resolution:** Four independent `headlineFacts`, one `selected_exposure_table` for key retail/SME advance product lines, and three cleanly separated single-denominator `compositionCharts` (`Advances under management by borrower segment`, `Deposit composition`, and `Fee income composition`).

### 2.4 Sona Comstar (`SONACOMS`)
- **Primary Filing Inspected:** `SONACOMS Q2 FY27 Investor Presentation` (`3dce7b47-7fc3-40fe-91c3-1b5bd64a232b.pdf`, Slides 5, 13, 15 / PDF pp. 6, 14, 16).
- **Exact Verified Disclosures:**
  - **Net Order Book (Slide 13, as of 30 Sep 2026):** **₹251 billion (₹25,100 crore)** = Automotive EV ₹152 bn (**61%**, 44 programs) + Automotive Non-EV ₹77 bn (**31%**, 126 programs) + Railway ₹13 bn (**5%**, 12-month POs) + Robotics & Physical AI ₹9 bn / **₹900 crore** (**4%** rounded / 3.59% exact, 5 programs).
  - **H1 FY27 Revenue Mix by Market Segment (Slide 15):** PV **49%**, Non-Automotive **29%**, E2W/E3W **14%**, CV **7%**, Robotics & Physical AI **1%** (= 100%).
  - **H1 FY27 Revenue Mix by Geography (Slide 15):** **India 51%**, **North America 25%**, **Europe 14%**, **Asia (ex-India) 10%** (= 100%; International combined = **49%**).
  - **Q2 FY27 BEV Revenue (Slide 5):** ₹606.1 crore (₹6,061 mn) = **51% of Automotive Product Revenue** (separate denominator from total consolidated revenue).
- **Correction Caught During Primary-PDF Audit:** `nifty500-atlas.json` previously stated that international markets accounted for the "majority" of consolidated revenue in `thm_china_plus_one`. Slide 15 proves India is **51%** and international is **49%** in H1 FY27 — fixed in both `nifty500-atlas.json` (#154) and `structured-financials.json`.

### 2.5 MTAR Technologies (`MTARTECH`)
- **Primary Filing Inspected:** `MTARTECH_30102026003044_MTAR_Presentation_Q2FY27_Final.pdf` (pp. 7–12).
- **Exact Verified Disclosures:**
  - **H1 FY27 Consolidated Revenue from Operations (p. 12):** **₹767.5 crore** (+162.7% YoY; Q2 FY27: ₹406.8 crore, +200.0% YoY; H1 EBITDA ₹184.2 Cr / 24.0%; H1 PAT ₹110.1 Cr / 14.3%).
  - **H1 FY27 Revenue by Reported Sector (pp. 7–10):** Clean Energy — Fuel Cells, Hydel & Others **72%** (₹554.7 Cr), Products & Others **16%** (₹123.8 Cr), Aerospace & Defence **10%** (₹80.2 Cr), Clean Energy — Civil Nuclear Power **1%** (₹8.7 Cr) (99% due to rounding; ₹767.4 Cr vs ₹767.5 Cr total).
  - **Order-Book Disclosures Kept Strictly Separate (p. 9):** Clean Energy closing order book **₹4,075.5 crore**; direct SLB data-centre infrastructure first-article orders **₹45 crore** (data-centre share within Clean Energy fuel cells is not broken out).

### 2.6 Amber Enterprises India (`AMBER`)
- **Primary Filing Inspected:** `Amber-Financial-Results-Q2-FY27.pdf` (p. 13, Unaudited Consolidated Segment Wise Revenue in ₹ lakh, limited-reviewed by S.R. Batliboi & Co. LLP).
- **Exact Verified Disclosures (converted at ₹100 lakh = ₹1 crore):**
  - **H1 FY27 (Six months ended 30 Sep 2026):** Consumer Durables Division **₹4,054.70 crore** (61.6% of gross segment revenue), Electronics Division **₹2,232.73 crore** (33.9%), Railway Sub-system & Defense Division **₹296.77 crore** (4.5%); Gross Segment Total **₹6,584.20 crore**; Less Inter-Segment (₹69.31 Cr); Net Consolidated Revenue from Operations **₹6,514.89 crore**.
  - **Q2 FY27:** Consumer Durables ₹1,251.71 Cr (47.2%), Electronics ₹1,247.89 Cr (47.1%), Railway Sub-system & Defense ₹152.32 Cr (5.7%); Net Revenue ₹2,627.17 Cr.
  - **FY26 Audited:** Consumer Durables **₹8,562.86 crore** (69.2%), Electronics **₹3,268.47 crore** (26.4%), Railway Sub-system & Defense **₹535.40 crore** (4.3%); Gross Segment Total **₹12,366.73 crore**; Net Revenue **₹12,186.48 crore**.
- **Two OCR/Column Errors Caught & Fixed:** Previous prose in `nifty500-atlas.json` contained OCR misreads from the scanned PDF (`₹8,362 Cr` / `~67%` of `₹12,567 Cr` instead of actual audited `₹8,562.86 Cr` / `69.2%` of `₹12,366.73 Cr`) and misattributed FY26 Electronics revenue (`₹3,268.47 Cr`, typed as `₹3,261 Cr`) to H1 FY27 (actual H1 FY27: `₹2,232.73 Cr`). Legacy regex also combined FY26 Consumer Durables (`67%`) with off-season Q2 FY27 Electronics (`47%`) and Railway (`5.7%`) to sum to **119.7%**. Both prose (#154) and `structured-financials.json` are now 100% reconciled to p. 13.

---

## 3. Full 500-Company Audit: Legacy Regex Failure Taxonomy

Running an exact simulation of legacy `extractVerifiedBreakdown` across all 500 companies surfaced **167 affected companies** across 8 systemic defect classes (note: many companies exhibited multiple simultaneous failure modes):

| Failure Class | Flagged Companies | Representative Examples Caught & Resolved |
|---|---:|---|
| 1. `100%` company-wide share stacked with secondary themes | **74** | `BHEL`, `AFCONS`, `AZAD`, `JYOTICNC`, `IRFC`, `TRENT`, `LODHA`, `SIGNATURE`, `APLAPOLLO`, `DATAPATTNS`, `TBOTEK`, `MTARTECH`, `SYRMA`, `BALKRISIND` |
| 2. Overlapping themes summing > 100% | **49** | `URBANCO` (`237.1%`), `IDFCFIRSTB` (`207.6%`), `LODHA` (`200.0%`), `SIGNATURE` (`200.0%`), `TRENT` (`198.6%`), `IRFC` (`192.6%`), `GRASIM` (`157.0%`), `PPLPHARMA` (`141.2%`), `TATACAP` (`139.1%`), `NYKAA` (`131.2%`), `BANDHANBNK` (`127.9%`), `FIRSTCRY` (`126.7%`), `ITC` (`126.3%`), `AMBER` (`119.7%`), `BHEL` (`114.5%`) |
| 3. Non-revenue ratios extracted as Revenue / Loan Book | **48** | **Asset quality/NIM:** `BANKINDIA` (1.6% GNPA), `CANBK` (2.55% NIM), `CUB` (3.87% NIM), `CGCL` (1.2% GNPA); **Market share:** `AXISBANK` (13.1% cards), `KFINTECH` (51.3% IPO size), `ICICIAMC` (13.3% MF QAAUM), `VOLTAS` (8.8% Voltbek JV washing machines); **Profit/EBIT share:** `ITC` (74.0% EBIT), `KOTAKBANK` (74.6% PAT), `SUNDARMFIN` (86.5% PAT), `TATAPOWER` (43.7% & 26.0% PAT); **Equity stakes:** `EICHERMOT` (54.4% VECV stake), `AIIL` (88.37% ISARC stake); **Capacity/Volume/Profile:** `NTPC` (43.4% under-construction MW), `MGL` (72.62% gas volume), `CANFINHOME` (67% salaried borrowers) |
| 4. Multi-period mixing inside one company | **44** | `AMBER` (FY26 + Q2 FY27), `CGPOWER` (Q2 FY27 46.5% + FY26 54.3% + 4.0% = 104.8%), `PIIND` (FY26 95.6% + H1 FY27 3.8%), `SONACOMS` (Q2 FY27 + H1 FY27), `ITC` (FY26 + Q2 FY27) |
| 5. Geographic % misattributed to product theme | **28** | `CUPID` (33% International → Reproductive Health), `URBANCO` (87.6% India vs 67.5% India Consumer Services), `SUNPHARMA` (34.5% India formulations), `PFOCUS` (94% outside India), `FIRSTCRY` (68.7% India multi-channel) |
| 6. Mixed denominators (`Revenue` / `Order Book` / `Deposit` / `Loan` / `Fee`) | **11** | `HDFCBANK` (Fee income + Deposit CASA + Loan AUM), `BHEL` (Revenue + Order book), `SONACOMS` (Automotive product rev + Total rev + Order book), `BANDHANBNK` (Deposit mix + Advances), `IDFCFIRSTB`, `AXISBANK`, `KOTAKBANK`, `HDBFS`, `IRFC`, `AFCONS`, `AZAD`, `JYOTICNC`, `BEML` |
| 7. Standalone vs Consolidated scope mixing | **3** | `GRASIM` (10.5% standalone Birla Opus mixed with 46.5%/24%/76% consolidated), `KOTAKBANK`, `DLF` (DevCo vs equity-accounted DCCDL JV) |
| 8. Broader company category attributed to narrower Lattice theme | **8** | `CUPID` (`49%` Consumer Healthcare & FMCG → Personal & Home Care), `MANKIND` (`5.3%` Consumer Healthcare OTC → Sexual & Reproductive Health), `AMBER` (Consumer Durables → Cooling), `VOLTAS` (Unitary Cooling Products), `BBOX` |

All **79 severe** and **88 overlap/multi-period** companies have been resolved via the removal of regex scraping in `CompanyProfileView.tsx` and the Tier-1 hand-audited structured disclosures in `packages/ontology/data/structured-financials.json`.

---

## 4. Canonical Source Document Deduplication Analysis

Across all 500 NIFTY 500 companies, stripping `#page=N` anchors, tracking query parameters (`utm_*`, `fbclid`, `gclid`), and trailing slashes consolidates **1,212 membership citations** into **583 unique company-document URLs** — eliminating **629 duplicate same-document cards** across **372 companies** while retaining 100% of individual claims, excerpts, and page-specific deep links inside each consolidated document row.

| Symbol | Company | Raw Citations | Canonical Docs | Consolidated Pages | Primary Document Title |
|---|---|---:|---:|---|---|
| `BHEL` | Bharat Heavy Electricals | 6 | **1** | `5, 7, 9` | BHEL Q2 FY27 Results Supplementary Information |
| `ITC` | ITC Limited | 6 | **1** | `2, 4, 6` | ITC Limited Q2 & H1 FY27 Unaudited Standalone Financial Results |
| `SONACOMS` | Sona Comstar | 5 | **1** *(+2 other filings)* | `2, 3, 4` | Sona Comstar Q2 FY27 Results Release (Ended Sep 30, 2026) |
| `SBIN` | State Bank of India | 5 | **1** | `9, 10, 11, 12, 14` | State Bank of India Q2 FY27 Analyst Presentation (Nov 3, 2026) |
| `RELIANCE` | Reliance Industries | 5 | **1** | `6, 11, 14, 20, 22` | Reliance Industries Q2 FY27 Consolidated Results Media Release |
| `SUNPHARMA` | Sun Pharma | 5 | **1** | `1, 2` | Sun Pharma Q2 FY27 Financial Results Press Release |
| `POLYCAB` | Polycab India | 5 | **1** | `2, 3, 4, 5` | Polycab India Q2 FY27 Financial Results Press Release |
| `PIDILITIND` | Pidilite Industries | 5 | **1** | `2, 3, 4` | Pidilite Industries Q2 & H1 FY27 Financial Results Press Release |
| `LODHA` | Lodha Developers | 5 | **1** | `5, 9, 10, 29` | Lodha Developers Q2 FY27 Investor Presentation |
| `DLF` | DLF Limited | 5 | **1** | `1, 2` | DLF Limited Q2 FY27 Financial Results Press Release |
| `POLYMED` | Poly Medicure | 5 | **1** | `3, 4, 5` | Poly Medicure Q2 & H1 FY27 Earnings Call Transcript |
| `PHOENIXLTD` | The Phoenix Mills | 5 | **1** | `1, 2, 5` | The Phoenix Mills Q2 & H1 FY27 Results Call Transcript |
| `DIVISLAB` | Divi's Laboratories | 5 | **1** | `6` | Divi's Laboratories Q4 & FY26 Earnings Call Transcript |
| **All 500** | **Total NIFTY 500 Universe** | **1,212** | **583** | — | **629 duplicate document entries consolidated across 372 companies** |

---

## 5. Structured Financial Schema & Validation Gates Enforced (§8)

Every item in `packages/ontology/data/structured-financials.json` conforms 1-to-1 to `FinancialDisclosureItem` and `StructuredFinancialDisclosures` (`apps/web/src/data/types.ts` and `apps/web/src/data/store.ts`):

1. **Mandatory 16 Fields on Every Item:** `id`, `displayKind` (`"headline_fact" | "selected_exposure_table" | "composition_chart"`), `groupTitle`, `metricType`, `reportedCategory`, `value`, `formattedValue`, `unit`, `denominator`, `period`, `scope`, `sourceDocumentTitle`, `sourceUrl`, `sourcePage`, `isCalculated`, `overlapsWithOthers` (plus optional `note` and `linkedThemeId`).
2. **Prohibited Chart Comparisons Enforced Programmatically (Build Gate + Runtime Guard in `store.ts`):**
   - Zero mixing of `revenue`/`revenue_share` with `order_book`/`order_book_share`, `deposits`/`deposit_share`, `advances`/`advance_share`, `fee_income_share`, `capex`, `capacity`, or `volume`.
   - Zero mixing of `domestic_share`/`export_share` with product/segment categories.
   - Zero mixing of incompatible reporting periods or scopes (`Standalone` vs `Consolidated` vs `Subsidiary`).
   - Zero overlapping items (`overlapsWithOthers: true`) inside any `composition_chart`.
   - Every `composition_chart` must have `segments.length >= 2`, `unit === "%"`, and `95.0% <= sum <= 101.5%` (accounting only for minor whole-number rounding or small unallocated residuals noted explicitly).
3. **Formatting & Lexicon Integrity:**
   - Zero truncated monetary values (`...` or `…`), zero legacy `Rs.` formatting in structured labels (`₹` + Indian numbering throughout), zero generic stock-quote URLs, and **0 violations** on `npm run lint:lexicon`.

---

## 6. Sprint-2 (V5) Verification Addendum: RBI Gold-Lending LTV Directions, Flagship Hero Insights, Table Cleanup & Indian Currency Standardisation

### 6.1 Primary Regulatory Verification — RBI Gold-Lending Tiered LTV Directions (`Id=12859`)

Directly fetched and audited against the primary Reserve Bank of India master notification:

- **Official Title:** *Reserve Bank of India (Lending Against Gold and Silver Collateral) Directions, 2025* (Updated as on September 29, 2025)
- **Circular Reference:** `RBI/2025-26/47` · `DOR.CRE.REC.26/21.01.023/2025-26`
- **Date Issued / Updated:** Issued **6 June 2025**; updated **29 September 2025**
- **Official Citation URL:** `https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=12859&Mode=0`
- **Compliance Effective Date (Para 4):** Regulated Entities must comply as expeditiously as possible and **no later than 1 April 2026** (loans sanctioned prior to adoption continue under extant guidelines until maturity).
- **Applicability:** Uniform across all Regulated Entities (scheduled commercial banks, small finance banks, cooperative banks, and NBFCs) for **consumption loans** against eligible gold and silver jewellery/ornaments/coins (distinct from income-generating / productive agricultural and business loans).

| Total Consumption Loan Amount per Borrower (Para 19) | Maximum Permissible LTV Ratio | Additional Regulatory Condition |
| :--- | :---: | :--- |
| **≤ ₹2.5 lakh** | **85%** | Standard collateral-backed consumption limit |
| **> ₹2.5 lakh and ≤ ₹5 lakh** | **80%** | Mandatory credit / repayment-capacity assessment required above ₹2.5 lakh (Para 10) |
| **> ₹5 lakh** | **75%** | Mandatory credit / repayment-capacity assessment required (Para 10) |

**Key Operational Safeguards Verified in the Directions:**
1. **Ongoing Maintenance (Para 20):** The prescribed LTV ceiling must be maintained on an **ongoing basis throughout the loan tenor**, not solely at origination.
2. **Bullet Repayment Loans (Definitions):** For bullet repayment schemes, the LTV ratio is calculated against the **total amount repayable at maturity** (disbursed principal plus accrued interest), rather than principal alone.
3. **Collateral Valuation:** Valuation strictly reckons **net metal weight and actual assay/purity**; precious stones, gems, and making charges are excluded.

---

### 6.2 Primary-PDF Forensic Verifications Added in Sprint 2 (10 Total Primary PDFs Inspected)

In addition to the six primary filings audited in Section 1 (`CUPID`, `BHEL`, `HDFCBANK` x2, `SONACOMS`, `MTARTECH`, `AMBER`), four additional flagship NSE PDFs were downloaded and visually verified page-by-page to power archetype-aware `heroInsight` cards:

| Symbol | Primary Filing Inspected | Verified Headline & Composition Facts | Archetype & `heroInsight` Treatment |
| :--- | :--- | :--- | :--- |
| **TITAN** | `TITAN_05112026165028_SEoutcomeQ227.pdf` (pp. 1–6) | Q2 FY27 consolidated total income **₹20,533 crore** (+25% YoY; H1 ₹41,286 crore; excl. bullion, digital gold & ₹671 crore Ind-AS credit). All 5 operating lines verified: **Jewellery ₹17,495 crore (85.2% calc.**; India ₹16,343 crore, Intl. ₹1,152 crore; EBIT ₹2,300 crore / 13.1%), **Watches ₹1,881 crore (9.2% calc.**; EBIT ₹412 crore / 21.9%), **TEAL ₹636 crore (3.1% calc.)**, **EyeCare ₹281 crore (1.4% calc.)**, **Emerging Businesses ₹171 crore (0.8% calc.)** — sum ₹20,464 crore = **99.7%** (0.3% unallocated). | `jewellery_retail` · Headline `85.2%` with verified 4-bar single-denominator mix (99.7% sum) + full 5-segment `composition_chart`. |
| **INDIGO** | `Indigo1_29102026161010_Press_Release_29102026.pdf` (pp. 1–4) | Q2 FY27 consolidated revenue from operations **₹23,363.8 crore** (+25.9% YoY; passenger ticket ₹20,652.2 crore, ancillary ₹2,480.9 crore; 442 aircraft, 2.75 crore passengers, 80.3% load factor). Total expenses **₹26,188.4 crore** = **Aircraft fuel ₹9,966.8 crore (38.1% of total costs; 42.7% of operating revenue)** + **Other operating costs ex-fuel ₹16,221.6 crore (61.9%)** = exact **100.0%**. Total cash **₹52,685.4 crore** (free ₹39,929.0 crore, restricted ₹12,756.4 crore); net loss ₹1,879.1 crore. | `aviation` · Headline `38.1%` fuel share of total costs (42.7% of revenue) with 2-bar cost structure (100.0% sum). |
| **MUTHOOTFIN** | `MUTHOOTFIN_14052026175029_MFIN_Press_Release_SD.pdf` (pp. 1–4) + Presentation p. 66 | Audited FY26 consolidated loan AUM **₹1.82 lakh crore** (`₹1,81,916 crore`, +49% YoY; PAT ₹10,607 crore, +98% YoY). Consolidated Gold Loan AUM **₹1.65 lakh crore** (`₹1,65,030 crore`, +54% YoY) = **90.7% calc.** vs **Non-gold subsidiaries & other lending ₹16,886 crore (9.3% calc.**; incl. Muthoot Money ₹9,794 crore, Muthoot Homefin ₹3,485 crore). Standalone gold loans ₹1.54 lakh crore (94.6%), backed by **209 tonnes** of pledged gold. | `nbfc_gold` · Headline `90.7%` gold-loan share with 2-bar AUM mix (100.0%) + RBI `Id=12859` tiered LTV regulatory caveat. |
| **ASIANPAINT** | `ASIANPAINT_29102026164544_SEIntimation_Investor_Presentation_Q2FY26-27pdfsigned.pdf` (pp. 18–27) | Q2 FY27 consolidated net sales **₹9,954 crore** (+16.9% YoY; H1 ₹20,475 crore; PBDIT ₹1,557 crore / 15.6%; PAT pre-MI ₹1,085 crore). Standalone (India Decorative & Home Décor core) **₹8,424 crore (84.6% calc.**; H1 ₹17,580 crore; Decorative volume +6.4%, value +14.5%); standalone gross margin **40.3%** (-339 bps YoY; consolidated **39.6%**) after ~25% Q1 material inflation and ~12% pricing hikes. Subsidiaries: International **₹1,096 crore (11.0%)**, APPPG **₹375 crore (3.8%)**; 50:50 JV **PPGAP (₹795 crore)** is equity-accounted outside consolidated net sales. Dahej VAE Phase 1 (1.5 lakh MT p.a.) commissioned within ₹3,250 crore total capex. | `consumer` · Headline `84.6%` India standalone core with 2-bar consolidated split (Standalone 84.6% vs Subsidiaries net of eliminations 15.4%) + 3-column selected business-line table. |

**Archetype & `heroInsight` Coverage (`schemaVersion: 1.1.0`):**
- Every company in `packages/ontology/data/structured-financials.json` (**305 companies**, **549 items**) now carries an explicit `archetype` (`jewellery_retail`, `industrial`, `bank`, `nbfc_gold`, `auto_tech`, `aviation`, `consumer`, `amc_markets`, `general`).
- **51 companies** carry a verified `heroInsight` card, including all 8 named flagships (`TITAN`, `BHEL`, `SONACOMS`, `MUTHOOTFIN`, `INDIGO`, `ASIANPAINT`, `HDFCBANK`, `CUPID`).
- **Strict Bank Guard Enforced:** No company with `archetype: "bank"` (`HDFCBANK`, `ICICIBANK`, `SBIN`, `AXISBANK`, `KOTAKBANK`, etc.) carries `proportionBars` on `heroInsight`, preventing banks' distinct deposits, loan-book, and fee-income denominators from ever being compressed into a single pie or proportion bar.

---

### 6.3 Elimination of Row-by-Row Table Footnote Repetition (All 14 `selectedExposureTables`)

All **14 `selectedExposureTables`** (`ABB`, `ASIANPAINT`, `AXISBANK`, `BANDHANBNK`, `BHEL`, `CUPID`, `HDFCBANK`, `ICICIBANK`, `ITC`, `M&M`, `RELIANCE`, `SBIN`, `TATAPOWER`, `VOLTAS`) were refactored to match the V5 3-column table contract (`Category | Value | Share (calc.)`):

- Shared calculation methodology, denominator, reporting period, and source attribution were lifted into **single table-level fields** (`methodologyNote`, `sourceDocumentTitle`, `sourceUrl`, `sourcePage`).
- On BHEL's 7 non-thermal order-book rows, the previously repeated per-row clause (`"Rupee figure disclosed directly on slide 7; % share is calculated against ₹2,57,571 crore total order book"`) was eliminated across all 7 rows and consolidated once in `methodologyNote`.
- Every row with a derived/disclosed share now separates clean Indian currency display (`valueDisplay`, e.g. `~₹16,400 crore`, `₹9.21 lakh crore`) from numeric `calculatedSharePct` (e.g. `6.4`, `27.8`), with row-level `note` left `null` unless uniquely row-specific.
- Automated build-time validation now rejects any table missing `methodologyNote`, any duplicate row notes inside a table, or any repeated calculation boilerplate inside row notes.

---

### 6.4 100% Indian Currency Unit Standardisation (`236` Legacy INR Hits → `0`)

Every monetary string, `value`, `unit`, `denominator`, `note`, `methodologyNote`, and `heroInsight` field across all 305 companies in `packages/ontology/data/structured-financials.json` was audited and standardised strictly to Indian scaling units (`lakh`, `crore`, `lakh crore`):

- **Conversion Standard:** `₹1 billion = ₹100 crore` (`₹1,00,000 crore` and above formatted cleanly in `lakh crore`, e.g., `₹33,274 bn` → `₹33.27 lakh crore`, `₹18,315.80 billion` → `₹18.32 lakh crore`, `₹9,691 billion` → `₹9.69 lakh crore`; balances under `₹1 lakh crore` formatted in `crore`, e.g., `₹251 billion` → `₹25,100 crore`, `₹13 bn` → `₹1,300 crore`, `₹484.5 bn` → `₹48,450 crore`, `₹96.9 bn` → `₹9,690 crore`); `₹1 million = ₹0.1 crore` (e.g., `₹67,137 million` → `₹6,713.7 crore`, `₹17,170 million` → `₹1,717 crore`, `₹6,061 million` → `₹606.1 crore`), removing all redundant `(₹... million)` / `(₹... billion)` parentheticals and changing all `unit: "₹ billion"` fields to `unit: "₹ crore"`.
- **USD Retention Rule:** Genuine US-dollar company disclosures (`US$ ... million` / `US$ ... billion` on `TCS`, `SUNPHARMA`, `HCLTECH`, `AZAD`, `BBOX`, `NH`) remain accurately labelled in `US$`.
- **Permanent Validator Gate:** Build validation enforces **0 matches** of `₹\s*~?[\d,.]*\s*(?:billions?|bn\.?|millions?|mn\.?)\b` across the entire serialized JSON file (`236+` legacy INR hits eliminated to **`0`**).

---

## 7. V6 Polish Addendum: Technical Abbreviation Expansion & Scannable Hero Insights (`schemaVersion: 1.2.0`)

1. **Technical Abbreviation Expansion Across All Non-Verbatim Display Strings (§10):**
   - Eliminated all **32** occurrences of technical jargon abbreviations across `packages/ontology/data/structured-financials.json` (while preserving all `sourceDocumentTitle` and `sourceUrl` strings untouched):
     - `OB` → `order book` (`BHEL`)
     - `EOP` → `period-end` (`HDFCBANK`)
     - `QAAUM` → `quarterly average AUM` (`HDFCAMC`, `ICICIAMC`, `ABSLAMC`)
     - `AAUM` → `average AUM` (`KFINTECH`)
     - `EBLR` → `repo-linked lending rate`, `MTM` → `mark-to-market`, `HFC`/`HFCs` → `housing finance company`/`housing finance companies`
   - Enforced permanently via build-time regex gate (`\b(OB|EBLR|MTM|HFCs?|QAAUM|AAUM|EOP)\b` = **0 hits**).
2. **Elimination of Research-Report Bloat Across All 52 `heroInsight` Cards (§4):**
   - Promoted **GMR Airports (`GMRAIRPORT`)** to Tier 1 (`₹4,188 crore` Q2 FY27 consolidated total income; `2.8 crore` passengers across owned airports, verified against `GMRINFRA_29102026000839_Press_Release.pdf#page=2`), bringing coverage to **306 companies**, **551 disclosure items**, and **52 `heroInsight` cards**.
   - Tightened EVERY `heroInsight.subtitle` across all 52 companies (`TITAN`, `BHEL`, `SONACOMS`, `MUTHOOTFIN`, `INDIGO`, `ASIANPAINT`, `HDFCBANK`, `CUPID`, `GMRAIRPORT`, `IRCTC`, and all 42 other Tier-1 `heroInsight` cards) to a single crisp, scannable line (**maximum length `66` characters**; hard validator gate `<= 95` chars), with accounting qualifications, scope notes, and secondary ratios cleanly structured inside `caveat` for collapsed `"Notes"` display.
   - **Titan (`TITAN`) verified:** `85.2%` — *Jewellery share of consolidated total income* · `₹17,495 crore of ₹20,533 crore · Q2 FY27`, with `"Calculated from reported figures; jewellery excludes bullion and digital gold..."` tucked cleanly in `caveat`.
   - Also preserved converted Indian-unit totals inside denominators (`Total period-end deposits (₹33.27 lakh crore)`, `FY26 consolidated revenue (₹6,713.7 crore)`, `Q2 FY27 standalone segment revenue (₹1,717 crore)`) while stripping only redundant dual-unit parentheticals.
   - **Validation Gates:** `0` schema/integrity errors, `0` INR `bn`/`mn` hits, `0` unexpanded target abbreviations, `0` bank `proportionBars`, and `npm run lint:lexicon` **0 violations**.
