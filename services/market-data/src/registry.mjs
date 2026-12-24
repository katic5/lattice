/**
 * Config-driven MarketDataProvider registry with automatic fail-closed commercial guard.
 *
 * Single-line swap via environment variable:
 *   LATTICE_MARKET_DATA_PROVIDER=nse-mcp | bhavcopy-csv | fixture | commercial
 *
 * Licensing guard:
 *   When LATTICE_DEPLOYMENT_MODE=commercial (or LATTICE_ENV=commercial), any provider
 *   with `commercialPermitted !== true` is rejected immediately with
 *   `CommercialLicenseRequiredError`.
 */

import {
  PROVIDER_IDS,
  CommercialLicenseRequiredError,
  MarketDataProviderError,
  assertCommercialCompliance,
  assertValidMarketDataProvider,
  resolveDeploymentMode,
} from "./port.mjs";
import { NseMcpBhavcopyAdapter } from "./adapters/nse-mcp-bhavcopy.mjs";
import { NsePublicBhavcopyCsvAdapter } from "./adapters/nse-bhavcopy-csv.mjs";
import { FixtureMarketDataAdapter } from "./adapters/fixture-provider.mjs";
import { LicensedCommercialProviderAdapter } from "./adapters/commercial-stub.mjs";

export const SUPPORTED_PROVIDER_IDS = Object.freeze([
  PROVIDER_IDS.NSE_MCP,
  PROVIDER_IDS.BHAVCOPY_CSV,
  PROVIDER_IDS.FIXTURE,
  PROVIDER_IDS.COMMERCIAL,
]);

/**
 * Returns the list of supported provider identifiers.
 */
export function listSupportedProviders() {
  return SUPPORTED_PROVIDER_IDS;
}

/**
 * Resolves the active provider id from options or environment (`LATTICE_MARKET_DATA_PROVIDER`).
 * Defaults to `nse-mcp` (which automatically fails closed if deploymentMode is `commercial`).
 *
 * @param {{ providerId?: string, env?: Record<string, string | undefined> }} [options]
 */
export function resolveProviderId(options = {}) {
  const env = options.env || process.env;
  const raw = (options.providerId ?? env?.LATTICE_MARKET_DATA_PROVIDER ?? PROVIDER_IDS.NSE_MCP)
    .trim()
    .toLowerCase();

  if (!SUPPORTED_PROVIDER_IDS.includes(raw)) {
    throw new MarketDataProviderError(
      `Unsupported LATTICE_MARKET_DATA_PROVIDER "${raw}". Supported values: ${SUPPORTED_PROVIDER_IDS.join(", ")}.`,
      { code: "UNKNOWN_MARKET_DATA_PROVIDER", providerId: raw }
    );
  }

  return raw;
}

/**
 * Factory creating a compliant MarketDataProvider from config/environment.
 *
 * @param {{
 *   providerId?: "nse-mcp" | "bhavcopy-csv" | "fixture" | "commercial",
 *   deploymentMode?: "personal" | "commercial",
 *   env?: Record<string, string | undefined>,
 *   endpointUrl?: string,
 *   fetchImpl?: typeof fetch,
 *   sleepImpl?: (ms: number) => Promise<void>,
 *   symbolResolver?: import("./port.d.ts").SymbolResolver,
 *   cache?: Record<string, any> | null,
 *   requestDelayMs?: number,
 *   maxRetries?: number,
 *   retryBaseDelayMs?: number,
 *   timeoutMs?: number,
 *   enableCorporateActionCheck?: boolean,
 *   corporateActionThresholdPct?: number,
 *   allowSpotDateFallback?: boolean,
 *   csvContent?: string,
 *   csvFilePath?: string,
 *   csvDir?: string,
 *   fallbackSeries?: readonly string[],
 *   fixtures?: readonly Record<string, any>[],
 *   defaultTradeDate?: string,
 *   licenseKey?: string,
 *   vendorName?: string,
 *   vendorFetcher?: Function
 * }} [options]
 */
export function createMarketDataProvider(options = {}) {
  const env = options.env || process.env;
  const deploymentMode = options.deploymentMode || resolveDeploymentMode(env);
  const providerId = resolveProviderId({ providerId: options.providerId, env });

  let provider;
  switch (providerId) {
    case PROVIDER_IDS.NSE_MCP:
      provider = new NseMcpBhavcopyAdapter({
        endpointUrl: options.endpointUrl || env?.LATTICE_NSE_MCP_ENDPOINT,
        deploymentMode,
        env,
        fetchImpl: options.fetchImpl,
        sleepImpl: options.sleepImpl,
        symbolResolver: options.symbolResolver,
        cache: options.cache,
        requestDelayMs: options.requestDelayMs,
        maxRetries: options.maxRetries,
        retryBaseDelayMs: options.retryBaseDelayMs,
        timeoutMs: options.timeoutMs,
        enableCorporateActionCheck: options.enableCorporateActionCheck,
        corporateActionThresholdPct: options.corporateActionThresholdPct,
        allowSpotDateFallback: options.allowSpotDateFallback,
      });
      break;

    case PROVIDER_IDS.BHAVCOPY_CSV:
      provider = new NsePublicBhavcopyCsvAdapter({
        csvContent: options.csvContent,
        csvFilePath: options.csvFilePath || env?.LATTICE_BHAVCOPY_CSV_PATH,
        csvDir: options.csvDir || env?.LATTICE_BHAVCOPY_CSV_DIR,
        fallbackSeries: options.fallbackSeries,
        cache: options.cache,
        deploymentMode,
        env,
      });
      break;

    case PROVIDER_IDS.FIXTURE:
      provider = new FixtureMarketDataAdapter({
        fixtures: options.fixtures,
        defaultTradeDate: options.defaultTradeDate,
        deploymentMode,
        env,
      });
      break;

    case PROVIDER_IDS.COMMERCIAL:
      provider = new LicensedCommercialProviderAdapter({
        licenseKey: options.licenseKey,
        endpointUrl: options.endpointUrl,
        vendorName: options.vendorName,
        vendorFetcher: options.vendorFetcher,
        env,
      });
      break;

    default:
      throw new MarketDataProviderError(`Unsupported provider "${providerId}".`, {
        code: "UNKNOWN_MARKET_DATA_PROVIDER",
        providerId,
      });
  }

  assertValidMarketDataProvider(provider);
  assertCommercialCompliance(provider.getProviderMetadata(), deploymentMode);
  return provider;
}

/**
 * Wraps a primary MarketDataProvider with an ordered fallback provider for personal resilience
 * (e.g., `nse-mcp` -> local `bhavcopy-csv`). Never suppresses CommercialLicenseRequiredError
 * and enforces commercial compliance on both primary and fallback providers.
 *
 * @param {{
 *   primary: import("./port.d.ts").MarketDataProvider,
 *   fallback: import("./port.d.ts").MarketDataProvider,
 *   deploymentMode?: "personal" | "commercial",
 *   env?: Record<string, string | undefined>
 * }} options
 */
export function createFallbackMarketDataProvider(options) {
  const env = options?.env || process.env;
  const deploymentMode = options?.deploymentMode || resolveDeploymentMode(env);
  const { primary, fallback } = options || {};

  assertValidMarketDataProvider(primary);
  assertValidMarketDataProvider(fallback);
  assertCommercialCompliance(primary.getProviderMetadata(), deploymentMode);
  assertCommercialCompliance(fallback.getProviderMetadata(), deploymentMode);

  return Object.freeze({
    metadata: primary.getProviderMetadata(),
    getProviderMetadata() {
      return primary.getProviderMetadata();
    },
    async fetchEodQuotes(symbolsOrIsins, tradeDate) {
      assertCommercialCompliance(primary.getProviderMetadata(), deploymentMode);
      assertCommercialCompliance(fallback.getProviderMetadata(), deploymentMode);

      try {
        return await primary.fetchEodQuotes(symbolsOrIsins, tradeDate);
      } catch (err) {
        if (err instanceof CommercialLicenseRequiredError) {
          throw err;
        }
        const fallbackResult = await fallback.fetchEodQuotes(symbolsOrIsins, tradeDate);
        return Object.freeze({
          ...fallbackResult,
          warnings: Object.freeze([
            `Primary provider "${primary.getProviderMetadata().id}" failed (${err?.message || String(err)}); served via fallback provider "${fallback.getProviderMetadata().id}".`,
            ...fallbackResult.warnings,
          ]),
        });
      }
    },
    async healthCheck() {
      const primaryHealth = await primary.healthCheck();
      if (primaryHealth.ok) {
        return primaryHealth;
      }
      const fallbackHealth = await fallback.healthCheck();
      return Object.freeze({
        ...fallbackHealth,
        details: Object.freeze({
          ...(fallbackHealth.details || {}),
          failoverFrom: primary.getProviderMetadata().id,
          primaryError: primaryHealth.error || "unavailable",
        }),
      });
    },
  });
}
