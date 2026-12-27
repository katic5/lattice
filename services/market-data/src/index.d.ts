export * from "./port.d.ts";

import type {
  DeploymentMode,
  EodQuoteBatchResult,
  InstrumentRef,
  MarketDataProvider,
  MarketIndexSnapshot,
  MarketIndexSparklinePoint,
  NormalizedInstrumentRef,
  ProviderHealthStatus,
  ProviderId,
  SecondaryEodQuote,
  SymbolResolver,
} from "./port.d.ts";

export declare class SqliteEodCache {
  readonly dbPath: string;
  constructor(options?: { dbPath?: string });
  upsertQuotes(quotes: readonly SecondaryEodQuote[]): number;
  getQuotesForDate(
    identifiers: readonly string[],
    tradeDate: string
  ): Map<string, SecondaryEodQuote>;
  getLatestTradeDate(sourceName?: string): string | null;
  getLatestQuotes(identifiers?: readonly string[]): SecondaryEodQuote[];
  recordSyncRun(run: {
    runId?: string;
    startedAtIso?: string;
    finishedAtIso?: string;
    providerId: string;
    deploymentMode: string;
    tradeDate?: string | null;
    quotesSynced: number;
    missingCount: number;
    status: "OK" | "PARTIAL" | "FAILED";
    notes?: string | null;
  }): string;
  listSyncRuns(limit?: number): Record<string, unknown>[];
  exportLatestSnapshot(options?: {
    outputPath?: string;
    attributionText?: string;
  }): {
    schemaVersion: string;
    generatedAtIso: string;
    tradeDate: string | null;
    quoteCount: number;
    attributionText: string;
    quotesByIsin: Record<string, SecondaryEodQuote>;
    quotesBySymbol: Record<string, SecondaryEodQuote>;
  };
  close(): void;
}

export declare class JsonEodCache {
  readonly filePath: string;
  constructor(options: { filePath: string });
  upsertQuotes(quotes: readonly SecondaryEodQuote[]): number;
  getQuotesForDate(
    identifiers: readonly string[],
    tradeDate: string
  ): Map<string, SecondaryEodQuote>;
  getLatestTradeDate(): string | null;
  close(): void;
}

export declare const DEFAULT_NSE_MCP_ENDPOINT: string;
export declare const MCP_PROTOCOL_VERSION: string;
export declare const MAX_BULK_QUOTE_BATCH_SIZE: number;

export declare class NseMcpBhavcopyAdapter implements MarketDataProvider {
  readonly metadata: ReturnType<MarketDataProvider["getProviderMetadata"]>;
  constructor(options?: {
    endpointUrl?: string;
    deploymentMode?: DeploymentMode;
    env?: Record<string, string | undefined>;
    fetchImpl?: typeof fetch;
    sleepImpl?: (ms: number) => Promise<void>;
    symbolResolver?: SymbolResolver;
    cache?: Pick<SqliteEodCache, "getQuotesForDate" | "upsertQuotes"> | null;
    requestDelayMs?: number;
    maxRetries?: number;
    retryBaseDelayMs?: number;
    timeoutMs?: number;
    enableCorporateActionCheck?: boolean;
    corporateActionThresholdPct?: number;
    allowSpotDateFallback?: boolean;
    clientName?: string;
    clientVersion?: string;
  });
  getProviderMetadata(): ReturnType<MarketDataProvider["getProviderMetadata"]>;
  initialize(): Promise<Record<string, unknown>>;
  listTools(): Promise<Record<string, unknown>[]>;
  callTool(toolName: string, args?: Record<string, unknown>): Promise<string>;
  fetchEodQuotes(
    symbolsOrIsins: readonly (string | InstrumentRef)[],
    tradeDate?: string
  ): Promise<EodQuoteBatchResult>;
  fetchIndexSnapshot(
    indexName?: string,
    options?: { tradeDate?: string }
  ): Promise<Record<string, unknown>>;
  fetchIndexHistory(
    indexName?: string,
    options?: { months?: number; endDate?: string }
  ): Promise<{
    readonly index: string;
    readonly fromDate: string | null;
    readonly toDate: string | null;
    readonly tradingDays: number;
    readonly data: readonly Record<string, unknown>[];
  }>;
  healthCheck(): Promise<ProviderHealthStatus>;
}

export declare const DEFAULT_NSE_CM_MARKET_MCP_ENDPOINT: string;
export declare const NSE_MCP_TERMS_URL: string;
export declare const DEFAULT_INDEX_DISCLAIMER: string;
export declare function formatIndexShortDate(isoDate: string): string;
export declare function getIstDateParts(now?: Date | number): Readonly<{
  isoDate: string;
  hours: number;
  minutes: number;
  minutesOfDay: number;
  dayOfWeek: number;
  isWeekday: boolean;
  timeLabel: string;
}>;
export declare function parseNseTimestampToIst(
  rawTimestamp: string | null | undefined
): Readonly<{ isoDate: string; timeLabel: string; minutesOfDay: number }> | null;
export declare function buildVerifiedSparkline(
  historyRows: readonly Record<string, unknown>[],
  options?: { maxPoints?: number; minPoints?: number }
): readonly MarketIndexSparklinePoint[] | undefined;

export declare class NseMcpIndexAdapter {
  readonly metadata: ReturnType<MarketDataProvider["getProviderMetadata"]>;
  constructor(options?: {
    bhavcopyEndpointUrl?: string;
    cmMarketEndpointUrl?: string;
    enableDelayedIntradayCheck?: boolean;
    deploymentMode?: DeploymentMode;
    env?: Record<string, string | undefined>;
    fetchImpl?: typeof fetch;
    sleepImpl?: (ms: number) => Promise<void>;
    requestDelayMs?: number;
    timeoutMs?: number;
    maxRetries?: number;
    nowProvider?: () => Date;
  });
  getProviderMetadata(): ReturnType<MarketDataProvider["getProviderMetadata"]>;
  fetchCmMarketIndexQuote(indexName?: string): Promise<Record<string, unknown>>;
  fetchMarketIndex(options?: {
    indexName?: string;
    tradeDate?: string;
    sparklineMonths?: number;
    includeSparkline?: boolean;
    enableDelayedIntradayCheck?: boolean;
  }): Promise<MarketIndexSnapshot>;
}

export declare function parseUdiffBhavcopyCsv(
  csvText: string,
  options?: {
    allowedSeries?: readonly string[];
    fallbackSeries?: readonly string[];
    sourceName?: string;
  }
): {
  readonly tradeDate: string | null;
  readonly primaryQuotes: readonly SecondaryEodQuote[];
  readonly fallbackQuotes: readonly { quote: SecondaryEodQuote; series: string }[];
};

export declare const NSE_ARCHIVE_CM_BASE_URL: string;
export declare const NSE_ARCHIVE_INDICES_BASE_URL: string;
export declare function buildRecentIstWeekdayCandidates(
  now?: Date | number,
  lookbackDays?: number
): readonly Readonly<{ isoDate: string; yyyymmdd: string; ddmmyyyy: string }>[];
export declare function extractSingleCsvFromZip(
  rawBytes: Uint8Array
): { fileName: string; csvText: string };
export declare function parseNseIndexCloseCsv(
  csvText: string,
  indexName?: string
): Readonly<Record<string, unknown>>;
export declare function fetchLatestNseUdiffBhavcopyCsv(options?: {
  deploymentMode?: DeploymentMode;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  nowProvider?: () => Date;
  lookbackDays?: number;
  timeoutMs?: number;
  baseUrl?: string;
}): Promise<Readonly<{ tradeDate: string; fileName: string; csvText: string; sourceUrl: string }>>;
export declare function fetchLatestNseIndexCloseCsv(options?: {
  indexName?: string;
  existingSparkline?: readonly MarketIndexSparklinePoint[];
  deploymentMode?: DeploymentMode;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  nowProvider?: () => Date;
  lookbackDays?: number;
  timeoutMs?: number;
  baseUrl?: string;
}): Promise<MarketIndexSnapshot>;

export declare class NsePublicBhavcopyCsvAdapter implements MarketDataProvider {
  readonly metadata: ReturnType<MarketDataProvider["getProviderMetadata"]>;
  constructor(options?: {
    csvContent?: string;
    csvFilePath?: string;
    csvDir?: string;
    fallbackSeries?: readonly string[];
    cache?: Pick<SqliteEodCache, "upsertQuotes"> | null;
    deploymentMode?: DeploymentMode;
    env?: Record<string, string | undefined>;
  });
  getProviderMetadata(): ReturnType<MarketDataProvider["getProviderMetadata"]>;
  fetchEodQuotes(
    symbolsOrIsins: readonly (string | InstrumentRef)[],
    tradeDate?: string
  ): Promise<EodQuoteBatchResult>;
  healthCheck(): Promise<ProviderHealthStatus>;
}

export declare const DEFAULT_FIXTURE_TRADE_DATE: string;
export declare const DEFAULT_FIXTURE_QUOTES: readonly Record<string, unknown>[];

export declare class FixtureMarketDataAdapter implements MarketDataProvider {
  readonly metadata: ReturnType<MarketDataProvider["getProviderMetadata"]>;
  constructor(options?: {
    fixtures?: readonly Record<string, unknown>[];
    defaultTradeDate?: string;
    deploymentMode?: DeploymentMode;
    env?: Record<string, string | undefined>;
  });
  getProviderMetadata(): ReturnType<MarketDataProvider["getProviderMetadata"]>;
  fetchEodQuotes(
    symbolsOrIsins: readonly (string | InstrumentRef)[],
    tradeDate?: string
  ): Promise<EodQuoteBatchResult>;
  healthCheck(): Promise<ProviderHealthStatus>;
}

export declare class LicensedCommercialProviderAdapter implements MarketDataProvider {
  readonly metadata: ReturnType<MarketDataProvider["getProviderMetadata"]>;
  constructor(options?: {
    licenseKey?: string;
    endpointUrl?: string;
    vendorName?: string;
    vendorFetcher?: (
      refs: readonly NormalizedInstrumentRef[],
      tradeDate: string | undefined,
      config: { licenseKey: string; endpointUrl: string; vendorName: string }
    ) => Promise<{
      quotes: readonly Record<string, unknown>[];
      missing?: readonly string[];
      warnings?: readonly string[];
    }>;
    env?: Record<string, string | undefined>;
  });
  getProviderMetadata(): ReturnType<MarketDataProvider["getProviderMetadata"]>;
  fetchEodQuotes(
    symbolsOrIsins: readonly (string | InstrumentRef)[],
    tradeDate?: string
  ): Promise<EodQuoteBatchResult>;
  healthCheck(): Promise<ProviderHealthStatus>;
}

export declare const SUPPORTED_PROVIDER_IDS: readonly ProviderId[];
export declare function listSupportedProviders(): readonly ProviderId[];
export declare function resolveProviderId(options?: {
  providerId?: string;
  env?: Record<string, string | undefined>;
}): ProviderId;
export declare function createMarketDataProvider(
  options?: Record<string, unknown>
): MarketDataProvider;
export declare function createFallbackMarketDataProvider(options: {
  primary: MarketDataProvider;
  fallback: MarketDataProvider;
  deploymentMode?: DeploymentMode;
  env?: Record<string, string | undefined>;
}): MarketDataProvider;
