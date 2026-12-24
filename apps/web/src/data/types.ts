/**
 * Lattice Stage-1 PWA Core TypeScript Contracts (Phase 5 — Complete NIFTY 500 Atlas)
 *
 * Supports:
 * - Decoupled 500-company official NIFTY 500 roster + isomorphic production search engine
 * - 3 visually distinct Theme Kinds ("What they sell" / "How cash moves" / "What could change")
 * - Strict Citation Honesty ("Verified excerpt" vs "Lattice summary" — zero unverified quotes)
 * - Urbanisation subthemes, Money-Flow journeys, and Full Theme Directory (#/themes)
 */

import type {
  LatticeSearchIndex,
  Nifty500RosterSnapshot,
  SearchOptions,
  SearchResult,
} from "./searchEngine";

// ---------------------------------------------------------------------------
// 1. Three Separate Plain-English Facts (Never Collapsed into One Score)
// ---------------------------------------------------------------------------

export type EvidenceCertainty =
  | "AUDITED_STATUTORY"
  | "FILING_DISCLOSED"
  | "EARLY_DISCLOSURE"
  | "EXITED_DIVESTED"
  | "INSUFFICIENT_OR_EXCLUDED";

export type FinancialMateriality =
  | "PRIMARY"
  | "MEANINGFUL"
  | "MINOR"
  | "UNDISCLOSED_BELOW_THRESHOLD"
  | "DISCLOSED_NOT_QUANTIFIED"
  | "NONE_OR_EXITED";

export type CommercialMaturity =
  | "AT_SCALE"
  | "SCALING_ORDER_BOOK"
  | "PILOT_MOU_RD"
  | "DIVESTED_WINDING_DOWN";

export interface AxisOptionMeta {
  readonly label: string;
  readonly shortLabel: string;
  readonly groupHeading?: string;
  readonly description: string;
  readonly rank: number;
  readonly pillClass: string;
  readonly dashed?: boolean;
}

export const EVIDENCE_CERTAINTY_META: Readonly<Record<EvidenceCertainty, AxisOptionMeta>> = {
  AUDITED_STATUTORY: {
    label: "Audited report",
    shortLabel: "Audited report",
    description: "Confirmed directly in an audited annual report, segment table, or statutory disclosure.",
    rank: 1,
    pillClass: "axis-certainty-direct",
  },
  FILING_DISCLOSED: {
    label: "Company filing",
    shortLabel: "Company filing",
    description: "Confirmed in an exchange announcement, annual report commentary, investor deck, or earnings call.",
    rank: 2,
    pillClass: "axis-certainty-documented",
  },
  EARLY_DISCLOSURE: {
    label: "Early disclosure",
    shortLabel: "Early disclosure",
    description: "Initial company announcement awaiting follow-through in subsequent filings.",
    rank: 3,
    pillClass: "axis-certainty-provisional",
  },
  EXITED_DIVESTED: {
    label: "Divested",
    shortLabel: "Divested",
    description: "This business unit has been sold, demerged, or formally discontinued.",
    rank: 99,
    pillClass: "axis-certainty-exited",
  },
  INSUFFICIENT_OR_EXCLUDED: {
    label: "Unverified",
    shortLabel: "Unverified",
    description: "Insufficient public filing evidence to confirm active participation.",
    rank: 100,
    pillClass: "axis-certainty-unverified",
    dashed: true,
  },
};

export const FINANCIAL_MATERIALITY_META: Readonly<Record<FinancialMateriality, AxisOptionMeta>> = {
  PRIMARY: {
    label: "Major (>25%)",
    shortLabel: "Major (>25%)",
    description: "Core business pillar representing more than a quarter of revenue or operating scale.",
    rank: 1,
    pillClass: "axis-materiality-core",
  },
  MEANINGFUL: {
    label: "Meaningful (5–25%)",
    shortLabel: "Meaningful (5–25%)",
    description: "Substantial business line contributing roughly 5% to 25% of operations.",
    rank: 2,
    pillClass: "axis-materiality-meaningful",
  },
  MINOR: {
    label: "Small (<5%)",
    shortLabel: "Small (<5%)",
    description: "Verified activity currently below 5% of consolidated revenue.",
    rank: 3,
    pillClass: "axis-materiality-secondary",
  },
  UNDISCLOSED_BELOW_THRESHOLD: {
    label: "Not broken out",
    shortLabel: "Not broken out",
    description: "Confirmed line inside a broader division without a separate revenue breakout.",
    rank: 4,
    pillClass: "axis-materiality-undisclosed",
    dashed: true,
  },
  DISCLOSED_NOT_QUANTIFIED: {
    label: "Not quantified",
    shortLabel: "Not quantified",
    description: "Confirmed in company disclosures without a standalone percentage or rupee figure.",
    rank: 4,
    pillClass: "axis-materiality-undisclosed",
    dashed: true,
  },
  NONE_OR_EXITED: {
    label: "None / exited",
    shortLabel: "Exited",
    description: "No continuing financial exposure after divestiture or demerger.",
    rank: 99,
    pillClass: "axis-materiality-exited",
  },
};

export const COMMERCIAL_MATURITY_META: Readonly<Record<CommercialMaturity, AxisOptionMeta>> = {
  AT_SCALE: {
    label: "At scale",
    shortLabel: "At scale",
    groupHeading: "Operating at scale",
    description: "Established commercial deliveries and recurring operating revenue.",
    rank: 1,
    pillClass: "axis-maturity-scale",
  },
  SCALING_ORDER_BOOK: {
    label: "Orders secured",
    shortLabel: "Orders secured",
    groupHeading: "Orders secured",
    description: "Contracted programs, confirmed order book, or new plant capacity ramping up.",
    rank: 2,
    pillClass: "axis-maturity-scaling",
  },
  PILOT_MOU_RD: {
    label: "Early / pilot",
    shortLabel: "Early / pilot",
    groupHeading: "Early pilots",
    description: "Early partnership, approved capital outlay, qualification samples, or R&D stage.",
    rank: 3,
    pillClass: "axis-maturity-pilot",
  },
  DIVESTED_WINDING_DOWN: {
    label: "Exited",
    shortLabel: "Exited",
    groupHeading: "Recently exited",
    description: "Sold, carved out, or winding down operations.",
    rank: 99,
    pillClass: "axis-maturity-divested",
  },
};

export const ACTIVE_MATURITY_ORDER: readonly CommercialMaturity[] = [
  "AT_SCALE",
  "SCALING_ORDER_BOOK",
  "PILOT_MOU_RD",
];

// ---------------------------------------------------------------------------
// 2. Three Visually Distinct Theme Kinds, Families, Archetypes & Edges
// ---------------------------------------------------------------------------

export type ThemeKind =
  | "BUSINESS_ACTIVITY"
  | "FINANCIAL_CHARACTERISTIC"
  | "MACRO_SCENARIO";

export interface ThemeKindMeta {
  readonly id: ThemeKind;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly cardClass: string;
  readonly badgeClass: string;
}

export const THEME_KIND_META: Readonly<Record<ThemeKind, ThemeKindMeta>> = {
  BUSINESS_ACTIVITY: {
    id: "BUSINESS_ACTIVITY",
    label: "What they sell",
    shortLabel: "What they sell",
    description: "Real-economy products, services, and supply chains explaining how each business earns money.",
    cardClass: "theme-kind-business",
    badgeClass: "kind-badge kind-badge--business",
  },
  FINANCIAL_CHARACTERISTIC: {
    id: "FINANCIAL_CHARACTERISTIC",
    label: "How cash moves",
    shortLabel: "How cash moves",
    description: "Optional cross-industry financial patterns measured from multi-year company accounts.",
    cardClass: "theme-kind-financial",
    badgeClass: "kind-badge kind-badge--financial",
  },
  MACRO_SCENARIO: {
    id: "MACRO_SCENARIO",
    label: "What could change",
    shortLabel: "What could change",
    description: "Conditional economic shifts showing transmission paths, offsets, and where the link breaks.",
    cardClass: "theme-kind-macro",
    badgeClass: "kind-badge kind-badge--macro",
  },
};

export type PastelFamilyId =
  | "periwinkle"
  | "sand"
  | "sage"
  | "clay"
  | "lavender"
  | "transition";

export type ThemeArchetypeId =
  | "ARCH_INDUSTRY"
  | "ARCH_TECHNOLOGY"
  | "ARCH_VALUE_CHAIN"
  | "ARCH_MACROECONOMIC"
  | "ARCH_DEMOGRAPHIC"
  | "ARCH_CONSUMER_BEHAVIOUR"
  | "ARCH_GOVERNMENT_POLICY"
  | "ARCH_GEOPOLITICAL"
  | "ARCH_ENVIRONMENTAL"
  | "ARCH_INFRASTRUCTURE"
  | "ARCH_COMMODITY_EXPOSURE"
  | "ARCH_BUSINESS_MODEL"
  | "ARCH_ECONOMIC_DISRUPTION"
  | "ARCH_INDUSTRY_BOTTLENECKS"
  | "ARCH_CAPEX_CYCLES"
  | "ARCH_FINANCIAL_CHARACTERISTICS";

export const ARCHETYPE_TO_PASTEL: Readonly<Record<ThemeArchetypeId, PastelFamilyId>> = {
  ARCH_INDUSTRY: "sand",
  ARCH_TECHNOLOGY: "periwinkle",
  ARCH_VALUE_CHAIN: "sand",
  ARCH_MACROECONOMIC: "clay",
  ARCH_DEMOGRAPHIC: "lavender",
  ARCH_CONSUMER_BEHAVIOUR: "lavender",
  ARCH_GOVERNMENT_POLICY: "sage",
  ARCH_GEOPOLITICAL: "sage",
  ARCH_ENVIRONMENTAL: "sage",
  ARCH_INFRASTRUCTURE: "clay",
  ARCH_COMMODITY_EXPOSURE: "clay",
  ARCH_BUSINESS_MODEL: "periwinkle",
  ARCH_ECONOMIC_DISRUPTION: "transition",
  ARCH_INDUSTRY_BOTTLENECKS: "periwinkle",
  ARCH_CAPEX_CYCLES: "sand",
  ARCH_FINANCIAL_CHARACTERISTICS: "lavender",
};

export type ThemePolarity =
  | "BENEFICIARY_TAILWIND"
  | "DISRUPTION_HEADWIND"
  | "INPUT_OR_MACRO_BENEFICIARY"
  | "STRUCTURAL_CHARACTERISTIC"
  | "DUAL_SENSITIVITY";

export type ValueChainEdgeType =
  | "UPSTREAM_SUPPLIES"
  | "DOWNSTREAM_BUYS"
  | "ENABLES_TECH"
  | "SUBSTITUTES"
  | "CO_BENEFICIARY_MACRO"
  | "SHARED_CAPABILITY_BRIDGE"
  | "COMPETES_WITH"
  | "DISRUPTS_LEGACY";

export interface EdgeTypeMeta {
  readonly label: string;
  readonly zone: "upstream" | "substitute" | "downstream";
  readonly badgeSymbol: string;
}

export const VALUE_CHAIN_EDGE_META: Readonly<Record<ValueChainEdgeType, EdgeTypeMeta>> = {
  UPSTREAM_SUPPLIES: { label: "Upstream supply", zone: "upstream", badgeSymbol: "↑" },
  SHARED_CAPABILITY_BRIDGE: { label: "Shared capability", zone: "upstream", badgeSymbol: "↔" },
  ENABLES_TECH: { label: "Enabling technology", zone: "upstream", badgeSymbol: "↑" },
  SUBSTITUTES: { label: "Supply alternative", zone: "substitute", badgeSymbol: "⇄" },
  DISRUPTS_LEGACY: { label: "Structural shift", zone: "substitute", badgeSymbol: "↻" },
  COMPETES_WITH: { label: "Parallel path", zone: "substitute", badgeSymbol: "⇄" },
  DOWNSTREAM_BUYS: { label: "Downstream demand", zone: "downstream", badgeSymbol: "↓" },
  CO_BENEFICIARY_MACRO: { label: "Shared tailwind", zone: "downstream", badgeSymbol: "↓" },
};

export interface ArchetypeDefinition {
  readonly order: number;
  readonly archetypeId: ThemeArchetypeId;
  readonly name: string;
  readonly navigationBand: string;
  readonly defaultPolarity: ThemePolarity;
  readonly pastelFamilyId: PastelFamilyId;
  readonly dualCitationRequired?: boolean;
  readonly description: string;
}

export interface ThemeFamily {
  readonly familyId: string;
  readonly order: number;
  readonly name: string;
  readonly themeKind: ThemeKind;
  readonly pastelFamilyId: PastelFamilyId;
  readonly discoveryQuestion?: string | null;
  readonly description?: string | null;
  readonly liveThemeIds: readonly string[];
  readonly pendingThemeIds?: readonly string[];
}

export interface ValueChainEdge {
  readonly targetThemeId: string;
  readonly edgeType: ValueChainEdgeType;
  readonly strengthTier?: string;
  readonly relationshipVerb: string;
}

// ---------------------------------------------------------------------------
// 3. Citations (Strict Honesty Contract), Memberships, Themes & Journeys
// ---------------------------------------------------------------------------

export interface HypothesisTag {
  readonly status:
    | "HYPOTHESIS_UNVALIDATED"
    | "EMPIRICALLY_VALIDATED"
    | "DETERMINISTIC_INVARIANT";
  readonly needsEmpiricalValidation: boolean;
  readonly parameterName?: string;
  readonly rationale: string;
  readonly validationReference?: string;
}

export type SourceLinkKind =
  | "DIRECT_PDF"
  | "DIRECT_FILING_PAGE"
  | "IR_DOCUMENTS_ARCHIVE";

export type CitationMode = "VERIFIED_EXCERPT" | "LATTICE_SUMMARY";

export interface Citation {
  readonly citationId: string;
  readonly sourceType: string;
  readonly documentTitle: string;
  /** Compact plain-English source label for buttons (e.g. "Q2 FY27 earnings call · p. 16") */
  readonly shortSourceLabel?: string | null;
  readonly filingDate: string;
  readonly fiscalPeriod?: string | null;
  readonly fiscalPeriodEndDate?: string | null;
  /** Exact verbatim excerpt (when verifiedVerbatim=true) OR Lattice plain-English summary */
  readonly verbatimQuote: string;
  /** Strictly separates verbatim PDF matches from honest Lattice summaries */
  readonly citationMode: CitationMode;
  /** True ONLY when verbatimQuote is programmatically verified word-for-word against sourceUrl */
  readonly verifiedVerbatim: boolean;
  readonly verifiedInSource: boolean;
  readonly pageRef?: string | null;
  readonly pageNumber?: number | null;
  readonly claimFacet?: string | null;
  readonly sourceUrl?: string | null;
  readonly sourceLinkKind?: SourceLinkKind | null;
  readonly contextBefore?: string | null;
  readonly contextAfter?: string | null;
  readonly citationRole?: "LEGACY_EXPOSURE" | "ADAPTATION_PIVOT" | string | null;
  readonly invalidationCondition?: string | null;
}

export interface ThreeAxisClassification {
  readonly evidenceCertainty: EvidenceCertainty;
  readonly financialMateriality: FinancialMateriality;
  readonly commercialMaturity: CommercialMaturity;
  readonly materialityScopeNote?: string | null;
  readonly hypothesisTag?: HypothesisTag | null;
}

export type CapTier = "ALL" | "LARGE" | "MID" | "SMALL";
export type SpecificCapTier = Exclude<CapTier, "ALL">;

export const CAP_TIER_LABELS: Readonly<Record<CapTier, string>> = {
  ALL: "All",
  LARGE: "Large",
  MID: "Mid",
  SMALL: "Small",
};

export interface CompanyThemeMembership {
  readonly companyId?: string;
  readonly isin: string;
  readonly nseSymbol: string;
  readonly companyName: string;
  readonly status: "ACTIVE" | "EXITED_DIVESTED";
  readonly entityRole?:
    | "PRODUCER"
    | "SUPPLIER"
    | "OPERATOR"
    | "FINANCIER"
    | "DISTRIBUTOR"
    | "CUSTOMER"
    | "SUBSTITUTE"
    | string
    | null;
  readonly isPrimaryBusiness?: boolean;
  readonly roleSummary: string;
  /** Concise <=62-char plain-English role readable without truncation on 360px phones */
  readonly economicRole?: string | null;
  /** Tight 4-8 word share note (e.g. "₹900 Cr (~4%) of ₹25,100 Cr order book") */
  readonly plainShareSummary?: string | null;
  readonly materialityBasis?: string | null;
  readonly contextThesis: string;
  /** Tight 2-sentence factual summary with zero scope-note duplication */
  readonly contextualThesis?: string | null;
  readonly classification: ThreeAxisClassification;
  readonly citations: readonly Citation[];
  readonly exitEffectiveDate?: string | null;
  readonly archiveBadge?: string | null;
  readonly retainedThemeIds?: readonly string[];
  readonly invalidationCondition?: string | null;
  readonly lastCheckedDate?: string | null;
  readonly valueChainLayer?: string | null;
  readonly financialCharacteristics?: readonly string[];
  readonly niftySubindex?: string;
  readonly capTier?: SpecificCapTier;
}

export interface FinancialRuleSpec {
  readonly code?: string;
  readonly formula: string;
  readonly windowYears?: number | string;
  readonly accountingBasis?: string;
  readonly excludedSectors?: readonly string[];
  readonly falsePositiveGuard?: string;
  readonly antiDistressChecks?: readonly string[];
}

export interface MacroDetailsSpec {
  readonly code?: string;
  readonly shock: string;
  readonly transmissionPath: string;
  readonly timeHorizon?: string;
  readonly counterforce: string;
  readonly failureCondition: string;
  readonly dualCitationRequired?: boolean;
}

export interface ThemeCard {
  readonly themeId: string;
  readonly slug: string;
  readonly name: string;
  readonly shortName?: string | null;
  readonly familyId?: string | null;
  readonly themeKind: ThemeKind;
  readonly status?: "LIVE" | "PENDING" | "REJECTED";
  readonly archetypeId: ThemeArchetypeId;
  readonly pastelFamilyId: PastelFamilyId;
  readonly polarity: ThemePolarity;
  readonly question?: string | null;
  readonly oneLineThesis: string;
  /** Tight <=100-char editorial summary for Home cards and compact Theme header */
  readonly shortThesis?: string | null;
  readonly inclusionRule?: string | null;
  readonly exclusionRule?: string | null;
  readonly evidenceRequired?: string | null;
  readonly parentThemeId?: string | null;
  readonly subthemeIds?: readonly string[];
  readonly relatedThemeIds?: readonly string[];
  readonly searchSynonyms?: readonly string[];
  readonly workedNarrative?: string | null;
  readonly financialRule?: FinancialRuleSpec | null;
  readonly macroDetails?: MacroDetailsSpec | null;
  readonly membershipModel: "VARIABLE_EVIDENCE_DRIVEN";
  readonly heroImage?: string | null;
  readonly heroAlt?: string | null;
  /** Hand-drawn charcoal & Prussian-indigo pen-and-ink spot illustration (blended via multiply) */
  readonly sketchImage?: string | null;
  readonly sketchAlt?: string | null;
  readonly activeMembers: readonly CompanyThemeMembership[];
  readonly exitedOrDivested: readonly CompanyThemeMembership[];
  readonly valueChainEdges: readonly ValueChainEdge[];
  readonly hypothesisTags?: readonly HypothesisTag[];
  readonly disambiguationNotes?: readonly string[];
  readonly isLaunchTheme?: boolean;
  readonly featuredOrder?: number;
}

export interface CompanyProfile {
  readonly companyId?: string;
  readonly isin: string;
  readonly nseSymbol: string;
  readonly companyName: string;
  readonly legalName: string;
  readonly niftySubindex: string;
  readonly capTier: SpecificCapTier;
  readonly series?: string;
  readonly legacyNseIndustry: string;
  readonly coverageStatus?: "ACTIVE" | "PENDING_RESEARCH";
  readonly membershipStatus?: "ACTIVE" | "FORMER" | string;
  /** Concise <=85-char plain-English description of what the business sells */
  readonly whatItDoes?: string | null;
  readonly businessOverview?: string | null;
  readonly businessEssence?: string;
  readonly aliases?: readonly string[];
  readonly historicalNames?: readonly string[];
  readonly geographyCorridor?: string;
  readonly valueChainLayers?: readonly string[];
  readonly financialCharacteristics: readonly string[];
  readonly macroSensitivities?: readonly string[];
  readonly supplyChainNeighbors?: {
    readonly upstream?: readonly string[];
    readonly peers?: readonly string[];
    readonly downstream?: readonly string[];
  };
  readonly activeThemeIds: readonly string[];
  readonly exitedThemeIds: readonly string[];
}

export interface CrossSectorConnection {
  readonly id: string;
  readonly isin: string;
  readonly nseSymbol: string;
  readonly companyName: string;
  readonly legacyNseIndustry: string;
  readonly eyebrow: string;
  readonly bridgeNote: string;
  readonly originThemeId: string;
  readonly targetThemeIds: readonly string[];
  readonly highlightSummary?: string;
  readonly citation?: Citation | null;
  readonly axisSummary?: readonly {
    readonly themeId: string;
    readonly themeName: string;
    readonly classification: ThreeAxisClassification;
  }[];
}

export interface HomeJuxtaposition {
  readonly id: string;
  readonly nseSymbol: string;
  readonly companyName: string;
  readonly isin?: string;
  readonly conventionalLabel: string;
  readonly realEconomyLine: string;
  readonly themeId: string;
  readonly themeName?: string;
  readonly secondaryThemeId?: string;
  readonly secondaryThemeName?: string;
}

export interface MoneyFlowStep {
  readonly stepNumber: number;
  readonly stage: string;
  readonly payer?: string;
  readonly recipient?: string;
  readonly feeUnit?: string;
  readonly timing?: string;
  readonly risk?: string;
  readonly isOptionalOrParallel?: boolean;
  readonly linkedThemeId?: string;
  readonly exampleNifty500Symbols?: readonly string[];
  readonly description?: string;
}

export interface MoneyFlowJourney {
  readonly journeyId: string;
  readonly title: string;
  readonly question?: string;
  readonly summary: string;
  readonly caveat?: string;
  readonly steps: readonly MoneyFlowStep[];
}

export interface DiscoveryPrompt {
  readonly promptId: string;
  readonly question: string;
  readonly subtitle?: string;
  readonly targetThemeIds?: readonly string[];
  readonly journeyId?: string;
  readonly searchQuery?: string;
}

export interface FinancialCharacteristicDef {
  readonly id: string;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly searchAliases?: readonly string[];
}

export interface CuratedInquiry {
  readonly id: string;
  readonly question: string;
  readonly subtitle?: string;
  readonly themeId?: string;
  readonly searchQuery?: string;
  readonly lenses?: readonly string[];
  readonly journeyId?: string;
}

export interface RosterMeta {
  readonly indexName: string;
  readonly effectiveDate: string;
  readonly sourceUrl?: string;
  readonly contentSha256?: string;
  readonly freshnessStatus?: string;
  readonly totalIssuers: number;
  readonly bySeries?: Readonly<Record<string, number>>;
}

export interface KnownOutsideIssuer {
  readonly nseSymbol: string;
  readonly isin?: string;
  readonly registeredName: string;
  readonly displayName: string;
  readonly aliases?: readonly string[];
  readonly note?: string;
  readonly checkedAgainstSnapshotDate?: string;
}

export interface AtlasSnapshot {
  readonly schemaVersion: string;
  readonly universe: string;
  readonly asOfDate: string;
  readonly generatedAtIso?: string;
  readonly rosterMeta?: RosterMeta | null;
  readonly archetypes: readonly ArchetypeDefinition[];
  readonly families: readonly ThemeFamily[];
  readonly themes: readonly ThemeCard[];
  readonly companies: readonly CompanyProfile[];
  readonly crossSectorConnections: readonly CrossSectorConnection[];
  readonly homeJuxtapositions: readonly HomeJuxtaposition[];
  readonly moneyFlowJourneys: readonly MoneyFlowJourney[];
  readonly curatedHomepageThemeIds: readonly string[];
  readonly curatedDiscoveryPrompts: readonly DiscoveryPrompt[];
  readonly curatedInquiries: readonly CuratedInquiry[];
  readonly deprecatedThemeRedirects: Readonly<Record<string, string>>;
  readonly knownOutsideUniverse: readonly KnownOutsideIssuer[];
  readonly financialCharacteristicsCatalog: Readonly<Record<string, FinancialCharacteristicDef>>;
}

// ---------------------------------------------------------------------------
// 4. Secondary EOD Market Data (Replaceable NSE Bhavcopy / MCP Feed)
// ---------------------------------------------------------------------------

export interface CorporateActionNotice {
  readonly exDate: string;
  readonly actionType: string;
  readonly purpose: string;
  readonly adjustmentFactor: number;
}

export interface SecondaryEodQuote {
  readonly isin: string | null;
  readonly symbol: string;
  readonly closeInr: number;
  readonly prevCloseInr?: number | null;
  readonly dayChangePct: number | null;
  readonly tradeDate: string;
  readonly sourceName: string;
  readonly commercialPermitted: boolean;
  readonly pricesAdjusted?: boolean;
  readonly corporateActionNotice?: CorporateActionNotice | null;
  readonly fetchedAtIso?: string;
}

export interface QuotesSnapshot {
  readonly generatedAtIso: string;
  readonly tradeDate: string | null;
  readonly source: string;
  readonly providerId: string;
  readonly licenseScope: string;
  readonly commercialPermitted: boolean;
  readonly attributionText: string;
  readonly quotesBySymbol: Readonly<Record<string, SecondaryEodQuote>>;
  readonly quotesByIsin: Readonly<Record<string, SecondaryEodQuote>>;
}

// ---------------------------------------------------------------------------
// 5. Navigation, Directory Route, Personal Trail & Notebook State
// ---------------------------------------------------------------------------

export type PrimaryTab = "atlas" | "search" | "trails";

export type RouteState =
  | { readonly view: "home"; readonly archetypeFilter?: ThemeArchetypeId | "ALL" }
  | {
      readonly view: "directory";
      readonly familyId?: string;
      readonly kindFilter?: ThemeKind | "ALL";
    }
  | {
      readonly view: "theme";
      readonly themeId: string;
      readonly expandSymbol?: string;
      readonly fromThemeId?: string;
    }
  | { readonly view: "value-chain"; readonly themeId: string }
  | { readonly view: "search"; readonly query?: string; readonly lenses?: readonly string[] }
  | { readonly view: "trails" }
  | { readonly view: "company"; readonly symbol: string; readonly fromThemeId?: string };

export type LatticeRoute = RouteState;

export interface TrailStep {
  readonly themeId: string;
  readonly themeName: string;
  readonly visitedAtIso: string;
  readonly viaSymbol?: string;
  readonly viaEdgeVerb?: string;
}

export interface SavedNote {
  readonly id: string;
  readonly kind: "company_in_theme" | "company" | "theme";
  readonly nseSymbol?: string;
  readonly companyName?: string;
  readonly themeId?: string;
  readonly themeName?: string;
  readonly discoveryPath: readonly string[];
  readonly noteText: string;
  readonly savedAtIso: string;
}

export interface SavedTrail {
  readonly id: string;
  readonly title: string;
  readonly steps: readonly TrailStep[];
  readonly savedAtIso: string;
}

export interface CitationModalPayload {
  readonly citation: Citation;
  readonly companyName: string;
  readonly nseSymbol: string;
  readonly themeName?: string;
  readonly isin?: string;
}

// ---------------------------------------------------------------------------
// 6. Shared View & Component Prop Contracts (Cross-Builder Interface)
// ---------------------------------------------------------------------------

export interface LatticeAppContextValue {
  readonly atlas: AtlasSnapshot | null;
  readonly roster: Nifty500RosterSnapshot | null;
  readonly searchIndex: LatticeSearchIndex | null;
  readonly quotes: QuotesSnapshot | null;
  readonly loading: boolean;
  readonly error: string | null;
  readonly route: RouteState;
  readonly activeTab: PrimaryTab;
  readonly capTier: CapTier;
  readonly monochromeQuotes: boolean;
  readonly trail: readonly TrailStep[];
  readonly savedNotes: readonly SavedNote[];
  readonly savedTrails: readonly SavedTrail[];
  readonly bookmarkedThemeIds: readonly string[];
  readonly activeCitation: CitationModalPayload | null;
  readonly isMethodologyOpen: boolean;

  // Navigation
  navigate(next: RouteState, options?: { recordTrail?: boolean; viaSymbol?: string; viaEdgeVerb?: string }): void;
  goBack(): void;
  setCapTier(tier: CapTier): void;
  toggleMonochromeQuotes(): void;

  // Lookups, Directory & Production Search
  resolveThemeId(themeIdOrSlug: string): string;
  getTheme(themeId: string): ThemeCard | undefined;
  getFamily(familyId: string): ThemeFamily | undefined;
  getThemesForFamily(familyId: string): readonly ThemeCard[];
  getSubthemes(themeId: string): readonly ThemeCard[];
  getDeduplicatedThemeCompanyCount(themeId: string): number;
  getJourneyForTheme(themeId: string): MoneyFlowJourney | undefined;
  getArchetype(archetypeId: ThemeArchetypeId): ArchetypeDefinition | undefined;
  getCompany(symbolOrIsinOrId: string): CompanyProfile | undefined;
  getQuote(symbol: string, isin?: string | null): SecondaryEodQuote | null;
  search(query: string, options?: SearchOptions): SearchResult;
  getCompanyMemberships(symbolOrIsin: string): {
    readonly active: readonly { readonly theme: ThemeCard; readonly member: CompanyThemeMembership }[];
    readonly exited: readonly { readonly theme: ThemeCard; readonly member: CompanyThemeMembership }[];
  };
  matchesCapTier(memberOrCompany: { capTier?: SpecificCapTier; niftySubindex?: string; nseSymbol?: string }): boolean;

  // Exploration Trail & Notebook persistence
  rewindTrailTo(themeId: string): void;
  clearTrail(): void;
  saveCurrentTrail(customTitle?: string): SavedTrail | null;
  deleteSavedTrail(id: string): void;
  toggleBookmarkTheme(themeId: string): void;
  isThemeBookmarked(themeId: string): boolean;
  saveNote(input: {
    kind: SavedNote["kind"];
    nseSymbol?: string;
    companyName?: string;
    themeId?: string;
    themeName?: string;
    noteText?: string;
  }): SavedNote;
  updateNoteText(id: string, noteText: string): void;
  deleteNote(id: string): void;
  hasSavedNote(nseSymbol?: string, themeId?: string): boolean;

  // Modals (auto-closed on route change with focus restoration)
  openCitation(payload: CitationModalPayload): void;
  closeCitation(): void;
  openMethodology(): void;
  closeMethodology(): void;
}

// View & Component Props (owned by @pwa-atlas-builder)
export interface HomeAtlasViewProps {
  readonly archetypeFilter: ThemeArchetypeId | "ALL";
  readonly onSelectArchetype: (archetypeId: ThemeArchetypeId | "ALL") => void;
}

export interface DirectoryViewProps {
  readonly familyId?: string;
  readonly kindFilter?: ThemeKind | "ALL";
}

export interface ThemeDetailViewProps {
  readonly themeId: string;
  readonly initialExpandedSymbol?: string;
  readonly fromThemeId?: string;
}

export interface SplitFrameFolioCardProps {
  readonly theme: ThemeCard;
  readonly archetype?: ArchetypeDefinition;
  readonly variant?: "lead" | "featured" | "full" | "compact";
  readonly activeCountOverride?: number;
  readonly onSelect: (themeId: string) => void;
}

export interface ThreeAxisPillsProps {
  readonly classification: ThreeAxisClassification;
  readonly plainShareSummary?: string | null;
  readonly compact?: boolean;
  readonly onInfoClick?: () => void;
}

export interface CompanyRowDrawerProps {
  readonly theme: ThemeCard;
  readonly member: CompanyThemeMembership;
  readonly quote: SecondaryEodQuote | null;
  readonly isExpanded: boolean;
  readonly onToggle: () => void;
}

export interface CitationReaderDialogProps {
  readonly payload: CitationModalPayload | null;
  readonly onClose: () => void;
}

export interface ArchetypeSheetProps {
  readonly isOpen: boolean;
  readonly archetypes: readonly ArchetypeDefinition[];
  readonly selectedArchetype: ThemeArchetypeId | "ALL";
  readonly themeCountByArchetype: Readonly<Record<string, number>>;
  readonly onSelect: (archetypeId: ThemeArchetypeId | "ALL") => void;
  readonly onClose: () => void;
}

// View & Component Props (owned by @pwa-explorer-builder)
export interface ValueChainViewProps {
  readonly themeId: string;
}

export interface SearchViewProps {
  readonly initialQuery?: string;
  readonly initialLenses?: readonly string[];
}

export interface TrailsViewProps {}

export interface CompanyProfileViewProps {
  readonly symbol: string;
  readonly fromThemeId?: string;
}

export interface BreadcrumbTrailProps {
  readonly steps: readonly TrailStep[];
  readonly activeThemeId?: string;
  readonly embedded?: boolean;
  readonly onSelectStep: (themeId: string) => void;
}

export interface CausalLadderProps {
  readonly centerTheme: ThemeCard;
  readonly upstreamEdges: readonly { readonly edge: ValueChainEdge; readonly targetTheme: ThemeCard }[];
  readonly substituteEdges: readonly { readonly edge: ValueChainEdge; readonly targetTheme: ThemeCard }[];
  readonly downstreamEdges: readonly { readonly edge: ValueChainEdge; readonly targetTheme: ThemeCard }[];
  readonly onNavigateTheme: (targetThemeId: string, viaEdgeVerb: string) => void;
  readonly onOpenCenterTheme: () => void;
}

export interface CrossSectorSpotlightProps {
  readonly connection: CrossSectorConnection;
  readonly quote: SecondaryEodQuote | null;
  readonly onOpenTheme: (themeId: string, viaSymbol?: string) => void;
  readonly onOpenCompany: (symbol: string) => void;
}
