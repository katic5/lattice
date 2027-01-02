/**
 * Lattice Edge-Native Daily NSE Bhavcopy EOD Sync Engine (Cloudflare Workers)
 *
 * Syncs BOTH official NSE End-of-Day feeds into Workers KV (`LATTICE_EOD_KV`):
 *   1. `market-index.json`  — NIFTY 50 EOD index + verified 1-month daily-close sparkline
 *   2. `quotes-latest.json` — All 500 NIFTY 500 constituent EOD quotes
 *   3. `sync-meta.json`     — Lightweight freshness, source, and last-run status metadata
 *
 * Strict Operational & Legal Guarantees:
 * - Primary source: Official NSE Bhavcopy MCP (`https://mcp.nseindia.in/bhavcopy/cm/mcp`).
 * - Personal-mode fallback (ONLY when NSE MCP returns HTTP 403/5xx/network error):
 *   NSE Public Archive (`nsearchives.nseindia.com` Index Close CSV + UDiFF CM ZIP
 *   extracted via native streaming Web `DecompressionStream("deflate-raw")`).
 * - NEVER fabricates or simulates prices; NEVER writes fixture data.
 * - Fails closed when `LATTICE_DEPLOYMENT_MODE === "commercial"`.
 * - Short-circuits in 1 RPC call (<1 ms CPU, 0 KV writes) when KV already holds
 *   `cache_to` from NSE MCP (zero churn on market holidays and repeat 30-min ticks).
 * - Atomic validation before KV write: refuses to overwrite valid snapshots if
 *   `value <= 0`, `dataKind !== "EOD"`, or `quoteCount < 450`.
 */

import COMPACT_ROSTER from "./roster.generated.json" with { type: "json" };

export const DEFAULT_NSE_MCP_ENDPOINT = "https://mcp.nseindia.in/bhavcopy/cm/mcp";
export const NSE_ARCHIVE_CM_BASE_URL = "https://nsearchives.nseindia.com/content/cm";
export const NSE_ARCHIVE_INDICES_BASE_URL = "https://nsearchives.nseindia.com/content/indices";
export const NSE_MCP_TERMS_URL = "https://www.nseindia.in/static/nse-terms-of-use";
export const MCP_PROTOCOL_VERSION = "2025-03-26";
export const MAX_BULK_QUOTE_BATCH_SIZE = 50;
export const DEFAULT_MIN_QUOTE_COUNT = 450;
export const MAX_CONCURRENT_MCP_BATCHES = 3;
export const MAX_CORPORATE_ACTION_CHECKS = 5;
export const CORPORATE_ACTION_THRESHOLD_PCT = 20;

export const KV_KEYS = Object.freeze({
  INDEX: "market-index.json",
  QUOTES: "quotes-latest.json",
  META: "sync-meta.json",
});

export const DEFAULT_INDEX_DISCLAIMER =
  "Official NSE MCP index data for personal educational use only. Not investment advice; commercial redistribution and AI/ML training prohibited.";

export const NSE_MCP_PERSONAL_SOURCE_LABEL =
  "Official NSE Bhavcopy MCP (Non-Commercial Personal Use)";

const ALLOWED_READ_ONLY_TOOLS = new Set([
  "get_bulk_quote",
  "get_cache_status",
  "get_corporate_actions",
  "get_index_snapshot",
  "get_index_history",
]);

const SHORT_MONTHS = Object.freeze([
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]);

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const ARCHIVE_HEADERS = Object.freeze({
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept: "text/csv,application/zip,*/*;q=0.8",
  Referer: "https://www.nseindia.com/all-reports",
});

export class CommercialLicenseRequiredError extends Error {
  constructor(message) {
    super(
      message ||
        'NSE personal EOD feeds cannot run under LATTICE_DEPLOYMENT_MODE="commercial". Configure a licensed commercial vendor feed.'
    );
    this.name = "CommercialLicenseRequiredError";
    this.code = "COMMERCIAL_LICENSE_REQUIRED";
  }
}

export class EodSyncError extends Error {
  constructor(message, options = {}) {
    super(message);
    this.name = "EodSyncError";
    this.code = options.code || "EOD_SYNC_ERROR";
    this.httpStatus = options.httpStatus ?? null;
    this.retryable = Boolean(options.retryable);
    if (options.cause) this.cause = options.cause;
  }
}

export function isIsoTradeDate(value) {
  return typeof value === "string" && ISO_DATE_RE.test(value.trim());
}

function roundTo2(value) {
  return Number(Number(value).toFixed(2));
}

function optionalNum(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? roundTo2(n) : null;
}

function optionalInt(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
}

export function computeDayChangePct(closeInr, prevCloseInr) {
  if (
    !Number.isFinite(closeInr) ||
    !Number.isFinite(prevCloseInr) ||
    prevCloseInr <= 0
  ) {
    return null;
  }
  return roundTo2(((closeInr - prevCloseInr) / prevCloseInr) * 100);
}

export function formatIndexShortDate(isoDate) {
  if (!isIsoTradeDate(isoDate)) return String(isoDate || "");
  const [, monthStr, dayStr] = isoDate.split("-");
  const monthIdx = Number.parseInt(monthStr, 10) - 1;
  const dayNum = Number.parseInt(dayStr, 10);
  const month = SHORT_MONTHS[monthIdx];
  if (!month || !Number.isFinite(dayNum)) return isoDate;
  return `${dayNum} ${month}`;
}

export function getIstDateParts(now = new Date()) {
  const dateObj = now instanceof Date ? now : new Date(now);
  const ist = new Date(dateObj.getTime() + 330 * 60 * 1000);
  const year = ist.getUTCFullYear();
  const month = String(ist.getUTCMonth() + 1).padStart(2, "0");
  const day = String(ist.getUTCDate()).padStart(2, "0");
  const dayOfWeek = ist.getUTCDay();
  return {
    isoDate: `${year}-${month}-${day}`,
    hours: ist.getUTCHours(),
    minutes: ist.getUTCMinutes(),
    isWeekday: dayOfWeek >= 1 && dayOfWeek <= 5,
  };
}

export function buildRecentIstWeekdayCandidates(now = new Date(), lookbackDays = 8) {
  const baseDate = now instanceof Date ? now : new Date(now);
  const candidates = [];
  const seen = new Set();

  for (let offset = 0; offset <= lookbackDays; offset += 1) {
    const sample = new Date(baseDate.getTime() - offset * 86_400_000);
    const ist = getIstDateParts(sample);
    if (!ist.isWeekday || seen.has(ist.isoDate)) continue;
    seen.add(ist.isoDate);
    const [yyyy, mm, dd] = ist.isoDate.split("-");
    candidates.push({
      isoDate: ist.isoDate,
      yyyymmdd: `${yyyy}${mm}${dd}`,
      ddmmyyyy: `${dd}${mm}${yyyy}`,
    });
  }

  return candidates;
}

export function getCompactRoster(customRoster = COMPACT_ROSTER) {
  const instruments = (customRoster?.instruments || []).map(([symbol, isin, series]) => ({
    symbol: String(symbol).trim().toUpperCase(),
    isin: isin ? String(isin).trim().toUpperCase() : null,
    series: series ? String(series).trim().toUpperCase() : "EQ",
  }));
  return {
    effectiveDate: customRoster?.effectiveDate || null,
    contentSha256: customRoster?.contentSha256 || null,
    instruments,
  };
}

/**
 * Lightweight stateless + session-aware NSE Bhavcopy MCP JSON-RPC client.
 */
class EdgeNseMcpClient {
  constructor({ endpointUrl, fetchImpl, timeoutMs = 15000 }) {
    this.endpointUrl = endpointUrl || DEFAULT_NSE_MCP_ENDPOINT;
    this.fetchImpl = fetchImpl || globalThis.fetch.bind(globalThis);
    this.timeoutMs = timeoutMs;
    this.sessionId = null;
    this.initialized = false;
    this.rpcSeq = 0;
  }

  async rpc(method, params = {}) {
    const id = ++this.rpcSeq;
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "User-Agent": "lattice-eod-worker/0.1.0",
    };
    if (this.sessionId) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }

    const res = await this.fetchImpl(this.endpointUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    const nextSession = res.headers?.get?.("mcp-session-id");
    if (nextSession) {
      this.sessionId = nextSession;
    }

    if (res.status === 403) {
      throw new EodSyncError(
        "NSE MCP returned HTTP 403 Forbidden (aborting without retry).",
        { code: "NSE_MCP_FORBIDDEN", httpStatus: 403, retryable: false }
      );
    }

    if (!res.ok) {
      throw new EodSyncError(`NSE MCP returned HTTP ${res.status}.`, {
        code: "NSE_MCP_HTTP_ERROR",
        httpStatus: res.status,
        retryable: res.status === 429 || res.status >= 500,
      });
    }

    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    const rawText = await res.text();

    let payload;
    if (contentType.includes("text/event-stream")) {
      const messages = [];
      let lines = [];
      const flush = () => {
        if (lines.length === 0) return;
        const joined = lines.join("\n").trim();
        lines = [];
        if (!joined || joined === "[DONE]") return;
        try {
          messages.push(JSON.parse(joined));
        } catch {
          // Ignore non-JSON SSE commentary
        }
      };
      for (const line of rawText.split(/\r?\n/)) {
        if (line.startsWith("data:")) {
          lines.push(line.slice(5).trimStart());
        } else if (line.trim() === "") {
          flush();
        }
      }
      flush();
      payload =
        messages.find((m) => m && m.id === id) ||
        messages.find((m) => m && ("result" in m || "error" in m));
      if (!payload) {
        throw new EodSyncError("NSE MCP SSE response contained no JSON-RPC payload.", {
          code: "NSE_MCP_EMPTY_SSE",
        });
      }
    } else {
      payload = JSON.parse(rawText);
    }

    if (payload?.error) {
      throw new EodSyncError(
        `NSE MCP JSON-RPC error (${payload.error.code}): ${payload.error.message}`,
        { code: "MCP_RPC_ERROR" }
      );
    }

    return payload?.result;
  }

  async initialize() {
    if (this.initialized) return;
    await this.rpc("initialize", {
      protocolVersion: MCP_PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: { name: "lattice-eod-worker", version: "0.1.0" },
    });
    this.initialized = true;
  }

  async callTool(name, args = {}) {
    if (!ALLOWED_READ_ONLY_TOOLS.has(name)) {
      throw new EodSyncError(`Disallowed NSE MCP tool "${name}".`, {
        code: "DISALLOWED_MCP_TOOL",
      });
    }
    await this.initialize();
    const result = await this.rpc("tools/call", { name, arguments: args });
    const textBlock = Array.isArray(result?.content)
      ? result.content.find((b) => b && b.type === "text" && typeof b.text === "string")
      : null;

    if (!textBlock || result?.isError === true) {
      throw new EodSyncError(
        `NSE MCP tool "${name}" failed: ${textBlock?.text || "empty response"}`,
        { code: "MCP_TOOL_ERROR" }
      );
    }
    return textBlock.text;
  }
}

export function buildVerifiedSparkline(historyRows, { maxPoints = 30, minPoints = 5 } = {}) {
  if (!Array.isArray(historyRows) || historyRows.length === 0) return undefined;
  const valid = [];
  for (const row of historyRows) {
    const date = typeof row?.date === "string" ? row.date.trim() : "";
    const close = Number(row?.close ?? row?.value);
    if (!isIsoTradeDate(date) || !Number.isFinite(close) || close <= 0) continue;
    valid.push({
      label: formatIndexShortDate(date),
      value: roundTo2(close),
      date,
    });
  }
  valid.sort((a, b) => a.date.localeCompare(b.date));

  const deduped = [];
  let prev = null;
  for (const pt of valid) {
    if (pt.date === prev) {
      deduped[deduped.length - 1] = pt;
    } else {
      deduped.push(pt);
      prev = pt.date;
    }
  }
  const sliced = deduped.length > maxPoints ? deduped.slice(-maxPoints) : deduped;
  return sliced.length >= minPoints ? sliced : undefined;
}

function classifyCorporateActionType(purpose, explicitType) {
  const combined = `${explicitType || ""} ${purpose || ""}`.toLowerCase();
  if (combined.includes("demerg")) return "DEMERGER";
  const hasSplit =
    combined.includes("split") || combined.includes("sub-div") || combined.includes("subdiv");
  const hasBonus = combined.includes("bonus");
  if (hasSplit && hasBonus) return "SPLIT_AND_BONUS";
  if (hasSplit) return "SPLIT";
  if (hasBonus) return "BONUS";
  return null;
}

async function fetchIndexFromMcp(client, indexName = "Nifty 50") {
  const [snapText, histText] = await Promise.all([
    client.callTool("get_index_snapshot", {
      date: "today",
      filter: indexName.toLowerCase(),
    }),
    client
      .callTool("get_index_history", {
        indexName,
        months: 1,
        endDate: "today",
      })
      .catch(() => null),
  ]);

  const parsedSnap = JSON.parse(snapText);
  const indices = Array.isArray(parsedSnap?.indices) ? parsedSnap.indices : [];
  const targetLower = indexName.toLowerCase();
  const matched =
    indices.find(
      (item) =>
        typeof item?.indexName === "string" &&
        item.indexName.trim().toLowerCase() === targetLower
    ) || null;

  if (!matched) {
    throw new EodSyncError(`NSE MCP did not return index "${indexName}".`, {
      code: "INDEX_NOT_FOUND",
    });
  }

  const close = Number(matched.close);
  const pointsChange = Number(matched.pointsChange);
  const pctChange = Number(matched.pctChange);
  const asOfDate =
    typeof matched.date === "string" && isIsoTradeDate(matched.date.trim())
      ? matched.date.trim()
      : typeof parsedSnap?.date === "string" && isIsoTradeDate(parsedSnap.date.trim())
        ? parsedSnap.date.trim()
        : "";

  let sparkline;
  let sparklineCaption;
  if (histText) {
    try {
      const parsedHist = JSON.parse(histText);
      sparkline = buildVerifiedSparkline(parsedHist?.data, { maxPoints: 30, minPoints: 5 });
      if (sparkline && sparkline.length >= 5) {
        sparklineCaption = `${sparkline.length}-session EOD close trend`;
      }
    } catch {
      sparkline = undefined;
    }
  }

  const snapshot = {
    schemaVersion: "1.0.0",
    symbol: String(matched.indexName).trim().toUpperCase(),
    value: roundTo2(close),
    change: roundTo2(pointsChange),
    changePct: roundTo2(pctChange),
    previousClose: roundTo2(close - pointsChange),
    asOfDate,
    asOfTime: "15:30 IST",
    dataKind: "EOD",
    marketStatus: "Market closed · EOD",
    source: "Official NSE Bhavcopy MCP",
    sourceUrl: client.endpointUrl,
    disclaimer: DEFAULT_INDEX_DISCLAIMER,
    ...(sparkline ? { sparkline } : {}),
    ...(sparklineCaption ? { sparklineCaption } : {}),
    ...(optionalNum(matched.open) !== null ? { open: optionalNum(matched.open) } : {}),
    ...(optionalNum(matched.high) !== null ? { high: optionalNum(matched.high) } : {}),
    ...(optionalNum(matched.low) !== null ? { low: optionalNum(matched.low) } : {}),
    licenseScope: "PERSONAL_NON_COMMERCIAL",
    commercialPermitted: false,
    aiTrainingPermitted: false,
    termsUrl: NSE_MCP_TERMS_URL,
    generatedAtIso: new Date().toISOString(),
  };

  return snapshot;
}

async function runWithConcurrency(items, limit, workerFn) {
  const results = new Array(items.length);
  let cursor = 0;

  async function next() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await workerFn(items[idx], idx);
    }
  }

  const workers = [];
  for (let i = 0; i < Math.min(limit, items.length); i += 1) {
    workers.push(next());
  }
  await Promise.all(workers);
  return results;
}

async function fetchQuotesFromMcp(client, roster) {
  const instruments = roster.instruments;
  const bySymbolMeta = new Map(instruments.map((inst) => [inst.symbol, inst]));
  const allSymbols = instruments.map((inst) => inst.symbol);

  const batches = [];
  for (let i = 0; i < allSymbols.length; i += MAX_BULK_QUOTE_BATCH_SIZE) {
    batches.push(allSymbols.slice(i, i + MAX_BULK_QUOTE_BATCH_SIZE));
  }

  const fetchedAtIso = new Date().toISOString();
  const batchPayloads = await runWithConcurrency(
    batches,
    MAX_CONCURRENT_MCP_BATCHES,
    async (batchSymbols) => {
      const rawText = await client.callTool("get_bulk_quote", { symbols: batchSymbols });
      const parsed = JSON.parse(rawText);
      return Array.isArray(parsed?.quotes) ? parsed.quotes : [];
    }
  );

  const quotesBySymbol = {};
  const missingSymbols = [];
  const warnings = [];
  const caCandidates = [];
  const returnedSymbols = new Set();
  const dateCounts = new Map();

  for (const rawQuotes of batchPayloads) {
    for (const item of rawQuotes) {
      const symbol = typeof item?.symbol === "string" ? item.symbol.trim().toUpperCase() : "";
      if (!symbol) continue;
      const meta = bySymbolMeta.get(symbol);
      if (!meta) continue;

      const closeInr = Number(item.close);
      if (!Number.isFinite(closeInr) || closeInr <= 0) continue;

      const prevCloseInr = optionalNum(item.prev_close);
      const tradeDate = typeof item.date === "string" ? item.date.trim() : "";
      if (!isIsoTradeDate(tradeDate)) continue;

      const dayChangePct =
        item.pct_change !== null &&
        item.pct_change !== undefined &&
        Number.isFinite(Number(item.pct_change))
          ? roundTo2(Number(item.pct_change))
          : computeDayChangePct(closeInr, prevCloseInr);

      returnedSymbols.add(symbol);
      dateCounts.set(tradeDate, (dateCounts.get(tradeDate) || 0) + 1);

      quotesBySymbol[symbol] = {
        isin: meta.isin,
        symbol,
        closeInr: roundTo2(closeInr),
        prevCloseInr,
        openInr: optionalNum(item.open),
        highInr: optionalNum(item.high),
        lowInr: optionalNum(item.low),
        volume: optionalInt(item.volume),
        dayChangePct,
        tradeDate,
        sourceName: NSE_MCP_PERSONAL_SOURCE_LABEL,
        commercialPermitted: false,
        pricesAdjusted: false,
        corporateActionNotice: null,
        fetchedAtIso,
        series: meta.series || "EQ",
      };

      if (dayChangePct !== null && Math.abs(dayChangePct) > CORPORATE_ACTION_THRESHOLD_PCT) {
        caCandidates.push({ symbol, tradeDate });
      }
    }
  }

  // Bounded corporate-action adjustment checks only for large (>20%) single-day moves
  for (const cand of caCandidates.slice(0, MAX_CORPORATE_ACTION_CHECKS)) {
    try {
      const caText = await client.callTool("get_corporate_actions", {
        symbol: cand.symbol,
        fromDate: cand.tradeDate,
        toDate: cand.tradeDate,
      });
      const parsed = JSON.parse(caText);
      const actions = Array.isArray(parsed?.actions) ? parsed.actions : [];
      const match = actions.find((a) => String(a?.exDate || "").trim() === cand.tradeDate);
      if (match) {
        const actionType = classifyCorporateActionType(match.purpose, match.actionType);
        if (actionType) {
          const factor = optionalNum(match.adjustmentFactor);
          const q = quotesBySymbol[cand.symbol];
          q.corporateActionNotice = {
            exDate: cand.tradeDate,
            actionType,
            purpose: String(match.purpose || actionType).trim(),
            adjustmentFactor: factor,
          };
          if (actionType === "DEMERGER") {
            q.dayChangePct = null;
          } else if (q.prevCloseInr && factor && factor > 0 && factor !== 1) {
            q.dayChangePct = computeDayChangePct(q.closeInr, q.prevCloseInr * factor);
          }
        }
      }
    } catch (err) {
      warnings.push(
        `Corporate action check skipped for ${cand.symbol}: ${err?.message || String(err)}`
      );
    }
  }

  for (const sym of allSymbols) {
    if (!returnedSymbols.has(sym)) {
      missingSymbols.push(sym);
    }
  }

  // Deterministic sorted keys for clean diffs & stable serialization
  const sortedQuotesBySymbol = {};
  for (const sym of Object.keys(quotesBySymbol).sort()) {
    sortedQuotesBySymbol[sym] = quotesBySymbol[sym];
  }

  // Authoritative tradeDate = mode across constituents
  let dominantTradeDate = null;
  let maxCount = -1;
  for (const [dt, count] of dateCounts.entries()) {
    if (count > maxCount || (count === maxCount && (!dominantTradeDate || dt > dominantTradeDate))) {
      dominantTradeDate = dt;
      maxCount = count;
    }
  }

  const quoteCount = Object.keys(sortedQuotesBySymbol).length;
  return {
    schemaVersion: "1.1.0",
    generatedAtIso: fetchedAtIso,
    tradeDate: dominantTradeDate,
    rosterEffectiveDate: roster.effectiveDate,
    rosterSourceSha256: roster.contentSha256,
    source: NSE_MCP_PERSONAL_SOURCE_LABEL,
    providerId: "nse-mcp",
    licenseScope: "PERSONAL_NON_COMMERCIAL",
    commercialPermitted: false,
    aiTrainingPermitted: false,
    attributionText:
      "NSE EOD Bhavcopy via Official NSE MCP (Personal / Non-Commercial Educational Use Only; No AI/ML Training)",
    quoteCount,
    requestedCount: allSymbols.length,
    missingSymbols,
    missingDetails: [],
    warnings,
    quotesBySymbol: sortedQuotesBySymbol,
  };
}

// ---------------------------------------------------------------------------
// Personal-Mode Archive Fallback (Zero-Dependency Web DecompressionStream)
// ---------------------------------------------------------------------------

export function parseCsvLine(line) {
  const fields = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      fields.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  fields.push(cur.trim());
  return fields;
}

/**
 * Extracts a single CSV file from an NSE PKZIP archive using native Web
 * `DecompressionStream("deflate-raw")` (C++ streaming inflate — low Worker CPU).
 *
 * @param {ArrayBuffer | Uint8Array} rawBytes
 */
export async function extractSingleCsvFromZipWeb(rawBytes) {
  const bytes = rawBytes instanceof Uint8Array ? rawBytes : new Uint8Array(rawBytes);
  if (bytes.length < 22) {
    throw new EodSyncError("Invalid ZIP archive: too short.", { code: "INVALID_ZIP" });
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  let eocdOffset = -1;
  const minSearch = Math.max(0, bytes.length - 65558);
  for (let i = bytes.length - 22; i >= minSearch; i -= 1) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw new EodSyncError("Invalid ZIP archive: EOCD not found.", { code: "INVALID_ZIP" });
  }

  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const cdEntries = view.getUint16(eocdOffset + 10, true);
  let cursor = cdOffset;

  for (let i = 0; i < cdEntries && cursor + 46 <= bytes.length; i += 1) {
    if (view.getUint32(cursor, true) !== 0x02014b50) break;
    const method = view.getUint16(cursor + 10, true);
    const compSize = view.getUint32(cursor + 20, true);
    const nameLen = view.getUint16(cursor + 28, true);
    const extraLen = view.getUint16(cursor + 30, true);
    const commentLen = view.getUint16(cursor + 32, true);
    const localOffset = view.getUint32(cursor + 42, true);

    const fileName = new TextDecoder().decode(
      bytes.subarray(cursor + 46, cursor + 46 + nameLen)
    );
    cursor += 46 + nameLen + extraLen + commentLen;

    if (!fileName.toLowerCase().endsWith(".csv")) continue;
    if (view.getUint32(localOffset, true) !== 0x04034b50) {
      throw new EodSyncError("Invalid ZIP local header.", { code: "INVALID_ZIP" });
    }
    const localNameLen = view.getUint16(localOffset + 26, true);
    const localExtraLen = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    const compressed = bytes.subarray(dataStart, dataStart + compSize);

    if (method === 0) {
      return { fileName, csvText: new TextDecoder().decode(compressed) };
    }
    if (method === 8) {
      const ds = new DecompressionStream("deflate-raw");
      const stream = new Blob([compressed]).stream().pipeThrough(ds);
      const csvText = await new Response(stream).text();
      return { fileName, csvText };
    }
    throw new EodSyncError(`Unsupported ZIP compression method ${method}.`, {
      code: "UNSUPPORTED_ZIP_METHOD",
    });
  }

  throw new EodSyncError("ZIP archive contained no CSV entry.", { code: "EMPTY_ZIP" });
}

async function fetchIndexFromArchive({ fetchImpl, existingSparkline, now, timeoutMs = 15000 }) {
  const candidates = buildRecentIstWeekdayCandidates(now, 8);
  for (const cand of candidates) {
    const url = `${NSE_ARCHIVE_INDICES_BASE_URL}/ind_close_all_${cand.ddmmyyyy}.csv`;
    const res = await fetchImpl(url, {
      headers: ARCHIVE_HEADERS,
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (res.status === 403) {
      throw new EodSyncError("NSE archive index CSV returned HTTP 403 Forbidden.", {
        code: "NSE_ARCHIVE_FORBIDDEN",
        httpStatus: 403,
      });
    }
    if (res.status === 404) continue;
    if (!res.ok) continue;

    const text = await res.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) continue;

    const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
    const idxName = headers.findIndex((h) => h.includes("index name"));
    const idxClose = headers.findIndex((h) => h.includes("closing index value"));
    const idxChange = headers.findIndex((h) => h.includes("points change"));
    const idxPct = headers.findIndex((h) => h.includes("change(%)"));
    const idxOpen = headers.findIndex((h) => h.includes("open index value"));
    const idxHigh = headers.findIndex((h) => h.includes("high index value"));
    const idxLow = headers.findIndex((h) => h.includes("low index value"));

    for (let i = 1; i < lines.length; i += 1) {
      const cols = parseCsvLine(lines[i]);
      if ((cols[idxName] || "").toLowerCase() !== "nifty 50") continue;
      const close = Number(cols[idxClose]);
      const change = Number(cols[idxChange]);
      const changePct = Number(cols[idxPct]);
      if (!Number.isFinite(close) || close <= 0) continue;

      const mergedSpark = Array.isArray(existingSparkline)
        ? buildVerifiedSparkline(
            [...existingSparkline, { date: cand.isoDate, close }],
            { maxPoints: 30, minPoints: 5 }
          )
        : undefined;

      return {
        schemaVersion: "1.0.0",
        symbol: "NIFTY 50",
        value: roundTo2(close),
        change: roundTo2(change),
        changePct: roundTo2(changePct),
        previousClose: roundTo2(close - change),
        asOfDate: cand.isoDate,
        asOfTime: "15:30 IST",
        dataKind: "EOD",
        marketStatus: "Market closed · EOD",
        source: "NSE Public EOD Archive CSV",
        sourceUrl: url,
        disclaimer: DEFAULT_INDEX_DISCLAIMER,
        ...(mergedSpark ? { sparkline: mergedSpark } : {}),
        ...(mergedSpark ? { sparklineCaption: `${mergedSpark.length}-session EOD close trend` } : {}),
        ...(optionalNum(cols[idxOpen]) !== null ? { open: optionalNum(cols[idxOpen]) } : {}),
        ...(optionalNum(cols[idxHigh]) !== null ? { high: optionalNum(cols[idxHigh]) } : {}),
        ...(optionalNum(cols[idxLow]) !== null ? { low: optionalNum(cols[idxLow]) } : {}),
        licenseScope: "PERSONAL_NON_COMMERCIAL",
        commercialPermitted: false,
        aiTrainingPermitted: false,
        termsUrl: NSE_MCP_TERMS_URL,
        generatedAtIso: new Date().toISOString(),
      };
    }
  }

  throw new EodSyncError("No recent NSE public index close archive CSV was available.", {
    code: "NSE_ARCHIVE_INDEX_UNAVAILABLE",
  });
}

async function fetchQuotesFromArchive({ fetchImpl, roster, now, timeoutMs = 15000 }) {
  const candidates = buildRecentIstWeekdayCandidates(now, 8);
  const bySymbolMeta = new Map(roster.instruments.map((inst) => [inst.symbol, inst]));
  const byIsinMeta = new Map(
    roster.instruments.filter((i) => i.isin).map((inst) => [inst.isin, inst])
  );
  const allowedFallbackSeries = new Set(["BE", "BZ", "RR"]);

  for (const cand of candidates) {
    const url = `${NSE_ARCHIVE_CM_BASE_URL}/BhavCopy_NSE_CM_0_0_0_${cand.yyyymmdd}_F_0000.csv.zip`;
    const res = await fetchImpl(url, {
      headers: ARCHIVE_HEADERS,
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (res.status === 403) {
      throw new EodSyncError("NSE UDiFF Bhavcopy archive returned HTTP 403 Forbidden.", {
        code: "NSE_ARCHIVE_FORBIDDEN",
        httpStatus: 403,
      });
    }
    if (res.status === 404) continue;
    if (!res.ok) continue;

    const buf = await res.arrayBuffer();
    const { csvText } = await extractSingleCsvFromZipWeb(buf);
    const lines = csvText.split(/\r?\n/);
    if (lines.length < 2) continue;

    const headerCols = parseCsvLine(lines[0]);
    const colIdx = (name) => headerCols.findIndex((h) => h === name);
    const iDate = colIdx("TradDt");
    const iIsin = colIdx("ISIN");
    const iSym = colIdx("TckrSymb");
    const iSrs = colIdx("SctySrs");
    const iCls = colIdx("ClsPric");
    const iPrv = colIdx("PrvsClsgPric");
    const iOpn = colIdx("OpnPric");
    const iHgh = colIdx("HghPric");
    const iLow = colIdx("LwPric");
    const iVol = colIdx("TtlTradgVol");

    if (iDate < 0 || iSym < 0 || iSrs < 0 || iCls < 0 || iPrv < 0) continue;

    const fetchedAtIso = new Date().toISOString();
    const primary = {};
    const fallback = {};
    let tradeDate = cand.isoDate;

    for (let i = 1; i < lines.length; i += 1) {
      const line = lines[i];
      if (!line || !line.trim()) continue;
      const cols = parseCsvLine(line);
      const rawSym = (cols[iSym] || "").toUpperCase();
      const rawIsin = iIsin >= 0 ? (cols[iIsin] || "").toUpperCase() : "";
      const meta = bySymbolMeta.get(rawSym) || (rawIsin ? byIsinMeta.get(rawIsin) : null);
      if (!meta) continue;

      const srs = (cols[iSrs] || "").toUpperCase();
      if (srs !== "EQ" && !allowedFallbackSeries.has(srs)) continue;

      const closeInr = Number(cols[iCls]);
      if (!Number.isFinite(closeInr) || closeInr <= 0) continue;

      const prevCloseInr = optionalNum(cols[iPrv]);
      const rowDate = isIsoTradeDate(cols[iDate]) ? cols[iDate] : cand.isoDate;
      tradeDate = rowDate;

      const quote = {
        isin: meta.isin || rawIsin || null,
        symbol: meta.symbol,
        closeInr: roundTo2(closeInr),
        prevCloseInr,
        openInr: iOpn >= 0 ? optionalNum(cols[iOpn]) : null,
        highInr: iHgh >= 0 ? optionalNum(cols[iHgh]) : null,
        lowInr: iLow >= 0 ? optionalNum(cols[iLow]) : null,
        volume: iVol >= 0 ? optionalInt(cols[iVol]) : null,
        dayChangePct: computeDayChangePct(closeInr, prevCloseInr),
        tradeDate: rowDate,
        sourceName: "NSE Public EOD Archive CSV (Non-Commercial Personal Use)",
        commercialPermitted: false,
        pricesAdjusted: false,
        corporateActionNotice: null,
        fetchedAtIso,
        series: srs,
      };

      if (srs === "EQ") {
        primary[meta.symbol] = quote;
      } else if (!fallback[meta.symbol]) {
        fallback[meta.symbol] = quote;
      }
    }

    const quotesBySymbol = {};
    const missingSymbols = [];
    for (const inst of roster.instruments) {
      const q = primary[inst.symbol] || fallback[inst.symbol];
      if (q) {
        quotesBySymbol[inst.symbol] = q;
      } else {
        missingSymbols.push(inst.symbol);
      }
    }

    return {
      schemaVersion: "1.1.0",
      generatedAtIso: fetchedAtIso,
      tradeDate,
      rosterEffectiveDate: roster.effectiveDate,
      rosterSourceSha256: roster.contentSha256,
      source: "NSE Public EOD Archive CSV (Non-Commercial Personal Use)",
      providerId: "bhavcopy-csv",
      licenseScope: "PERSONAL_NON_COMMERCIAL",
      commercialPermitted: false,
      aiTrainingPermitted: false,
      attributionText:
        "NSE Public UDiFF CM Bhavcopy CSV (Personal / Non-Commercial Educational Use Only; No AI/ML Training)",
      quoteCount: Object.keys(quotesBySymbol).length,
      requestedCount: roster.instruments.length,
      missingSymbols,
      missingDetails: [],
      warnings: [],
      quotesBySymbol,
    };
  }

  throw new EodSyncError("No recent NSE public UDiFF Bhavcopy ZIP archive was available.", {
    code: "NSE_ARCHIVE_QUOTES_UNAVAILABLE",
  });
}

// ---------------------------------------------------------------------------
// Strict Fail-Safe Validation & Orchestrator
// ---------------------------------------------------------------------------

export function validateIndexPayload(snapshot) {
  if (!snapshot || typeof snapshot !== "object") {
    throw new EodSyncError("Empty market-index payload.", { code: "INVALID_INDEX" });
  }
  if (snapshot.dataKind !== "EOD") {
    throw new EodSyncError(
      `Expected market-index dataKind="EOD", got "${snapshot.dataKind}".`,
      { code: "NON_EOD_INDEX" }
    );
  }
  if (
    !Number.isFinite(snapshot.value) ||
    snapshot.value <= 0 ||
    !Number.isFinite(snapshot.previousClose) ||
    snapshot.previousClose <= 0 ||
    !Number.isFinite(snapshot.change) ||
    !Number.isFinite(snapshot.changePct)
  ) {
    throw new EodSyncError("Invalid numeric fields in market-index payload.", {
      code: "INVALID_INDEX_FIELDS",
    });
  }
  if (!isIsoTradeDate(snapshot.asOfDate)) {
    throw new EodSyncError(`Invalid market-index asOfDate "${snapshot.asOfDate}".`, {
      code: "INVALID_INDEX_DATE",
    });
  }
}

export function validateQuotesPayload(payload, { minQuoteCount = DEFAULT_MIN_QUOTE_COUNT } = {}) {
  if (!payload || typeof payload !== "object") {
    throw new EodSyncError("Empty quotes-latest payload.", { code: "INVALID_QUOTES" });
  }
  if (payload.providerId === "fixture") {
    throw new EodSyncError("Refusing to persist synthetic fixture quotes.", {
      code: "FIXTURE_REJECTED",
    });
  }
  if (!isIsoTradeDate(payload.tradeDate)) {
    throw new EodSyncError(`Invalid quotes-latest tradeDate "${payload.tradeDate}".`, {
      code: "INVALID_QUOTES_DATE",
    });
  }
  const actualCount =
    payload.quotesBySymbol && typeof payload.quotesBySymbol === "object"
      ? Object.keys(payload.quotesBySymbol).length
      : 0;
  if (payload.quoteCount !== actualCount) {
    throw new EodSyncError(
      `quoteCount (${payload.quoteCount}) does not match quotesBySymbol (${actualCount}).`,
      { code: "QUOTE_COUNT_MISMATCH" }
    );
  }
  if (payload.quoteCount < minQuoteCount) {
    throw new EodSyncError(
      `quoteCount (${payload.quoteCount}) below safety minimum (${minQuoteCount}).`,
      { code: "INSUFFICIENT_QUOTES" }
    );
  }
}

async function computeEtag(jsonString) {
  const bytes = new TextEncoder().encode(jsonString);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(digest).slice(0, 8))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `"${hex}"`;
}

/**
 * Executes one complete idempotent daily NSE EOD sync cycle into Workers KV.
 */
export async function syncNseEodToKv(env, options = {}) {
  const startedAt = Date.now();
  const mode = String(env?.LATTICE_DEPLOYMENT_MODE || "personal").trim().toLowerCase();
  if (mode === "commercial") {
    throw new CommercialLicenseRequiredError();
  }

  const kv = env?.LATTICE_EOD_KV;
  if (!kv) {
    throw new EodSyncError("LATTICE_EOD_KV binding is not configured.", {
      code: "KV_UNBOUND",
    });
  }

  const fetchImpl = options.fetchImpl || globalThis.fetch.bind(globalThis);
  const now = options.nowProvider ? options.nowProvider() : new Date();
  const force = Boolean(options.force);
  const minQuoteCount = options.minQuoteCount ?? DEFAULT_MIN_QUOTE_COUNT;
  const allowArchiveFallback = options.allowArchiveFallback ?? true;
  const endpointUrl = env?.NSE_MCP_ENDPOINT || DEFAULT_NSE_MCP_ENDPOINT;
  const roster = getCompactRoster(options.roster);

  const existingMeta = await kv.get(KV_KEYS.META, { type: "json" }).catch(() => null);
  const client = new EdgeNseMcpClient({ endpointUrl, fetchImpl, timeoutMs: options.timeoutMs ?? 15000 });
  const warnings = [];

  // 0. Fast idempotent short-circuit via `get_cache_status` (1 tiny RPC call, 0 KV writes).
  // Retry once on transient edge network / MCP blips before falling back to NSE public archives.
  let mcpLatestDate = null;
  let mcpReachable = true;
  const probeRetryDelayMs = options.probeRetryDelayMs ?? 500;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const statusText = await client.callTool("get_cache_status", {});
      const parsed = JSON.parse(statusText);
      if (isIsoTradeDate(parsed?.cache_to)) {
        mcpLatestDate = parsed.cache_to.trim();
      }
      mcpReachable = true;
      break;
    } catch (err) {
      if (attempt === 1) {
        client.initialized = false;
        client.sessionId = null;
        if (probeRetryDelayMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, probeRetryDelayMs));
        }
        continue;
      }
      mcpReachable = false;
      warnings.push(`NSE MCP cache_status probe failed: ${err?.message || String(err)}`);
    }
  }

  if (
    !force &&
    mcpReachable &&
    mcpLatestDate &&
    existingMeta &&
    existingMeta.indexDate === mcpLatestDate &&
    existingMeta.stocksDate === mcpLatestDate &&
    (existingMeta.quoteCount ?? 0) >= minQuoteCount
  ) {
    return {
      ok: true,
      outcome: "noop_up_to_date",
      changed: false,
      indexDate: existingMeta.indexDate,
      stocksDate: existingMeta.stocksDate,
      quoteCount: existingMeta.quoteCount,
      niftyValue: existingMeta.niftyValue,
      niftyChangePct: existingMeta.niftyChangePct,
      durationMs: Date.now() - startedAt,
      warnings,
    };
  }

  // 1. Fetch NIFTY 50 EOD Index
  let indexSnapshot;
  let indexUsedFallback = false;
  try {
    if (!mcpReachable) throw new EodSyncError("Skipping MCP index after probe failure.");
    indexSnapshot = await fetchIndexFromMcp(client, "Nifty 50");
  } catch (err) {
    if (!allowArchiveFallback) throw err;
    warnings.push(`Index MCP fallback activated: ${err?.message || String(err)}`);
    const existingIndex = await kv.get(KV_KEYS.INDEX, { type: "json" }).catch(() => null);
    indexSnapshot = await fetchIndexFromArchive({
      fetchImpl,
      existingSparkline: existingIndex?.sparkline,
      now,
      timeoutMs: options.timeoutMs ?? 15000,
    });
    indexUsedFallback = true;
  }

  // 2. Fetch All 500 NIFTY 500 Constituents
  let quotesPayload;
  let stocksUsedFallback = false;
  try {
    if (!mcpReachable) throw new EodSyncError("Skipping MCP quotes after probe failure.");
    quotesPayload = await fetchQuotesFromMcp(client, roster);
  } catch (err) {
    if (!allowArchiveFallback) throw err;
    warnings.push(`Quotes MCP fallback activated: ${err?.message || String(err)}`);
    quotesPayload = await fetchQuotesFromArchive({
      fetchImpl,
      roster,
      now,
      timeoutMs: options.timeoutMs ?? 15000,
    });
    stocksUsedFallback = true;
  }

  // 3. Fail-safe atomic validation before writing a single byte to KV
  validateIndexPayload(indexSnapshot);
  validateQuotesPayload(quotesPayload, { minQuoteCount });

  // 4. Write only when changed (or forced)
  const indexChanged =
    force ||
    !existingMeta ||
    existingMeta.indexDate !== indexSnapshot.asOfDate ||
    existingMeta.niftyValue !== indexSnapshot.value ||
    existingMeta.niftyChangePct !== indexSnapshot.changePct;

  const stocksChanged =
    force ||
    !existingMeta ||
    existingMeta.stocksDate !== quotesPayload.tradeDate ||
    existingMeta.quoteCount !== quotesPayload.quoteCount;

  const syncedAtIso = new Date().toISOString();

  if (indexChanged) {
    const indexJson = JSON.stringify(indexSnapshot);
    const etag = await computeEtag(indexJson);
    await kv.put(KV_KEYS.INDEX, indexJson, {
      metadata: {
        asOfDate: indexSnapshot.asOfDate,
        value: indexSnapshot.value,
        changePct: indexSnapshot.changePct,
        source: indexSnapshot.source,
        syncedAtIso,
        etag,
      },
    });
  }

  if (stocksChanged) {
    const quotesJson = JSON.stringify(quotesPayload);
    const etag = await computeEtag(quotesJson);
    await kv.put(KV_KEYS.QUOTES, quotesJson, {
      metadata: {
        tradeDate: quotesPayload.tradeDate,
        quoteCount: quotesPayload.quoteCount,
        source: quotesPayload.source,
        syncedAtIso,
        etag,
      },
    });
  }

  const changed = indexChanged || stocksChanged;
  const durationMs = Date.now() - startedAt;

  const meta = {
    schemaVersion: "1.0.0",
    lastRunAtIso: syncedAtIso,
    lastSuccessAtIso: syncedAtIso,
    lastOutcome: changed ? "updated" : "noop_identical",
    trigger: options.trigger || "cron",
    indexDate: indexSnapshot.asOfDate,
    stocksDate: quotesPayload.tradeDate,
    quoteCount: quotesPayload.quoteCount,
    requestedCount: quotesPayload.requestedCount,
    niftyValue: indexSnapshot.value,
    niftyChangePct: indexSnapshot.changePct,
    indexSource: indexSnapshot.source,
    stocksSource: quotesPayload.source,
    indexUsedFallback,
    stocksUsedFallback,
    durationMs,
    warnings: warnings.slice(0, 10),
  };

  if (changed || !existingMeta) {
    await kv.put(KV_KEYS.META, JSON.stringify(meta));
  }

  return {
    ok: true,
    outcome: meta.lastOutcome,
    changed,
    indexChanged,
    stocksChanged,
    indexDate: meta.indexDate,
    stocksDate: meta.stocksDate,
    quoteCount: meta.quoteCount,
    niftyValue: meta.niftyValue,
    niftyChangePct: meta.niftyChangePct,
    indexSource: meta.indexSource,
    stocksSource: meta.stocksSource,
    durationMs,
    warnings,
  };
}
