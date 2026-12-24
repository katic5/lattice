/**
 * Deterministic Fixture MarketDataProvider for offline development and CI tests.
 *
 * Supplies realistic secondary EOD snapshots for Lattice exemplar NIFTY 500 equities
 * without making network calls. Explicitly marked `commercialPermitted: false` so
 * test fixtures can never leak into a commercial deployment.
 */

import {
  LICENSE_SCOPES,
  PROVIDER_IDS,
  MarketDataProviderError,
  assertCommercialCompliance,
  computeDayChangePct,
  createSecondaryEodQuote,
  isIsoTradeDate,
  normalizeInstrumentRef,
  resolveDeploymentMode,
} from "../port.mjs";

export const DEFAULT_FIXTURE_TRADE_DATE = "2026-12-23";

export const DEFAULT_FIXTURE_QUOTES = Object.freeze([
  {
    isin: "INE117A01022",
    symbol: "ABB",
    closeInr: 7573.0,
    prevCloseInr: 7509.5,
    openInr: 7511.0,
    highInr: 7573.0,
    lowInr: 7465.0,
    volume: 95531,
  },
  {
    isin: "INE073K01018",
    symbol: "SONACOMS",
    closeInr: 978.8,
    prevCloseInr: 965.95,
    openInr: 964.0,
    highInr: 979.0,
    lowInr: 961.9,
    volume: 1068584,
  },
  {
    isin: "INE864I01014",
    symbol: "MTARTECH",
    closeInr: 1742.5,
    prevCloseInr: 1728.0,
    openInr: 1731.0,
    highInr: 1756.0,
    lowInr: 1722.4,
    volume: 184210,
  },
  {
    isin: "INE405E01023",
    symbol: "UNOMINDA",
    closeInr: 1084.2,
    prevCloseInr: 1091.6,
    openInr: 1090.0,
    highInr: 1094.5,
    lowInr: 1078.0,
    volume: 421890,
  },
  {
    isin: "INE067A01029",
    symbol: "CGPOWER",
    closeInr: 746.3,
    prevCloseInr: 738.1,
    openInr: 740.0,
    highInr: 751.2,
    lowInr: 736.5,
    volume: 1924300,
  },
  {
    isin: "INE918Z01012",
    symbol: "KAYNES",
    closeInr: 5820.0,
    prevCloseInr: 5765.0,
    openInr: 5772.0,
    highInr: 5848.0,
    lowInr: 5740.0,
    volume: 142310,
  },
  {
    isin: "INE465A01025",
    symbol: "BHARATFORG",
    closeInr: 1388.4,
    prevCloseInr: 1379.0,
    openInr: 1382.0,
    highInr: 1396.0,
    lowInr: 1374.5,
    volume: 653200,
  },
  {
    isin: "INE003A01024",
    symbol: "SIEMENS",
    closeInr: 6815.0,
    prevCloseInr: 6790.0,
    openInr: 6801.0,
    highInr: 6842.0,
    lowInr: 6772.0,
    volume: 188420,
  },
  {
    isin: "INE671A01010",
    symbol: "HONAUT",
    closeInr: 41250.0,
    prevCloseInr: 41410.0,
    openInr: 41390.0,
    highInr: 41520.0,
    lowInr: 41180.0,
    volume: 4210,
  },
  {
    isin: "INE513A01022",
    symbol: "SCHAEFFLER",
    closeInr: 3640.5,
    prevCloseInr: 3612.0,
    openInr: 3620.0,
    highInr: 3655.0,
    lowInr: 3604.0,
    volume: 74910,
  },
  {
    isin: "INE009A01021",
    symbol: "INFY",
    closeInr: 1894.6,
    prevCloseInr: 1882.2,
    openInr: 1886.0,
    highInr: 1902.0,
    lowInr: 1880.5,
    volume: 5120400,
  },
]);

const METADATA = Object.freeze({
  id: PROVIDER_IDS.FIXTURE,
  displayName: "Lattice Deterministic Offline Fixture Provider",
  licenseScope: LICENSE_SCOPES.INTERNAL_FIXTURE,
  attributionRequired: false,
  attributionText: "Deterministic static fixture quotes (Local development & CI testing only)",
  commercialPermitted: false,
  aiTrainingPermitted: false,
  updateCadence: "EOD_DAILY",
});

export class FixtureMarketDataAdapter {
  /**
   * @param {{
   *   fixtures?: readonly Record<string, any>[],
   *   defaultTradeDate?: string,
   *   deploymentMode?: "personal" | "commercial",
   *   env?: Record<string, string | undefined>
   * }} [options]
   */
  constructor(options = {}) {
    this.metadata = METADATA;
    this.defaultTradeDate = options.defaultTradeDate || DEFAULT_FIXTURE_TRADE_DATE;
    this.explicitDeploymentMode = options.deploymentMode || null;
    this.env = options.env || process.env;
    this.byIsin = new Map();
    this.bySymbol = new Map();

    this.#assertCompliance();

    const sourceList = options.fixtures || DEFAULT_FIXTURE_QUOTES;
    for (const row of sourceList) {
      const normalized = {
        ...row,
        isin: row.isin ? String(row.isin).trim().toUpperCase() : null,
        symbol: String(row.symbol).trim().toUpperCase(),
      };
      if (normalized.isin) {
        this.byIsin.set(normalized.isin, normalized);
      }
      this.bySymbol.set(normalized.symbol, normalized);
    }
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
   * @param {readonly (string | import("../port.d.ts").InstrumentRef)[]} symbolsOrIsins
   * @param {string} [tradeDate]
   */
  async fetchEodQuotes(symbolsOrIsins, tradeDate) {
    this.#assertCompliance();

    if (tradeDate !== undefined && tradeDate !== null && !isIsoTradeDate(tradeDate)) {
      throw new MarketDataProviderError(
        `Invalid tradeDate "${tradeDate}": expected YYYY-MM-DD.`,
        { code: "INVALID_TRADE_DATE", providerId: PROVIDER_IDS.FIXTURE }
      );
    }

    const inputList = Array.isArray(symbolsOrIsins) ? symbolsOrIsins : [];
    const effectiveDate = tradeDate || this.defaultTradeDate;
    const quotes = [];
    const missing = [];
    const seen = new Set();

    for (const rawItem of inputList) {
      const ref = normalizeInstrumentRef(rawItem);
      const record =
        (ref.isin && this.byIsin.get(ref.isin)) ||
        (ref.symbol && this.bySymbol.get(ref.symbol)) ||
        null;

      if (!record) {
        missing.push(ref.raw);
        continue;
      }

      const key = record.isin || record.symbol;
      if (seen.has(key)) continue;
      seen.add(key);

      quotes.push(
        createSecondaryEodQuote({
          isin: record.isin,
          symbol: record.symbol,
          closeInr: record.closeInr,
          prevCloseInr: record.prevCloseInr ?? null,
          openInr: record.openInr ?? null,
          highInr: record.highInr ?? null,
          lowInr: record.lowInr ?? null,
          volume: record.volume ?? null,
          dayChangePct:
            record.dayChangePct ??
            computeDayChangePct(record.closeInr, record.prevCloseInr ?? null),
          tradeDate: record.tradeDate || effectiveDate,
          sourceName: PROVIDER_IDS.FIXTURE,
          commercialPermitted: false,
          pricesAdjusted: Boolean(record.pricesAdjusted),
          corporateActionNotice: record.corporateActionNotice ?? null,
          fetchedAtIso: "2026-12-23T13:15:00.000Z",
        })
      );
    }

    return Object.freeze({
      quotes: Object.freeze(quotes),
      missing: Object.freeze(missing),
      warnings: Object.freeze([]),
      tradeDate: quotes.length > 0 ? quotes[0].tradeDate : effectiveDate,
      providerMetadata: this.metadata,
    });
  }

  async healthCheck() {
    this.#assertCompliance();
    return Object.freeze({
      ok: true,
      providerId: PROVIDER_IDS.FIXTURE,
      latencyMs: 0,
      latestAvailableDate: this.defaultTradeDate,
      details: Object.freeze({
        fixtureCount: this.bySymbol.size,
      }),
    });
  }
}
