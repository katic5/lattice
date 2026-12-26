/**
 * Replaceable MarketDataProvider port contract, DTO builders, symbol resolution,
 * and fail-closed commercial licensing guards for Lattice.
 *
 * Design invariants:
 * - Stock prices and daily changes are strictly secondary contextual metadata.
 * - NSE MCP and public Bhavcopy CSV feeds are personal/non-commercial only and
 *   must never be used for commercial deployment or AI/ML model training.
 * - All providers conform to the same hexagonal MarketDataProvider interface so
 *   switching to a licensed commercial feed requires a single config change.
 */

export const DEPLOYMENT_MODES = Object.freeze({
  PERSONAL: "personal",
  COMMERCIAL: "commercial",
});

export const LICENSE_SCOPES = Object.freeze({
  PERSONAL_NON_COMMERCIAL: "PERSONAL_NON_COMMERCIAL",
  INTERNAL_FIXTURE: "INTERNAL_FIXTURE",
  LICENSED_COMMERCIAL: "LICENSED_COMMERCIAL",
});

export const PROVIDER_IDS = Object.freeze({
  NSE_MCP: "nse-mcp",
  BHAVCOPY_CSV: "bhavcopy-csv",
  FIXTURE: "fixture",
  COMMERCIAL: "commercial",
});

export const MARKET_INDEX_DATA_KINDS = Object.freeze({
  EOD: "EOD",
  DELAYED_INTRADAY: "DELAYED_INTRADAY",
  PREVIOUS_CLOSE: "PREVIOUS_CLOSE",
});

const ALLOWED_INDEX_DATA_KINDS = new Set(Object.values(MARKET_INDEX_DATA_KINDS));

const ISIN_PATTERN = /^IN[A-Z0-9]{10}$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Thrown whenever a non-commercial market data provider is selected, constructed,
 * or invoked under commercial deployment mode.
 */
export class CommercialLicenseRequiredError extends Error {
  /**
   * @param {string} providerId
   * @param {string} deploymentMode
   * @param {string} [detail]
   */
  constructor(providerId, deploymentMode = DEPLOYMENT_MODES.COMMERCIAL, detail) {
    const reason =
      detail ||
      `Market data provider "${providerId}" is restricted to non-commercial personal use and cannot run in "${deploymentMode}" mode. ` +
        `Configure a licensed commercial feed (LATTICE_MARKET_DATA_PROVIDER=commercial) before commercial deployment.`;
    super(reason);
    this.name = "CommercialLicenseRequiredError";
    this.code = "COMMERCIAL_LICENSE_REQUIRED";
    this.providerId = providerId;
    this.deploymentMode = deploymentMode;
  }
}

/**
 * Thrown when the commercial provider stub is invoked before vendor credentials
 * and endpoint configuration have been supplied.
 */
export class CommercialProviderNotConfiguredError extends Error {
  /**
   * @param {readonly string[]} missingConfigKeys
   * @param {string} [detail]
   */
  constructor(missingConfigKeys = [], detail) {
    const keys = [...missingConfigKeys];
    const reason =
      detail ||
      `Commercial market data provider is not configured (missing: ${keys.join(", ") || "vendor configuration"}). ` +
        `Execute a commercial EOD redistribution agreement with NSE Data & Analytics Ltd. or an authorized vendor, ` +
        `then supply LATTICE_COMMERCIAL_LICENSE_KEY and LATTICE_COMMERCIAL_VENDOR_ENDPOINT.`;
    super(reason);
    this.name = "CommercialProviderNotConfiguredError";
    this.code = "COMMERCIAL_PROVIDER_NOT_CONFIGURED";
    this.missingConfigKeys = Object.freeze(keys);
  }
}

/**
 * Structured error for transport, protocol, or adapter parsing failures.
 */
export class MarketDataProviderError extends Error {
  /**
   * @param {string} message
   * @param {{ code?: string, providerId?: string, httpStatus?: number | null, retryable?: boolean, cause?: unknown }} [options]
   */
  constructor(message, options = {}) {
    super(message, options.cause ? { cause: options.cause } : undefined);
    this.name = "MarketDataProviderError";
    this.code = options.code || "MARKET_DATA_PROVIDER_ERROR";
    this.providerId = options.providerId || "unknown";
    this.httpStatus = options.httpStatus ?? null;
    this.retryable = Boolean(options.retryable);
  }
}

/**
 * Resolves deployment mode fail-closed across both LATTICE_DEPLOYMENT_MODE and LATTICE_ENV.
 * If either variable signals commercial deployment, returns "commercial".
 *
 * @param {Record<string, string | undefined>} [env]
 * @returns {"personal" | "commercial"}
 */
export function resolveDeploymentMode(env = process.env) {
  const modeRaw = env?.LATTICE_DEPLOYMENT_MODE?.trim().toLowerCase();
  const envRaw = env?.LATTICE_ENV?.trim().toLowerCase();
  const isCommercialValue = (value) =>
    value === "commercial" || value === "production-commercial";

  if (isCommercialValue(modeRaw) || isCommercialValue(envRaw)) {
    return DEPLOYMENT_MODES.COMMERCIAL;
  }

  return DEPLOYMENT_MODES.PERSONAL;
}

/**
 * Hard runtime guard blocking non-commercial providers in commercial mode.
 *
 * @param {{ id: string, commercialPermitted: boolean, licenseScope?: string }} providerMetadata
 * @param {"personal" | "commercial"} deploymentMode
 */
export function assertCommercialCompliance(providerMetadata, deploymentMode) {
  if (!providerMetadata || typeof providerMetadata.id !== "string") {
    throw new MarketDataProviderError("Invalid provider metadata: missing provider id.", {
      code: "INVALID_PROVIDER_METADATA",
    });
  }

  if (
    deploymentMode === DEPLOYMENT_MODES.COMMERCIAL &&
    providerMetadata.commercialPermitted !== true
  ) {
    throw new CommercialLicenseRequiredError(providerMetadata.id, deploymentMode);
  }
}

/**
 * Checks whether a string looks like an Indian equity ISIN (e.g., INE117A01022).
 *
 * @param {unknown} value
 * @returns {boolean}
 */
export function isIsin(value) {
  return typeof value === "string" && ISIN_PATTERN.test(value.trim().toUpperCase());
}

/**
 * Validates YYYY-MM-DD trade date strings.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
export function isIsoTradeDate(value) {
  if (typeof value !== "string" || !ISO_DATE_PATTERN.test(value.trim())) {
    return false;
  }
  const parsed = Date.parse(`${value.trim()}T00:00:00Z`);
  return !Number.isNaN(parsed);
}

/**
 * Normalizes a string (ISIN or NSE symbol) or InstrumentRef object.
 *
 * @param {string | { isin?: string | null, symbol?: string | null, series?: string | null }} input
 * @returns {{ raw: string, isin: string | null, symbol: string | null, series: string | null }}
 */
export function normalizeInstrumentRef(input) {
  if (typeof input === "string") {
    const trimmed = input.trim().toUpperCase();
    if (!trimmed) {
      throw new MarketDataProviderError("Empty instrument identifier.", {
        code: "INVALID_INSTRUMENT_REF",
      });
    }
    if (isIsin(trimmed)) {
      return Object.freeze({ raw: trimmed, isin: trimmed, symbol: null, series: null });
    }
    return Object.freeze({ raw: trimmed, isin: null, symbol: trimmed, series: null });
  }

  if (input && typeof input === "object") {
    const isin =
      typeof input.isin === "string" && input.isin.trim()
        ? input.isin.trim().toUpperCase()
        : null;
    const symbol =
      typeof input.symbol === "string" && input.symbol.trim()
        ? input.symbol.trim().toUpperCase()
        : null;
    const series =
      typeof input.series === "string" && input.series.trim()
        ? input.series.trim().toUpperCase()
        : null;

    if (!isin && !symbol) {
      throw new MarketDataProviderError(
        "InstrumentRef must include at least an isin or symbol.",
        { code: "INVALID_INSTRUMENT_REF" }
      );
    }

    return Object.freeze({
      raw: isin || symbol,
      isin,
      symbol,
      series,
    });
  }

  throw new MarketDataProviderError("Unsupported instrument reference type.", {
    code: "INVALID_INSTRUMENT_REF",
  });
}

/**
 * Computes day percentage change rounded to 2 decimal places, returning null when
 * previous close is missing or non-positive.
 *
 * @param {number | null | undefined} closeInr
 * @param {number | null | undefined} prevCloseInr
 * @returns {number | null}
 */
export function computeDayChangePct(closeInr, prevCloseInr) {
  if (
    typeof closeInr !== "number" ||
    !Number.isFinite(closeInr) ||
    typeof prevCloseInr !== "number" ||
    !Number.isFinite(prevCloseInr) ||
    prevCloseInr <= 0
  ) {
    return null;
  }
  return Number((((closeInr - prevCloseInr) / prevCloseInr) * 100).toFixed(2));
}

/**
 * Builds and freezes a validated SecondaryEodQuote DTO.
 *
 * @param {Record<string, any>} input
 */
export function createSecondaryEodQuote(input) {
  if (!input || typeof input !== "object") {
    throw new MarketDataProviderError("Quote input must be an object.", {
      code: "INVALID_QUOTE_DTO",
    });
  }

  const symbol = typeof input.symbol === "string" ? input.symbol.trim().toUpperCase() : "";
  if (!symbol) {
    throw new MarketDataProviderError("SecondaryEodQuote requires a non-empty symbol.", {
      code: "INVALID_QUOTE_DTO",
    });
  }

  const closeInr = Number(input.closeInr);
  if (!Number.isFinite(closeInr) || closeInr < 0) {
    throw new MarketDataProviderError(
      `SecondaryEodQuote for ${symbol} requires a finite non-negative closeInr.`,
      { code: "INVALID_QUOTE_DTO" }
    );
  }

  const prevCloseInr =
    input.prevCloseInr === null || input.prevCloseInr === undefined
      ? null
      : Number.isFinite(Number(input.prevCloseInr))
        ? Number(input.prevCloseInr)
        : null;

  const tradeDate = typeof input.tradeDate === "string" ? input.tradeDate.trim() : "";
  if (!isIsoTradeDate(tradeDate)) {
    throw new MarketDataProviderError(
      `SecondaryEodQuote for ${symbol} requires a YYYY-MM-DD tradeDate (got "${tradeDate}").`,
      { code: "INVALID_QUOTE_DTO" }
    );
  }

  const dayChangePct =
    input.dayChangePct === undefined
      ? computeDayChangePct(closeInr, prevCloseInr)
      : input.dayChangePct === null
        ? null
        : Number.isFinite(Number(input.dayChangePct))
          ? Number(Number(input.dayChangePct).toFixed(2))
          : null;

  const optionalFinite = (val) => {
    if (val === null || val === undefined || val === "") return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
  };

  const isin =
    typeof input.isin === "string" && input.isin.trim()
      ? input.isin.trim().toUpperCase()
      : null;

  const corporateActionNotice = input.corporateActionNotice
    ? Object.freeze({
        exDate: String(input.corporateActionNotice.exDate),
        actionType: String(input.corporateActionNotice.actionType).toUpperCase(),
        purpose: String(input.corporateActionNotice.purpose || ""),
        adjustmentFactor: Number.isFinite(Number(input.corporateActionNotice.adjustmentFactor))
          ? Number(input.corporateActionNotice.adjustmentFactor)
          : 1,
      })
    : null;

  return Object.freeze({
    isin,
    symbol,
    closeInr,
    prevCloseInr,
    openInr: optionalFinite(input.openInr),
    highInr: optionalFinite(input.highInr),
    lowInr: optionalFinite(input.lowInr),
    volume: optionalFinite(input.volume),
    dayChangePct,
    tradeDate,
    sourceName: String(input.sourceName || "unknown"),
    commercialPermitted: Boolean(input.commercialPermitted),
    pricesAdjusted: Boolean(input.pricesAdjusted),
    corporateActionNotice,
    fetchedAtIso:
      typeof input.fetchedAtIso === "string" && input.fetchedAtIso.trim()
        ? input.fetchedAtIso
        : new Date().toISOString(),
  });
}

/**
 * Bidirectional ISIN <-> NSE Symbol resolver (seeded from ind_nifty500list.csv or custom records).
 *
 * @param {Iterable<{ isin: string, symbol: string, companyName?: string, series?: string }>} [entries]
 */
export function createSymbolResolver(entries = []) {
  const isinToSymbol = new Map();
  const symbolToIsin = new Map();

  for (const entry of entries) {
    if (!entry) continue;
    const isin = typeof entry.isin === "string" ? entry.isin.trim().toUpperCase() : "";
    const symbol = typeof entry.symbol === "string" ? entry.symbol.trim().toUpperCase() : "";
    if (isin && symbol) {
      isinToSymbol.set(isin, symbol);
      symbolToIsin.set(symbol, isin);
    }
  }

  return Object.freeze({
    size: isinToSymbol.size,
    /** @param {string} isin */
    symbolForIsin(isin) {
      if (typeof isin !== "string") return null;
      return isinToSymbol.get(isin.trim().toUpperCase()) ?? null;
    },
    /** @param {string} symbol */
    isinForSymbol(symbol) {
      if (typeof symbol !== "string") return null;
      return symbolToIsin.get(symbol.trim().toUpperCase()) ?? null;
    },
    entries() {
      return [...isinToSymbol.entries()].map(([isin, symbol]) => ({ isin, symbol }));
    },
  });
}

/**
 * Parses official niftyindices.com ind_nifty500list.csv (5 columns:
 * Company Name, Industry, Symbol, Series, ISIN Code) into a SymbolResolver.
 *
 * @param {string} csvText
 */
export function parseNifty500MasterCsv(csvText) {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    return createSymbolResolver([]);
  }

  const header = rows[0].map((cell) => cell.trim().toLowerCase());
  const symbolIdx = header.indexOf("symbol");
  const isinIdx = header.findIndex((col) => col === "isin code" || col === "isin");
  const seriesIdx = header.indexOf("series");
  const nameIdx = header.indexOf("company name");

  if (symbolIdx === -1 || isinIdx === -1) {
    throw new MarketDataProviderError(
      "Invalid NIFTY 500 master CSV: expected Symbol and ISIN Code headers.",
      { code: "INVALID_MASTER_CSV" }
    );
  }

  const entries = [];
  for (let i = 1; i < rows.length; i += 1) {
    const row = rows[i];
    const symbol = row[symbolIdx]?.trim().toUpperCase();
    const isin = row[isinIdx]?.trim().toUpperCase();
    if (!symbol || !isin) continue;
    entries.push({
      isin,
      symbol,
      series: seriesIdx >= 0 ? row[seriesIdx]?.trim().toUpperCase() : "EQ",
      companyName: nameIdx >= 0 ? row[nameIdx]?.trim() : undefined,
    });
  }

  return createSymbolResolver(entries);
}

/**
 * Zero-dependency RFC 4180 CSV parser supporting quoted commas, escaped quotes (""),
 * UTF-8 BOM, and CRLF/LF line endings.
 *
 * @param {string} rawText
 * @returns {string[][]}
 */
export function parseCsvRows(rawText) {
  if (typeof rawText !== "string") {
    return [];
  }

  const text = rawText.charCodeAt(0) === 0xfeff ? rawText.slice(1) : rawText;
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r") {
      if (text[i + 1] === "\n") {
        i += 1;
      }
      row.push(field);
      if (row.length > 1 || row[0].trim() !== "") {
        rows.push(row);
      }
      row = [];
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      if (row.length > 1 || row[0].trim() !== "") {
        rows.push(row);
      }
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.length > 1 || row[0].trim() !== "") {
      rows.push(row);
    }
  }

  return rows;
}

/**
 * Validates that an object implements the MarketDataProvider port interface.
 *
 * @param {unknown} provider
 */
export function assertValidMarketDataProvider(provider) {
  if (!provider || typeof provider !== "object") {
    throw new MarketDataProviderError("MarketDataProvider must be an object.", {
      code: "INVALID_PROVIDER_PORT",
    });
  }

  const candidate = /** @type {Record<string, unknown>} */ (provider);
  for (const method of ["getProviderMetadata", "fetchEodQuotes", "healthCheck"]) {
    if (typeof candidate[method] !== "function") {
      throw new MarketDataProviderError(
        `MarketDataProvider implementation is missing required method "${method}()".`,
        { code: "INVALID_PROVIDER_PORT" }
      );
    }
  }

  const metadata = candidate.getProviderMetadata();
  if (!metadata || typeof metadata !== "object" || typeof metadata.id !== "string") {
    throw new MarketDataProviderError(
      "MarketDataProvider.getProviderMetadata() must return a valid ProviderMetadata object.",
      { code: "INVALID_PROVIDER_METADATA" }
    );
  }
}

/**
 * Builds and freezes a validated MarketIndexSnapshot DTO (e.g. NIFTY 50).
 * Rejects NaN, invalid trade dates, or unsupported dataKind values.
 *
 * @param {Record<string, any>} input
 */
export function createMarketIndexSnapshot(input) {
  if (!input || typeof input !== "object") {
    throw new MarketDataProviderError("MarketIndexSnapshot input must be an object.", {
      code: "INVALID_INDEX_DTO",
    });
  }

  const symbol = typeof input.symbol === "string" ? input.symbol.trim().toUpperCase() : "";
  if (!symbol) {
    throw new MarketDataProviderError("MarketIndexSnapshot requires a non-empty symbol.", {
      code: "INVALID_INDEX_DTO",
    });
  }

  const value = Number(input.value);
  const change = Number(input.change);
  const changePct = Number(input.changePct);
  const previousClose = Number(input.previousClose);

  if (
    !Number.isFinite(value) ||
    value <= 0 ||
    !Number.isFinite(change) ||
    !Number.isFinite(changePct) ||
    !Number.isFinite(previousClose) ||
    previousClose <= 0
  ) {
    throw new MarketDataProviderError(
      `MarketIndexSnapshot for ${symbol} requires finite numeric value, change, changePct, and previousClose.`,
      { code: "INVALID_INDEX_DTO" }
    );
  }

  const asOfDate = typeof input.asOfDate === "string" ? input.asOfDate.trim() : "";
  if (!isIsoTradeDate(asOfDate)) {
    throw new MarketDataProviderError(
      `MarketIndexSnapshot for ${symbol} requires a YYYY-MM-DD asOfDate (got "${asOfDate}").`,
      { code: "INVALID_INDEX_DTO" }
    );
  }

  const dataKind = typeof input.dataKind === "string" ? input.dataKind.trim().toUpperCase() : "";
  if (!ALLOWED_INDEX_DATA_KINDS.has(dataKind)) {
    throw new MarketDataProviderError(
      `MarketIndexSnapshot for ${symbol} requires dataKind in {EOD, DELAYED_INTRADAY, PREVIOUS_CLOSE} (got "${dataKind}").`,
      { code: "INVALID_INDEX_DTO" }
    );
  }

  const optionalNum = (val) => {
    if (val === null || val === undefined || val === "") return null;
    const n = Number(val);
    return Number.isFinite(n) ? Number(n.toFixed(2)) : null;
  };

  let sparkline;
  if (Array.isArray(input.sparkline)) {
    const cleaned = input.sparkline
      .filter(
        (pt) =>
          pt &&
          typeof pt.label === "string" &&
          pt.label.trim() &&
          Number.isFinite(Number(pt.value)) &&
          Number(pt.value) > 0
      )
      .map((pt) => {
        const entry = {
          label: pt.label.trim(),
          value: Number(Number(pt.value).toFixed(2)),
        };
        if (typeof pt.date === "string" && isIsoTradeDate(pt.date.trim())) {
          entry.date = pt.date.trim();
        }
        return Object.freeze(entry);
      });

    if (cleaned.length >= 5) {
      sparkline = Object.freeze(cleaned);
    }
  }

  const payload = {
    schemaVersion: String(input.schemaVersion || "1.0.0"),
    symbol,
    value: Number(value.toFixed(2)),
    change: Number(change.toFixed(2)),
    changePct: Number(changePct.toFixed(2)),
    previousClose: Number(previousClose.toFixed(2)),
    asOfDate,
    asOfTime:
      typeof input.asOfTime === "string" && input.asOfTime.trim()
        ? input.asOfTime.trim()
        : "15:30 IST",
    dataKind,
    marketStatus:
      typeof input.marketStatus === "string" && input.marketStatus.trim()
        ? input.marketStatus.trim()
        : dataKind === MARKET_INDEX_DATA_KINDS.DELAYED_INTRADAY
          ? "Market open · Delayed 1–3 min"
          : dataKind === MARKET_INDEX_DATA_KINDS.PREVIOUS_CLOSE
            ? "Market closed · Previous close"
            : "Market closed · EOD",
    source: String(input.source || "Official NSE MCP"),
    sourceUrl: String(input.sourceUrl || "https://mcp.nseindia.in/bhavcopy/cm/mcp"),
    disclaimer: String(
      input.disclaimer ||
        "Official NSE MCP index data for personal educational use only. Not investment advice."
    ),
    ...(sparkline ? { sparkline } : {}),
    ...(sparkline && typeof input.sparklineCaption === "string" && input.sparklineCaption.trim()
      ? { sparklineCaption: input.sparklineCaption.trim() }
      : {}),
    open: optionalNum(input.open),
    high: optionalNum(input.high),
    low: optionalNum(input.low),
    generatedAtIso:
      typeof input.generatedAtIso === "string" && input.generatedAtIso.trim()
        ? input.generatedAtIso
        : new Date().toISOString(),
    licenseScope: String(input.licenseScope || LICENSE_SCOPES.PERSONAL_NON_COMMERCIAL),
    commercialPermitted: Boolean(input.commercialPermitted),
    aiTrainingPermitted: Boolean(input.aiTrainingPermitted),
    ...(typeof input.termsUrl === "string" && input.termsUrl.trim()
      ? { termsUrl: input.termsUrl.trim() }
      : {}),
  };

  return Object.freeze(payload);
}
