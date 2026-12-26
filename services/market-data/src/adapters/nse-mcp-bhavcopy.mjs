/**
 * Official NSE Bhavcopy MCP Adapter (`https://mcp.nseindia.in/bhavcopy/cm/mcp`).
 *
 * Verified protocol details (nse-bhavcopy-redis-mcp v1.0.0):
 * - Open, no-auth stateless MCP Streamable HTTP (`protocolVersion: "2025-03-26"`).
 * - `get_bulk_quote({ symbols })`: up to 50 NSE symbols per call; returns JSON string inside
 *   `result.content[0].text` with snake_case fields (`close`, `prev_close`, `pct_change`, `date`).
 * - `get_cache_status({})`: read-only health check returning JSON string with `cache_to`,
 *   `total_symbols`, `total_records`.
 * - `get_ltp_by_date({ symbol, date })`: returns a bare numeric string (e.g. "7573.0"), NOT JSON.
 * - `get_corporate_actions({ symbol, fromDate, toDate })`: returns JSON string with camelCase
 *   `actions[].{exDate, actionType, purpose, adjustmentFactor}` for unadjusted price checks.
 * - `force_gc` is strictly blocked (non-read-only server admin tool).
 *
 * Legal & licensing boundaries (NSE Terms of Use, updated 15/12/2026):
 * - Personal / informational / educational non-commercial use ONLY (`commercialPermitted: false`).
 * - AI/ML model training or fine-tuning on NSE MCP data is strictly prohibited (`aiTrainingPermitted: false`).
 * - Throws `CommercialLicenseRequiredError` in commercial deployment mode.
 */

import {
  LICENSE_SCOPES,
  PROVIDER_IDS,
  MarketDataProviderError,
  assertCommercialCompliance,
  computeDayChangePct,
  createSecondaryEodQuote,
  createSymbolResolver,
  isIsoTradeDate,
  normalizeInstrumentRef,
  resolveDeploymentMode,
} from "../port.mjs";

export const DEFAULT_NSE_MCP_ENDPOINT = "https://mcp.nseindia.in/bhavcopy/cm/mcp";
export const MCP_PROTOCOL_VERSION = "2025-03-26";
export const MAX_BULK_QUOTE_BATCH_SIZE = 50;

const ALLOWED_READ_ONLY_TOOLS = Object.freeze(
  new Set([
    "get_bulk_quote",
    "get_cache_status",
    "get_ltp_by_date",
    "get_corporate_actions",
    "get_index_snapshot",
    "get_index_history",
    "get_index_performance",
  ])
);

const RETRYABLE_HTTP_STATUSES = new Set([429, 502, 503, 504]);

const METADATA = Object.freeze({
  id: PROVIDER_IDS.NSE_MCP,
  displayName: "NSE Official Bhavcopy MCP",
  licenseScope: LICENSE_SCOPES.PERSONAL_NON_COMMERCIAL,
  attributionRequired: true,
  attributionText:
    "NSE EOD Bhavcopy via Official NSE MCP (Personal / Non-Commercial Educational Use Only; No AI/ML Training)",
  commercialPermitted: false,
  aiTrainingPermitted: false,
  updateCadence: "EOD_DAILY",
  maxBatchSize: MAX_BULK_QUOTE_BATCH_SIZE,
});

function defaultSleep(ms) {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function chunkArray(items, chunkSize) {
  const chunks = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    chunks.push(items.slice(i, i + chunkSize));
  }
  return chunks;
}

/**
 * Parses either a direct application/json RPC payload or a text/event-stream SSE response.
 *
 * @param {Response} response
 * @param {number} expectedId
 */
async function parseMcpRpcResponse(response, expectedId) {
  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  const bodyText = await response.text();

  if (contentType.includes("text/event-stream")) {
    const messages = [];
    let currentDataLines = [];

    const flushEvent = () => {
      if (currentDataLines.length === 0) return;
      const joined = currentDataLines.join("\n").trim();
      currentDataLines = [];
      if (!joined || joined === "[DONE]") return;
      try {
        messages.push(JSON.parse(joined));
      } catch {
        // Ignore non-JSON SSE commentary frames.
      }
    };

    for (const line of bodyText.split(/\r?\n/)) {
      if (line.startsWith("data:")) {
        currentDataLines.push(line.slice(5).trimStart());
      } else if (line.trim() === "") {
        flushEvent();
      }
    }
    flushEvent();

    const matched =
      messages.find((msg) => msg && msg.id === expectedId) ||
      messages.find((msg) => msg && ("result" in msg || "error" in msg));

    if (!matched) {
      throw new MarketDataProviderError(
        "NSE MCP SSE response contained no JSON-RPC payload.",
        {
          code: "INVALID_MCP_SSE_PAYLOAD",
          providerId: PROVIDER_IDS.NSE_MCP,
          httpStatus: response.status,
        }
      );
    }
    return matched;
  }

  try {
    return JSON.parse(bodyText);
  } catch (err) {
    throw new MarketDataProviderError(
      `NSE MCP returned non-JSON response body (HTTP ${response.status}).`,
      {
        code: "INVALID_MCP_JSON_PAYLOAD",
        providerId: PROVIDER_IDS.NSE_MCP,
        httpStatus: response.status,
        cause: err,
      }
    );
  }
}

function extractTextContent(toolResult, toolName) {
  if (!toolResult || typeof toolResult !== "object") {
    throw new MarketDataProviderError(`MCP tool "${toolName}" returned an empty result.`, {
      code: "EMPTY_MCP_TOOL_RESULT",
      providerId: PROVIDER_IDS.NSE_MCP,
    });
  }

  const textBlock = Array.isArray(toolResult.content)
    ? toolResult.content.find((item) => item && item.type === "text" && typeof item.text === "string")
    : null;
  const text = textBlock ? textBlock.text : "";

  if (toolResult.isError === true) {
    throw new MarketDataProviderError(
      `NSE MCP tool "${toolName}" reported an error: ${text || "unknown tool error"}`,
      {
        code: "MCP_TOOL_ERROR",
        providerId: PROVIDER_IDS.NSE_MCP,
      }
    );
  }

  return text;
}

export class NseMcpBhavcopyAdapter {
  /**
   * @param {{
   *   endpointUrl?: string,
   *   deploymentMode?: "personal" | "commercial",
   *   env?: Record<string, string | undefined>,
   *   fetchImpl?: typeof fetch,
   *   sleepImpl?: (ms: number) => Promise<void>,
   *   symbolResolver?: import("../port.d.ts").SymbolResolver,
   *   cache?: {
   *     getQuotesForDate?: Function,
   *     upsertQuotes?: Function,
   *     getLatestTradeDate?: Function
   *   } | null,
   *   requestDelayMs?: number,
   *   maxRetries?: number,
   *   retryBaseDelayMs?: number,
   *   timeoutMs?: number,
   *   enableCorporateActionCheck?: boolean,
   *   corporateActionThresholdPct?: number,
   *   allowSpotDateFallback?: boolean,
   *   clientName?: string,
   *   clientVersion?: string
   * }} [options]
   */
  constructor(options = {}) {
    this.metadata = METADATA;
    this.endpointUrl = options.endpointUrl || DEFAULT_NSE_MCP_ENDPOINT;
    this.explicitDeploymentMode = options.deploymentMode || null;
    this.env = options.env || process.env;
    this.fetchImpl = options.fetchImpl || globalThis.fetch;
    this.sleepImpl = options.sleepImpl || defaultSleep;
    this.symbolResolver = options.symbolResolver || createSymbolResolver([]);
    this.cache = options.cache || null;
    this.requestDelayMs = options.requestDelayMs ?? 1000;
    this.maxRetries = options.maxRetries ?? 2;
    this.retryBaseDelayMs = options.retryBaseDelayMs ?? 250;
    this.timeoutMs = options.timeoutMs ?? 15000;
    this.enableCorporateActionCheck = options.enableCorporateActionCheck ?? true;
    this.corporateActionThresholdPct = options.corporateActionThresholdPct ?? 15;
    this.allowSpotDateFallback = options.allowSpotDateFallback ?? false;
    this.clientName = options.clientName || "lattice-personal-eod";
    this.clientVersion = options.clientVersion || "0.1.0";

    this._rpcId = 0;
    this._initialized = false;
    this._sessionId = null;
    this._serverInfo = null;
    this._lastRequestAtMs = 0;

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

  async #waitForPoliteCadence() {
    if (this.requestDelayMs <= 0 || this._lastRequestAtMs === 0) return;
    const elapsed = Date.now() - this._lastRequestAtMs;
    const remaining = this.requestDelayMs - elapsed;
    if (remaining > 0) {
      await this.sleepImpl(remaining);
    }
  }

  /**
   * Sends a single MCP Streamable HTTP JSON-RPC 2.0 POST with bounded retries
   * and immediate fail-fast on HTTP 403.
   *
   * @param {string} method
   * @param {Record<string, unknown>} [params]
   */
  async #rpc(method, params = {}) {
    this.#assertCompliance();

    if (typeof this.fetchImpl !== "function") {
      throw new MarketDataProviderError("No fetch implementation available for NSE MCP.", {
        code: "FETCH_UNAVAILABLE",
        providerId: PROVIDER_IDS.NSE_MCP,
      });
    }

    const id = ++this._rpcId;
    const payload = {
      jsonrpc: "2.0",
      id,
      method,
      params,
    };

    let attempt = 0;
    while (true) {
      await this.#waitForPoliteCadence();
      this._lastRequestAtMs = Date.now();

      const headers = {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "User-Agent": `${this.clientName}/${this.clientVersion}`,
      };
      if (this._sessionId) {
        headers["Mcp-Session-Id"] = this._sessionId;
      }

      let response;
      try {
        response = await this.fetchImpl(this.endpointUrl, {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(this.timeoutMs),
        });
      } catch (err) {
        if (attempt < this.maxRetries) {
          attempt += 1;
          await this.sleepImpl(this.retryBaseDelayMs * 2 ** (attempt - 1));
          continue;
        }
        throw new MarketDataProviderError(
          `NSE MCP network request failed for "${method}": ${err?.message || String(err)}`,
          {
            code: "NSE_MCP_NETWORK_ERROR",
            providerId: PROVIDER_IDS.NSE_MCP,
            retryable: true,
            cause: err,
          }
        );
      }

      const returnedSessionId = response.headers?.get?.("mcp-session-id");
      if (returnedSessionId) {
        this._sessionId = returnedSessionId;
      }

      // Immediately abort on HTTP 403 to respect Akamai WAF / edge policy (zero retries).
      if (response.status === 403) {
        throw new MarketDataProviderError(
          "NSE MCP returned HTTP 403 Forbidden. Aborting immediately without retry; fall back to local cache or UDiFF CSV.",
          {
            code: "NSE_MCP_FORBIDDEN",
            providerId: PROVIDER_IDS.NSE_MCP,
            httpStatus: 403,
            retryable: false,
          }
        );
      }

      if (RETRYABLE_HTTP_STATUSES.has(response.status)) {
        if (attempt < this.maxRetries) {
          attempt += 1;
          await this.sleepImpl(this.retryBaseDelayMs * 2 ** (attempt - 1));
          continue;
        }
        throw new MarketDataProviderError(
          `NSE MCP returned retryable HTTP ${response.status} after ${attempt + 1} attempts.`,
          {
            code: "NSE_MCP_HTTP_RETRY_EXHAUSTED",
            providerId: PROVIDER_IDS.NSE_MCP,
            httpStatus: response.status,
            retryable: true,
          }
        );
      }

      if (!response.ok) {
        throw new MarketDataProviderError(
          `NSE MCP returned unexpected HTTP ${response.status}.`,
          {
            code: "NSE_MCP_HTTP_ERROR",
            providerId: PROVIDER_IDS.NSE_MCP,
            httpStatus: response.status,
            retryable: false,
          }
        );
      }

      const rpcBody = await parseMcpRpcResponse(response, id);
      if (rpcBody.error) {
        throw new MarketDataProviderError(
          `NSE MCP JSON-RPC error (${rpcBody.error.code}): ${rpcBody.error.message}`,
          {
            code: "MCP_RPC_ERROR",
            providerId: PROVIDER_IDS.NSE_MCP,
            httpStatus: response.status,
          }
        );
      }

      return rpcBody.result;
    }
  }

  /**
   * Performs the lazy MCP `initialize` handshake once per adapter instance.
   */
  async initialize() {
    this.#assertCompliance();
    if (this._initialized) {
      return {
        protocolVersion: MCP_PROTOCOL_VERSION,
        serverInfo: this._serverInfo,
        sessionId: this._sessionId,
      };
    }

    const result = await this.#rpc("initialize", {
      protocolVersion: MCP_PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: {
        name: this.clientName,
        version: this.clientVersion,
      },
    });

    this._initialized = true;
    this._serverInfo = result?.serverInfo ?? null;
    return result;
  }

  /**
   * Lists tools advertised by the MCP server (`tools/list`).
   */
  async listTools() {
    this.#assertCompliance();
    await this.initialize();
    const result = await this.#rpc("tools/list", {});
    return Array.isArray(result?.tools) ? result.tools : [];
  }

  /**
   * Invokes an explicitly allowlisted read-only NSE MCP tool.
   * Forbids mutating admin tools such as `force_gc`.
   *
   * @param {string} toolName
   * @param {Record<string, unknown>} [args]
   */
  async callTool(toolName, args = {}) {
    this.#assertCompliance();

    if (!ALLOWED_READ_ONLY_TOOLS.has(toolName)) {
      throw new MarketDataProviderError(
        `MCP tool "${toolName}" is not in Lattice's read-only allowlist (mutating tools such as "force_gc" are strictly forbidden).`,
        {
          code: "FORBIDDEN_MCP_TOOL",
          providerId: PROVIDER_IDS.NSE_MCP,
        }
      );
    }

    await this.initialize();
    const result = await this.#rpc("tools/call", {
      name: toolName,
      arguments: args,
    });
    return extractTextContent(result, toolName);
  }

  /**
   * Queries `get_corporate_actions` for an ex-date match on unadjusted price moves.
   *
   * @param {string} symbol
   * @param {string} tradeDate
   */
  async #lookupCorporateActionOnDate(symbol, tradeDate) {
    try {
      const text = await this.callTool("get_corporate_actions", {
        symbol,
        fromDate: tradeDate,
        toDate: tradeDate,
      });
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== "object" || parsed.error) {
        return {
          notice: null,
          warning: `Corporate action check failed for ${symbol} on ${tradeDate}: ${parsed?.error || "unparseable payload"}.`,
        };
      }
      const actions = Array.isArray(parsed.actions) ? parsed.actions : [];
      const matching = actions.filter((action) => action && action.exDate === tradeDate);
      if (matching.length === 0) {
        return { notice: null, warning: null };
      }

      const normalizedTypes = matching.map((action) => {
        const rawType = String(action.actionType || "OTHER").toUpperCase();
        const purpose = String(action.purpose || "");
        const isDemerger =
          rawType === "DEMERGER" ||
          (rawType === "OTHER" &&
            /\b(demerger|spin[\s-]?off|scheme of arrangement)\b/i.test(purpose));
        return isDemerger ? "DEMERGER" : rawType;
      });

      const typeSet = new Set(normalizedTypes);
      let actionType = normalizedTypes[0];
      if (typeSet.has("DEMERGER")) {
        actionType = "DEMERGER";
      } else if (typeSet.has("SPLIT") && typeSet.has("BONUS")) {
        actionType = "SPLIT_AND_BONUS";
      } else if (typeSet.has("SPLIT")) {
        actionType = "SPLIT";
      } else if (typeSet.has("BONUS")) {
        actionType = "BONUS";
      }

      const combinedFactor = matching.reduce((acc, action) => {
        const f = Number(action.adjustmentFactor);
        return Number.isFinite(f) && f > 0 ? acc * f : acc;
      }, 1);

      const combinedPurpose = matching
        .map((action) => String(action.purpose || "").trim())
        .filter(Boolean)
        .join(" + ");

      return {
        notice: {
          exDate: tradeDate,
          actionType,
          purpose: combinedPurpose,
          adjustmentFactor: Number(combinedFactor.toFixed(6)),
        },
        warning: null,
      };
    } catch (err) {
      return {
        notice: null,
        warning: `Corporate action lookup error for ${symbol} on ${tradeDate}: ${err?.message || String(err)}`,
      };
    }
  }

  /**
   * Fetches a single symbol's historical close via `get_ltp_by_date` (returns a bare float string).
   *
   * @param {string} symbol
   * @param {string | null} isin
   * @param {string} tradeDate
   */
  async #fetchSpotLtpByDate(symbol, isin, tradeDate) {
    const rawText = await this.callTool("get_ltp_by_date", {
      symbol,
      date: tradeDate,
    });
    const parsedPrice = Number.parseFloat(rawText.trim());
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return null;
    }

    return createSecondaryEodQuote({
      isin,
      symbol,
      closeInr: parsedPrice,
      prevCloseInr: null,
      dayChangePct: null,
      tradeDate,
      sourceName: PROVIDER_IDS.NSE_MCP,
      commercialPermitted: false,
      pricesAdjusted: false,
    });
  }

  /**
   * Fetches EOD quotes via `get_bulk_quote` (batched in groups of <=50 NSE symbols),
   * serving from local EOD cache first when `tradeDate` is already cached.
   *
   * @param {readonly (string | import("../port.d.ts").InstrumentRef)[]} symbolsOrIsins
   * @param {string} [tradeDate]
   */
  async fetchEodQuotes(symbolsOrIsins, tradeDate) {
    this.#assertCompliance();

    if (tradeDate !== undefined && tradeDate !== null && !isIsoTradeDate(tradeDate)) {
      throw new MarketDataProviderError(
        `Invalid tradeDate "${tradeDate}": expected YYYY-MM-DD.`,
        { code: "INVALID_TRADE_DATE", providerId: PROVIDER_IDS.NSE_MCP }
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

    const warnings = [];
    const missing = [];
    const quotesBySymbol = new Map();
    const resolvedRequests = [];
    const seenSymbols = new Set();

    for (const rawItem of inputList) {
      const ref = normalizeInstrumentRef(rawItem);
      const symbol = ref.symbol || (ref.isin ? this.symbolResolver.symbolForIsin(ref.isin) : null);
      const isin = ref.isin || (symbol ? this.symbolResolver.isinForSymbol(symbol) : null);

      if (!symbol) {
        missing.push(ref.raw);
        warnings.push(
          `Could not resolve ISIN "${ref.raw}" to an NSE symbol; load ind_nifty500list.csv into SymbolResolver or use bhavcopy-csv.`
        );
        continue;
      }

      if (!seenSymbols.has(symbol)) {
        seenSymbols.add(symbol);
        resolvedRequests.push({ raw: ref.raw, symbol, isin });
      }
    }

    // Check local EOD cache first to avoid duplicate upstream fetches for the same tradeDate.
    const uncachedRequests = [];
    if (this.cache && typeof this.cache.getQuotesForDate === "function" && tradeDate) {
      const lookupKeys = resolvedRequests.map((req) => req.isin || req.symbol);
      const cachedMap = this.cache.getQuotesForDate(lookupKeys, tradeDate);

      for (const req of resolvedRequests) {
        const cachedQuote = cachedMap.get(req.isin) || cachedMap.get(req.symbol);
        if (cachedQuote) {
          quotesBySymbol.set(req.symbol, cachedQuote);
        } else {
          uncachedRequests.push(req);
        }
      }
    } else {
      uncachedRequests.push(...resolvedRequests);
    }

    const newlyFetchedQuotes = [];
    const uncachedSymbols = uncachedRequests.map((req) => req.symbol);
    const reqBySymbol = new Map(uncachedRequests.map((req) => [req.symbol, req]));

    if (uncachedSymbols.length > 0) {
      const batches = chunkArray(uncachedSymbols, MAX_BULK_QUOTE_BATCH_SIZE);

      for (const batchSymbols of batches) {
        const rawText = await this.callTool("get_bulk_quote", { symbols: batchSymbols });
        let parsed;
        try {
          parsed = JSON.parse(rawText);
        } catch (err) {
          throw new MarketDataProviderError(
            "NSE MCP get_bulk_quote returned invalid JSON payload.",
            {
              code: "INVALID_BULK_QUOTE_PAYLOAD",
              providerId: PROVIDER_IDS.NSE_MCP,
              cause: err,
            }
          );
        }

        const rawQuotes = Array.isArray(parsed?.quotes) ? parsed.quotes : [];
        const returnedSymbols = new Set();

        for (const item of rawQuotes) {
          const symbol = typeof item?.symbol === "string" ? item.symbol.trim().toUpperCase() : "";
          if (!symbol) continue;
          returnedSymbols.add(symbol);

          const req = reqBySymbol.get(symbol);
          const quoteDate = typeof item.date === "string" ? item.date.trim() : "";

          // Handle explicit historical date mismatch when requested date != latest bulk date.
          if (tradeDate && quoteDate && quoteDate !== tradeDate) {
            if (this.allowSpotDateFallback && uncachedSymbols.length <= 5) {
              const spotQuote = await this.#fetchSpotLtpByDate(
                symbol,
                req?.isin ?? null,
                tradeDate
              );
              if (spotQuote) {
                quotesBySymbol.set(symbol, spotQuote);
                newlyFetchedQuotes.push(spotQuote);
                warnings.push(
                  `Used get_ltp_by_date spot fallback for ${symbol} on ${tradeDate} (close price only; prevCloseInr unavailable).`
                );
                continue;
              }
            }
            warnings.push(
              `NSE MCP get_bulk_quote serves latest EOD (${quoteDate}), not requested tradeDate (${tradeDate}); use bhavcopy-csv for historical multi-stock backfill.`
            );
          }

          const closeInr = Number(item.close);
          const prevCloseInr =
            item.prev_close === null || item.prev_close === undefined
              ? null
              : Number(item.prev_close);
          let dayChangePct =
            item.pct_change !== null &&
            item.pct_change !== undefined &&
            Number.isFinite(Number(item.pct_change))
              ? Number(Number(item.pct_change).toFixed(2))
              : computeDayChangePct(closeInr, prevCloseInr);

          let corporateActionNotice = null;
          if (
            this.enableCorporateActionCheck &&
            dayChangePct !== null &&
            Math.abs(dayChangePct) > this.corporateActionThresholdPct &&
            isIsoTradeDate(quoteDate)
          ) {
            const caResult = await this.#lookupCorporateActionOnDate(symbol, quoteDate);
            if (caResult.warning) {
              warnings.push(caResult.warning);
            }
            if (caResult.notice) {
              corporateActionNotice = caResult.notice;
              if (caResult.notice.actionType === "DEMERGER") {
                dayChangePct = null;
                warnings.push(
                  `Suppressed raw dayChangePct for ${symbol} on ${quoteDate}: Ex-Demerger price discovery session (${caResult.notice.purpose}).`
                );
              } else if (
                caResult.notice.actionType === "SPLIT" ||
                caResult.notice.actionType === "BONUS" ||
                caResult.notice.actionType === "SPLIT_AND_BONUS"
              ) {
                if (
                  prevCloseInr !== null &&
                  prevCloseInr > 0 &&
                  caResult.notice.adjustmentFactor > 0 &&
                  caResult.notice.adjustmentFactor !== 1
                ) {
                  const adjustedPrevClose = prevCloseInr * caResult.notice.adjustmentFactor;
                  dayChangePct = computeDayChangePct(closeInr, adjustedPrevClose);
                  warnings.push(
                    `Adjusted dayChangePct for ${symbol} on ${quoteDate} using NSE ${caResult.notice.actionType} factor ${caResult.notice.adjustmentFactor} (${caResult.notice.purpose}); raw Bhavcopy prices retained.`
                  );
                } else {
                  warnings.push(
                    `Unadjusted ${caResult.notice.actionType} detected for ${symbol} on ${quoteDate} (adjustmentFactor=${caResult.notice.adjustmentFactor}; raw Bhavcopy prices retained).`
                  );
                }
              }
            }
          }

          const dto = createSecondaryEodQuote({
            isin: req?.isin ?? this.symbolResolver.isinForSymbol(symbol),
            symbol,
            closeInr,
            prevCloseInr,
            openInr: item.open,
            highInr: item.high,
            lowInr: item.low,
            volume: item.volume,
            dayChangePct,
            tradeDate: quoteDate || tradeDate,
            sourceName: PROVIDER_IDS.NSE_MCP,
            commercialPermitted: false,
            pricesAdjusted: false,
            corporateActionNotice,
          });

          quotesBySymbol.set(symbol, dto);
          newlyFetchedQuotes.push(dto);
        }

        for (const requestedSymbol of batchSymbols) {
          if (!returnedSymbols.has(requestedSymbol)) {
            const req = reqBySymbol.get(requestedSymbol);
            missing.push(req?.raw || requestedSymbol);
          }
        }
      }

      if (
        this.cache &&
        typeof this.cache.upsertQuotes === "function" &&
        newlyFetchedQuotes.length > 0
      ) {
        this.cache.upsertQuotes(newlyFetchedQuotes);
      }
    }

    const orderedQuotes = [];
    for (const req of resolvedRequests) {
      const quote = quotesBySymbol.get(req.symbol);
      if (quote) {
        orderedQuotes.push(quote);
      }
    }

    const effectiveTradeDate =
      orderedQuotes.length > 0 ? orderedQuotes[0].tradeDate : tradeDate ?? null;

    return Object.freeze({
      quotes: Object.freeze(orderedQuotes),
      missing: Object.freeze(missing),
      warnings: Object.freeze(warnings),
      tradeDate: effectiveTradeDate,
      providerMetadata: this.metadata,
    });
  }

  /**
   * Fetches an authoritative EOD index snapshot (e.g. "Nifty 50") via `get_index_snapshot`.
   *
   * @param {string} [indexName]
   * @param {{ tradeDate?: string }} [options]
   */
  async fetchIndexSnapshot(indexName = "Nifty 50", options = {}) {
    this.#assertCompliance();

    const tradeDate = options.tradeDate;
    if (tradeDate !== undefined && tradeDate !== null && tradeDate !== "today" && !isIsoTradeDate(tradeDate)) {
      throw new MarketDataProviderError(
        `Invalid tradeDate "${tradeDate}": expected YYYY-MM-DD or "today".`,
        { code: "INVALID_TRADE_DATE", providerId: PROVIDER_IDS.NSE_MCP }
      );
    }

    const queryName = String(indexName || "Nifty 50").trim();
    const rawText = await this.callTool("get_index_snapshot", {
      date: tradeDate || "today",
      filter: queryName.toLowerCase(),
    });

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (err) {
      throw new MarketDataProviderError(
        "NSE MCP get_index_snapshot returned invalid JSON payload.",
        {
          code: "INVALID_INDEX_SNAPSHOT_PAYLOAD",
          providerId: PROVIDER_IDS.NSE_MCP,
          cause: err,
        }
      );
    }

    const indices = Array.isArray(parsed?.indices) ? parsed.indices : [];
    const targetLower = queryName.toLowerCase();
    const matched =
      indices.find(
        (item) => typeof item?.indexName === "string" && item.indexName.trim().toLowerCase() === targetLower
      ) || null;

    if (!matched) {
      throw new MarketDataProviderError(
        `NSE MCP get_index_snapshot did not return an exact match for index "${queryName}".`,
        { code: "INDEX_NOT_FOUND", providerId: PROVIDER_IDS.NSE_MCP }
      );
    }

    const close = Number(matched.close);
    const pointsChange = Number(matched.pointsChange);
    const pctChange = Number(matched.pctChange);
    const effectiveDate =
      typeof matched.date === "string" && isIsoTradeDate(matched.date.trim())
        ? matched.date.trim()
        : typeof parsed?.date === "string" && isIsoTradeDate(parsed.date.trim())
          ? parsed.date.trim()
          : "";

    if (
      !Number.isFinite(close) ||
      close <= 0 ||
      !Number.isFinite(pointsChange) ||
      !Number.isFinite(pctChange) ||
      !isIsoTradeDate(effectiveDate)
    ) {
      throw new MarketDataProviderError(
        `NSE MCP get_index_snapshot returned invalid numeric or date fields for "${queryName}".`,
        { code: "INVALID_INDEX_SNAPSHOT_FIELDS", providerId: PROVIDER_IDS.NSE_MCP }
      );
    }

    const previousClose = Number((close - pointsChange).toFixed(2));
    const optionalNum = (val) => {
      if (val === null || val === undefined || val === "") return null;
      const n = Number(val);
      return Number.isFinite(n) ? Number(n.toFixed(2)) : null;
    };

    return Object.freeze({
      symbol: String(matched.indexName).trim().toUpperCase(),
      value: Number(close.toFixed(2)),
      change: Number(pointsChange.toFixed(2)),
      changePct: Number(pctChange.toFixed(2)),
      previousClose,
      open: optionalNum(matched.open),
      high: optionalNum(matched.high),
      low: optionalNum(matched.low),
      pe: optionalNum(matched.pe),
      pb: optionalNum(matched.pb),
      divYield: optionalNum(matched.divYield),
      asOfDate: effectiveDate,
      asOfTime: "15:30 IST",
      sourceName: PROVIDER_IDS.NSE_MCP,
      commercialPermitted: false,
      aiTrainingPermitted: false,
    });
  }

  /**
   * Fetches daily EOD historical closes for an NSE index via `get_index_history`.
   *
   * @param {string} [indexName]
   * @param {{ months?: number, endDate?: string }} [options]
   */
  async fetchIndexHistory(indexName = "Nifty 50", options = {}) {
    this.#assertCompliance();

    const months = Number.isInteger(options.months) ? Math.max(1, Math.min(12, options.months)) : 1;
    const endDate = options.endDate || "today";
    if (endDate !== "today" && !isIsoTradeDate(endDate)) {
      throw new MarketDataProviderError(
        `Invalid endDate "${endDate}": expected YYYY-MM-DD or "today".`,
        { code: "INVALID_TRADE_DATE", providerId: PROVIDER_IDS.NSE_MCP }
      );
    }

    const rawText = await this.callTool("get_index_history", {
      indexName: String(indexName || "Nifty 50").trim(),
      months,
      endDate,
    });

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (err) {
      throw new MarketDataProviderError(
        "NSE MCP get_index_history returned invalid JSON payload.",
        {
          code: "INVALID_INDEX_HISTORY_PAYLOAD",
          providerId: PROVIDER_IDS.NSE_MCP,
          cause: err,
        }
      );
    }

    const rows = Array.isArray(parsed?.data) ? parsed.data : [];
    return Object.freeze({
      index: String(parsed?.index || indexName),
      fromDate: typeof parsed?.from_date === "string" ? parsed.from_date : null,
      toDate: typeof parsed?.to_date === "string" ? parsed.to_date : null,
      tradingDays: Number(parsed?.trading_days ?? rows.length),
      data: Object.freeze(rows),
    });
  }

  /**
   * Read-only health check calling `get_cache_status` on the NSE MCP endpoint.
   */
  async healthCheck() {
    this.#assertCompliance();
    const startMs = Date.now();

    try {
      const text = await this.callTool("get_cache_status", {});
      const parsed = JSON.parse(text);
      const latencyMs = Date.now() - startMs;

      return Object.freeze({
        ok: true,
        providerId: PROVIDER_IDS.NSE_MCP,
        latencyMs,
        latestAvailableDate: typeof parsed?.cache_to === "string" ? parsed.cache_to : null,
        details: Object.freeze({
          totalSymbols: parsed?.total_symbols ?? null,
          totalRecords: parsed?.total_records ?? null,
          cacheFrom: parsed?.cache_from ?? null,
          cacheTo: parsed?.cache_to ?? null,
          retentionYears: parsed?.retention_years ?? null,
          serverInfo: this._serverInfo,
        }),
      });
    } catch (err) {
      return Object.freeze({
        ok: false,
        providerId: PROVIDER_IDS.NSE_MCP,
        latencyMs: Date.now() - startMs,
        latestAvailableDate: null,
        error: err?.message || String(err),
      });
    }
  }
}
