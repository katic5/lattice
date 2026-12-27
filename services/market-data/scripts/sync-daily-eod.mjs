#!/usr/bin/env node
/**
 * Lattice Unified Strict Daily EOD Market Data Sync (`sync:eod:daily`)
 *
 * Syncs BOTH official NSE End-of-Day feeds in one atomic, idempotent run:
 *   1. NIFTY 50 Index + 1-month verified EOD trend -> `apps/web/public/data/market-index.json`
 *   2. All 500 NIFTY 500 constituents              -> `apps/web/public/data/quotes-latest.json`
 *
 * Strict Operational Guarantees:
 * - Primary source: Official NSE Bhavcopy MCP (`https://mcp.nseindia.in/bhavcopy/cm/mcp`).
 * - Personal-mode fallback (ONLY when NSE MCP returns HTTP 403/5xx/network error):
 *   NSE Public EOD Archive CSV (`nsearchives.nseindia.com` UDiFF CM ZIP + Index Close CSV).
 * - NEVER falls back to synthetic fixtures (`allowFixtureFallback: false`, `providerId !== "fixture"`).
 * - Fail-closed `CommercialLicenseRequiredError` under commercial mode (`LATTICE_DEPLOYMENT_MODE=commercial`
 *   or `LATTICE_ENV=commercial`).
 * - Fail-safe atomic validation before writing: refuses to overwrite existing files if
 *   NIFTY 50 `value <= 0`, `dataKind !== "EOD"`, or constituent `quoteCount < 450` (out of 500).
 * - Semantic idempotent diffing: ignores volatile `generatedAtIso` and per-quote `fetchedAtIso`;
 *   only rewrites files when actual market data changed (zero noisy commits on holidays/retries).
 * - CI-friendly summary output + `--github-output` (`$GITHUB_OUTPUT`) emission.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  DEPLOYMENT_MODES,
  MARKET_INDEX_DATA_KINDS,
  PROVIDER_IDS,
  CommercialLicenseRequiredError,
  MarketDataProviderError,
  fetchLatestNseIndexCloseCsv,
  fetchLatestNseUdiffBhavcopyCsv,
  isIsoTradeDate,
  resolveDeploymentMode,
} from "../src/index.mjs";
import {
  DEFAULT_PWA_QUOTES_OUTPUT_PATH,
  DEFAULT_SQLITE_CACHE_PATH,
  syncLaunchEodQuotes,
} from "./sync-eod.mjs";
import { DEFAULT_MARKET_INDEX_OUTPUT_PATH, syncMarketIndex } from "./sync-index.mjs";

export const DEFAULT_MIN_QUOTE_COUNT = 450;

function readJsonIfExists(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return null;
  }
}

function writeJsonAtomic(filePath, payload) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = path.join(dir, `.${path.basename(filePath)}.tmp.${process.pid}.${Date.now()}`);
  fs.writeFileSync(tmpPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  fs.renameSync(tmpPath, filePath);
}

/**
 * Validates candidate `market-index.json` payload strictly before any disk write.
 *
 * @param {Record<string, any>} snapshot
 */
export function validateIndexPayload(snapshot) {
  if (!snapshot || typeof snapshot !== "object") {
    throw new MarketDataProviderError("Refusing to write empty market-index payload.", {
      code: "INVALID_DAILY_INDEX_PAYLOAD",
      providerId: PROVIDER_IDS.NSE_MCP,
    });
  }

  if (snapshot.dataKind !== MARKET_INDEX_DATA_KINDS.EOD) {
    throw new MarketDataProviderError(
      `Refusing to write market-index.json: expected dataKind="EOD", got "${snapshot.dataKind}".`,
      { code: "NON_EOD_INDEX_PAYLOAD", providerId: PROVIDER_IDS.NSE_MCP }
    );
  }

  if (!Number.isFinite(snapshot.value) || snapshot.value <= 0) {
    throw new MarketDataProviderError(
      `Refusing to write market-index.json: invalid index value (${snapshot.value}).`,
      { code: "INVALID_INDEX_VALUE", providerId: PROVIDER_IDS.NSE_MCP }
    );
  }

  if (
    !Number.isFinite(snapshot.previousClose) ||
    snapshot.previousClose <= 0 ||
    !Number.isFinite(snapshot.change) ||
    !Number.isFinite(snapshot.changePct)
  ) {
    throw new MarketDataProviderError(
      "Refusing to write market-index.json: missing or non-finite change/previousClose fields.",
      { code: "INVALID_INDEX_FIELDS", providerId: PROVIDER_IDS.NSE_MCP }
    );
  }

  if (!isIsoTradeDate(snapshot.asOfDate)) {
    throw new MarketDataProviderError(
      `Refusing to write market-index.json: invalid asOfDate "${snapshot.asOfDate}".`,
      { code: "INVALID_INDEX_DATE", providerId: PROVIDER_IDS.NSE_MCP }
    );
  }
}

/**
 * Validates candidate `quotes-latest.json` payload strictly before any disk write.
 *
 * @param {Record<string, any>} payload
 * @param {{ minQuoteCount?: number }} [options]
 */
export function validateQuotesPayload(payload, options = {}) {
  const minQuoteCount = options.minQuoteCount ?? DEFAULT_MIN_QUOTE_COUNT;

  if (!payload || typeof payload !== "object") {
    throw new MarketDataProviderError("Refusing to write empty quotes-latest payload.", {
      code: "INVALID_DAILY_QUOTES_PAYLOAD",
      providerId: PROVIDER_IDS.NSE_MCP,
    });
  }

  if (payload.providerId === PROVIDER_IDS.FIXTURE) {
    throw new MarketDataProviderError(
      "Refusing to overwrite quotes-latest.json with synthetic fixture provider data.",
      { code: "FIXTURE_PAYLOAD_REJECTED", providerId: PROVIDER_IDS.FIXTURE }
    );
  }

  if (!isIsoTradeDate(payload.tradeDate)) {
    throw new MarketDataProviderError(
      `Refusing to write quotes-latest.json: invalid tradeDate "${payload.tradeDate}".`,
      { code: "INVALID_QUOTES_DATE", providerId: payload.providerId || PROVIDER_IDS.NSE_MCP }
    );
  }

  const bySymbol = payload.quotesBySymbol && typeof payload.quotesBySymbol === "object"
    ? payload.quotesBySymbol
    : {};
  const actualCount = Object.keys(bySymbol).length;

  if (!Number.isFinite(payload.quoteCount) || payload.quoteCount !== actualCount) {
    throw new MarketDataProviderError(
      `Refusing to write quotes-latest.json: quoteCount (${payload.quoteCount}) does not match quotesBySymbol keys (${actualCount}).`,
      { code: "QUOTE_COUNT_MISMATCH", providerId: payload.providerId || PROVIDER_IDS.NSE_MCP }
    );
  }

  if (payload.quoteCount < minQuoteCount) {
    throw new MarketDataProviderError(
      `Refusing to overwrite quotes-latest.json: quoteCount (${payload.quoteCount}) is below safety minimum (${minQuoteCount}).`,
      { code: "INSUFFICIENT_QUOTES_COUNT", providerId: payload.providerId || PROVIDER_IDS.NSE_MCP }
    );
  }
}

function normalizeSparklineForDiff(sparkline) {
  if (!Array.isArray(sparkline)) return [];
  return sparkline.map((pt) => ({
    label: pt?.label ?? null,
    value: pt?.value ?? null,
    date: pt?.date ?? null,
  }));
}

/**
 * Semantic equality check for `market-index.json` ignoring volatile `generatedAtIso`.
 *
 * @param {Record<string, any> | null} existing
 * @param {Record<string, any> | null} next
 */
export function isIndexPayloadSemanticallyEqual(existing, next) {
  if (!existing || !next) return false;

  const scalarFields = [
    "symbol",
    "asOfDate",
    "asOfTime",
    "dataKind",
    "value",
    "change",
    "changePct",
    "previousClose",
    "open",
    "high",
    "low",
  ];

  for (const field of scalarFields) {
    if ((existing[field] ?? null) !== (next[field] ?? null)) {
      return false;
    }
  }

  const aSpark = normalizeSparklineForDiff(existing.sparkline);
  const bSpark = normalizeSparklineForDiff(next.sparkline);
  if (aSpark.length !== bSpark.length) return false;
  for (let i = 0; i < aSpark.length; i += 1) {
    if (
      aSpark[i].label !== bSpark[i].label ||
      aSpark[i].value !== bSpark[i].value ||
      aSpark[i].date !== bSpark[i].date
    ) {
      return false;
    }
  }

  return true;
}

function normalizeQuoteForDiff(quote) {
  if (!quote || typeof quote !== "object") return null;
  const ca = quote.corporateActionNotice
    ? {
        exDate: quote.corporateActionNotice.exDate ?? null,
        actionType: quote.corporateActionNotice.actionType ?? null,
        purpose: quote.corporateActionNotice.purpose ?? null,
        adjustmentFactor: quote.corporateActionNotice.adjustmentFactor ?? null,
      }
    : null;

  return {
    isin: quote.isin ?? null,
    symbol: quote.symbol ?? null,
    series: quote.series ?? "EQ",
    closeInr: quote.closeInr ?? null,
    prevCloseInr: quote.prevCloseInr ?? null,
    openInr: quote.openInr ?? null,
    highInr: quote.highInr ?? null,
    lowInr: quote.lowInr ?? null,
    volume: quote.volume ?? null,
    dayChangePct: quote.dayChangePct ?? null,
    tradeDate: quote.tradeDate ?? null,
    pricesAdjusted: Boolean(quote.pricesAdjusted),
    corporateActionNotice: ca,
  };
}

/**
 * Semantic equality check for `quotes-latest.json` ignoring volatile `generatedAtIso`
 * and per-quote `fetchedAtIso`.
 *
 * @param {Record<string, any> | null} existing
 * @param {Record<string, any> | null} next
 */
export function isQuotesPayloadSemanticallyEqual(existing, next) {
  if (!existing || !next) return false;

  if (
    existing.tradeDate !== next.tradeDate ||
    existing.quoteCount !== next.quoteCount ||
    existing.requestedCount !== next.requestedCount
  ) {
    return false;
  }

  const existingBySym = existing.quotesBySymbol || {};
  const nextBySym = next.quotesBySymbol || {};
  const existingKeys = Object.keys(existingBySym).sort();
  const nextKeys = Object.keys(nextBySym).sort();

  if (existingKeys.length !== nextKeys.length) return false;
  for (let i = 0; i < existingKeys.length; i += 1) {
    const sym = existingKeys[i];
    if (sym !== nextKeys[i]) return false;
    const a = normalizeQuoteForDiff(existingBySym[sym]);
    const b = normalizeQuoteForDiff(nextBySym[sym]);
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      return false;
    }
  }

  return true;
}

/**
 * Appends structured key=value outputs to a GitHub Actions `$GITHUB_OUTPUT` file.
 *
 * @param {string} outputFilePath
 * @param {Record<string, string | number | boolean>} fields
 */
export function writeGithubOutputs(outputFilePath, fields) {
  if (!outputFilePath) return;
  const lines = Object.entries(fields).map(([key, value]) => {
    const safeVal = String(value ?? "").replace(/[\r\n]+/g, " ").trim();
    return `${key}=${safeVal}`;
  });
  fs.mkdirSync(path.dirname(outputFilePath), { recursive: true });
  fs.appendFileSync(outputFilePath, `${lines.join("\n")}\n`, "utf8");
}

function shouldAttemptArchiveFallback(err, deploymentMode, allowArchiveFallback) {
  if (!allowArchiveFallback) return false;
  if (deploymentMode === DEPLOYMENT_MODES.COMMERCIAL) return false;
  if (err instanceof CommercialLicenseRequiredError) return false;
  return true;
}

/**
 * Runs the unified strict daily EOD sync for NIFTY 50 + all 500 NIFTY 500 constituents.
 *
 * @param {{
 *   indexOutputPath?: string,
 *   quotesOutputPath?: string,
 *   datasetPath?: string,
 *   sqlitePath?: string,
 *   deploymentMode?: "personal" | "commercial",
 *   env?: Record<string, string | undefined>,
 *   fetchImpl?: typeof fetch,
 *   archiveFetchImpl?: typeof fetch,
 *   sleepImpl?: (ms: number) => Promise<void>,
 *   requestDelayMs?: number,
 *   timeoutMs?: number,
 *   minQuoteCount?: number,
 *   allowArchiveFallback?: boolean,
 *   enableCorporateActionCheck?: boolean,
 *   nowProvider?: () => Date,
 *   githubOutputPath?: string | null,
 *   syncIndexImpl?: Function,
 *   syncQuotesImpl?: Function
 * }} [options]
 */
export async function syncDailyEod(options = {}) {
  const env = options.env || process.env;
  const deploymentMode = options.deploymentMode || resolveDeploymentMode(env);

  if (deploymentMode === DEPLOYMENT_MODES.COMMERCIAL) {
    throw new CommercialLicenseRequiredError(PROVIDER_IDS.NSE_MCP, deploymentMode);
  }

  const indexOutputPath = options.indexOutputPath || DEFAULT_MARKET_INDEX_OUTPUT_PATH;
  const quotesOutputPath = options.quotesOutputPath || DEFAULT_PWA_QUOTES_OUTPUT_PATH;
  const allowArchiveFallback = options.allowArchiveFallback ?? true;
  const minQuoteCount = options.minQuoteCount ?? DEFAULT_MIN_QUOTE_COUNT;
  const warnings = [];

  const existingIndex = readJsonIfExists(indexOutputPath);
  const existingQuotes = readJsonIfExists(quotesOutputPath);

  // -------------------------------------------------------------------------
  // 1. Sync NIFTY 50 EOD Index (strictly EOD; no delayed intraday; no fixtures)
  // -------------------------------------------------------------------------
  let indexSnapshot;
  let indexUsedArchiveFallback = false;

  const runIndexSync =
    options.syncIndexImpl ||
    (() =>
      syncMarketIndex({
        indexName: "Nifty 50",
        outputPath: null,
        deploymentMode,
        env,
        enableDelayedIntradayCheck: false,
        includeSparkline: true,
        sparklineMonths: 1,
        fetchImpl: options.fetchImpl,
        sleepImpl: options.sleepImpl,
        requestDelayMs: options.requestDelayMs ?? 400,
        timeoutMs: options.timeoutMs ?? 15000,
        nowProvider: options.nowProvider,
      }));

  try {
    const indexRes = await runIndexSync();
    indexSnapshot = indexRes?.snapshot ?? indexRes;
  } catch (err) {
    if (!shouldAttemptArchiveFallback(err, deploymentMode, allowArchiveFallback)) {
      throw err;
    }
    warnings.push(
      `Primary NSE MCP index sync failed (${err?.message || String(err)}); attempting NSE public index archive CSV fallback.`
    );
    indexSnapshot = await fetchLatestNseIndexCloseCsv({
      indexName: "Nifty 50",
      existingSparkline: existingIndex?.sparkline,
      deploymentMode,
      env,
      fetchImpl: options.archiveFetchImpl || options.fetchImpl,
      nowProvider: options.nowProvider,
      timeoutMs: options.timeoutMs ?? 15000,
    });
    indexUsedArchiveFallback = true;
  }

  // -------------------------------------------------------------------------
  // 2. Sync All 500 NIFTY 500 Constituents (strictly no fixture fallback!)
  // -------------------------------------------------------------------------
  let quotesPayload;
  let stocksUsedArchiveFallback = false;

  const runQuotesSync =
    options.syncQuotesImpl ||
    (() =>
      syncLaunchEodQuotes({
        datasetPath: options.datasetPath,
        sqlitePath: options.sqlitePath || DEFAULT_SQLITE_CACHE_PATH,
        outputPath: null,
        providerId: PROVIDER_IDS.NSE_MCP,
        deploymentMode,
        env,
        fetchImpl: options.fetchImpl,
        sleepImpl: options.sleepImpl,
        requestDelayMs: options.requestDelayMs ?? 400,
        timeoutMs: options.timeoutMs ?? 15000,
        allowOfflineFallback: false,
        allowFixtureFallback: false,
        enableCorporateActionCheck: options.enableCorporateActionCheck ?? true,
      }));

  try {
    const quotesRes = await runQuotesSync();
    quotesPayload = quotesRes?.payload ?? quotesRes;
  } catch (err) {
    if (!shouldAttemptArchiveFallback(err, deploymentMode, allowArchiveFallback)) {
      throw err;
    }
    warnings.push(
      `Primary NSE MCP constituent sync failed (${err?.message || String(err)}); attempting NSE public UDiFF Bhavcopy CSV archive fallback.`
    );
    const archive = await fetchLatestNseUdiffBhavcopyCsv({
      deploymentMode,
      env,
      fetchImpl: options.archiveFetchImpl || options.fetchImpl,
      nowProvider: options.nowProvider,
      timeoutMs: options.timeoutMs ?? 15000,
    });
    const csvRes = await syncLaunchEodQuotes({
      datasetPath: options.datasetPath,
      sqlitePath: options.sqlitePath || DEFAULT_SQLITE_CACHE_PATH,
      outputPath: null,
      providerId: PROVIDER_IDS.BHAVCOPY_CSV,
      csvContent: archive.csvText,
      fallbackSeries: ["BE", "BZ", "RR"],
      deploymentMode,
      env,
      allowOfflineFallback: false,
      allowFixtureFallback: false,
      enableCorporateActionCheck: false,
    });
    quotesPayload = csvRes.payload;
    stocksUsedArchiveFallback = true;
  }

  // -------------------------------------------------------------------------
  // 3. Fail-Safe Atomic Validation (refuse to overwrite if either is invalid)
  // -------------------------------------------------------------------------
  validateIndexPayload(indexSnapshot);
  validateQuotesPayload(quotesPayload, { minQuoteCount });

  // -------------------------------------------------------------------------
  // 4. Idempotent Semantic Diffing & Atomic Writes
  // -------------------------------------------------------------------------
  const indexChanged = !isIndexPayloadSemanticallyEqual(existingIndex, indexSnapshot);
  const stocksChanged = !isQuotesPayloadSemanticallyEqual(existingQuotes, quotesPayload);
  const changed = indexChanged || stocksChanged;

  if (indexChanged) {
    writeJsonAtomic(indexOutputPath, indexSnapshot);
  }
  if (stocksChanged) {
    writeJsonAtomic(quotesOutputPath, quotesPayload);
  }

  const outputs = Object.freeze({
    changed: changed ? "true" : "false",
    index_changed: indexChanged ? "true" : "false",
    stocks_changed: stocksChanged ? "true" : "false",
    index_date: indexSnapshot.asOfDate,
    stocks_date: quotesPayload.tradeDate,
    quote_count: String(quotesPayload.quoteCount),
    nifty_value: Number(indexSnapshot.value).toFixed(2),
    nifty_change_pct: Number(indexSnapshot.changePct).toFixed(2),
    index_source: indexSnapshot.source,
    stocks_source: quotesPayload.source,
  });

  if (options.githubOutputPath) {
    writeGithubOutputs(options.githubOutputPath, outputs);
  }

  return Object.freeze({
    changed,
    indexChanged,
    stocksChanged,
    indexSnapshot,
    quotesPayload,
    indexOutputPath,
    quotesOutputPath,
    indexUsedArchiveFallback,
    stocksUsedArchiveFallback,
    warnings: Object.freeze(warnings),
    outputs,
  });
}

function parseCliArgs(argv) {
  let useGithubOutput = false;
  let explicitGithubOutputPath = null;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--github-output") {
      useGithubOutput = true;
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) {
        explicitGithubOutputPath = next;
        i += 1;
      }
    } else if (arg.startsWith("--github-output=")) {
      useGithubOutput = true;
      explicitGithubOutputPath = arg.slice("--github-output=".length).trim() || null;
    }
  }

  return {
    githubOutputPath: useGithubOutput
      ? explicitGithubOutputPath || process.env.GITHUB_OUTPUT || null
      : null,
  };
}

const isCliEntry =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isCliEntry) {
  const { githubOutputPath } = parseCliArgs(process.argv.slice(2));
  syncDailyEod({ githubOutputPath })
    .then((result) => {
      const idx = result.indexSnapshot;
      const stk = result.quotesPayload;
      const sign = idx.changePct >= 0 ? "+" : "";
      console.log(
        `[lattice:daily-eod] NIFTY 50: ${idx.value.toFixed(2)} (${sign}${idx.changePct.toFixed(2)}%) ` +
          `asOf=${idx.asOfDate} sparkline=${idx.sparkline?.length ?? 0}pts ` +
          `source="${idx.source}" -> ${result.indexChanged ? "UPDATED" : "UNCHANGED (no-op)"}`
      );
      console.log(
        `[lattice:daily-eod] NIFTY 500 Stocks: ${stk.quoteCount}/${stk.requestedCount} ` +
          `tradeDate=${stk.tradeDate} source="${stk.source}" -> ${result.stocksChanged ? "UPDATED" : "UNCHANGED (no-op)"}`
      );
      console.log(
        `[lattice:daily-eod] Summary: changed=${result.changed} ` +
          `index_date=${result.outputs.index_date} stocks_date=${result.outputs.stocks_date} ` +
          `quote_count=${result.outputs.quote_count}`
      );
      if (result.warnings.length > 0) {
        for (const w of result.warnings) {
          console.warn(`[lattice:daily-eod] Warning: ${w}`);
        }
      }
      if (githubOutputPath) {
        console.log(`[lattice:daily-eod] Wrote GitHub Actions outputs to ${githubOutputPath}`);
      }
    })
    .catch((err) => {
      if (err instanceof CommercialLicenseRequiredError) {
        console.error(`[lattice:daily-eod] Blocked by commercial license guard: ${err.message}`);
      } else {
        console.error(`[lattice:daily-eod] Daily EOD sync failed: ${err?.message || String(err)}`);
      }
      process.exitCode = 1;
    });
}
