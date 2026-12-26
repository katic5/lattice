export type DeploymentMode = "personal" | "commercial";

export type LicenseScope =
  | "PERSONAL_NON_COMMERCIAL"
  | "INTERNAL_FIXTURE"
  | "LICENSED_COMMERCIAL";

export type ProviderId = "nse-mcp" | "bhavcopy-csv" | "fixture" | "commercial";

export type MarketIndexDataKind = "EOD" | "DELAYED_INTRADAY" | "PREVIOUS_CLOSE";

export interface MarketIndexSparklinePoint {
  readonly label: string;
  readonly value: number;
  readonly date?: string;
}

export interface MarketIndexSnapshot {
  readonly schemaVersion: string;
  readonly symbol: string;
  readonly value: number;
  readonly change: number;
  readonly changePct: number;
  readonly previousClose: number;
  readonly asOfDate: string;
  readonly asOfTime: string;
  readonly dataKind: MarketIndexDataKind;
  readonly marketStatus: string;
  readonly source: string;
  readonly sourceUrl: string;
  readonly disclaimer: string;
  readonly sparkline?: readonly MarketIndexSparklinePoint[];
  readonly sparklineCaption?: string;
  readonly open?: number | null;
  readonly high?: number | null;
  readonly low?: number | null;
  readonly generatedAtIso: string;
  readonly licenseScope: LicenseScope;
  readonly commercialPermitted: boolean;
  readonly aiTrainingPermitted: boolean;
  readonly termsUrl?: string;
}

export interface ProviderMetadata {
  readonly id: ProviderId;
  readonly displayName: string;
  readonly licenseScope: LicenseScope;
  readonly attributionRequired: boolean;
  readonly attributionText: string;
  readonly commercialPermitted: boolean;
  readonly aiTrainingPermitted: boolean;
  readonly updateCadence: "EOD_DAILY";
  readonly maxBatchSize?: number;
}

export interface InstrumentRef {
  readonly isin?: string | null;
  readonly symbol?: string | null;
  readonly series?: string | null;
}

export interface NormalizedInstrumentRef {
  readonly raw: string;
  readonly isin: string | null;
  readonly symbol: string | null;
  readonly series: string | null;
}

export interface CorporateActionNotice {
  readonly exDate: string;
  readonly actionType: "SPLIT" | "BONUS" | "DIVIDEND" | "DEMERGER" | "OTHER" | string;
  readonly purpose: string;
  readonly adjustmentFactor: number;
}

/**
 * Normalized EOD quote DTO kept strictly secondary to company disclosures and themes.
 * Never used as a ranking score or ML training input.
 */
export interface SecondaryEodQuote {
  readonly isin: string | null;
  readonly symbol: string;
  readonly closeInr: number;
  readonly prevCloseInr: number | null;
  readonly openInr: number | null;
  readonly highInr: number | null;
  readonly lowInr: number | null;
  readonly volume: number | null;
  readonly dayChangePct: number | null;
  readonly tradeDate: string;
  readonly sourceName: string;
  readonly commercialPermitted: boolean;
  readonly pricesAdjusted: boolean;
  readonly corporateActionNotice: CorporateActionNotice | null;
  readonly fetchedAtIso: string;
}

export interface EodQuoteBatchResult {
  readonly quotes: readonly SecondaryEodQuote[];
  readonly missing: readonly string[];
  readonly warnings: readonly string[];
  readonly tradeDate: string | null;
  readonly providerMetadata: ProviderMetadata;
}

export interface ProviderHealthStatus {
  readonly ok: boolean;
  readonly providerId: ProviderId;
  readonly latencyMs: number;
  readonly latestAvailableDate?: string | null;
  readonly details?: Readonly<Record<string, unknown>>;
  readonly error?: string;
}

export interface MarketDataProvider {
  readonly metadata: ProviderMetadata;
  getProviderMetadata(): ProviderMetadata;
  fetchEodQuotes(
    symbolsOrIsins: readonly (string | InstrumentRef)[],
    tradeDate?: string
  ): Promise<EodQuoteBatchResult>;
  healthCheck(): Promise<ProviderHealthStatus>;
}

export interface SymbolResolverEntry {
  readonly isin: string;
  readonly symbol: string;
  readonly companyName?: string;
  readonly series?: string;
}

export interface SymbolResolver {
  readonly size: number;
  symbolForIsin(isin: string): string | null;
  isinForSymbol(symbol: string): string | null;
  entries(): SymbolResolverEntry[];
}

export declare const DEPLOYMENT_MODES: Readonly<{
  PERSONAL: "personal";
  COMMERCIAL: "commercial";
}>;

export declare const LICENSE_SCOPES: Readonly<{
  PERSONAL_NON_COMMERCIAL: "PERSONAL_NON_COMMERCIAL";
  INTERNAL_FIXTURE: "INTERNAL_FIXTURE";
  LICENSED_COMMERCIAL: "LICENSED_COMMERCIAL";
}>;

export declare const PROVIDER_IDS: Readonly<{
  NSE_MCP: "nse-mcp";
  BHAVCOPY_CSV: "bhavcopy-csv";
  FIXTURE: "fixture";
  COMMERCIAL: "commercial";
}>;

export declare class CommercialLicenseRequiredError extends Error {
  readonly code: "COMMERCIAL_LICENSE_REQUIRED";
  readonly providerId: string;
  readonly deploymentMode: DeploymentMode;
  constructor(providerId: string, deploymentMode?: DeploymentMode, detail?: string);
}

export declare class CommercialProviderNotConfiguredError extends Error {
  readonly code: "COMMERCIAL_PROVIDER_NOT_CONFIGURED";
  readonly missingConfigKeys: readonly string[];
  constructor(missingConfigKeys?: readonly string[], detail?: string);
}

export declare class MarketDataProviderError extends Error {
  readonly code: string;
  readonly providerId: string;
  readonly httpStatus: number | null;
  readonly retryable: boolean;
  constructor(
    message: string,
    options?: {
      code?: string;
      providerId?: string;
      httpStatus?: number | null;
      retryable?: boolean;
      cause?: unknown;
    }
  );
}

export declare function resolveDeploymentMode(
  env?: Record<string, string | undefined>
): DeploymentMode;

export declare function assertCommercialCompliance(
  providerMetadata: Pick<ProviderMetadata, "id" | "commercialPermitted">,
  deploymentMode: DeploymentMode
): void;

export declare function isIsin(value: unknown): boolean;
export declare function isIsoTradeDate(value: unknown): boolean;
export declare function normalizeInstrumentRef(
  input: string | InstrumentRef
): NormalizedInstrumentRef;
export declare function computeDayChangePct(
  closeInr: number | null | undefined,
  prevCloseInr: number | null | undefined
): number | null;
export declare function createSecondaryEodQuote(
  input: Partial<SecondaryEodQuote> & {
    symbol: string;
    closeInr: number;
    tradeDate: string;
  }
): SecondaryEodQuote;
export declare function createSymbolResolver(
  entries?: Iterable<SymbolResolverEntry>
): SymbolResolver;
export declare function parseNifty500MasterCsv(csvText: string): SymbolResolver;
export declare function parseCsvRows(rawText: string): string[][];
export declare const MARKET_INDEX_DATA_KINDS: Readonly<{
  EOD: "EOD";
  DELAYED_INTRADAY: "DELAYED_INTRADAY";
  PREVIOUS_CLOSE: "PREVIOUS_CLOSE";
}>;

export declare function createMarketIndexSnapshot(
  input: Partial<MarketIndexSnapshot> & {
    symbol: string;
    value: number;
    change: number;
    changePct: number;
    previousClose: number;
    asOfDate: string;
    dataKind: MarketIndexDataKind;
  }
): MarketIndexSnapshot;

export declare function assertValidMarketDataProvider(
  provider: unknown
): asserts provider is MarketDataProvider;
