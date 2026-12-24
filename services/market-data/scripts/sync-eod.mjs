#!/usr/bin/env node
/**
 * Lattice Daily EOD Market Data Sync Script (Stage 1 Personal Mode — $0/mo)
 *
 * Reads every unique NSE symbol & ISIN from `packages/ontology/data/launch-dataset.json`,
 * fetches latest End-of-Day quotes via the replaceable MarketDataProvider port
 * (default: Official NSE Bhavcopy MCP at https://mcp.nseindia.in/bhavcopy/cm/mcp),
 * persists to local SQLite (`node:sqlite`), and writes the static PWA snapshot
 * `apps/web/public/data/quotes-latest.json`.
 *
 * Legal / licensing boundaries:
 * - Respects fail-closed `CommercialLicenseRequiredError` when
 *   LATTICE_DEPLOYMENT_MODE=commercial (or LATTICE_ENV=commercial).
 * - Never falls back to non-commercial fixtures in commercial mode.
 * - NSE MCP quotes are strictly secondary personal display context (zero AI/ML training).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  DEPLOYMENT_MODES,
  PROVIDER_IDS,
  CommercialLicenseRequiredError,
  FixtureMarketDataAdapter,
  SqliteEodCache,
  createMarketDataProvider,
  createSymbolResolver,
  resolveDeploymentMode,
} from "../src/index.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..", "..", "..");

export const DEFAULT_LAUNCH_DATASET_PATH = path.join(
  REPO_ROOT,
  "packages",
  "ontology",
  "data",
  "launch-dataset.json"
);

export const DEFAULT_SQLITE_CACHE_PATH = path.join(
  REPO_ROOT,
  "services",
  "market-data",
  "data",
  "eod.sqlite"
);

export const DEFAULT_PWA_QUOTES_OUTPUT_PATH = path.join(
  REPO_ROOT,
  "apps",
  "web",
  "public",
  "data",
  "quotes-latest.json"
);

export const NSE_MCP_PERSONAL_SOURCE_LABEL =
  "Official NSE Bhavcopy MCP (Non-Commercial Personal Use)";

/**
 * Extracts every unique NSE instrument (`{ isin, symbol, companyName }`) from
 * `packages/ontology/data/launch-dataset.json` (companies + active/exited theme rosters).
 *
 * @param {Record<string, any>} dataset
 */
export function extractLaunchInstruments(dataset) {
  const bySymbol = new Map();

  const register = (rawSymbol, rawIsin, companyName) => {
    const symbol = typeof rawSymbol === "string" ? rawSymbol.trim().toUpperCase() : "";
    if (!symbol) return;
    const isin =
      typeof rawIsin === "string" && rawIsin.trim() ? rawIsin.trim().toUpperCase() : null;
    const existing = bySymbol.get(symbol);
    if (!existing) {
      bySymbol.set(symbol, {
        symbol,
        isin,
        companyName: typeof companyName === "string" ? companyName.trim() : undefined,
      });
    } else if (!existing.isin && isin) {
      existing.isin = isin;
    }
  };

  if (Array.isArray(dataset?.companies)) {
    for (const company of dataset.companies) {
      register(
        company?.nseSymbol ?? company?.symbol,
        company?.isin,
        company?.companyName
      );
    }
  }

  if (Array.isArray(dataset?.themes)) {
    for (const theme of dataset.themes) {
      for (const member of theme?.activeMembers || []) {
        register(member?.nseSymbol ?? member?.symbol, member?.isin, member?.companyName);
      }
      for (const exited of theme?.exitedOrDivested || []) {
        register(exited?.nseSymbol ?? exited?.symbol, exited?.isin, exited?.companyName);
      }
    }
  }

  return [...bySymbol.values()];
}

function buildSourceLabel(metadata, usedFallback) {
  if (metadata.id === PROVIDER_IDS.NSE_MCP) {
    return NSE_MCP_PERSONAL_SOURCE_LABEL;
  }
  if (metadata.id === PROVIDER_IDS.FIXTURE) {
    return usedFallback
      ? "Offline Fixture Fallback (Personal Dev Only — NSE MCP Unreachable)"
      : "Lattice Deterministic Offline Fixtures (Personal Dev Only)";
  }
  return metadata.displayName;
}

/**
 * Executes an end-to-end EOD quote sync from `launch-dataset.json` through the
 * replaceable MarketDataProvider port into local SQLite and `quotes-latest.json`.
 *
 * @param {{
 *   datasetPath?: string,
 *   sqlitePath?: string,
 *   outputPath?: string,
 *   providerId?: "nse-mcp" | "bhavcopy-csv" | "fixture" | "commercial",
 *   deploymentMode?: "personal" | "commercial",
 *   env?: Record<string, string | undefined>,
 *   fetchImpl?: typeof fetch,
 *   sleepImpl?: (ms: number) => Promise<void>,
 *   requestDelayMs?: number,
 *   timeoutMs?: number,
 *   allowOfflineFallback?: boolean,
 *   enableCorporateActionCheck?: boolean
 * }} [options]
 */
export async function syncLaunchEodQuotes(options = {}) {
  const env = options.env || process.env;
  const deploymentMode = options.deploymentMode || resolveDeploymentMode(env);
  const datasetPath = options.datasetPath || DEFAULT_LAUNCH_DATASET_PATH;
  const sqlitePath = options.sqlitePath || DEFAULT_SQLITE_CACHE_PATH;
  const outputPath = options.outputPath || DEFAULT_PWA_QUOTES_OUTPUT_PATH;
  const allowOfflineFallback = options.allowOfflineFallback ?? true;

  if (!fs.existsSync(datasetPath)) {
    throw new Error(`Launch dataset not found at ${datasetPath}`);
  }

  const dataset = JSON.parse(fs.readFileSync(datasetPath, "utf8"));
  const instruments = extractLaunchInstruments(dataset);
  const symbolResolver = createSymbolResolver(
    instruments.filter((item) => item.isin).map((item) => ({ isin: item.isin, symbol: item.symbol }))
  );

  const cache = new SqliteEodCache({ dbPath: sqlitePath });
  const startedAtIso = new Date().toISOString();

  try {
    const provider = createMarketDataProvider({
      providerId: options.providerId,
      deploymentMode,
      env,
      symbolResolver,
      cache,
      fetchImpl: options.fetchImpl,
      sleepImpl: options.sleepImpl,
      requestDelayMs: options.requestDelayMs ?? 1000,
      timeoutMs: options.timeoutMs ?? 15000,
      enableCorporateActionCheck: options.enableCorporateActionCheck ?? true,
    });

    const refs = instruments.map((item) => ({ isin: item.isin, symbol: item.symbol }));
    let batch;
    let activeMeta = provider.getProviderMetadata();
    let usedFallback = false;
    const extraWarnings = [];

    try {
      batch = await provider.fetchEodQuotes(refs);
    } catch (err) {
      if (
        err instanceof CommercialLicenseRequiredError ||
        deploymentMode === DEPLOYMENT_MODES.COMMERCIAL ||
        !allowOfflineFallback
      ) {
        cache.recordSyncRun({
          startedAtIso,
          providerId: activeMeta.id,
          deploymentMode,
          tradeDate: null,
          quotesSynced: 0,
          missingCount: refs.length,
          status: "FAILED",
          notes: err?.message || String(err),
        });
        throw err;
      }

      // Personal mode offline fallback: prefer previously persisted local SQLite quotes first.
      const cachedQuotes = cache.getLatestQuotes(instruments.map((item) => item.symbol));
      if (cachedQuotes.length > 0) {
        usedFallback = true;
        const cachedSymbols = new Set(cachedQuotes.map((q) => q.symbol));
        const stillMissing = instruments
          .map((item) => item.symbol)
          .filter((sym) => !cachedSymbols.has(sym));
        extraWarnings.push(
          `Primary provider "${activeMeta.id}" unreachable (${err?.message || String(err)}); served ${cachedQuotes.length} quotes from local SQLite cache.`
        );
        batch = {
          quotes: cachedQuotes,
          missing: stillMissing,
          warnings: extraWarnings,
          tradeDate: cache.getLatestTradeDate(),
          providerMetadata: activeMeta,
        };
      } else {
        // Cold offline environment: fall back cleanly to deterministic personal dev fixtures.
        const fixtureAdapter = new FixtureMarketDataAdapter({ deploymentMode, env });
        usedFallback = true;
        activeMeta = fixtureAdapter.getProviderMetadata();
        const fixtureBatch = await fixtureAdapter.fetchEodQuotes(refs);
        extraWarnings.push(
          `Primary provider "${provider.getProviderMetadata().id}" unreachable (${err?.message || String(err)}); fell back to local offline fixtures (${fixtureBatch.quotes.length}/${refs.length} instruments).`
        );
        cache.upsertQuotes(fixtureBatch.quotes);
        batch = {
          ...fixtureBatch,
          warnings: [...extraWarnings, ...fixtureBatch.warnings],
          providerMetadata: activeMeta,
        };
      }
    }

    const quotesBySymbol = {};
    const quotesByIsin = {};
    const sourceLabel = buildSourceLabel(activeMeta, usedFallback);

    for (const quote of batch.quotes) {
      const enriched = {
        ...quote,
        sourceName: sourceLabel,
      };
      quotesBySymbol[quote.symbol] = enriched;
      if (quote.isin) {
        quotesByIsin[quote.isin] = enriched;
      }
    }

    const payload = {
      schemaVersion: "1.0.0",
      generatedAtIso: new Date().toISOString(),
      tradeDate: batch.tradeDate,
      source: sourceLabel,
      providerId: activeMeta.id,
      licenseScope: activeMeta.licenseScope,
      commercialPermitted: activeMeta.commercialPermitted,
      aiTrainingPermitted: activeMeta.aiTrainingPermitted,
      attributionText: activeMeta.attributionText,
      quoteCount: batch.quotes.length,
      requestedCount: instruments.length,
      missingSymbols: [...batch.missing],
      warnings: [...batch.warnings],
      quotesBySymbol,
      quotesByIsin,
    };

    if (outputPath) {
      fs.mkdirSync(path.dirname(outputPath), { recursive: true });
      fs.writeFileSync(outputPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
    }

    cache.recordSyncRun({
      startedAtIso,
      providerId: activeMeta.id,
      deploymentMode,
      tradeDate: batch.tradeDate,
      quotesSynced: batch.quotes.length,
      missingCount: batch.missing.length,
      status:
        batch.quotes.length === 0
          ? "FAILED"
          : batch.missing.length === 0 && !usedFallback
            ? "OK"
            : "PARTIAL",
      notes: batch.warnings.length > 0 ? batch.warnings.join(" | ") : null,
    });

    return {
      payload,
      instrumentsCount: instruments.length,
      syncedCount: batch.quotes.length,
      missingSymbols: [...batch.missing],
      warnings: [...batch.warnings],
      usedFallback,
      sqlitePath,
      outputPath,
    };
  } finally {
    cache.close();
  }
}

const isCliEntry =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isCliEntry) {
  syncLaunchEodQuotes()
    .then((summary) => {
      console.log(
        `[lattice:market-data] Synced ${summary.syncedCount}/${summary.instrumentsCount} EOD quotes ` +
          `(tradeDate=${summary.payload.tradeDate || "unknown"}, provider=${summary.payload.providerId}, ` +
          `source="${summary.payload.source}", fallback=${summary.usedFallback})`
      );
      if (summary.missingSymbols.length > 0) {
        console.warn(
          `[lattice:market-data] Missing symbols (${summary.missingSymbols.length}): ${summary.missingSymbols.join(", ")}`
        );
      }
      if (summary.warnings.length > 0) {
        for (const warning of summary.warnings) {
          console.warn(`[lattice:market-data] Warning: ${warning}`);
        }
      }
      console.log(`[lattice:market-data] SQLite cache: ${summary.sqlitePath}`);
      console.log(`[lattice:market-data] PWA snapshot: ${summary.outputPath}`);
    })
    .catch((err) => {
      console.error(`[lattice:market-data] EOD sync failed: ${err?.message || String(err)}`);
      process.exitCode = 1;
    });
}
