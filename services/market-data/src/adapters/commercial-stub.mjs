/**
 * Documented Drop-In Stub for Licensed Commercial EOD Market Data Feeds.
 *
 * Pre-Commercial Migration Checklist:
 * 1. Obtain written EOD redistribution rights from NSE Data & Analytics Ltd.
 *    (formerly DotEx) or an authorized Indian commercial market-data vendor.
 * 2. Set `LATTICE_DEPLOYMENT_MODE=commercial` (automatically blocking nse-mcp,
 *    bhavcopy-csv, and fixture adapters).
 * 3. Set `LATTICE_MARKET_DATA_PROVIDER=commercial`,
 *    `LATTICE_COMMERCIAL_LICENSE_KEY=<key>`, and
 *    `LATTICE_COMMERCIAL_VENDOR_ENDPOINT=<https://vendor.example/eod>`.
 * 4. Implement or inject the vendor HTTP mapper (`vendorFetcher`) without modifying
 *    any downstream Lattice storage, classification, or PWA code.
 */

import {
  LICENSE_SCOPES,
  PROVIDER_IDS,
  CommercialProviderNotConfiguredError,
  MarketDataProviderError,
  computeDayChangePct,
  createSecondaryEodQuote,
  isIsoTradeDate,
  normalizeInstrumentRef,
} from "../port.mjs";

const METADATA = Object.freeze({
  id: PROVIDER_IDS.COMMERCIAL,
  displayName: "Licensed Commercial EOD Feed (Drop-In Stub)",
  licenseScope: LICENSE_SCOPES.LICENSED_COMMERCIAL,
  attributionRequired: true,
  attributionText:
    "Licensed EOD Market Data Feed (NSE Data & Analytics Ltd. / Authorized Commercial Vendor)",
  commercialPermitted: true,
  aiTrainingPermitted: false,
  updateCadence: "EOD_DAILY",
});

export class LicensedCommercialProviderAdapter {
  /**
   * @param {{
   *   licenseKey?: string,
   *   endpointUrl?: string,
   *   vendorName?: string,
   *   vendorFetcher?: (
   *     refs: readonly import("../port.d.ts").NormalizedInstrumentRef[],
   *     tradeDate: string | undefined,
   *     config: { licenseKey: string, endpointUrl: string, vendorName: string }
   *   ) => Promise<{ quotes: readonly Record<string, any>[], missing?: readonly string[], warnings?: readonly string[] }>,
   *   env?: Record<string, string | undefined>
   * }} [options]
   */
  constructor(options = {}) {
    const env = options.env || process.env;
    this.licenseKey = options.licenseKey ?? env?.LATTICE_COMMERCIAL_LICENSE_KEY ?? "";
    this.endpointUrl = options.endpointUrl ?? env?.LATTICE_COMMERCIAL_VENDOR_ENDPOINT ?? "";
    this.vendorName =
      options.vendorName ?? env?.LATTICE_COMMERCIAL_VENDOR_NAME ?? "licensed-commercial-vendor";
    this.vendorFetcher = options.vendorFetcher ?? null;

    this.metadata = Object.freeze({
      ...METADATA,
      displayName: options.vendorName
        ? `Licensed Commercial EOD Feed (${options.vendorName})`
        : METADATA.displayName,
    });
  }

  getProviderMetadata() {
    return this.metadata;
  }

  #getMissingConfigKeys() {
    const missing = [];
    if (!this.licenseKey || !this.licenseKey.trim()) {
      missing.push("LATTICE_COMMERCIAL_LICENSE_KEY");
    }
    if (!this.endpointUrl || !this.endpointUrl.trim()) {
      missing.push("LATTICE_COMMERCIAL_VENDOR_ENDPOINT");
    }
    return missing;
  }

  /**
   * Fetches EOD quotes through the configured licensed vendor mapper.
   * Throws CommercialProviderNotConfiguredError until commercial credentials and
   * vendor endpoint integration are explicitly wired.
   *
   * @param {readonly (string | import("../port.d.ts").InstrumentRef)[]} symbolsOrIsins
   * @param {string} [tradeDate]
   */
  async fetchEodQuotes(symbolsOrIsins, tradeDate) {
    if (tradeDate !== undefined && tradeDate !== null && !isIsoTradeDate(tradeDate)) {
      throw new MarketDataProviderError(
        `Invalid tradeDate "${tradeDate}": expected YYYY-MM-DD.`,
        { code: "INVALID_TRADE_DATE", providerId: PROVIDER_IDS.COMMERCIAL }
      );
    }

    const missingKeys = this.#getMissingConfigKeys();
    if (missingKeys.length > 0) {
      throw new CommercialProviderNotConfiguredError(missingKeys);
    }

    if (typeof this.vendorFetcher !== "function") {
      throw new CommercialProviderNotConfiguredError(
        ["vendorFetcher"],
        `Commercial credentials are set for "${this.vendorName}" (${this.endpointUrl}), ` +
          `but no vendor HTTP response mapper (vendorFetcher) has been wired into LicensedCommercialProviderAdapter yet.`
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

    const refs = inputList.map((item) => normalizeInstrumentRef(item));
    const response = await this.vendorFetcher(refs, tradeDate, {
      licenseKey: this.licenseKey,
      endpointUrl: this.endpointUrl,
      vendorName: this.vendorName,
    });

    const normalizedQuotes = (response?.quotes || []).map((raw) =>
      createSecondaryEodQuote({
        isin: raw.isin ?? null,
        symbol: raw.symbol,
        closeInr: raw.closeInr,
        prevCloseInr: raw.prevCloseInr ?? null,
        openInr: raw.openInr ?? null,
        highInr: raw.highInr ?? null,
        lowInr: raw.lowInr ?? null,
        volume: raw.volume ?? null,
        dayChangePct:
          raw.dayChangePct ?? computeDayChangePct(raw.closeInr, raw.prevCloseInr ?? null),
        tradeDate: raw.tradeDate || tradeDate,
        sourceName: this.vendorName,
        commercialPermitted: true,
        pricesAdjusted: Boolean(raw.pricesAdjusted),
        corporateActionNotice: raw.corporateActionNotice ?? null,
        fetchedAtIso: raw.fetchedAtIso,
      })
    );

    return Object.freeze({
      quotes: Object.freeze(normalizedQuotes),
      missing: Object.freeze([...(response?.missing || [])]),
      warnings: Object.freeze([...(response?.warnings || [])]),
      tradeDate:
        normalizedQuotes.length > 0 ? normalizedQuotes[0].tradeDate : tradeDate ?? null,
      providerMetadata: this.metadata,
    });
  }

  async healthCheck() {
    const missingKeys = this.#getMissingConfigKeys();
    if (missingKeys.length > 0) {
      return Object.freeze({
        ok: false,
        providerId: PROVIDER_IDS.COMMERCIAL,
        latencyMs: 0,
        latestAvailableDate: null,
        error: `Commercial feed not configured (missing: ${missingKeys.join(", ")}).`,
      });
    }

    if (typeof this.vendorFetcher !== "function") {
      return Object.freeze({
        ok: false,
        providerId: PROVIDER_IDS.COMMERCIAL,
        latencyMs: 0,
        latestAvailableDate: null,
        error: `Commercial vendor mapper (vendorFetcher) not yet wired for ${this.vendorName}.`,
      });
    }

    return Object.freeze({
      ok: true,
      providerId: PROVIDER_IDS.COMMERCIAL,
      latencyMs: 0,
      latestAvailableDate: null,
      details: Object.freeze({
        vendorName: this.vendorName,
        endpointConfigured: true,
        commercialPermitted: true,
      }),
    });
  }
}
