# `@lattice/market-data`

Replaceable, zero-dependency End-of-Day (EOD) market-data port and adapters for **Lattice** (Node 24+/26 ESM using native `fetch`, built-in `node:sqlite`, and `node:test`).

## Core Design Principles

1. **Prices Are Secondary Context:** Market quotes exist strictly as quiet, read-only EOD reference metadata (`SecondaryEodQuote`) — never as ranking signals, technical charts, or inputs to classification/ML pipelines.
2. **Personal-First `$0/mo` Operation:** Sync once per trading day after 18:30 IST into a local SQLite database (`SqliteEodCache`) and export a compact static JSON snapshot (`quotes-latest.json`) for the Stage 1 PWA.
3. **Strict Licensing & Zero-AI-Training Guardrails:**
   - Per NSE's official MCP Terms of Use (updated 15 Dec 2026), NSE MCP and public Bhavcopy CSV feeds are strictly for **personal, informational, and educational non-commercial use**.
   - **Never** feed NSE MCP data into AI/ML training or fine-tuning (`aiTrainingPermitted: false`).
   - Whenever `LATTICE_DEPLOYMENT_MODE=commercial` (or `LATTICE_ENV=commercial`), non-commercial providers (`nse-mcp`, `bhavcopy-csv`, `fixture`) fail closed by throwing `CommercialLicenseRequiredError`.
4. **1-Line Provider Swap:** Downstream code talks only to the `MarketDataProvider` port (`getProviderMetadata()`, `fetchEodQuotes(symbolsOrIsins, tradeDate)`, `healthCheck()`). Switching feeds requires only changing `LATTICE_MARKET_DATA_PROVIDER`.

## Providers (`LATTICE_MARKET_DATA_PROVIDER`)

| Provider ID | Adapter Class | Commercial Permitted | Use Case |
| :--- | :--- | :---: | :--- |
| `nse-mcp` | `NseMcpBhavcopyAdapter` | `false` | Official NSE Bhavcopy MCP (`https://mcp.nseindia.in/bhavcopy/cm/mcp`), stateless Streamable HTTP JSON-RPC (`protocolVersion: 2025-03-26`), 50-symbol sequential batching, corporate-action checks on >15% moves, SQLite cache. |
| `bhavcopy-csv` | `NsePublicBhavcopyCsvAdapter` | `false` | Offline/fallback parser for standard 34-column NSE/BSE UDiFF CM Bhavcopy CSV files (`SctySrs === 'EQ'`). |
| `fixture` | `FixtureMarketDataAdapter` | `false` | Deterministic local NIFTY 500 fixtures for offline dev & CI tests. |
| `commercial` | `LicensedCommercialProviderAdapter` | `true` | Documented drop-in stub for future licensed commercial feeds (NSE Data & Analytics Ltd. / authorized vendor). |

## Quick Usage

```js
import {
  createMarketDataProvider,
  SqliteEodCache,
  parseNifty500MasterCsv,
} from "@lattice/market-data";

const cache = new SqliteEodCache({ dbPath: "./.local/eod.sqlite" });
const provider = createMarketDataProvider({
  env: {
    LATTICE_DEPLOYMENT_MODE: "personal",
    LATTICE_MARKET_DATA_PROVIDER: "nse-mcp",
  },
  cache,
});

const health = await provider.healthCheck();
const batch = await provider.fetchEodQuotes(["ABB", "SONACOMS"]);
console.log(health.latestAvailableDate, batch.quotes);
cache.close();
```

## Running Tests & Daily EOD Sync

```bash
# Sync latest EOD quotes for all launch-dataset NSE symbols -> SQLite + apps/web/public/data/quotes-latest.json
LATTICE_DEPLOYMENT_MODE=personal npm run sync:eod --workspace=@lattice/market-data

# Sync verified NIFTY 50 index snapshot + 21-session EOD trend -> apps/web/public/data/market-index.json
LATTICE_DEPLOYMENT_MODE=personal npm run sync:index --workspace=@lattice/market-data

# Unified strict daily EOD sync (NIFTY 50 + all 500 NIFTY 500 stocks, semantic diffing, no fixtures)
LATTICE_DEPLOYMENT_MODE=personal npm run sync:eod:daily -- --github-output

# Offline deterministic test suite (CI default)
npm test --workspace=@lattice/market-data

# Include optional live non-destructive NSE MCP health check (initialize + get_cache_status)
npm run test:live --workspace=@lattice/market-data
```

## Official NSE MCP Index Verification (`NIFTY 50`)

Both official no-auth Streamable HTTP NSE MCP servers (`https://www.nseindia.in/nse-mcp`) expose verified NIFTY 50 index data under NSE's personal/educational non-commercial Terms of Use (`https://www.nseindia.in/static/nse-terms-of-use`):

- **`https://mcp.nseindia.in/bhavcopy/cm/mcp`** (`nse-bhavcopy-redis-mcp v1.0.0`):
  - `get_index_snapshot`: authoritative EOD open/high/low/close, `pointsChange`, `pctChange`, turnover, and valuation ratios across ~153 NSE indices.
  - `get_index_history`: daily verified EOD close history (up to 12 months per call) used to build the subtle NIFTY 50 trend sparkline without synthesizing intraday ticks.
- **`https://mcp.nseindia.in/cmmkt/mcp`** (`cm-market-mcp v1.0.0`):
  - `cm_get_index_quote`: near-real-time index snapshot (1–3 min delay during NSE market hours Mon–Fri 09:15–15:30 IST; last published close outside market hours).
- `NseMcpIndexAdapter` (`scripts/sync-index.mjs`) never fabricates prices, distinguishes `EOD` / `DELAYED_INTRADAY` / `PREVIOUS_CLOSE` from real NSE timestamps, and fails closed with `CommercialLicenseRequiredError` under commercial mode.
