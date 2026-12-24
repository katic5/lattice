# Lattice: Official NSE MCP & Free EOD Market Data Architecture Specification

**Owner:** `nse-mcp-researcher`  
**Date Verified:** 2026-12-24  
**Scope:** Stage 1 Personal-Project Zero-Paid-Infrastructure (`$0/mo`) EOD Market Data Strategy for Indian NIFTY 500 Equities  
**Target Consumers:** `@nse-mcp-coder`, `@data-pipeline`, `@sys-architect`, `@plan-verifier`

---

## Executive Summary

Lattice treats stock prices and daily fluctuations as **strictly secondary contextual metadata** — never as primary ranking signals or investment recommendations. For Stage 1 (personal mobile-first PWA covering India's NIFTY 500), Lattice requires **one End-of-Day (EOD) snapshot per trading day** after 18:30 IST, stored locally in SQLite 3.54 and exported as a compact static JSON payload (~35 KB gzipped) at **$0/month**.

Live protocol probing (performed `2026-12-24T07:12:19Z`) combined with browser verification of NSE's official documentation (`https://www.nseindia.com/nse-mcp` / `nseindia.in/nse-mcp`, Terms of Use updated `15/12/2026`) confirmed six decisive architectural facts:

1. **Official NSE Bhavcopy MCP Is Live, Free, and Open (No Auth/API Key):**  
   `https://mcp.nseindia.in/bhavcopy/cm/mcp` runs `nse-bhavcopy-redis-mcp v1.0.0` over stateless **MCP Streamable HTTP** (`protocolVersion: "2025-03-26"`). No login, API key, OAuth flow, or cookie handshake is required.
2. **25 Live Tools & Full NIFTY 500 Sync in Just 10 Requests:**  
   While the web documentation lists 21 tools and 3,500+ equities, live `tools/list` and `get_cache_status` probes confirmed **25 active tools**, **7,202 symbols**, **3,456,588 records**, and a **5-year rolling window** (`2021-12-24` to `2026-12-23`). Crucially, `get_bulk_quote` accepts up to **50 NSE symbols per call**, allowing the entire NIFTY 500 EOD snapshot to sync in **10 sequential RPC calls (~12 seconds total with a polite 1s delay)**.
3. **Browser Clients Are CORS-Blocked (Sync Must Run Locally / Server-Side):**  
   Live HTTP response headers restrict `Access-Control-Allow-Origin` exclusively to `*.nseindia.com` / `*.nseindia.in` / `*.nse.co.in`. The Stage 1 PWA **cannot** call NSE MCP directly from the browser; a local Node 26 sync job must write EOD data into local SQLite / static JSON once daily after market close.
4. **Raw Prices Are Unadjusted — Built-In Corporate Action Tool Required:**  
   NSE Bhavcopy MCP prices are **raw unadjusted EOD values**. Splits, bonuses, and demergers create artificial single-day drops (e.g., `-50%` on a 1:1 bonus ex-date). Fortunately, the same MCP server exposes `get_corporate_actions` returning NSE-sourced `exDate`, `actionType`, `purpose`, and `adjustmentFactor`.
5. **Strict Non-Commercial & Zero-AI-Training Legal Boundary:**  
   NSE's official Terms of Use (updated `15/12/2026`) restrict MCP usage strictly to **personal, informational, research, and educational workflows**. Commercial deployment, redistribution to external users (even for free), proxy caching for third parties, and **training or fine-tuning any AI/ML models or algorithms on NSE MCP data are explicitly prohibited**.
6. **100% Replaceable Adapter Architecture (`MarketDataProvider` Port):**  
   All market-data access sits behind a strict hexagonal `MarketDataProvider` port with four adapters (`NseMcpBhavcopyAdapter`, `NsePublicBhavcopyCsvAdapter`, `FixtureMarketDataAdapter`, `LicensedCommercialProviderAdapter`) and a **fail-closed runtime guard** (`CommercialLicenseRequiredError`) that blocks non-commercial adapters whenever `LATTICE_DEPLOYMENT_MODE=commercial` (or `LATTICE_ENV=commercial`).

---

## 1. Official NSE MCP Investigation (Docs + Live Probe)

### 1.1 Official NSE MCP Server Landscape

Inspection of `https://www.nseindia.com/nse-mcp` (`nseindia.in/nse-mcp`) confirms NSE currently operates **two** official public MCP servers under `mcp.nseindia.in`:

| Server Name | Endpoint URL | Transport & Auth | Scope & Cadence | Documented vs. Live Tools | Lattice Stage 1 Decision |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`nse-bhavcopy`** | `https://mcp.nseindia.in/bhavcopy/cm/mcp` | Streamable HTTP, Open (No Auth / No API Key) | Cash Market (CM) EOD Bhavcopy, 5-year rolling history (`2021-12-24`–`2026-12-23`), updated daily post-close | Docs: 21 tools / 3,500+ symbols<br>**Live probe: 25 tools / 7,202 symbols** | **PRIMARY PERSONAL EOD SOURCE** (1 sync/day after 18:30 IST) |
| **`cm-market`** | `https://mcp.nseindia.in/cmmkt/mcp` | Streamable HTTP, Open (No Auth / No API Key) | Near real-time cash market snapshot (1–3 min delay) | ~15 tools (`cm_get_live_market_data`, `cm_get_stock_quote`, `cm_get_data_status`, etc.) | **DO NOT USE** — Lattice intentionally keeps prices EOD-only and visually secondary |
| **Derivatives (F&O) / Corporate Filings** | *None officially published* | N/A | N/A | Only `get_corporate_actions` (splits/bonuses/dividends/buybacks) is exposed inside `nse-bhavcopy` | **Out of MCP scope** — Annual Reports, SEBI Reg-30 filings, earnings transcripts, and XBRL come from official BSE/NSE Single Filing & company IR pipelines, completely decoupled from NSE MCP |

### 1.2 Live Protocol Probe Results (`https://mcp.nseindia.in/bhavcopy/cm/mcp`)

Probed cleanly on `2026-12-24T07:12:19Z` using standard MCP JSON-RPC 2.0 `POST` requests with `Content-Type: application/json` and `Accept: application/json, text/event-stream`.

#### Observed HTTP Response Characteristics
- **Status & Content Type:** `HTTP/1.1 200 OK`, `Content-Type: application/json` (direct JSON response, not SSE-wrapped for single RPC calls).
- **Edge Infrastructure:** `Server: Apache` behind Akamai CDN (`Akamai-GRN` header present), `Cache-Control: max-age=0, no-cache, no-store`, `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`.
- **Session Model:** **Stateless** — no `Mcp-Session-Id` response header is emitted on `initialize`, and subsequent `tools/list` / `tools/call` requests succeed without a session token. *(Best practice: adapters should still perform a lazy `initialize` handshake once per sync run and forward `Mcp-Session-Id` if NSE ever enables stateful sessions.)*
- **CORS Restriction (Critical):**
  ```http
  Access-Control-Allow-Origin: https://nseindiauat.nse.co.in, https://www.nseindia.com, https://www.nseindia.in, ... https://mcp.nseindia.com, https://mcp.nseindia.in
  ```
  Browser fetch calls from `localhost` or a PWA origin are blocked by CORS. All NSE MCP calls MUST execute from a Node CLI / server-side sync script.

#### Live `initialize` Response Payload
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "protocolVersion": "2025-03-26",
    "capabilities": {
      "completions": {},
      "prompts": { "listChanged": false },
      "resources": { "subscribe": false, "listChanged": false },
      "tools": { "listChanged": false }
    },
    "serverInfo": {
      "name": "nse-bhavcopy-redis-mcp",
      "version": "1.0.0"
    },
    "instructions": "You are connected to the NSE Bhavcopy MCP server. Serves historical OHLCV data for ~5000 NSE-listed equities. Hot tier: JVM in-memory cache (2-year window, <1ms). Cold tier: active store — Redis (ZSet, ~5ms) or H2 in-memory SQL. Data source: official NSE Bhavcopy files. SEBI Disclaimer: Information provided is for educational and research purposes only. It does not constitute investment advice. Consult a SEBI-registered advisor before investing.\n"
  }
}
```

### 1.3 Complete Verified Catalog of All 25 Live Tools

| Category | Tool Name | Required Parameters | Read-Only | Lattice Usage & Notes |
| :--- | :--- | :--- | :---: | :--- |
| **Core EOD Quotes** | `get_bulk_quote` | `symbols: string[]` *(Max 50)* | Yes | **PRIMARY SYNC TOOL.** Latest available EOD OHLCV + `prev_close` + `pct_change` + `date` for up to 50 NSE symbols per call. **No `date` param; accepts NSE symbols only (not ISINs).** |
| **Core EOD Quotes** | `get_ltp_by_date` | `symbol: string`, `date: yyyy-MM-dd` | Yes | Spot check for a single symbol on a specific date (auto-resolves holidays to prior trading day). Returns bare float string (no OHLC/`prev_close`). **Do NOT use for 500-stock bulk backfill.** |
| **Core EOD Quotes** | `get_stock_history` | `symbol`, `months` *(max 3)*, `endDate` | Yes | Paginated raw unadjusted daily OHLCV (chain via `next_end_date`). Optional single-company drilldown only. |
| **Corporate Actions** | `get_corporate_actions` | `symbol`, `fromDate`, `toDate` | Yes | **CRITICAL CA GUARD.** Returns NSE splits, bonuses, dividends, buybacks with `exDate`, `actionType`, `purpose`, `adjustmentFactor`. Triggered whenever `|pct_change| > 15%`. |
| **Health / Ops** | `get_cache_status` | `{}` | Yes | **PRIMARY HEALTH CHECK TOOL.** Returns `total_records`, `total_symbols`, `cache_from`, `cache_to`, `retention_years`, heap stats. |
| **Health / Ops** | `force_gc` | `{}` | **No** | **FORBIDDEN IN LATTICE.** Server-side JVM cache eviction / GC trigger (`readOnlyHint: false`). Must never be invoked. |
| **Symbol Lookup** | `nse_lookup_symbol` | `query: string` | Yes | Lightweight partial ticker search (no prices). Useful only for diagnostics/reconciliation. |
| **Symbol Lookup** | `search_symbols` | `query: string` | Yes | Partial ticker/name search returning latest close & `% change`. |
| **Index Context** | `get_index_snapshot` | `date`, `filter` | Yes | EOD values for ~170 NSE indices (including NIFTY 50, NIFTY 500) with P/E, P/B, dividend yield. Optional macro benchmark context. |
| **Index Context** | `get_index_history` | `indexName`, `months` *(max 12)*, `endDate` | Yes | Historical daily index OHLC + valuation ratios. |
| **Index Context** | `get_index_performance` | `indexName`, `date` | Yes | Multi-horizon index returns (1D..2Y) + 52W range. |
| **Index Context** | `get_index_valuation` | `indexName`, `months` *(max 60)*, `date` | Yes | Index P/E, P/B, dividend yield percentiles over window. |
| **Index Context** | `get_index_movers` | `date`, `period`, `n`, `scope` | Yes | Top gaining/losing indices over 1D..1Y. |
| **Index Context** | `compare_indices` | `indexNames` *(2–10)*, `months`, `date` | Yes | Side-by-side index return, volatility, max drawdown, valuation. |
| **Market Context** | `get_market_breadth` | `date` | Yes | Advances/declines/unchanged, A/D ratio, market volume. |
| **Market Context** | `get_market_mood` | `date` | Yes | India VIX level/direction + index & stock breadth summary. |
| **Stock Analytics** | `get_stock_vs_index` | `symbol`, `indexName`, `months`, `date` | Yes | Split/bonus-adjusted stock vs. index return, beta, correlation *(note: does NOT adjust demergers/rights)*. Not needed for Stage 1. |
| **Stock Analytics** | `get_52_week_high_low` | `symbol` | Yes | Unadjusted 52W high/low. Not needed for Stage 1. |
| **Stock Analytics** | `get_price_performance` | `symbol` | Yes | Unadjusted 1W–1Y returns. Not needed for Stage 1. |
| **Stock Analytics** | `compare_stocks` | `symbols` *(max 10)*, `months` | Yes | Unadjusted multi-stock return/drawdown. Not needed for Stage 1. |
| **Trading / Technicals** | `get_top_by_volume` | `date`, `n` *(max 50)*, `sortBy` | Yes | Excluded — Lattice avoids short-term trading noise. |
| **Trading / Technicals** | `get_top_movers` | `date`, `n` *(max 50)*, `direction` | Yes | Excluded — unadjusted daily gainers/losers contradict calm editorial UX. |
| **Trading / Technicals** | `get_volume_analysis` | `symbol`, `days` *(5–252)* | Yes | Excluded — technical indicator. |
| **Trading / Technicals** | `get_volatility` | `symbol`, `days` *(10–252)* | Yes | Excluded — technical indicator. |
| **Trading / Technicals** | `moving_average` | `symbol`, `days` | Yes | Excluded — technical indicator. |

### 1.4 Exact Verified Wire Payloads & Implementation Gotchas (For `@nse-mcp-coder`)

All MCP `tools/call` responses wrap output inside `result.content[0].text` (`TextContent`) with `result.isError: boolean`. Three subtle format differences were verified live and **must** be handled accurately:

1. **`get_cache_status` (JSON-encoded string inside `content[0].text`):**
   ```json
   {
     "total_records": 3456588,
     "total_evicted": 0,
     "total_symbols": 7202,
     "total_dates": 1233,
     "cache_from": "2021-12-24",
     "cache_to": "2026-12-23",
     "retention_years": 5,
     "cache_hits": 414388,
     "cache_misses": 11654,
     "hit_rate_pct": 97.26,
     "load_time_ms": 22308,
     "est_data_mb": 395.6,
     "jvm_heap_used_mb": 2155,
     "jvm_heap_max_mb": 4096,
     "jvm_heap_free_mb": 148
   }
   ```
2. **`get_bulk_quote` (JSON-encoded string with `snake_case` fields!):**
   - Request: `{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"get_bulk_quote","arguments":{"symbols":["ABB","SONACOMS"]}}}`
   - Parsed `content[0].text`:
     ```json
     {
       "quotes": [
         {
           "symbol": "ABB",
           "close": 7573.0,
           "open": 7511.0,
           "high": 7573.0,
           "low": 7465.0,
           "prev_close": 7509.5,
           "pct_change": 0.85,
           "volume": 95531,
           "date": "2026-12-23"
         },
         {
           "symbol": "SONACOMS",
           "close": 978.8,
           "open": 964.0,
           "high": 979.0,
           "low": 961.9,
           "prev_close": 965.95,
           "pct_change": 1.33,
           "volume": 1068584,
           "date": "2026-12-23"
         }
       ],
       "count": 2
     }
     ```
   - **Gotcha A (No ISIN):** `get_bulk_quote` accepts uppercase NSE symbols and returns no ISIN. `NseMcpBhavcopyAdapter` must resolve `ISIN <-> symbol` via a `SymbolResolver` seeded from `ind_nifty500list.csv` / SQLite `companies`.
   - **Gotcha B (Latest Date Only):** `get_bulk_quote` has no `date` parameter; it always returns the server's latest cached EOD date (`cache_to`). For bulk historical backfill on an arbitrary past date, route to `NsePublicBhavcopyCsvAdapter` rather than making 500 single-stock `get_ltp_by_date` calls.
3. **`get_ltp_by_date` (Bare numeric string — NOT a JSON object!):**
   - Live response: `{"result":{"content":[{"type":"text","text":"7573.0"}],"isError":false}}`
   - Parse with `Number.parseFloat(text.trim())` and guard against `Number.isNaN(...)` or error prose strings. Note it returns only the close price (no `prev_close`, `open`, `high`, `low`, `volume`, or `pct_change`).
4. **`get_corporate_actions` (JSON-encoded string with `camelCase` fields!):**
   - Parsed `content[0].text`:
     ```json
     {
       "symbol": "INFY",
       "from": "2022-01-01",
       "to": "2026-12-23",
       "count": 11,
       "actions": [
         {
           "exDate": "2025-11-14",
           "actionType": "OTHER",
           "purpose": "Buy Back",
           "adjustmentFactor": 1.0
         }
       ]
     }
     ```
   - `actionType` values documented by NSE: `SPLIT`, `BONUS`, `DIVIDEND`, `OTHER`. For splits/bonuses, `adjustmentFactor < 1.0` (e.g., `0.5` for 1:1 bonus, `0.2` for 10→2 split). If the parsed payload contains an `error` key, treat lookup as failed (never assume "no corporate actions").

#### Rate-Limit Hygiene & Server Courtesy
Live `get_cache_status` showed the public NSE MCP JVM running at `2,155 MB / 4,096 MB` heap behind Akamai CDN. Although no formal `X-RateLimit-*` headers are returned:
- **Concurrency = 1** (strictly sequential batching).
- **Batch size = 50 symbols/call** -> exactly **10 requests** for all 500 NIFTY 500 stocks.
- **Inter-request delay = 1,000 ms** (configurable to `0 ms` in offline unit tests).
- **Schedule:** Strictly **1 sync/day after 18:30 IST** on NSE trading days, writing to local SQLite/JSON.
- **Failure handling:** Bounded exponential backoff (max 2 retries on HTTP `429`/`502`/`503`/`504`); **immediate abort without retry on HTTP `403`** to respect Akamai WAF rules, falling back cleanly to the last cached SQLite snapshot or local UDiFF CSV file.

### 1.5 Exact Licensing, Non-Commercial & SEBI Compliance Boundaries

Based on NSE's official MCP Terms of Use (updated `15/12/2026`) and NSE Data & Analytics Ltd. (formerly DotEx) EOD data policies:

| Activity / Deployment Mode | Permitted on NSE MCP / Public Bhavcopy? | Lattice Technical Enforcement |
| :--- | :---: | :--- |
| Personal local research & reading on user's own machine (`LATTICE_DEPLOYMENT_MODE=personal`) | **Yes** (informational / educational / personal use) | Allowed; displays neutral NSE EOD attribution + SEBI educational disclaimer |
| Public web deployment, multi-user SaaS, or commercial product (even if free to end users!) | **NO** — triggers NSE Data & Analytics redistribution license | **Hard Fail-Closed Guard:** throws `CommercialLicenseRequiredError` when `LATTICE_DEPLOYMENT_MODE=commercial` (or `LATTICE_ENV=commercial`) |
| Proxy-caching NSE MCP behind a shared public API for external clients | **NO** — prohibited redistribution / proxy caching | Disallowed; personal mode runs local/private single-user sync only |
| Training, fine-tuning, or calibrating AI/ML models or thematic scoring algorithms on NSE MCP data | **STRICTLY NO** (explicitly prohibited in NSE Terms of Use) | **Air-gapped boundary:** `services/classifier/` NEVER reads `eod_quotes`; prices are strictly display-only secondary context |
| Automated trade execution / advisory signals | **NO** | Outside Lattice scope; Lattice is a non-advisory editorial atlas |

---

## 2. Free EOD Fallback Sources, Constituent Master & Corporate Actions

If NSE MCP is temporarily unreachable, introduces registration/rate caps, or needs historical single-date backfill, Lattice supports two free official UDiFF CSV fallbacks (still **personal non-commercial use only**) plus a local SQLite cache that eliminates runtime network dependency entirely.

### 2.1 Fallback 1: Official NSE Public UDiFF CM Bhavcopy CSV Archives

Following SEBI's MDAC harmonization mandate, NSE retired legacy Bhavcopy formats (`cmDDMMMYYYYbhav.csv.zip`, `sec_bhavdata_full.csv`) effective **July 8, 2024**, standardizing on **CM-UDiFF Common Bhavcopy Final**:

- **Archive URL Pattern:**  
  `https://nsearchives.nseindia.com/content/cm/BhavCopy_NSE_CM_0_0_0_{YYYYMMDD}_F_0000.csv.zip`  
  *(Published after ~18:00–18:30 IST each NSE trading day; ~150 KB zipped, containing all ~2,500+ traded NSE Cash Market equities in a single file.)*
- **Exact Verified 34-Column ISO 20022 Header:**
  ```csv
  TradDt,BizDt,Sgmt,Src,FinInstrmTp,FinInstrmId,ISIN,TckrSymb,SctySrs,XpryDt,FininstrmActlXpryDt,StrkPric,OptnTp,FinInstrmNm,OpnPric,HghPric,LwPric,ClsPric,LastPric,PrvsClsgPric,UndrlygPric,SttlmPric,OpnIntrst,ChngInOpnIntrst,TtlTradgVol,TtlTrfVal,TtlNbOfTxsExctd,SsnId,NewBrdLotQty,Rmks,Rsvd1,Rsvd2,Rsvd3,Rsvd4
  ```
- **Columns Used by Lattice (`NsePublicBhavcopyCsvAdapter`):**
  - `TradDt` (`YYYY-MM-DD`) -> `tradeDate`
  - `ISIN` (12-char ISO 6166, e.g. `INE117A01022`) -> `isin` *(native ISIN — superior to MCP!)*
  - `TckrSymb` (e.g. `ABB`) -> `symbol`
  - `SctySrs` (`EQ`, `BE`, `BZ`, `SM`, etc.) -> series filter
  - `OpnPric`, `HghPric`, `LwPric`, `ClsPric`, `PrvsClsgPric`, `TtlTradgVol` -> numeric OHLCV fields
- **Series Filtering Rule (`SctySrs`):**
  - Default filter: `SctySrs === 'EQ'` (standard rolling settlement equity series, covering ~99% of NIFTY 500 stocks).
  - **Surveillance Edge Case (`BE` / `BZ`):** Occasionally a NIFTY 500 stock temporarily enters Trade-for-Trade (`BE`) under ASM/ESM surveillance and has no `EQ` row on that date. The adapter defaults to strict `EQ` matching (deterministic and clean) with an optional `fallbackSeries: ['BE', 'BZ']` mode that only accepts a `BE`/`BZ` row when an explicitly requested `ISIN` has no `EQ` row on that `TradDt`.
- **Offline-First Delivery:** Supports passing a local `.csv` file path (or directory of daily CSVs) with zero network access, plus an optional polite single-file download mode (never bypassing WAF/403).

### 2.2 Fallback 2: Official BSE Public UDiFF CM Bhavcopy CSV

BSE also migrated to the SEBI-harmonized **UDiFF** schema, publishing a plain uncompressed CSV with identical ISO 20022 column names (`TradDt`, `ISIN`, `TckrSymb`, `ClsPric`, `PrvsClsgPric`, `TtlTradgVol`):

- **Archive URL Pattern:**  
  `https://www.bseindia.com/download/BhavCopy/Equity/BhavCopy_BSE_CM_0_0_0_{YYYYMMDD}_F_0000.CSV`
- **Why It Works as a Zero-Code Tertiary Fallback:** Nearly 100% of NIFTY 500 companies are dual-listed on BSE. Because both NSE and BSE UDiFF files share the exact same `ISIN` key and ISO 20022 column headers, the exact same UDiFF CSV parser can ingest a locally downloaded BSE UDiFF CSV file with zero schema translation if NSE's endpoints experience an outage. *(Note: Direct scripted HTTP requests to `bseindia.com` may return `403 Forbidden`; treat BSE UDiFF primarily as a manual/local file drop fallback — never circumvent anti-bot controls.)*

### 2.3 Local Cached SQLite 3.54 & Static JSON Snapshots (`$0/mo` Primary Runtime Layer)

At runtime, the Stage 1 mobile-first PWA **never** depends on live exchange availability:
1. A local daily sync script runs once after **18:30 IST** (via local cron / `launchd` / manual `npm run sync:eod`), invoking `MarketDataProvider.fetchEodQuotes(...)`.
2. Quotes are written to local **SQLite 3.54** (`eod_quotes`, keyed by `(isin, trade_date)`).
3. A static JSON bundle (`quotes-latest.json`, ~35 KB gzipped for all 500 stocks) is emitted for the Stage 1 PWA.
4. If both NSE MCP and public archives are unavailable on a holiday or outage day, Lattice calmly displays the most recent cached SQLite EOD quote alongside its exact `tradeDate` label (e.g., `EOD · 23 Dec 2026`).

### 2.4 NIFTY 500 Constituent Master (`ind_nifty500list.csv`)

- **Official Source:** `https://niftyindices.com/IndexConstituent/ind_nifty500list.csv`
- **Exact 5-Column Schema:** `Company Name`, `Industry`, `Symbol`, `Series`, `ISIN Code`
- **Update Cadence:** Semi-annual rebalances (March & September) plus ad-hoc corporate action replacements (mergers, demergers, delistings).
- **Critical Architectural Role:**
  1. Defines the canonical Stage 1 NIFTY 500 universe keyed by immutable **ISIN**.
  2. Powers the `SymbolResolver` lookup table (`ISIN <-> NSE Symbol`) needed by `NseMcpBhavcopyAdapter` (since `get_bulk_quote` takes NSE symbols, not ISINs).
  3. Tracks symbol renames seamlessly (when a company changes its NSE ticker while keeping its ISIN, `companies.nse_symbol` updates without losing historical filing or quote linkages).

### 2.5 Corporate Action Handling (Splits, Bonuses & Demergers)

Because **both** NSE MCP Bhavcopy and NSE/BSE UDiFF CSV archives serve **unadjusted raw prices**, Lattice enforces a simple, factual Corporate Action guard:

1. **Anomaly Detection During Daily Sync:** Whenever a fetched quote shows `Math.abs(dayChangePct) > 15` (or when a symbol matches an upcoming ex-date from the SEBI Reg-30 filing pipeline), the sync job queries `get_corporate_actions(symbol, tradeDate, tradeDate)` (when using `nse-mcp`) or checks the local `corporate_actions_cache` table.
2. **Structured Annotation (`corporateActionNotice`):** If an ex-date matches `tradeDate`:
   - For **Splits & Bonuses** (`actionType: 'SPLIT' | 'BONUS'` with `adjustmentFactor > 0 && adjustmentFactor !== 1.0`): Lattice stores the raw `closeInr` & `prevCloseInr`, attaches `corporateActionNotice`, and can compute an explicitly labeled adjusted daily change using `adjustedPrevClose = prevCloseInr * adjustmentFactor` — OR display `"Ex-Split / Ex-Bonus"` instead of a misleading `-50%` daily move.
   - For **Demergers & Rights Issues** (`actionType: 'OTHER'` / `'DEMERGER'` where no uniform NSE `adjustmentFactor` applies): Lattice **suppresses the raw `% change` figure** on the ex-date and displays a factual neutral tag (`"Ex-Demerger · Price discovery session"`), avoiding fabricated return calculations.
3. **Zero Feedback Loop Into Classification:** Corporate action price adjustments are strictly for honest secondary price display. Structural divestitures/demergers (such as ABB India's March 2026 Robotics business sale) are processed exclusively by `services/classifier/` from primary SEBI Reg-30 / exchange filings — never inferred from price drops.

---

## 3. Clean Replaceable Adapter Architecture (`MarketDataProvider` Port)

### 3.1 System Flow (`$0/mo` Personal Mode -> Seamless Commercial Swap)

```mermaid
flowchart LR
    CRON["Daily Local Sync Job\n(1x/day after 18:30 IST)"] --> REG["Provider Registry\n(LATTICE_MARKET_DATA_PROVIDER\n+ LATTICE_DEPLOYMENT_MODE)"]
    REG -->|"Guard: throws CommercialLicenseRequiredError\nif commercial && !commercialPermitted"| PORT["MarketDataProvider Port\n(fetchEodQuotes / healthCheck / metadata)"]

    PORT --> A1["NseMcpBhavcopyAdapter\n(https://mcp.nseindia.in/bhavcopy/cm/mcp)\ncommercialPermitted: false"]
    PORT --> A2["NsePublicBhavcopyCsvAdapter\n(NSE/BSE UDiFF CSV local/archive)\ncommercialPermitted: false"]
    PORT --> A3["FixtureMarketDataAdapter\n(Deterministic CI & offline dev)\ncommercialPermitted: false"]
    PORT --> A4["LicensedCommercialProviderAdapter\n(NSE Data & Analytics / Licensed Vendor)\ncommercialPermitted: true"]

    PORT --> SQLITE["Local SQLite 3.54\n(eod_quotes + corporate_actions_cache)"]
    SQLITE --> JSON["Static Snapshot Export\n(quotes-latest.json ~35 KB gz)"]
    JSON --> PWA["Stage 1 Mobile-First PWA\n(Quiet Secondary EOD Price Metadata)"]
```

### 3.2 Exact TypeScript Port & DTO Contract (`services/market-data/src/port.d.ts`)

Designed to align cleanly with `packages/contracts/` (`@ontology-coder`) and Node 26 ESM implementation (`@nse-mcp-coder`):

```ts
export type DeploymentMode = 'personal' | 'commercial';

export type LicenseScope =
  | 'PERSONAL_NON_COMMERCIAL'
  | 'INTERNAL_FIXTURE'
  | 'LICENSED_COMMERCIAL';

export interface ProviderMetadata {
  readonly id: 'nse-mcp' | 'bhavcopy-csv' | 'fixture' | 'commercial';
  readonly displayName: string;
  readonly licenseScope: LicenseScope;
  readonly attributionRequired: boolean;
  readonly attributionText: string;
  readonly commercialPermitted: boolean;
  readonly aiTrainingPermitted: boolean;
  readonly updateCadence: 'EOD_DAILY';
  readonly maxBatchSize?: number;
}

export interface InstrumentRef {
  readonly isin: string;
  readonly symbol?: string;
  readonly series?: string;
}

export interface CorporateActionNotice {
  readonly exDate: string; // YYYY-MM-DD
  readonly actionType: 'SPLIT' | 'BONUS' | 'DIVIDEND' | 'DEMERGER' | 'OTHER';
  readonly purpose: string;
  readonly adjustmentFactor: number;
}

/**
 * Strictly secondary EOD price snapshot displayed quietly alongside editorial theme cards.
 * Never used as a ranking score or ML training input.
 */
export interface SecondaryEodQuote {
  readonly isin: string | null;
  readonly symbol: string;
  readonly closeInr: number;
  readonly prevCloseInr: number | null;
  readonly openInr?: number | null;
  readonly highInr?: number | null;
  readonly lowInr?: number | null;
  readonly volume?: number | null;
  readonly dayChangePct: number | null;
  readonly tradeDate: string; // YYYY-MM-DD
  readonly sourceName: string;
  readonly commercialPermitted: boolean;
  readonly pricesAdjusted: boolean;
  readonly corporateActionNotice?: CorporateActionNotice | null;
  readonly fetchedAtIso: string;
}

export interface EodQuoteBatchResult {
  readonly quotes: readonly SecondaryEodQuote[];
  readonly missing: readonly string[];
  readonly warnings: readonly string[];
  readonly tradeDate: string | null;
  readonly providerMetadata: ProviderMetadata;
}

export interface ProviderHealthStatus {
  readonly ok: boolean;
  readonly providerId: ProviderMetadata['id'];
  readonly latencyMs: number;
  readonly latestAvailableDate?: string | null;
  readonly details?: Readonly<Record<string, unknown>>;
  readonly error?: string;
}

export interface MarketDataProvider {
  readonly metadata: ProviderMetadata;
  getProviderMetadata(): ProviderMetadata;
  fetchEodQuotes(
    symbolsOrIsins: readonly (string | InstrumentRef)[],
    tradeDate?: string
  ): Promise<EodQuoteBatchResult>;
  healthCheck(): Promise<ProviderHealthStatus>;
}

/**
 * Thrown whenever a non-commercial provider (e.g., nse-mcp, bhavcopy-csv, fixture)
 * is instantiated or invoked under commercial deployment mode.
 */
export class CommercialLicenseRequiredError extends Error {
  readonly code = 'COMMERCIAL_LICENSE_REQUIRED';
  readonly providerId: string;
  readonly deploymentMode: DeploymentMode;
}
```

### 3.3 Concrete Adapter Specifications

#### Adapter 1: `NseMcpBhavcopyAdapter` (`id: 'nse-mcp'`)
- **Metadata:**
  - `licenseScope: 'PERSONAL_NON_COMMERCIAL'`
  - `attributionRequired: true`
  - `attributionText: 'NSE EOD Bhavcopy via Official NSE MCP (Personal / Non-Commercial Educational Use Only)'`
  - `commercialPermitted: false`
  - `aiTrainingPermitted: false`
  - `maxBatchSize: 50`
- **Transport:** Native Node 26 `fetch` -> `POST https://mcp.nseindia.in/bhavcopy/cm/mcp` (overrideable via `endpointUrl` option for testing).
  - Headers: `Content-Type: application/json`, `Accept: application/json, text/event-stream`.
  - Performs lazy `initialize` (`protocolVersion: "2025-03-26"`, `clientInfo: { name: "lattice-personal-eod", version: "0.1.0" }`), captures `Mcp-Session-Id` if returned.
- **Query Execution:**
  - Accepts ISINs (`/^IN[A-Z0-9]{10}$/`), NSE ticker symbols, or `InstrumentRef` objects; maps ISINs to NSE symbols using an injected `SymbolResolver` (`Map<isin, symbol>` + reverse map).
  - Chunks symbols into batches of **≤50**, calls `tools/call` -> `get_bulk_quote` sequentially with configurable `requestDelayMs` (default `1000`, `0` in tests).
  - Maps response `quotes[]` (`close`, `prev_close`, `pct_change`, `open`, `high`, `low`, `volume`, `date`) -> `SecondaryEodQuote` (`closeInr`, `prevCloseInr`, `dayChangePct`, `tradeDate`, `pricesAdjusted: false`).
  - If `tradeDate` is explicitly provided and differs from returned `quote.date`, emits a clear warning in `warnings[]` (and recommends `NsePublicBhavcopyCsvAdapter` for historical multi-stock backfills; optional single-symbol spot lookup may use `get_ltp_by_date` when `symbols.length <= 5`).
  - If `enableCorporateActionCheck` is true and `Math.abs(dayChangePct) > 15`, calls `get_corporate_actions(symbol, quote.date, quote.date)` to attach `corporateActionNotice`.
- **`healthCheck()`:** Calls `get_cache_status` (`readOnlyHint: true`), verifies HTTP 200 & `!result.isError`, returns `latestAvailableDate: parsed.cache_to` and symbol/record counts.
- **Hard Guard:** Throws `CommercialLicenseRequiredError` at construction AND inside `fetchEodQuotes()` if `deploymentMode === 'commercial'`. **Never** exposes or invokes `force_gc`.

#### Adapter 2: `NsePublicBhavcopyCsvAdapter` (`id: 'bhavcopy-csv'`)
- **Metadata:**
  - `licenseScope: 'PERSONAL_NON_COMMERCIAL'`
  - `attributionRequired: true`
  - `attributionText: 'NSE/BSE Public UDiFF CM Bhavcopy CSV (Personal / Non-Commercial Use Only)'`
  - `commercialPermitted: false`
  - `aiTrainingPermitted: false`
- **Input Modes:**
  - Accepts raw CSV string (`csvContent`), local file path (`csvFilePath`), or directory pattern (`BhavCopy_NSE_CM_0_0_0_{YYYYMMDD}_F_0000.csv` / `BhavCopy_BSE_CM_0_0_0_{YYYYMMDD}_F_0000.CSV`).
- **Parsing Rules:**
  - Validates presence of required UDiFF headers (`TradDt`, `ISIN`, `TckrSymb`, `SctySrs`, `ClsPric`, `PrvsClsgPric`).
  - Filters rows by `SctySrs === 'EQ'` (optional fallback to `BE`/`BZ` only if explicitly enabled and `EQ` row is missing for a requested ISIN).
  - Matches requested identifiers against both `ISIN` and `TckrSymb` (case-insensitive trimmed).
  - Computes `dayChangePct = prevCloseInr > 0 ? Number((((closeInr - prevCloseInr) / prevCloseInr) * 100).toFixed(2)) : null`.
  - Records any unmatched identifiers cleanly in `missing[]` (never fabricates zero prices).
- **Hard Guard:** Identical `CommercialLicenseRequiredError` enforcement when `deploymentMode === 'commercial'`.

#### Adapter 3: `FixtureMarketDataAdapter` (`id: 'fixture'`)
- **Metadata:** `licenseScope: 'INTERNAL_FIXTURE'`, `commercialPermitted: false`, `aiTrainingPermitted: false`.
- Serves deterministic local EOD snapshots for zero-network unit tests, CI, and offline Stage 1 PWA development (including ABB India, Sona Comstar, MTAR Technologies, Uno Minda, CG Power). Blocked under `commercial` deployment mode to prevent mock data leaking into production.

#### Adapter 4: `LicensedCommercialProviderAdapter` (`id: 'commercial'`)
- **Metadata:**
  - `licenseScope: 'LICENSED_COMMERCIAL'`
  - `attributionRequired: true`
  - `attributionText: 'Licensed Market Data Feed (NSE Data & Analytics / Authorized Vendor)'`
  - `commercialPermitted: true`
  - `aiTrainingPermitted: false` *(unless explicitly granted in commercial vendor contract)*
- **Swap-In Stub Behavior:**
  - Validates required env config (`LATTICE_COMMERCIAL_LICENSE_KEY`, `LATTICE_COMMERCIAL_VENDOR_ENDPOINT`) and throws a clear `CommercialProviderNotConfiguredError` until a real commercial EOD feed agreement (e.g., NSE Data & Analytics Ltd. or an authorized NSE sub-vendor) is signed and wired in.
  - Because every downstream component talks strictly to `MarketDataProvider`, commercial migration requires **changing 1 environment variable** (`LATTICE_MARKET_DATA_PROVIDER=commercial`) plus wiring the vendor HTTP mapper — **zero schema changes, zero classifier changes, zero PWA UI changes**.

### 3.4 Deployment Mode Guard & Registry Policy

Resolve deployment mode defensively across both environment variables so neither naming convention can silently bypass licensing enforcement:

```ts
export function resolveDeploymentMode(
  env: Record<string, string | undefined> = process.env
): DeploymentMode {
  const raw = (env.LATTICE_DEPLOYMENT_MODE ?? env.LATTICE_ENV ?? 'personal')
    .trim()
    .toLowerCase();
  if (raw === 'commercial' || raw === 'production-commercial') {
    return 'commercial';
  }
  return 'personal';
}
```

- If `resolveDeploymentMode(env) === 'commercial'` and `!provider.metadata.commercialPermitted` -> **throw `CommercialLicenseRequiredError` immediately** (fail closed — never downgrade silently to a non-commercial source).
- In `personal` mode, default provider order is: `LATTICE_MARKET_DATA_PROVIDER` (default `'nse-mcp'`) -> fallback to local `bhavcopy-csv` / cached SQLite snapshot on outage.

### 3.5 Local SQLite 3.54 Schema & `$0/mo` Daily EOD Cache

Compatible with both Node 26 built-in `node:sqlite` and Python 3.9 `sqlite3`:

```sql
CREATE TABLE IF NOT EXISTS eod_quotes (
    isin                    TEXT NOT NULL,
    trade_date              TEXT NOT NULL,          -- YYYY-MM-DD (NSE trading date)
    symbol                  TEXT NOT NULL,
    close_inr               REAL NOT NULL,
    prev_close_inr          REAL,
    open_inr                REAL,
    high_inr                REAL,
    low_inr                 REAL,
    volume                  INTEGER,
    day_change_pct          REAL,
    prices_adjusted         INTEGER NOT NULL DEFAULT 0,
    ca_action_type          TEXT,                   -- NULL | SPLIT | BONUS | DEMERGER | OTHER
    ca_adjustment_factor    REAL,
    ca_purpose              TEXT,
    source_provider_id      TEXT NOT NULL,          -- 'nse-mcp' | 'bhavcopy-csv' | 'commercial'
    commercial_permitted    INTEGER NOT NULL DEFAULT 0,
    fetched_at_iso          TEXT NOT NULL,
    PRIMARY KEY (isin, trade_date)
);

CREATE INDEX IF NOT EXISTS idx_eod_quotes_symbol_date
    ON eod_quotes (symbol, trade_date DESC);

CREATE TABLE IF NOT EXISTS eod_sync_runs (
    run_id                  TEXT PRIMARY KEY,
    started_at_iso          TEXT NOT NULL,
    finished_at_iso         TEXT,
    provider_id             TEXT NOT NULL,
    deployment_mode         TEXT NOT NULL,
    trade_date              TEXT,
    quotes_synced           INTEGER NOT NULL DEFAULT 0,
    missing_count           INTEGER NOT NULL DEFAULT 0,
    status                  TEXT NOT NULL,          -- 'OK' | 'PARTIAL' | 'FAILED'
    notes                   TEXT
);
```

**Storage & Cost Footprint (NIFTY 500):**
- 1 trading day = 500 rows (~65 KB uncompressed in SQLite, **~35 KB gzipped** static JSON for the Stage 1 PWA).
- 1 full year (~250 trading days) = 125,000 rows (~16 MB total local SQLite disk).
- **Total Monthly Cost (Personal Mode):** **$0.00/mo** (local Node 26 sync + local SQLite 3.54 + free static/local PWA hosting).

---

## 4. Pre-Commercial Licensing Checklist (Before Any Public / Multi-User Launch)

Before Lattice ever transitions from a personal project (`LATTICE_DEPLOYMENT_MODE=personal`) to a public website, shared app, or commercial product:

1. **Disable Free Exchange Adapters:** Set `LATTICE_DEPLOYMENT_MODE=commercial` (which automatically hard-blocks `nse-mcp`, `bhavcopy-csv`, and `fixture`).
2. **Execute Commercial EOD Data Agreement:** Obtain written EOD redistribution authorization directly from **NSE Data & Analytics Ltd.** or via an authorized commercial Indian market-data vendor permitted to sub-license EOD display quotes.
3. **Wire `LicensedCommercialProviderAdapter`:** Configure `LATTICE_MARKET_DATA_PROVIDER=commercial`, `LATTICE_COMMERCIAL_LICENSE_KEY`, and `LATTICE_COMMERCIAL_VENDOR_ENDPOINT`.
4. **Verify Attribution & Disclaimers:** Update UI footer attribution to match the commercial vendor's exact contractual wording and retain SEBI non-advisory disclosures.
5. **Audit Clean-Room Separation:** Confirm zero NSE MCP historical records remain bundled in any public repo, container image, or static asset (keep local SQLite DB gitignored!).

---

## 5. Handoff Notes for Peer Agents

- **`@nse-mcp-coder`:**
  - Implement exact verified wire shapes from Section 1.4 (`get_bulk_quote` returns JSON string inside `result.content[0].text` with **snake_case** `prev_close` / `pct_change`; `get_cache_status` returns JSON string with `cache_to`; `get_ltp_by_date` returns a bare float string; `get_corporate_actions` returns **camelCase** `exDate` / `actionType` / `adjustmentFactor`).
  - Guard BOTH `LATTICE_DEPLOYMENT_MODE === 'commercial'` AND `LATTICE_ENV === 'commercial'` with `CommercialLicenseRequiredError`.
  - Batch `get_bulk_quote` at `maxBatchSize = 50`, sequential with polite delay (`1000ms` default, `0ms` in unit tests), and never expose `force_gc`.
  - Support exact 34-column UDiFF header parsing in `nse-bhavcopy-csv.mjs` (`TradDt`, `ISIN`, `TckrSymb`, `SctySrs`, `ClsPric`, `PrvsClsgPric`).
- **`@data-pipeline`:**
  - Replace the prior paid NSE 15-min delayed feed / Redis quote layer with the `$0/mo` 1x/day EOD sync after 18:30 IST into local SQLite (`eod_quotes`) + `quotes-latest.json`.
  - Source the canonical `ISIN <-> NSE Symbol` master from `ind_nifty500list.csv` (updated semi-annually).
  - Enforce strict air-gap: **never** pass NSE MCP data into ML model training, fine-tuning, or thematic scoring rules.
- **`@sys-architect`:**
  - Reflect the verified **browser CORS block** on `mcp.nseindia.in` (quotes must flow `Local/CLI Sync -> SQLite -> Static JSON -> Stage 1 PWA`, never `PWA -> NSE MCP`).
  - Retire `DELAYED_15M` / Redis quote caching from Stage 1 active architecture; keep `MarketDataProvider` port cleanly swappable for future commercial licensing.
- **`@plan-verifier`:**
  - Live probe evidence timestamped `2026-12-24T07:12:19Z` (`nse-bhavcopy-redis-mcp v1.0.0`, 25 tools, 7,202 symbols, `cache_to: 2026-12-23`), aligned with official `nseindia.in/nse-mcp` Terms of Use (`15/12/2026`), zero paid infrastructure, zero advisory/recommendation terminology.
