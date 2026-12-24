export type SearchStatus =
  | "MATCHES"
  | "PENDING_RESEARCH"
  | "FILTERED_OUT"
  | "OUTSIDE_INDEX"
  | "NO_MATCH"
  | "INDEX_UNAVAILABLE";

export type MatchTier = 1 | 2 | 3 | 4 | 5;

export declare const SEARCH_STATUS: Readonly<{
  readonly MATCHES: "MATCHES";
  readonly PENDING_RESEARCH: "PENDING_RESEARCH";
  readonly FILTERED_OUT: "FILTERED_OUT";
  readonly OUTSIDE_INDEX: "OUTSIDE_INDEX";
  readonly NO_MATCH: "NO_MATCH";
  readonly INDEX_UNAVAILABLE: "INDEX_UNAVAILABLE";
}>;

export declare const MATCH_TIER: Readonly<{
  readonly EXACT_IDENTITY: 1;
  readonly EXACT_NAME_OR_ALIAS: 2;
  readonly PREFIX: 3;
  readonly ACTIVITY_OR_THEME: 4;
  readonly TYPO_SUGGESTION: 5;
}>;

export interface RosterIssuerRecord {
  readonly companyId: string;
  readonly nseSymbol: string;
  readonly isin: string;
  readonly series: string;
  readonly registeredName: string;
  readonly displayName: string;
  readonly nseIndustry: string;
  readonly membershipStatus: "ACTIVE" | "FORMER" | string;
  readonly effectiveFrom: string;
  readonly snapshotDate?: string;
  readonly exitEffectiveDate?: string | null;
  readonly exitReason?: string | null;
  readonly aliases: readonly string[];
  readonly historicalNames: readonly string[];
  readonly historicalSymbols: readonly string[];
  readonly historicalIsins: readonly string[];
  readonly corporateActionNotes?: string | null;
  readonly editorialBaselineMapped?: boolean;
  readonly businessEssence?: string;
  readonly activityKeywords?: readonly string[];
}

export interface OutsideUniverseRecord {
  readonly companyId?: string;
  readonly nseSymbol: string;
  readonly isin?: string | null;
  readonly registeredName: string;
  readonly displayName: string;
  readonly aliases?: readonly string[];
  readonly checkedAgainstSnapshotDate: string;
  readonly exitEffectiveDate?: string | null;
  readonly exitReason?: string | null;
  readonly note: string;
  readonly reason?: string;
}

export interface Nifty500RosterSnapshot {
  readonly schemaVersion: string;
  readonly indexName: string;
  readonly sourceUrl: string;
  readonly rebalancingScheduleUrl?: string;
  readonly rawCsvPath?: string;
  readonly sourceLastModified: string;
  readonly retrievedAtIso: string;
  readonly effectiveDate: string;
  readonly latestScheduledRebalanceDate?: string;
  readonly contentSha256: string;
  readonly freshnessStatus: string;
  readonly counts?: Record<string, unknown>;
  readonly nonEqSecurities?: readonly Record<string, unknown>[];
  readonly rebalancingNotes?: readonly string[];
  readonly reconciliationAgainstPreviousDataset?: Record<string, unknown>;
  readonly knownOutsideUniverse?: readonly OutsideUniverseRecord[];
  readonly issuers: readonly RosterIssuerRecord[];
}

export interface SearchFilters {
  readonly themeIds?: readonly string[];
  readonly dnaIds?: readonly string[];
  readonly series?: string;
  readonly capTier?: string;
  readonly familyId?: string;
  readonly researchStatus?: string;
}

export interface SearchCompanyResult {
  readonly companyId: string;
  readonly nseSymbol: string;
  readonly isin: string;
  readonly series: string;
  readonly registeredName: string;
  readonly displayName: string;
  readonly nseIndustry: string;
  readonly membershipStatus: string;
  readonly researchStatus: "ACTIVE" | "PENDING_RESEARCH" | "FORMER_CONSTITUENT";
  readonly researchStatusLabel: string;
  readonly businessEssence: string;
  readonly corporateActionNotes: string | null;
  readonly activeThemeIds: readonly string[];
  readonly activeThemes: readonly {
    readonly themeId: string;
    readonly themeName: string;
    readonly shortName: string;
    readonly slug: string;
    readonly themeKind: string;
    readonly economicRole: string;
    readonly roleSummary: string;
    readonly classification: Record<string, unknown> | null;
  }[];
  readonly exitedThemes: readonly {
    readonly themeId: string;
    readonly themeName: string;
    readonly exitEffectiveDate: string | null;
    readonly archiveBadge: string | null;
  }[];
  readonly matchedRole: string;
  readonly matchTier: MatchTier;
  readonly matchReason: string;
  readonly score: number;
}

export interface SearchThemeResult {
  readonly themeId: string;
  readonly slug: string;
  readonly name: string;
  readonly shortName: string;
  readonly familyId: string | null;
  readonly themeKind: string;
  readonly status: string;
  readonly question: string;
  readonly oneLineThesis: string;
  readonly shortThesis: string;
  readonly parentThemeId: string | null;
  readonly subthemeIds: readonly string[];
  readonly activeCount: number;
  readonly exitedCount: number;
  readonly isSubtheme: boolean;
  readonly matchReason: string;
  readonly score: number;
}

export interface SearchSuggestion {
  readonly kind: "COMPANY" | "THEME";
  readonly companyId?: string;
  readonly nseSymbol?: string;
  readonly themeId?: string;
  readonly displayName: string;
  readonly distance: number;
  readonly matchTier: 5;
}

export interface SearchResult {
  readonly status: SearchStatus;
  readonly query: string;
  readonly normalizedQuery: string;
  readonly leadResultKind: "COMPANY" | "THEME" | "NONE";
  readonly companies: readonly SearchCompanyResult[];
  readonly themes: readonly SearchThemeResult[];
  readonly subthemes: readonly SearchThemeResult[];
  readonly filteredOutCompanies: readonly SearchCompanyResult[];
  readonly outsideIndexMatches: readonly OutsideUniverseRecord[];
  readonly archivalNotices: readonly {
    readonly companyId: string;
    readonly nseSymbol: string;
    readonly displayName: string;
    readonly themeId: string;
    readonly themeName: string;
    readonly exitEffectiveDate: string | null;
    readonly archiveBadge: string | null;
    readonly contextThesis: string;
  }[];
  readonly suggestions: readonly SearchSuggestion[];
  readonly disambiguationNote: string | null;
  readonly escapeAction: {
    readonly label: string;
    readonly clearFilters: true;
    readonly matchedCompanyIds: readonly string[];
  } | null;
  readonly effectiveDate: string | null;
  readonly message: string | null;
}

export interface LatticeSearchIndex {
  readonly status: "READY" | "UNAVAILABLE";
  readonly effectiveDate: string | null;
  readonly rosterCount: number;
  readonly companies: readonly Record<string, unknown>[];
  readonly themes: readonly Record<string, unknown>[];
  readonly byCompanyId: ReadonlyMap<string, Record<string, unknown>>;
  readonly bySymbol: ReadonlyMap<string, Record<string, unknown>>;
  readonly byIsin: ReadonlyMap<string, Record<string, unknown>>;
}

export interface CreateSearchIndexInput {
  readonly roster?: Nifty500RosterSnapshot | null;
  readonly issuers?: readonly RosterIssuerRecord[];
  readonly themes?: readonly Record<string, unknown>[];
  readonly companies?: readonly Record<string, unknown>[];
  readonly financialCharacteristicsCatalog?: Readonly<Record<string, Record<string, unknown>>>;
  readonly outsideUniverse?: readonly OutsideUniverseRecord[];
  readonly includePendingThemes?: boolean;
}

export interface SearchOptions {
  readonly filters?: SearchFilters;
  readonly maxCompanies?: number;
  readonly maxThemes?: number;
  readonly maxSuggestions?: number;
}

export declare function stripExchangePrefix(raw: string): string;
export declare function normalizeSearchText(raw: string): string;
export declare function stripCorporateSuffixes(raw: string): string;
export declare function normalizeSymbolToken(raw: string): string;
export declare function compactKey(raw: string): string;
export declare function normalizeEntityName(raw: string): string;
export declare function damerauLevenshtein(a: string, b: string): number;
export declare function createSearchIndex(input?: CreateSearchIndexInput): LatticeSearchIndex;
export declare function searchLattice(
  index: LatticeSearchIndex | null | undefined,
  rawQuery: string,
  options?: SearchOptions
): SearchResult;

export declare function applyRosterChangeEvent(
  roster: Nifty500RosterSnapshot,
  event: Record<string, unknown>
): Nifty500RosterSnapshot;

export declare function evaluateStaleFilingAgainstSale(
  businessLink: { readonly status: string; readonly exitEffectiveDate?: string | null },
  incomingFiling: {
    readonly fiscalPeriodEndDate?: string | null;
    readonly publishDate?: string | null;
    readonly confirmsNewBusinessReEntry?: boolean;
  }
): {
  readonly reinstateActive: boolean;
  readonly blockedAsStaleHistorical?: boolean;
  readonly reason: string;
};
