/**
 * Zero-Dependency NSE Public Archive CSV Fallback (Personal Non-Commercial Mode Only).
 *
 * Used strictly as a personal-mode fallback when Official NSE Bhavcopy MCP
 * (`https://mcp.nseindia.in/bhavcopy/cm/mcp`) returns HTTP 403 / 5xx / network errors
 * (for example from cloud CI runners if MCP edge rules differ from nsearchives):
 *
 * - Equities (UDiFF CM Bhavcopy ZIP):
 *   `https://nsearchives.nseindia.com/content/cm/BhavCopy_NSE_CM_0_0_0_YYYYMMDD_F_0000.csv.zip`
 * - Indices (Daily Index Close CSV):
 *   `https://nsearchives.nseindia.com/content/indices/ind_close_all_DDMMYYYY.csv`
 *
 * Strict Honesty & Licensing Invariants:
 * - Zero external dependencies (extracts single-file PKZIP via built-in `node:zlib`).
 * - NEVER fabricates or simulates prices or sparkline points.
 * - Immediately stops on HTTP 403 (zero retry storms; respects Akamai edge policy).
 * - Strictly `PERSONAL_NON_COMMERCIAL` (`commercialPermitted: false`, `aiTrainingPermitted: false`).
 * - Fails closed with `CommercialLicenseRequiredError` under commercial deployment mode.
 */

import { inflateRawSync } from "node:zlib";
import {
  LICENSE_SCOPES,
  MARKET_INDEX_DATA_KINDS,
  PROVIDER_IDS,
  MarketDataProviderError,
  assertCommercialCompliance,
  createMarketIndexSnapshot,
  isIsoTradeDate,
  parseCsvRows,
  resolveDeploymentMode,
} from "../port.mjs";
import {
  DEFAULT_INDEX_DISCLAIMER,
  NSE_MCP_TERMS_URL,
  buildVerifiedSparkline,
  formatIndexShortDate,
  getIstDateParts,
} from "./nse-mcp-index.mjs";

export const NSE_ARCHIVE_CM_BASE_URL = "https://nsearchives.nseindia.com/content/cm";
export const NSE_ARCHIVE_INDICES_BASE_URL = "https://nsearchives.nseindia.com/content/indices";

const ARCHIVE_METADATA = Object.freeze({
  id: PROVIDER_IDS.BHAVCOPY_CSV,
  displayName: "NSE Public EOD Archive CSV",
  licenseScope: LICENSE_SCOPES.PERSONAL_NON_COMMERCIAL,
  attributionRequired: true,
  attributionText:
    "NSE Public EOD Archive CSV (Personal / Non-Commercial Educational Use Only; No AI/ML Training)",
  commercialPermitted: false,
  aiTrainingPermitted: false,
  updateCadence: "EOD_DAILY",
});

const DEFAULT_ARCHIVE_HEADERS = Object.freeze({
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept: "text/csv,application/zip,*/*;q=0.8",
  Referer: "https://www.nseindia.com/all-reports",
});

function roundTo2(value) {
  return Number(Number(value).toFixed(2));
}

/**
 * Generates recent IST weekday candidate dates (newest first) walking back `lookbackDays`
 * calendar days from `now`.
 *
 * @param {Date | number} [now]
 * @param {number} [lookbackDays]
 * @returns {readonly { isoDate: string, yyyymmdd: string, ddmmyyyy: string }[]}
 */
export function buildRecentIstWeekdayCandidates(now = new Date(), lookbackDays = 10) {
  const baseDate = now instanceof Date ? now : new Date(now);
  const candidates = [];
  const seen = new Set();

  for (let offset = 0; offset <= Math.max(0, lookbackDays); offset += 1) {
    const sample = new Date(baseDate.getTime() - offset * 86_400_000);
    const ist = getIstDateParts(sample);
    if (!ist.isWeekday || seen.has(ist.isoDate)) continue;
    seen.add(ist.isoDate);
    const [yyyy, mm, dd] = ist.isoDate.split("-");
    candidates.push(
      Object.freeze({
        isoDate: ist.isoDate,
        yyyymmdd: `${yyyy}${mm}${dd}`,
        ddmmyyyy: `${dd}${mm}${yyyy}`,
      })
    );
  }

  return Object.freeze(candidates);
}

/**
 * Zero-dependency PKZIP extractor for single-CSV NSE UDiFF Bhavcopy ZIP archives.
 * Uses the End of Central Directory (EOCD) + Central Directory header so archives
 * using data descriptors (flags bit 3) extract reliably.
 *
 * @param {Uint8Array | Buffer} rawBytes
 * @returns {{ fileName: string, csvText: string }}
 */
export function extractSingleCsvFromZip(rawBytes) {
  const buf = Buffer.isBuffer(rawBytes) ? rawBytes : Buffer.from(rawBytes);
  if (buf.length < 22) {
    throw new MarketDataProviderError("Invalid ZIP payload: buffer too short.", {
      code: "INVALID_ZIP_ARCHIVE",
      providerId: PROVIDER_IDS.BHAVCOPY_CSV,
    });
  }

  let eocdOffset = -1;
  const minEocdSearch = Math.max(0, buf.length - 65558);
  for (let i = buf.length - 22; i >= minEocdSearch; i -= 1) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }

  if (eocdOffset === -1) {
    throw new MarketDataProviderError("Invalid ZIP payload: EOCD signature not found.", {
      code: "INVALID_ZIP_ARCHIVE",
      providerId: PROVIDER_IDS.BHAVCOPY_CSV,
    });
  }

  const totalEntries = buf.readUInt16LE(eocdOffset + 10);
  const cdOffset = buf.readUInt32LE(eocdOffset + 16);

  let cursor = cdOffset;
  let chosenEntry = null;

  for (let idx = 0; idx < totalEntries; idx += 1) {
    if (cursor + 46 > buf.length || buf.readUInt32LE(cursor) !== 0x02014b50) {
      throw new MarketDataProviderError("Invalid ZIP payload: corrupt central directory header.", {
        code: "INVALID_ZIP_ARCHIVE",
        providerId: PROVIDER_IDS.BHAVCOPY_CSV,
      });
    }

    const compressionMethod = buf.readUInt16LE(cursor + 10);
    const compressedSize = buf.readUInt32LE(cursor + 20);
    const fileNameLen = buf.readUInt16LE(cursor + 28);
    const extraLen = buf.readUInt16LE(cursor + 30);
    const commentLen = buf.readUInt16LE(cursor + 32);
    const localHeaderOffset = buf.readUInt32LE(cursor + 42);
    const fileName = buf.subarray(cursor + 46, cursor + 46 + fileNameLen).toString("utf8");

    if (!chosenEntry || fileName.toLowerCase().endsWith(".csv")) {
      chosenEntry = {
        fileName,
        compressionMethod,
        compressedSize,
        localHeaderOffset,
      };
      if (fileName.toLowerCase().endsWith(".csv")) {
        break;
      }
    }

    cursor += 46 + fileNameLen + extraLen + commentLen;
  }

  if (!chosenEntry) {
    throw new MarketDataProviderError("ZIP archive contained no extractable CSV entries.", {
      code: "EMPTY_ZIP_ARCHIVE",
      providerId: PROVIDER_IDS.BHAVCOPY_CSV,
    });
  }

  const lh = chosenEntry.localHeaderOffset;
  if (lh + 30 > buf.length || buf.readUInt32LE(lh) !== 0x04034b50) {
    throw new MarketDataProviderError("Invalid ZIP payload: corrupt local file header.", {
      code: "INVALID_ZIP_ARCHIVE",
      providerId: PROVIDER_IDS.BHAVCOPY_CSV,
    });
  }

  const lhNameLen = buf.readUInt16LE(lh + 26);
  const lhExtraLen = buf.readUInt16LE(lh + 28);
  const dataStart = lh + 30 + lhNameLen + lhExtraLen;
  const dataEnd = dataStart + chosenEntry.compressedSize;

  if (dataEnd > buf.length) {
    throw new MarketDataProviderError("Invalid ZIP payload: compressed entry exceeds buffer.", {
      code: "INVALID_ZIP_ARCHIVE",
      providerId: PROVIDER_IDS.BHAVCOPY_CSV,
    });
  }

  const compressedSlice = buf.subarray(dataStart, dataEnd);
  let extractedBytes;
  if (chosenEntry.compressionMethod === 0) {
    extractedBytes = compressedSlice;
  } else if (chosenEntry.compressionMethod === 8) {
    extractedBytes = inflateRawSync(compressedSlice);
  } else {
    throw new MarketDataProviderError(
      `Unsupported ZIP compression method ${chosenEntry.compressionMethod} in ${chosenEntry.fileName}.`,
      { code: "UNSUPPORTED_ZIP_METHOD", providerId: PROVIDER_IDS.BHAVCOPY_CSV }
    );
  }

  return {
    fileName: chosenEntry.fileName,
    csvText: extractedBytes.toString("utf8"),
  };
}

function parseDdmmyyyyDate(rawDate) {
  if (typeof rawDate !== "string") return null;
  const trimmed = rawDate.trim();
  if (isIsoTradeDate(trimmed)) return trimmed;
  const match = trimmed.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (!match) return null;
  const iso = `${match[3]}-${match[2]}-${match[1]}`;
  return isIsoTradeDate(iso) ? iso : null;
}

function parseOptionalNumeric(raw) {
  if (raw === undefined || raw === null) return null;
  const cleaned = String(raw).trim();
  if (!cleaned || cleaned === "-") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? roundTo2(n) : null;
}

/**
 * Parses NSE public `ind_close_all_DDMMYYYY.csv` for an exact index name (default: "Nifty 50").
 *
 * @param {string} csvText
 * @param {string} [indexName]
 */
export function parseNseIndexCloseCsv(csvText, indexName = "Nifty 50") {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    throw new MarketDataProviderError("NSE public index close CSV is empty.", {
      code: "EMPTY_INDEX_CSV",
      providerId: PROVIDER_IDS.BHAVCOPY_CSV,
    });
  }

  const headerIndex = new Map();
  rows[0].forEach((col, idx) => {
    headerIndex.set(col.trim().toLowerCase(), idx);
  });

  const getCell = (row, ...names) => {
    for (const name of names) {
      const idx = headerIndex.get(name.toLowerCase());
      if (idx !== undefined) return (row[idx] ?? "").trim();
    }
    return "";
  };

  const targetLower = String(indexName || "Nifty 50").trim().toLowerCase();

  for (let i = 1; i < rows.length; i += 1) {
    const row = rows[i];
    const rowName = getCell(row, "Index Name");
    if (rowName.toLowerCase() !== targetLower) continue;

    const asOfDate = parseDdmmyyyyDate(getCell(row, "Index Date"));
    const close = parseOptionalNumeric(getCell(row, "Closing Index Value"));
    const pointsChange = parseOptionalNumeric(getCell(row, "Points Change"));
    const pctChange = parseOptionalNumeric(getCell(row, "Change(%)"));

    if (
      !asOfDate ||
      close === null ||
      close <= 0 ||
      pointsChange === null ||
      pctChange === null
    ) {
      throw new MarketDataProviderError(
        `NSE public index close CSV row for "${rowName}" contains invalid numeric/date values.`,
        { code: "INVALID_INDEX_CSV_ROW", providerId: PROVIDER_IDS.BHAVCOPY_CSV }
      );
    }

    const previousClose = roundTo2(close - pointsChange);
    return Object.freeze({
      symbol: rowName.toUpperCase(),
      value: close,
      change: pointsChange,
      changePct: pctChange,
      previousClose,
      asOfDate,
      asOfTime: "15:30 IST",
      open: parseOptionalNumeric(getCell(row, "Open Index Value")),
      high: parseOptionalNumeric(getCell(row, "High Index Value")),
      low: parseOptionalNumeric(getCell(row, "Low Index Value")),
    });
  }

  throw new MarketDataProviderError(
    `NSE public index close CSV did not contain an exact row for "${indexName}".`,
    { code: "INDEX_NOT_FOUND", providerId: PROVIDER_IDS.BHAVCOPY_CSV }
  );
}

/**
 * Fetches the latest available NSE UDiFF CM Bhavcopy CSV ZIP from `nsearchives.nseindia.com`
 * (strictly personal non-commercial mode; fails closed in commercial mode; aborts on HTTP 403).
 *
 * @param {{
 *   deploymentMode?: "personal" | "commercial",
 *   env?: Record<string, string | undefined>,
 *   fetchImpl?: typeof fetch,
 *   nowProvider?: () => Date,
 *   lookbackDays?: number,
 *   timeoutMs?: number,
 *   baseUrl?: string
 * }} [options]
 */
export async function fetchLatestNseUdiffBhavcopyCsv(options = {}) {
  const env = options.env || process.env;
  const deploymentMode = options.deploymentMode || resolveDeploymentMode(env);
  assertCommercialCompliance(ARCHIVE_METADATA, deploymentMode);

  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== "function") {
    throw new MarketDataProviderError("No fetch implementation available for NSE archive fallback.", {
      code: "FETCH_UNAVAILABLE",
      providerId: PROVIDER_IDS.BHAVCOPY_CSV,
    });
  }

  const now = options.nowProvider ? options.nowProvider() : new Date();
  const candidates = buildRecentIstWeekdayCandidates(now, options.lookbackDays ?? 10);
  const baseUrl = (options.baseUrl || NSE_ARCHIVE_CM_BASE_URL).replace(/\/+$/, "");
  const timeoutMs = options.timeoutMs ?? 15000;
  const errors = [];

  for (const candidate of candidates) {
    const url = `${baseUrl}/BhavCopy_NSE_CM_0_0_0_${candidate.yyyymmdd}_F_0000.csv.zip`;
    let res;
    try {
      res = await fetchImpl(url, {
        method: "GET",
        headers: DEFAULT_ARCHIVE_HEADERS,
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (err) {
      errors.push(`${candidate.isoDate}: ${err?.message || String(err)}`);
      continue;
    }

    if (res.status === 403) {
      throw new MarketDataProviderError(
        `NSE public archive returned HTTP 403 Forbidden for ${url}. Aborting immediately without retry.`,
        {
          code: "NSE_ARCHIVE_FORBIDDEN",
          providerId: PROVIDER_IDS.BHAVCOPY_CSV,
          httpStatus: 403,
          retryable: false,
        }
      );
    }

    if (res.status === 404) {
      continue;
    }

    if (!res.ok) {
      errors.push(`${candidate.isoDate}: HTTP ${res.status}`);
      continue;
    }

    const bytes = new Uint8Array(await res.arrayBuffer());
    const { fileName, csvText } = extractSingleCsvFromZip(bytes);
    return Object.freeze({
      tradeDate: candidate.isoDate,
      fileName,
      csvText,
      sourceUrl: url,
    });
  }

  throw new MarketDataProviderError(
    `No recent NSE UDiFF CM Bhavcopy archive found in last ${options.lookbackDays ?? 10} days` +
      (errors.length > 0 ? ` (${errors.join("; ")})` : "."),
    {
      code: "NSE_ARCHIVE_UNAVAILABLE",
      providerId: PROVIDER_IDS.BHAVCOPY_CSV,
    }
  );
}

/**
 * Fetches the latest available NSE public `ind_close_all_DDMMYYYY.csv` index snapshot
 * (strictly personal non-commercial mode; fails closed in commercial mode; aborts on HTTP 403).
 * Optionally merges the newly verified EOD point onto an existing verified sparkline array.
 *
 * @param {{
 *   indexName?: string,
 *   existingSparkline?: readonly { label: string, value: number, date?: string }[],
 *   deploymentMode?: "personal" | "commercial",
 *   env?: Record<string, string | undefined>,
 *   fetchImpl?: typeof fetch,
 *   nowProvider?: () => Date,
 *   lookbackDays?: number,
 *   timeoutMs?: number,
 *   baseUrl?: string
 * }} [options]
 */
export async function fetchLatestNseIndexCloseCsv(options = {}) {
  const env = options.env || process.env;
  const deploymentMode = options.deploymentMode || resolveDeploymentMode(env);
  assertCommercialCompliance(ARCHIVE_METADATA, deploymentMode);

  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== "function") {
    throw new MarketDataProviderError("No fetch implementation available for NSE index archive.", {
      code: "FETCH_UNAVAILABLE",
      providerId: PROVIDER_IDS.BHAVCOPY_CSV,
    });
  }

  const indexName = options.indexName || "Nifty 50";
  const now = options.nowProvider ? options.nowProvider() : new Date();
  const candidates = buildRecentIstWeekdayCandidates(now, options.lookbackDays ?? 10);
  const baseUrl = (options.baseUrl || NSE_ARCHIVE_INDICES_BASE_URL).replace(/\/+$/, "");
  const timeoutMs = options.timeoutMs ?? 15000;
  const errors = [];

  for (const candidate of candidates) {
    const url = `${baseUrl}/ind_close_all_${candidate.ddmmyyyy}.csv`;
    let res;
    try {
      res = await fetchImpl(url, {
        method: "GET",
        headers: DEFAULT_ARCHIVE_HEADERS,
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (err) {
      errors.push(`${candidate.isoDate}: ${err?.message || String(err)}`);
      continue;
    }

    if (res.status === 403) {
      throw new MarketDataProviderError(
        `NSE public index archive returned HTTP 403 Forbidden for ${url}. Aborting immediately without retry.`,
        {
          code: "NSE_ARCHIVE_FORBIDDEN",
          providerId: PROVIDER_IDS.BHAVCOPY_CSV,
          httpStatus: 403,
          retryable: false,
        }
      );
    }

    if (res.status === 404) {
      continue;
    }

    if (!res.ok) {
      errors.push(`${candidate.isoDate}: HTTP ${res.status}`);
      continue;
    }

    const csvText = await res.text();
    const parsed = parseNseIndexCloseCsv(csvText, indexName);

    // Carry forward verified existing sparkline points (with ISO dates) + append the newly verified EOD point.
    let sparkline;
    let sparklineCaption;
    if (Array.isArray(options.existingSparkline) && options.existingSparkline.length > 0) {
      const mergedRows = options.existingSparkline
        .filter((pt) => pt && typeof pt.date === "string" && isIsoTradeDate(pt.date) && Number.isFinite(pt.value))
        .map((pt) => ({ date: pt.date, close: pt.value }));
      mergedRows.push({ date: parsed.asOfDate, close: parsed.value });
      sparkline = buildVerifiedSparkline(mergedRows, { maxPoints: 30, minPoints: 5 });
      if (sparkline && sparkline.length >= 5) {
        sparklineCaption = `${sparkline.length}-session EOD close trend`;
      }
    }

    return createMarketIndexSnapshot({
      symbol: parsed.symbol,
      value: parsed.value,
      change: parsed.change,
      changePct: parsed.changePct,
      previousClose: parsed.previousClose,
      asOfDate: parsed.asOfDate,
      asOfTime: parsed.asOfTime,
      dataKind: MARKET_INDEX_DATA_KINDS.EOD,
      marketStatus: "Market closed · EOD",
      source: "NSE Public Index Archive CSV",
      sourceUrl: url,
      disclaimer: DEFAULT_INDEX_DISCLAIMER,
      sparkline,
      sparklineCaption,
      open: parsed.open,
      high: parsed.high,
      low: parsed.low,
      licenseScope: LICENSE_SCOPES.PERSONAL_NON_COMMERCIAL,
      commercialPermitted: false,
      aiTrainingPermitted: false,
      termsUrl: NSE_MCP_TERMS_URL,
    });
  }

  throw new MarketDataProviderError(
    `No recent NSE public index close archive found for "${indexName}" in last ${options.lookbackDays ?? 10} days` +
      (errors.length > 0 ? ` (${errors.join("; ")})` : "."),
    {
      code: "NSE_ARCHIVE_UNAVAILABLE",
      providerId: PROVIDER_IDS.BHAVCOPY_CSV,
    }
  );
}

export { formatIndexShortDate };
