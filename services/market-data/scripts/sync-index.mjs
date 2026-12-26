#!/usr/bin/env node
/**
 * Lattice Market Index Sync Script (Stage 1 Personal Mode — $0/mo)
 *
 * Fetches verified NIFTY 50 index snapshot + daily EOD close series from
 * Official NSE MCP (`https://mcp.nseindia.in/bhavcopy/cm/mcp` and optionally
 * `https://mcp.nseindia.in/cmmkt/mcp` for active delayed intraday detection)
 * and writes `apps/web/public/data/market-index.json`.
 *
 * Strict Honesty & Licensing Rules:
 * - NEVER fabricates or simulates live prices or synthetic sparkline curves.
 * - Preserves fail-closed `CommercialLicenseRequiredError` when
 *   LATTICE_DEPLOYMENT_MODE=commercial (or LATTICE_ENV=commercial).
 * - Clearly labels `EOD`, `DELAYED_INTRADAY`, or `PREVIOUS_CLOSE` with exact NSE
 *   date and IST timestamp.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  CommercialLicenseRequiredError,
  NseMcpIndexAdapter,
  resolveDeploymentMode,
} from "../src/index.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..", "..", "..");

export const DEFAULT_MARKET_INDEX_OUTPUT_PATH = path.join(
  REPO_ROOT,
  "apps",
  "web",
  "public",
  "data",
  "market-index.json"
);

/**
 * Syncs verified NIFTY 50 (or named NSE index) data into `market-index.json`.
 *
 * @param {{
 *   indexName?: string,
 *   outputPath?: string | null,
 *   deploymentMode?: "personal" | "commercial",
 *   env?: Record<string, string | undefined>,
 *   bhavcopyEndpointUrl?: string,
 *   cmMarketEndpointUrl?: string,
 *   enableDelayedIntradayCheck?: boolean,
 *   includeSparkline?: boolean,
 *   sparklineMonths?: number,
 *   tradeDate?: string,
 *   fetchImpl?: typeof fetch,
 *   sleepImpl?: (ms: number) => Promise<void>,
 *   requestDelayMs?: number,
 *   timeoutMs?: number,
 *   nowProvider?: () => Date
 * }} [options]
 */
export async function syncMarketIndex(options = {}) {
  const env = options.env || process.env;
  const deploymentMode = options.deploymentMode || resolveDeploymentMode(env);
  const outputPath =
    options.outputPath === undefined ? DEFAULT_MARKET_INDEX_OUTPUT_PATH : options.outputPath;

  const adapter = new NseMcpIndexAdapter({
    bhavcopyEndpointUrl: options.bhavcopyEndpointUrl || env?.LATTICE_NSE_MCP_ENDPOINT,
    cmMarketEndpointUrl: options.cmMarketEndpointUrl || env?.LATTICE_NSE_CM_MARKET_MCP_ENDPOINT,
    enableDelayedIntradayCheck: options.enableDelayedIntradayCheck ?? true,
    deploymentMode,
    env,
    fetchImpl: options.fetchImpl,
    sleepImpl: options.sleepImpl,
    requestDelayMs: options.requestDelayMs ?? 400,
    timeoutMs: options.timeoutMs ?? 15000,
    nowProvider: options.nowProvider,
  });

  const snapshot = await adapter.fetchMarketIndex({
    indexName: options.indexName || "Nifty 50",
    tradeDate: options.tradeDate,
    includeSparkline: options.includeSparkline ?? true,
    sparklineMonths: options.sparklineMonths ?? 1,
    enableDelayedIntradayCheck: options.enableDelayedIntradayCheck,
  });

  if (outputPath) {
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
  }

  return {
    snapshot,
    outputPath,
    deploymentMode,
    sparklinePoints: snapshot.sparkline?.length ?? 0,
  };
}

const isCliEntry =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isCliEntry) {
  syncMarketIndex()
    .then((result) => {
      const s = result.snapshot;
      const sign = s.change >= 0 ? "+" : "";
      console.log(
        `[lattice:market-data] Synced ${s.symbol}: ${s.value.toFixed(2)} ` +
          `(${sign}${s.change.toFixed(2)}, ${sign}${s.changePct.toFixed(2)}%) ` +
          `[${s.dataKind} · ${s.asOfDate} ${s.asOfTime} · sparkline=${result.sparklinePoints} pts]`
      );
      console.log(`[lattice:market-data] Source: ${s.source} (${s.sourceUrl})`);
      console.log(`[lattice:market-data] Output: ${result.outputPath}`);
    })
    .catch((err) => {
      if (err instanceof CommercialLicenseRequiredError) {
        console.error(`[lattice:market-data] Blocked by commercial license guard: ${err.message}`);
      } else {
        console.error(`[lattice:market-data] Market index sync failed: ${err?.message || String(err)}`);
      }
      process.exitCode = 1;
    });
}
