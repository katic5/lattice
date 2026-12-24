# Lattice NIFTY 500 Coverage & Search Diagnostic

**Audit Date:** 24 December 2026  
**Official Roster Source:** `https://www.niftyindices.com/IndexConstituent/ind_nifty500list.csv`  
**Source Last-Modified:** `Wed, 23 Dec 2026 17:50:10 GMT` (`effectiveDate: 2026-12-23`)  
**Raw CSV Archive:** [nifty500-2026-12-23.csv](file:///Users/katic/Documents/Projects/Lattice/packages/ontology/data/nifty500-2026-12-23.csv)  
**SHA-256 Content Hash:** `6fe41733699da03e8d3eed44206d7376516b00b22001788fedd30fb2a350e9b1`  
**Canonical Roster Snapshot:** [nifty500-roster.json](file:///Users/katic/Documents/Projects/Lattice/packages/ontology/data/nifty500-roster.json)  
**Rebalancing Schedule Reference:** `https://www.niftyindices.com/resources/index-rebalancing-schedule` (semi-annual reconstitution effective on the last working day of March and September; latest scheduled reconstitution `2026-09-30` with 27 additions and 27 exclusions, plus continuous corporate-action updates through `2026-12-23`)

---

## 1. Executive Root-Cause Trace (Why `Cupid`, `HDFCBANK`, `RELIANCE`, and `urbanisation` Returned Zero Results)

During the 24 December 2026 local review at `http://127.0.0.1:4173/#/`, searches for `Cupid`, `CUPID`, `Cupid Limited`, `HDFCBANK`, `RELIANCE`, and `urbanisation` returned **0 companies**, while `Sona Comstar` returned matches. Tracing an issuer end-to-end across all six Lattice layers pinpoints the exact causes:

1. **Official NIFTY 500 Roster Never Ingested:** Neither `packages/ontology/data/` nor `apps/web/public/data/atlas-snapshot.json` imported the official NSE Indices constituent CSV (`500` unique rows / `500` unique symbols / `500` unique ISINs: `496 EQ`, `3 RR` office REITs, `1 BE` trade-to-trade security).
2. **Search Coupled Directly to Editorial Theme Coverage (`50 / 500`):** `packages/ontology/data/launch-dataset.json` (compiled into `apps/web/public/data/atlas-snapshot.json`) contained **only the 50 companies** mapped across the 12 Phase-4 launch themes. **450 active NIFTY 500 issuers (90.0%)** — including `CUPID`, `HDFCBANK`, `RELIANCE`, `SBIN`, `ICICIBANK`, `BHARTIARTL`, `LT`, `ITC`, `KOTAKBANK`, `DLF`, `M&M`, `MUTHOOTFIN`, `CAMS`, `HDFCAMC`, `GICRE`, and all 3 listed office REITs — did not exist in the local company registry at all.
3. **Identity & Corporate-Action Drift (`BOSCHLTD` ISIN Mismatch + Non-EQ Series):**
   - `BOSCHLTD` carried pre-split ISIN `INE323A01026` in `launch-dataset.json`, whereas the official `2026-12-23` NSE roster reflects post-split/bonus ISIN `INE323A01034` (following the 1:5 face-value split from Rs 10 to Rs 2 plus 3:1 bonus issue effective 23 December 2026).
   - 46 of 50 launch companies used editorial names (e.g. `Sona Comstar`) rather than exact NSE registered names (`Sona BLW Precision Forgings Ltd.`), with no alias or historical-name lookup table.
   - Two official NSE CSV rows contain upstream spelling errors (`Mazagoan Dock Shipbuilders Ltd.` for `MAZDOCK` and `Zensar Technolgies Ltd.` for `ZENSARTECH`) that would fail clean-spelling queries without explicit aliases.
   - Four active NIFTY 500 constituents trade outside standard `EQ` series: three office REITs (`BAGMANE`, `BIRET`, `EMBASSY` in series `RR`) and one trade-to-trade equity (`STLTECH` in series `BE`).
4. **Theme Catalogue Gaps:** Only 12 themes were active in `atlas-snapshot.json`. `Urbanisation` (and its 12 subthemes) and 21 of 22 Financial Services verticals (`The SIP Economy`, `Fund Recordkeeping`, `Home Loans`, `Gold-Backed Lending`, `Reinsurance`, etc.) did not exist yet, so `urbanisation` returned zero matches.
5. **Search Engine Limitations (`apps/web/src/views/SearchView.tsx`):** The prior search implementation ran substring matching strictly over the 50-company `atlas.companies` array without:
   - exchange-prefix stripping (`NSE:CUPID`, `BSE:M&M`),
   - legal-suffix normalization (`Cupid Ltd.`, `Cupid Limited`, `hdfc bank ltd`),
   - meaningful punctuation normalization (`M&M` <-> `M and M` <-> `Mahindra & Mahindra`, `GVT&D`, `J&KBANK`),
   - verified aliases & historical names/symbols (`RIL`, `Sona Comstar`, `Paytm`, `Policybazaar`, `ZOMATO` -> `ETERNAL`, `LTIM` -> `LTM`, `TATAMOTORS` -> `TMCV` + `TMPV`),
   - strict concept disambiguation (`IVD` diagnostic test kits strictly separated from `IVF` fertility clinics),
   - activity-phrase routing (`urbanisation`/`urbanization`/`growing cities`, `SIP`, `mutual funds`, `demat`, `gold loans`, `toll roads`, `wastewater`, `railway brakes`, `contraception`, `diagnostic kits`),
   - explicit status outcomes (`MATCHES`, `PENDING_RESEARCH`, `FILTERED_OUT` with 1-click escape action, `OUTSIDE_INDEX` dated to snapshot, `NO_MATCH`, `INDEX_UNAVAILABLE`), or
   - conservative typo suggestions without silent substitution.
6. **Market-Data Sync Scope & Offline Cache (`services/market-data/scripts/sync-eod.mjs` & `apps/web/public/sw.js`):**
   - `sync-eod.mjs` previously read only the 50 symbols from `launch-dataset.json`, leaving 450 NIFTY 500 issuers without EOD quotes in `apps/web/public/data/quotes-latest.json`.
   - `apps/web/public/sw.js` uses network-first for `/data/` (preventing stale cache lock-in when online), while `apps/web/src/data/store.ts` now guards `quotes-latest.json` parsing inside its own error boundary so an unavailable or malformed quote feed can never block company or theme discovery.

---

## 2. Before vs After Reconciliation Summary

| Metric | Before (Phase 4 Baseline) | After Roster Decoupling | Final Unified NIFTY 500 Atlas | Notes |
|---|---:|---:|---:|---|
| Official NIFTY 500 constituents (2026-12-23 CSV) | 500 (untracked locally) | **500** (`496 EQ`, `3 RR`, `1 BE`) | **500** (`496 EQ`, `3 RR`, `1 BE`) | Exact SHA-256 `6fe41733...0e9b1`; 500 unique symbols & 500 unique ISINs |
| Searchable NIFTY 500 issuers | 50 (10.0%) | **500 (100.0%)** | **500 (100.0%)** | Decoupled from editorial theme coverage (`PENDING_RESEARCH` supported honestly) |
| Missing search records | 450 | **0** | **0** | All 500 exact symbols, registered names, and ISINs verified #1 (`1,500/1,500` pass) |
| Active editorial theme coverage | 50 (10.0%) | 50 mapped / 450 pending | **500 / 500 (100.0%)** | `106` LIVE themes (`90` business + `8` financial + `8` macro), `1,062` active links, `0` pending |
| ISIN mismatches against official roster | 1 (`BOSCHLTD`: `INE323A01026`) | **0** (`INE323A01034`) | **0** (`INE323A01034`) | Both current (`INE323A01034`) and pre-split (`INE323A01026`) resolve canonically to `BOSCHLTD` |
| Non-EQ NIFTY 500 securities handled | 0 | **4** (`3 RR`, `1 BE`) | **4** (`3 RR`, `1 BE`) | `BAGMANE`, `BIRET`, `EMBASSY` (`RR`) + `STLTECH` (`BE`) indexed, themed, and quoted |
| EOD quotes synced (`quotes-latest.json`, `tradeDate=2026-12-23`) | 50 / 500 (10.0%) | **500 / 500 (100.0%)** | **500 / 500 (100.0%)** | Live Official NSE Bhavcopy MCP sync (`0` missing; `BOSCHLTD` split+bonus adjusted) |
| Verified non-NIFTY-500 outside-index registry | 0 | **28** verified non-constituents | **28** verified non-constituents | `WABAG`, `ICRA`, `NSDL`, `TEXRAIL`, `SKFINDIA`, `METROPOLIS`, etc. -> dated `OUTSIDE_INDEX` |

---

## 3. Separate Reconciliation Lists (Part II §2.3)

### 3.1 Baseline Editorial Gap Breakdown by Official NSE Industry (Before 500-Company Research Batch)

| Official NSE Industry | Official Constituents | Baseline Mapped | Pending Active Themes | Baseline % | Sample Pending Symbols |
|---|---:|---:|---:|---:|---|
| Financial Services | 98 | 1 | 97 | 1.0% | `360ONE`, `AUBANK`, `AADHARHFC`, `AAVAS` |
| Capital Goods | 69 | 18 | 51 | 26.1% | `AIAENG`, `APLAPOLLO`, `ACE`, `CPPLUS` |
| Healthcare | 44 | 1 | 43 | 2.3% | `ABBOTINDIA`, `ACUTAAS`, `AJANTPHARM`, `ALKEM` |
| Automobile and Auto Components | 40 | 10 | 30 | 25.0% | `ARE&M`, `APOLLOTYRE`, `ASAHIINDIA`, `ATHERENERG` |
| Fast Moving Consumer Goods | 28 | 4 | 24 | 14.3% | `AWL`, `ABDL`, `AVANTIFEED`, `CUPID` |
| Chemicals | 26 | 4 | 22 | 15.4% | `AARTIIND`, `AETHER`, `ANURAS`, `ATUL` |
| Information Technology | 25 | 3 | 22 | 12.0% | `AFFLE`, `BSOFT`, `BBOX`, `COFORGE` |
| Consumer Services | 23 | 0 | 23 | 0.0% | `DMART`, `BLS`, `FIRSTCRY`, `ETERNAL` |
| Metals & Mining | 20 | 1 | 19 | 5.0% | `ADANIENT`, `GRAVITA`, `HINDALCO`, `HINDCOPPER` |
| Power | 19 | 0 | 19 | 0.0% | `ACMESOLAR`, `ADANIENSOL`, `ADANIGREEN`, `ADANIPOWER` |
| Oil Gas & Consumable Fuels | 19 | 1 | 18 | 5.3% | `RELIANCE`, `ATGL`, `AEGISLOG`, `BHARATCOAL` |
| Consumer Durables | 16 | 5 | 11 | 31.3% | `BATAINDIA`, `CROMPTON`, `HAVELLS`, `KAJARIACER` |
| Services | 14 | 1 | 13 | 7.1% | `ADANIPORTS`, `CMPDI`, `CONCOR`, `DELHIVERY` |
| Realty | 14 | 0 | 14 | 0.0% | `DLF`, `GODREJPROP`, `BAGMANE`, `EMBASSY` |
| Construction | 13 | 1 | 12 | 7.7% | `LT`, `AFCONS`, `CEMPRO`, `IRB` |
| Construction Materials | 11 | 0 | 11 | 0.0% | `ACC`, `AMBUJACEM`, `DALBHARAT`, `ULTRACEMCO` |
| Telecommunication | 11 | 0 | 11 | 0.0% | `BHARTIARTL`, `BHARTIHEXA`, `HFCL`, `STLTECH` |
| Textiles | 5 | 0 | 5 | 0.0% | `KPRMILL`, `PAGEIND`, `TRIDENT`, `VTL` |
| Media Entertainment & Publication | 4 | 0 | 4 | 0.0% | `PVRINOX`, `PFOCUS`, `SUNTV`, `ZEEL` |
| Diversified | 1 | 0 | 1 | 0.0% | `GODREJIND` |
| **Total** | **500** | **50** | **450** | **10.0%** | **0 missing from search after decoupling** |

### 3.2 Identity Mismatches, Non-EQ Securities & Corporate-Action Watch Items

- **ISIN Mismatch Fixed (`1`):** `BOSCHLTD` (`Bosch Ltd.`) — `launch-dataset.json` held pre-split ISIN `INE323A01026`; official `2026-12-23` CSV has `INE323A01034` (1:5 split + 3:1 bonus effective 23 December 2026). Both current (`INE323A01034`) and historical (`INE323A01026`) ISINs resolve canonically to `co_INE323A01034`.
- **Removed from Official Roster (`0`):** All 50 companies in `launch-dataset.json` remain active NIFTY 500 constituents in the `2026-12-23` snapshot.
- **Non-EQ Active Securities (`4`):**
  - `BAGMANE` (`INE2OVN25015`, series `RR`) — Bagmane Prime Office REIT
  - `BIRET` (`INE0FDU25010`, series `RR`) — Brookfield India Real Estate Trust
  - `EMBASSY` (`INE041025011`, series `RR`) — Embassy Office Parks REIT (added in September 30, 2026 semi-annual review)
  - `STLTECH` (`INE089C01029`, series `BE`) — Sterlite Technologies Ltd. (trade-to-trade surveillance segment)
- **Active Demergers & Renames Preserved via Historical Identifiers:**
  - Tata Motors demerger: `TMCV` (`Tata Motors Ltd.`, commercial vehicles) and `TMPV` (`Tata Motors Passenger Vehicles Ltd.`, retaining `INE155A01022`), both linked to historical symbol `TATAMOTORS`.
  - Siemens demerger: `SIEMENS` and `ENRIN` (`Siemens Energy India Ltd.`).
  - Vedanta May 2026 multi-entity demerger: `VEDL`, `VAML` (Aluminium), `VISL` (Iron & Steel), `VOGL` (Oil & Gas), and `VEDPOWER` (Power).
  - Renamed constituents: `ETERNAL` (fka `ZOMATO`), `LTM` (fka `LTIM` / LTIMindtree), `ICICILIFE` (fka `ICICIPRULI`), `AWL` (fka Adani Wilmar), `ABREL` (fka `CENTURYTEX`), `LODHA` (fka Macrotech Developers), `COHANCE` (fka `SUVENPHAR`), `ACUTAAS` (fka `AMIORG`), `CEMPRO` (fka `ITDCEM`), `SWANCORP` (fka `SWANENERGY`), `PIRAMALFIN` (fka `PEL`), `HBLENGINE` (fka `HBLPOWER`), `SAMMAANCAP` (fka `IBULHSGFIN`), `GVT&D` (fka `GET&D`), `ARE&M` (fka `AMARAJABAT`), `360ONE` (fka `IIFLWAM`), `HEGAM` (fka `HEG`).
- **Upstream CSV Spelling Discrepancies Normalized via Aliases:** `MAZDOCK` (`Mazagoan` -> `Mazagon Dock Shipbuilders`) and `ZENSARTECH` (`Technolgies` -> `Zensar Technologies`), preserving exact CSV strings in `registeredName`.

---

## 4. Cupid Limited (`CUPID`) Verification Summary

- **Official Membership:** Confirmed active in `nifty500-2026-12-23.csv` — `Cupid Ltd.`, Symbol `CUPID`, Series `EQ`, ISIN `INE509F01029`, NSE Industry `Fast Moving Consumer Goods`, stable canonical ID `co_INE509F01029`. Scheduled for NSE F&O inclusion effective `2026-12-30`.
- **Live EOD Quote (`2026-12-23`):** `₹408.25` (`+1.33%`) synced cleanly from Official NSE Bhavcopy MCP.
- **Verified Product Lines & Concept Boundary:** Manufactures male and female contraceptives (WHO/UNFPA pre-qualified), water-based personal lubricants, personal care products, and **in vitro diagnostic (IVD) rapid test kits**. Strictly classified as a test-kit manufacturer (`Diagnostic Test Kits`) and contraceptive manufacturer (`Sexual & Reproductive Health`) — **never** as a pathology laboratory operator and **never** conflated with `IVF` (fertility clinics).

---

## 5. Verification Proof Executed

- **Production Search Module:** [search.mjs](file:///Users/katic/Documents/Projects/Lattice/packages/ontology/src/search.mjs) (isomorphic ESM with zero Node built-ins) + [search.d.ts](file:///Users/katic/Documents/Projects/Lattice/packages/ontology/src/search.d.ts) + browser TS bridge [searchEngine.ts](file:///Users/katic/Documents/Projects/Lattice/apps/web/src/data/searchEngine.ts).
- **Automated Search Test Suite:** [search.test.mjs](file:///Users/katic/Documents/Projects/Lattice/packages/ontology/test/search.test.mjs) runs **2,000+ identity lookups** (`500` exact symbols + `500` exact registered names + `500` exact ISINs + `500` decoupled zero-theme symbols), every query row in Part II §1 (`Cupid`/`NSE:CUPID`/`cupi`, `HDFCBANK` vs `HDFCLIFE`/`HDFCAMC`, `RELIANCE`/`RIL` vs `RPOWER`, `SONACOMS`/`Sona Comstar`, `M&M`/`M and M` vs `M&MFIN`, `urbanisation`/`urbanization`/`growing cities`, `IVD` vs `IVF`, `SIP`/`mutual funds`/`demat`/`gold loans`/`toll roads`/`wastewater`/`railway brakes`), conflicting filter escape (`FILTERED_OUT`), dated `OUTSIDE_INDEX` (`WABAG`, `ICRA`, `NSDL`, `TEXRAIL`, `SKFINDIA`, `Metropolis`), `NO_MATCH`, conservative typo suggestions, `INDEX_UNAVAILABLE`, and all 6 change-handling simulations (`ENTRY`, `EXIT`, `RENAME`, `DEMERGER`, ABB CY25 annual-report publication-lag guard, and unavailable quote feed).
- **Full 500-Company Quote Sync:** `LATTICE_DEPLOYMENT_MODE=personal npm run sync:eod` synced **500 / 500** EOD quotes (`tradeDate=2026-12-23`, `0` missing, `BOSCHLTD` split+bonus adjusted) to `services/market-data/data/eod.sqlite` and `apps/web/public/data/quotes-latest.json`.
