/**
 * Offline / Fallback NSE & BSE Public UDiFF CM Bhavcopy CSV Adapter.
 *
 * Parses standard ISO 20022 CM-UDiFF Common Bhavcopy Final files:
 * - NSE: `BhavCopy_NSE_CM_0_0_0_YYYYMMDD_F_0000.csv`
 * - BSE: `BhavCopy_BSE_CM_0_0_0_YYYYMMDD_F_0000.CSV`
 *
 * Required columns: `TradDt`, `ISIN`, `TckrSymb`, `SctySrs`, `ClsPric`, `PrvsClsgPric`.
 * Filters strictly to `SctySrs === 'EQ'` by default (with optional fallbackSeries for
 * surveillance-shifted BE/BZ equities only when no EQ row exists for a requested instrument).
 *
 * Licensing: `commercialPermitted: false` — personal non-commercial use only; throws
 * `CommercialLicenseRequiredError` under commercial deployment mode.
 */

import fs from "node:fs";
import path from "node:path";
import {
  LICENSE_SCOPES,
  PROVIDER_IDS,
  MarketDataProviderError,
  assertCommercialCompliance,
  computeDayChangePct,
  createSecondaryEodQuote,
  isIsoTradeDate,
  normalizeInstrumentRef,
  parseCsvRows,
  resolveDeploymentMode,
} from "../port.mjs";

const REQUIRED_UDIFF_HEADERS = Object.freeze([
  "TradDt",
  "ISIN",
  "TckrSymb",
  "SctySrs",
  "ClsPric",
  "PrvsClsgPric",
]);

const DAILY_BHAVCOPY_FILENAME_PATTERN =
  /^BhavCopy_(?:NSE|BSE)_CM_0_0_0_(\d{8})_F_0000\.csv$/i;

const METADATA = Object.freeze({
  id: PROVIDER_IDS.BHAVCOPY_CSV,
  displayName: "NSE/BSE Public UDiFF CM Bhavcopy CSV",
  licenseScope: LICENSE_SCOPES.PERSONAL_NON_COMMERCIAL,
  attributionRequired: true,
  attributionText:
    "NSE/BSE Public UDiFF CM Bhavcopy CSV (Personal / Non-Commercial Use Only; No AI/ML Training)",
  commercialPermitted: false,
  aiTrainingPermitted: false,
  updateCadence: "EOD_DAILY",
});

function parseOptionalNumber(raw) {
  if (raw === undefined || raw === null) return null;
  const trimmed = String(raw).trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

/**
 * Pure parser for NSE/BSE UDiFF CM Bhavcopy CSV content.
 *
 * @param {string} csvText
 * @param {{
 *   allowedSeries?: readonly string[],
 *   fallbackSeries?: readonly string[],
 *   sourceName?: string
 * }} [options]
 */
export function parseUdiffBhavcopyCsv(csvText, options = {}) {
  const rows = parseCsvRows(csvText);
  if (rows.length === 0) {
    throw new MarketDataProviderError("UDiFF Bhavcopy CSV is empty.", {
      code: "EMPTY_UDIFF_CSV",
      providerId: PROVIDER_IDS.BHAVCOPY_CSV,
    });
  }

  const headerIndex = new Map();
  rows[0].forEach((col, idx) => {
    headerIndex.set(col.trim(), idx);
  });

  const missingHeaders = REQUIRED_UDIFF_HEADERS.filter((h) => !headerIndex.has(h));
  if (missingHeaders.length > 0) {
    throw new MarketDataProviderError(
      `UDiFF Bhavcopy CSV is missing required headers: ${missingHeaders.join(", ")}.`,
      {
        code: "INVALID_UDIFF_HEADERS",
        providerId: PROVIDER_IDS.BHAVCOPY_CSV,
      }
    );
  }

  const primarySeriesSet = new Set(
    (options.allowedSeries || ["EQ"]).map((s) => String(s).trim().toUpperCase())
  );
  const fallbackSeriesSet = new Set(
    (options.fallbackSeries || []).map((s) => String(s).trim().toUpperCase())
  );
  const sourceName = options.sourceName || PROVIDER_IDS.BHAVCOPY_CSV;

  const col = (row, name) => {
    const idx = headerIndex.get(name);
    return idx === undefined ? "" : (row[idx] ?? "").trim();
  };

  const primaryQuotes = [];
  const fallbackQuotes = [];
  let detectedTradeDate = null;

  for (let i = 1; i < rows.length; i += 1) {
    const row = rows[i];
    const series = col(row, "SctySrs").toUpperCase();
    const isPrimary = primarySeriesSet.has(series);
    const isFallback = !isPrimary && fallbackSeriesSet.has(series);
    if (!isPrimary && !isFallback) {
      continue;
    }

    const tradeDate = col(row, "TradDt");
    const isin = col(row, "ISIN").toUpperCase();
    const symbol = col(row, "TckrSymb").toUpperCase();
    const closeInr = parseOptionalNumber(col(row, "ClsPric"));
    const prevCloseInr = parseOptionalNumber(col(row, "PrvsClsgPric"));

    if (!symbol || closeInr === null || !isIsoTradeDate(tradeDate)) {
      continue;
    }

    if (!detectedTradeDate) {
      detectedTradeDate = tradeDate;
    }

    const quote = createSecondaryEodQuote({
      isin: isin || null,
      symbol,
      closeInr,
      prevCloseInr,
      openInr: parseOptionalNumber(col(row, "OpnPric")),
      highInr: parseOptionalNumber(col(row, "HghPric")),
      lowInr: parseOptionalNumber(col(row, "LwPric")),
      volume: parseOptionalNumber(col(row, "TtlTradgVol")),
      dayChangePct: computeDayChangePct(closeInr, prevCloseInr),
      tradeDate,
      sourceName,
      commercialPermitted: false,
      pricesAdjusted: false,
    });

    if (isPrimary) {
      primaryQuotes.push(quote);
    } else {
      fallbackQuotes.push({ quote, series });
    }
  }

  return Object.freeze({
    tradeDate: detectedTradeDate,
    primaryQuotes: Object.freeze(primaryQuotes),
    fallbackQuotes: Object.freeze(fallbackQuotes),
  });
}

function resolveCsvFileFromDir(csvDir, tradeDate) {
  if (!fs.existsSync(csvDir)) {
    throw new MarketDataProviderError(`UDiFF CSV directory does not exist: ${csvDir}`, {
      code: "UDIFF_CSV_DIR_NOT_FOUND",
      providerId: PROVIDER_IDS.BHAVCOPY_CSV,
    });
  }

  const entries = fs.readdirSync(csvDir);
  if (tradeDate) {
    const compactDate = tradeDate.replace(/-/g, "");
    const nseMatch = entries.find(
      (name) =>
        name.toLowerCase() === `bhavcopy_nse_cm_0_0_0_${compactDate}_f_0000.csv`
    );
    if (nseMatch) return path.join(csvDir, nseMatch);

    const bseMatch = entries.find(
      (name) =>
        name.toLowerCase() === `bhavcopy_bse_cm_0_0_0_${compactDate}_f_0000.csv`
    );
    if (bseMatch) return path.join(csvDir, bseMatch);

    throw new MarketDataProviderError(
      `No NSE/BSE UDiFF Bhavcopy CSV file found in ${csvDir} for tradeDate ${tradeDate}.`,
      {
        code: "UDIFF_CSV_DATE_NOT_FOUND",
        providerId: PROVIDER_IDS.BHAVCOPY_CSV,
      }
    );
  }

  const datedFiles = entries
    .map((name) => {
      const match = name.match(DAILY_BHAVCOPY_FILENAME_PATTERN);
      if (!match) return null;
      return {
        name,
        dateKey: match[1],
        isNse: name.toUpperCase().includes("_NSE_"),
      };
    })
    .filter(Boolean)
    .sort((a, b) => {
      if (a.dateKey !== b.dateKey) return b.dateKey.localeCompare(a.dateKey);
      return Number(b.isNse) - Number(a.isNse);
    });

  if (datedFiles.length === 0) {
    throw new MarketDataProviderError(
      `No dated NSE/BSE UDiFF Bhavcopy CSV files found in ${csvDir}.`,
      {
        code: "UDIFF_CSV_NOT_FOUND",
        providerId: PROVIDER_IDS.BHAVCOPY_CSV,
      }
    );
  }

  return path.join(csvDir, datedFiles[0].name);
}

export class NsePublicBhavcopyCsvAdapter {
  /**
   * @param {{
   *   csvContent?: string,
   *   csvFilePath?: string,
   *   csvDir?: string,
   *   fallbackSeries?: readonly string[],
   *   cache?: { upsertQuotes?: Function } | null,
   *   deploymentMode?: "personal" | "commercial",
   *   env?: Record<string, string | undefined>
   * }} [options]
   */
  constructor(options = {}) {
    this.metadata = METADATA;
    this.csvContent = options.csvContent ?? null;
    this.csvFilePath = options.csvFilePath ?? null;
    this.csvDir = options.csvDir ?? null;
    this.fallbackSeries = options.fallbackSeries ?? [];
    this.cache = options.cache || null;
    this.explicitDeploymentMode = options.deploymentMode || null;
    this.env = options.env || process.env;

    this.#assertCompliance();
  }

  getProviderMetadata() {
    return this.metadata;
  }

  #effectiveDeploymentMode() {
    if (this.explicitDeploymentMode) {
      return this.explicitDeploymentMode;
    }
    return resolveDeploymentMode(this.env);
  }

  #assertCompliance() {
    assertCommercialCompliance(this.metadata, this.#effectiveDeploymentMode());
  }

  #loadCsvText(tradeDate) {
    if (typeof this.csvContent === "string") {
      return { text: this.csvContent, resolvedPath: null };
    }
    if (this.csvFilePath) {
      if (!fs.existsSync(this.csvFilePath)) {
        throw new MarketDataProviderError(
          `UDiFF Bhavcopy CSV file not found: ${this.csvFilePath}`,
          { code: "UDIFF_CSV_NOT_FOUND", providerId: PROVIDER_IDS.BHAVCOPY_CSV }
        );
      }
      return {
        text: fs.readFileSync(this.csvFilePath, "utf8"),
        resolvedPath: this.csvFilePath,
      };
    }
    if (this.csvDir) {
      const resolvedPath = resolveCsvFileFromDir(this.csvDir, tradeDate);
      return {
        text: fs.readFileSync(resolvedPath, "utf8"),
        resolvedPath,
      };
    }

    throw new MarketDataProviderError(
      "NsePublicBhavcopyCsvAdapter requires csvContent, csvFilePath, or csvDir.",
      {
        code: "UDIFF_CSV_SOURCE_UNCONFIGURED",
        providerId: PROVIDER_IDS.BHAVCOPY_CSV,
      }
    );
  }

  /**
   * Fetches EOD quotes from a local NSE/BSE UDiFF Bhavcopy CSV snapshot.
   *
   * @param {readonly (string | import("../port.d.ts").InstrumentRef)[]} symbolsOrIsins
   * @param {string} [tradeDate]
   */
  async fetchEodQuotes(symbolsOrIsins, tradeDate) {
    this.#assertCompliance();

    if (tradeDate !== undefined && tradeDate !== null && !isIsoTradeDate(tradeDate)) {
      throw new MarketDataProviderError(
        `Invalid tradeDate "${tradeDate}": expected YYYY-MM-DD.`,
        { code: "INVALID_TRADE_DATE", providerId: PROVIDER_IDS.BHAVCOPY_CSV }
      );
    }

    const inputList = Array.isArray(symbolsOrIsins) ? symbolsOrIsins : [];
    if (inputList.length === 0) {
      return Object.freeze({
        quotes: Object.freeze([]),
        missing: Object.freeze([]),
        warnings: Object.freeze([]),
        tradeDate: tradeDate ?? null,
        providerMetadata: this.metadata,
      });
    }

    const { text } = this.#loadCsvText(tradeDate);
    const parsed = parseUdiffBhavcopyCsv(text, {
      allowedSeries: ["EQ"],
      fallbackSeries: this.fallbackSeries,
      sourceName: PROVIDER_IDS.BHAVCOPY_CSV,
    });

    const primaryByIsin = new Map();
    const primaryBySymbol = new Map();
    for (const quote of parsed.primaryQuotes) {
      if (quote.isin) primaryByIsin.set(quote.isin, quote);
      primaryBySymbol.set(quote.symbol, quote);
    }

    const fallbackByIsin = new Map();
    const fallbackBySymbol = new Map();
    for (const item of parsed.fallbackQuotes) {
      if (item.quote.isin && !fallbackByIsin.has(item.quote.isin)) {
        fallbackByIsin.set(item.quote.isin, item);
      }
      if (!fallbackBySymbol.has(item.quote.symbol)) {
        fallbackBySymbol.set(item.quote.symbol, item);
      }
    }

    const quotes = [];
    const missing = [];
    const warnings = [];
    const emittedKeys = new Set();

    if (tradeDate && parsed.tradeDate && parsed.tradeDate !== tradeDate) {
      warnings.push(
        `Loaded UDiFF Bhavcopy CSV for ${parsed.tradeDate}, which differs from requested tradeDate ${tradeDate}.`
      );
    }

    for (const rawItem of inputList) {
      const ref = normalizeInstrumentRef(rawItem);
      let matched =
        (ref.isin && primaryByIsin.get(ref.isin)) ||
        (ref.symbol && primaryBySymbol.get(ref.symbol)) ||
        null;

      if (!matched && this.fallbackSeries.length > 0) {
        const fb =
          (ref.isin && fallbackByIsin.get(ref.isin)) ||
          (ref.symbol && fallbackBySymbol.get(ref.symbol)) ||
          null;
        if (fb) {
          matched = fb.quote;
          warnings.push(
            `Matched ${matched.symbol} (${matched.isin || "no-ISIN"}) from fallback series "${fb.series}" because no EQ row was present on ${matched.tradeDate}.`
          );
        }
      }

      if (!matched) {
        missing.push(ref.raw);
        continue;
      }

      const dedupeKey = matched.isin || matched.symbol;
      if (!emittedKeys.has(dedupeKey)) {
        emittedKeys.add(dedupeKey);
        quotes.push(matched);
      }
    }

    if (this.cache && typeof this.cache.upsertQuotes === "function" && quotes.length > 0) {
      this.cache.upsertQuotes(quotes);
    }

    return Object.freeze({
      quotes: Object.freeze(quotes),
      missing: Object.freeze(missing),
      warnings: Object.freeze(warnings),
      tradeDate: parsed.tradeDate,
      providerMetadata: this.metadata,
    });
  }

  async healthCheck() {
    this.#assertCompliance();
    const startMs = Date.now();
    try {
      const { text, resolvedPath } = this.#loadCsvText();
      const parsed = parseUdiffBhavcopyCsv(text, {
        allowedSeries: ["EQ"],
        fallbackSeries: this.fallbackSeries,
      });

      return Object.freeze({
        ok: true,
        providerId: PROVIDER_IDS.BHAVCOPY_CSV,
        latencyMs: Date.now() - startMs,
        latestAvailableDate: parsed.tradeDate,
        details: Object.freeze({
          eqRowCount: parsed.primaryQuotes.length,
          resolvedPath,
        }),
      });
    } catch (err) {
      return Object.freeze({
        ok: false,
        providerId: PROVIDER_IDS.BHAVCOPY_CSV,
        latencyMs: Date.now() - startMs,
        latestAvailableDate: null,
        error: err?.message || String(err),
      });
    }
  }
}
