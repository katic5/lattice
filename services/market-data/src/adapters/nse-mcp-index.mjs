/**
 * Official NSE Market Index Adapter (`NIFTY 50` and NSE Benchmark Indices).
 *
 * Combines NSE's two official no-auth Streamable HTTP MCP endpoints:
 * 1. `https://mcp.nseindia.in/bhavcopy/cm/mcp` (`nse-bhavcopy-redis-mcp`):
 *    - `get_index_snapshot`: authoritative EOD index snapshot (OHLC, pointsChange, pctChange, valuation).
 *    - `get_index_history`: verified daily EOD closing history (used for the subtle EOD trend sparkline).
 * 2. `https://mcp.nseindia.in/cmmkt/mcp` (`cm-market-mcp`, optional):
 *    - `cm_get_index_quote`: near-real-time index snapshot (1–3 min delay during NSE market hours
 *      Mon–Fri 09:15–15:30 IST; last published close outside market hours).
 *
 * Honesty & Licensing Invariants:
 * - NEVER simulates or fabricates index prices, intraday ticks, or sparkline points.
 * - Explicitly distinguishes `EOD`, `DELAYED_INTRADAY`, and `PREVIOUS_CLOSE` with exact NSE
 *   trade date and IST timestamp.
 * - Strictly `PERSONAL_NON_COMMERCIAL` (`commercialPermitted: false`, `aiTrainingPermitted: false`)
 *   per NSE Terms of Use (https://www.nseindia.in/static/nse-terms-of-use).
 * - Fails closed with `CommercialLicenseRequiredError` under commercial deployment mode.
 */

import {
  LICENSE_SCOPES,
  MARKET_INDEX_DATA_KINDS,
  PROVIDER_IDS,
  MarketDataProviderError,
  assertCommercialCompliance,
  createMarketIndexSnapshot,
  isIsoTradeDate,
  resolveDeploymentMode,
} from "../port.mjs";
import {
  DEFAULT_NSE_MCP_ENDPOINT,
  MCP_PROTOCOL_VERSION,
  NseMcpBhavcopyAdapter,
} from "./nse-mcp-bhavcopy.mjs";

export const DEFAULT_NSE_CM_MARKET_MCP_ENDPOINT = "https://mcp.nseindia.in/cmmkt/mcp";
export const NSE_MCP_TERMS_URL = "https://www.nseindia.in/static/nse-terms-of-use";
export const DEFAULT_INDEX_DISCLAIMER =
  "Official NSE MCP index data for personal educational use only. Not investment advice; commercial redistribution and AI/ML training prohibited.";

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

const MONTH_NAME_TO_NUMBER = Object.freeze({
  jan: "01",
  feb: "02",
  mar: "03",
  apr: "04",
  may: "05",
  jun: "06",
  jul: "07",
  aug: "08",
  sep: "09",
  oct: "10",
  nov: "11",
  dec: "12",
});

const METADATA = Object.freeze({
  id: PROVIDER_IDS.NSE_MCP,
  displayName: "NSE Official MCP (Bhavcopy + CM Market Index)",
  licenseScope: LICENSE_SCOPES.PERSONAL_NON_COMMERCIAL,
  attributionRequired: true,
  attributionText:
    "NSE Index Data via Official NSE MCP (Personal / Non-Commercial Educational Use Only; No AI/ML Training)",
  commercialPermitted: false,
  aiTrainingPermitted: false,
  updateCadence: "EOD_DAILY",
});

/**
 * Formats an ISO YYYY-MM-DD date string to crisp Indian editorial format ("24 Dec").
 *
 * @param {string} isoDate
 * @returns {string}
 */
export function formatIndexShortDate(isoDate) {
  if (!isIsoTradeDate(isoDate)) return String(isoDate || "");
  const [, monthStr, dayStr] = isoDate.split("-");
  const monthIdx = Number.parseInt(monthStr, 10) - 1;
  const dayNum = Number.parseInt(dayStr, 10);
  const month = SHORT_MONTHS[monthIdx];
  if (!month || !Number.isFinite(dayNum)) return isoDate;
  return `${dayNum} ${month}`;
}

/**
 * Converts a Date or epoch ms to India Standard Time (UTC+05:30) wall-clock parts.
 *
 * @param {Date | number} [now]
 */
export function getIstDateParts(now = new Date()) {
  const dateObj = now instanceof Date ? now : new Date(now);
  const istMs = dateObj.getTime() + 330 * 60 * 1000;
  const ist = new Date(istMs);
  const year = ist.getUTCFullYear();
  const month = String(ist.getUTCMonth() + 1).padStart(2, "0");
  const day = String(ist.getUTCDate()).padStart(2, "0");
  const hours = ist.getUTCHours();
  const minutes = ist.getUTCMinutes();
  const dayOfWeek = ist.getUTCDay(); // 0=Sun .. 6=Sat

  return Object.freeze({
    isoDate: `${year}-${month}-${day}`,
    hours,
    minutes,
    minutesOfDay: hours * 60 + minutes,
    dayOfWeek,
    isWeekday: dayOfWeek >= 1 && dayOfWeek <= 5,
    timeLabel: `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")} IST`,
  });
}

/**
 * Parses NSE CM-Market timestamps such as "24-Dec-2026 15:40:00" or "24-Dec-2026 15:50".
 *
 * @param {string | null | undefined} rawTimestamp
 * @returns {{ isoDate: string, timeLabel: string, minutesOfDay: number } | null}
 */
export function parseNseTimestampToIst(rawTimestamp) {
  if (typeof rawTimestamp !== "string") return null;
  const trimmed = rawTimestamp.trim();
  const match = trimmed.match(
    /^(\d{1,2})-([A-Za-z]{3})-(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/
  );
  if (!match) return null;

  const day = match[1].padStart(2, "0");
  const month = MONTH_NAME_TO_NUMBER[match[2].toLowerCase()];
  const year = match[3];
  const hours = Number.parseInt(match[4], 10);
  const minutes = Number.parseInt(match[5], 10);

  if (!month || !Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return null;
  }

  const isoDate = `${year}-${month}-${day}`;
  if (!isIsoTradeDate(isoDate)) return null;

  return Object.freeze({
    isoDate,
    timeLabel: `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")} IST`,
    minutesOfDay: hours * 60 + minutes,
  });
}

function roundTo2(value) {
  return Number(Number(value).toFixed(2));
}

function defaultSleep(ms) {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Normalizes a verified NSE `get_index_history` row array into chronological sparkline points.
 * Only returns a sparkline when at least `minPoints` valid numeric closes exist.
 *
 * @param {readonly Record<string, any>[]} historyRows
 * @param {{ maxPoints?: number, minPoints?: number }} [options]
 */
export function buildVerifiedSparkline(historyRows, options = {}) {
  const maxPoints = options.maxPoints ?? 30;
  const minPoints = options.minPoints ?? 5;
  if (!Array.isArray(historyRows) || historyRows.length === 0) {
    return undefined;
  }

  const valid = [];
  for (const row of historyRows) {
    const date = typeof row?.date === "string" ? row.date.trim() : "";
    const close = Number(row?.close);
    if (!isIsoTradeDate(date) || !Number.isFinite(close) || close <= 0) {
      continue;
    }
    valid.push({
      date,
      label: formatIndexShortDate(date),
      value: roundTo2(close),
    });
  }

  // Sort chronologically oldest -> newest and deduplicate by date.
  valid.sort((a, b) => a.date.localeCompare(b.date));
  const deduped = [];
  let prevDate = null;
  for (const point of valid) {
    if (point.date === prevDate) {
      deduped[deduped.length - 1] = point;
    } else {
      deduped.push(point);
      prevDate = point.date;
    }
  }

  const sliced = deduped.length > maxPoints ? deduped.slice(-maxPoints) : deduped;
  if (sliced.length < minPoints) {
    return undefined;
  }

  return Object.freeze(sliced.map((p) => Object.freeze(p)));
}

/**
 * Fetches NIFTY 50 (or other NSE index) snapshot & verified daily-close trend series
 * directly from Official NSE MCP endpoints with fail-closed non-commercial guards.
 */
export class NseMcpIndexAdapter {
  /**
   * @param {{
   *   bhavcopyEndpointUrl?: string,
   *   cmMarketEndpointUrl?: string,
   *   enableDelayedIntradayCheck?: boolean,
   *   deploymentMode?: "personal" | "commercial",
   *   env?: Record<string, string | undefined>,
   *   fetchImpl?: typeof fetch,
   *   sleepImpl?: (ms: number) => Promise<void>,
   *   requestDelayMs?: number,
   *   timeoutMs?: number,
   *   maxRetries?: number,
   *   nowProvider?: () => Date
   * }} [options]
   */
  constructor(options = {}) {
    this.metadata = METADATA;
    this.bhavcopyEndpointUrl = options.bhavcopyEndpointUrl || DEFAULT_NSE_MCP_ENDPOINT;
    this.cmMarketEndpointUrl = options.cmMarketEndpointUrl || DEFAULT_NSE_CM_MARKET_MCP_ENDPOINT;
    this.enableDelayedIntradayCheck = options.enableDelayedIntradayCheck ?? true;
    this.explicitDeploymentMode = options.deploymentMode || null;
    this.env = options.env || process.env;
    this.fetchImpl = options.fetchImpl || globalThis.fetch;
    this.sleepImpl = options.sleepImpl || defaultSleep;
    this.requestDelayMs = options.requestDelayMs ?? 400;
    this.timeoutMs = options.timeoutMs ?? 15000;
    this.maxRetries = options.maxRetries ?? 1;
    this.nowProvider = options.nowProvider || (() => new Date());

    this.#assertCompliance();

    this.bhavcopyAdapter = new NseMcpBhavcopyAdapter({
      endpointUrl: this.bhavcopyEndpointUrl,
      deploymentMode: this.explicitDeploymentMode || undefined,
      env: this.env,
      fetchImpl: this.fetchImpl,
      sleepImpl: this.sleepImpl,
      requestDelayMs: this.requestDelayMs,
      timeoutMs: this.timeoutMs,
      maxRetries: this.maxRetries,
      enableCorporateActionCheck: false,
    });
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

  /**
   * Queries Official NSE CM Market MCP (`https://mcp.nseindia.in/cmmkt/mcp`) for
   * `cm_get_index_quote` (strictly read-only).
   *
   * @param {string} indexName
   */
  async fetchCmMarketIndexQuote(indexName = "NIFTY 50") {
    this.#assertCompliance();

    if (typeof this.fetchImpl !== "function") {
      throw new MarketDataProviderError("No fetch implementation available for NSE CM Market MCP.", {
        code: "FETCH_UNAVAILABLE",
        providerId: PROVIDER_IDS.NSE_MCP,
      });
    }

    const res = await this.fetchImpl(this.cmMarketEndpointUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "User-Agent": "lattice-personal-index/0.1.0",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: {
          name: "cm_get_index_quote",
          arguments: { indexName: String(indexName || "NIFTY 50").toUpperCase() },
        },
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (res.status === 403) {
      throw new MarketDataProviderError(
        "NSE CM Market MCP returned HTTP 403 Forbidden. Aborting immediately without retry.",
        {
          code: "NSE_MCP_FORBIDDEN",
          providerId: PROVIDER_IDS.NSE_MCP,
          httpStatus: 403,
          retryable: false,
        }
      );
    }

    if (!res.ok) {
      throw new MarketDataProviderError(
        `NSE CM Market MCP returned HTTP ${res.status}.`,
        {
          code: "NSE_MCP_HTTP_ERROR",
          providerId: PROVIDER_IDS.NSE_MCP,
          httpStatus: res.status,
          retryable: res.status === 429 || res.status >= 500,
        }
      );
    }

    const rpcBody = await res.json();
    if (rpcBody?.error) {
      throw new MarketDataProviderError(
        `NSE CM Market MCP JSON-RPC error: ${rpcBody.error.message || "unknown error"}`,
        { code: "MCP_RPC_ERROR", providerId: PROVIDER_IDS.NSE_MCP }
      );
    }

    const textBlock = Array.isArray(rpcBody?.result?.content)
      ? rpcBody.result.content.find((item) => item && item.type === "text" && typeof item.text === "string")
      : null;

    if (!textBlock || rpcBody?.result?.isError === true) {
      throw new MarketDataProviderError(
        `NSE CM Market MCP cm_get_index_quote failed: ${textBlock?.text || "empty response"}`,
        { code: "MCP_TOOL_ERROR", providerId: PROVIDER_IDS.NSE_MCP }
      );
    }

    const parsed = JSON.parse(textBlock.text);
    const idx = parsed?.index;
    if (!idx || !Number.isFinite(Number(idx.last)) || !Number.isFinite(Number(idx.previousClose))) {
      throw new MarketDataProviderError(
        "NSE CM Market MCP returned an incomplete index quote payload.",
        { code: "INVALID_INDEX_PAYLOAD", providerId: PROVIDER_IDS.NSE_MCP }
      );
    }

    const parsedTs =
      parseNseTimestampToIst(parsed.nseTimestamp) || parseNseTimestampToIst(idx.timeVal);

    return Object.freeze({
      symbol: String(idx.indexName || indexName).toUpperCase(),
      value: roundTo2(Number(idx.last)),
      previousClose: roundTo2(Number(idx.previousClose)),
      change: roundTo2(Number(idx.change ?? Number(idx.last) - Number(idx.previousClose))),
      changePct: roundTo2(
        Number(
          idx.percChange ??
            ((Number(idx.last) - Number(idx.previousClose)) / Number(idx.previousClose)) * 100
        )
      ),
      open: Number.isFinite(Number(idx.open)) ? roundTo2(Number(idx.open)) : null,
      high: Number.isFinite(Number(idx.high)) ? roundTo2(Number(idx.high)) : null,
      low: Number.isFinite(Number(idx.low)) ? roundTo2(Number(idx.low)) : null,
      asOfDate: parsedTs?.isoDate || null,
      asOfTime: parsedTs?.timeLabel || "15:30 IST",
      minutesOfDay: parsedTs?.minutesOfDay ?? null,
      rawTimestamp: parsed.nseTimestamp || idx.timeVal || null,
      protocolVersion: MCP_PROTOCOL_VERSION,
    });
  }

  /**
   * Fetches a verified MarketIndexSnapshot for NIFTY 50 (default) combining:
   * - Official NSE Bhavcopy MCP (`get_index_snapshot` + `get_index_history`) for authoritative
   *   EOD values and verified daily-close sparkline series.
   * - Official NSE CM Market MCP (`cm_get_index_quote`) when enabled to detect active
   *   delayed intraday sessions (09:15–15:30 IST Mon–Fri) without ever faking live prices.
   *
   * @param {{
   *   indexName?: string,
   *   tradeDate?: string,
   *   sparklineMonths?: number,
   *   includeSparkline?: boolean,
   *   enableDelayedIntradayCheck?: boolean
   * }} [options]
   */
  async fetchMarketIndex(options = {}) {
    this.#assertCompliance();

    const indexName = options.indexName || "Nifty 50";
    const includeSparkline = options.includeSparkline ?? true;
    const sparklineMonths = options.sparklineMonths ?? 1;
    const checkIntraday =
      options.enableDelayedIntradayCheck ?? this.enableDelayedIntradayCheck;
    const nowIst = getIstDateParts(this.nowProvider());

    // 1. Fetch authoritative EOD snapshot from Official NSE Bhavcopy MCP.
    let eodSnapshot = null;
    let bhavcopyError = null;
    try {
      eodSnapshot = await this.bhavcopyAdapter.fetchIndexSnapshot(indexName, {
        tradeDate: options.tradeDate,
      });
    } catch (err) {
      bhavcopyError = err;
    }

    // 2. Fetch verified daily EOD close history anchored to the authoritative tradeDate
    //    (prevents rolling 1-month window drift on market holidays/weekends).
    let sparkline;
    let sparklineCaption;
    if (includeSparkline) {
      try {
        const history = await this.bhavcopyAdapter.fetchIndexHistory(indexName, {
          months: sparklineMonths,
          endDate: options.tradeDate || eodSnapshot?.asOfDate || "today",
        });
        sparkline = buildVerifiedSparkline(history.data, { maxPoints: 30, minPoints: 5 });
        if (sparkline && sparkline.length >= 5) {
          sparklineCaption = `${sparkline.length}-session EOD close trend`;
        }
      } catch {
        // Sparkline is strictly optional; omit rather than synthesize on history lookup failure.
        sparkline = undefined;
        sparklineCaption = undefined;
      }
    }

    // 3. Optionally query CM Market MCP (`cm_get_index_quote`) to check for active
    //    delayed intraday session or fallback when Bhavcopy is unreachable.
    let cmQuote = null;
    if (checkIntraday && !options.tradeDate) {
      try {
        cmQuote = await this.fetchCmMarketIndexQuote(indexName);
      } catch {
        cmQuote = null;
      }
    }

    // Decide dataKind honestly from actual NSE timestamps (never simulate live prices).
    const isActiveMarketWindow =
      nowIst.isWeekday && nowIst.minutesOfDay >= 9 * 60 + 15 && nowIst.minutesOfDay <= 15 * 60 + 35;

    const cmIsFreshIntradaySession =
      Boolean(cmQuote && cmQuote.asOfDate) &&
      cmQuote.asOfDate === nowIst.isoDate &&
      isActiveMarketWindow &&
      (!eodSnapshot || cmQuote.asOfDate > eodSnapshot.asOfDate);

    if (cmIsFreshIntradaySession && cmQuote) {
      return createMarketIndexSnapshot({
        symbol: cmQuote.symbol,
        value: cmQuote.value,
        change: cmQuote.change,
        changePct: cmQuote.changePct,
        previousClose: cmQuote.previousClose,
        asOfDate: cmQuote.asOfDate,
        asOfTime: cmQuote.asOfTime,
        dataKind: MARKET_INDEX_DATA_KINDS.DELAYED_INTRADAY,
        marketStatus: "Market open · Delayed 1–3 min",
        source: "Official NSE CM Market MCP",
        sourceUrl: this.cmMarketEndpointUrl,
        disclaimer: DEFAULT_INDEX_DISCLAIMER,
        sparkline,
        sparklineCaption,
        open: cmQuote.open,
        high: cmQuote.high,
        low: cmQuote.low,
        licenseScope: LICENSE_SCOPES.PERSONAL_NON_COMMERCIAL,
        commercialPermitted: false,
        aiTrainingPermitted: false,
        termsUrl: NSE_MCP_TERMS_URL,
      });
    }

    if (eodSnapshot) {
      return createMarketIndexSnapshot({
        symbol: eodSnapshot.symbol,
        value: eodSnapshot.value,
        change: eodSnapshot.change,
        changePct: eodSnapshot.changePct,
        previousClose: eodSnapshot.previousClose,
        asOfDate: eodSnapshot.asOfDate,
        asOfTime: eodSnapshot.asOfTime,
        dataKind: MARKET_INDEX_DATA_KINDS.EOD,
        marketStatus: "Market closed · EOD",
        source: "Official NSE Bhavcopy MCP",
        sourceUrl: this.bhavcopyEndpointUrl,
        disclaimer: DEFAULT_INDEX_DISCLAIMER,
        sparkline,
        sparklineCaption,
        open: eodSnapshot.open,
        high: eodSnapshot.high,
        low: eodSnapshot.low,
        licenseScope: LICENSE_SCOPES.PERSONAL_NON_COMMERCIAL,
        commercialPermitted: false,
        aiTrainingPermitted: false,
        termsUrl: NSE_MCP_TERMS_URL,
      });
    }

    if (cmQuote && cmQuote.asOfDate) {
      const isClosedPriorSession =
        cmQuote.asOfDate < nowIst.isoDate || (cmQuote.minutesOfDay !== null && cmQuote.minutesOfDay >= 15 * 60 + 30);
      return createMarketIndexSnapshot({
        symbol: cmQuote.symbol,
        value: cmQuote.value,
        change: cmQuote.change,
        changePct: cmQuote.changePct,
        previousClose: cmQuote.previousClose,
        asOfDate: cmQuote.asOfDate,
        asOfTime: cmQuote.asOfTime,
        dataKind: isClosedPriorSession
          ? MARKET_INDEX_DATA_KINDS.PREVIOUS_CLOSE
          : MARKET_INDEX_DATA_KINDS.DELAYED_INTRADAY,
        marketStatus: isClosedPriorSession
          ? "Market closed · Previous close"
          : "Market open · Delayed 1–3 min",
        source: "Official NSE CM Market MCP",
        sourceUrl: this.cmMarketEndpointUrl,
        disclaimer: DEFAULT_INDEX_DISCLAIMER,
        sparkline,
        sparklineCaption,
        open: cmQuote.open,
        high: cmQuote.high,
        low: cmQuote.low,
        licenseScope: LICENSE_SCOPES.PERSONAL_NON_COMMERCIAL,
        commercialPermitted: false,
        aiTrainingPermitted: false,
        termsUrl: NSE_MCP_TERMS_URL,
      });
    }

    throw (
      bhavcopyError ||
      new MarketDataProviderError(
        `Unable to retrieve verified "${indexName}" data from Official NSE MCP.`,
        { code: "INDEX_DATA_UNAVAILABLE", providerId: PROVIDER_IDS.NSE_MCP }
      )
    );
  }
}
