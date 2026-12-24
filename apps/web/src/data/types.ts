/**
 * Lattice Stage-1 PWA Core TypeScript Contracts
 *
 * Strictly synchronized with:
 * - packages/contracts/src/classification.mjs (3 orthogonal axes, max-2 citations, variable membership)
 * - packages/tokens/src/tokens.mjs (Alabaster & Mineral Atelier — 6 pastel families across 16 archetypes)
 * - services/market-data/src/port.d.ts (SecondaryEodQuote replaceable provider DTO)
 */

// ---------------------------------------------------------------------------
// 1. Three Orthogonal Classification Dimensions (Never Collapsed into 1 Score)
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
  | "NONE_OR_EXITED";

export type CommercialMaturity =
  | "AT_SCALE"
  | "SCALING_ORDER_BOOK"
  | "PILOT_MOU_RD"
  | "DIVESTED_WINDING_DOWN";

export interface AxisOptionMeta {
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly rank: number;
  readonly pillClass: string;
  readonly dashed?: boolean;
}

export const EVIDENCE_CERTAINTY_META: Readonly<Record<EvidenceCertainty, AxisOptionMeta>> = {
  AUDITED_STATUTORY: {
    label: "Audited / Statutory",
    shortLabel: "Audited",
    description: "Explicit Ind-AS 108 segment note, audited financial statement, or statutory XBRL filing.",
    rank: 1,
    pillClass: "axis-certainty-direct",
  },
  FILING_DISCLOSED: {
    label: "Filing Disclosed",
    shortLabel: "Filing Disclosed",
    description: "Verified BSE/NSE Reg 30 announcement, Annual Report MD&A, investor deck, or earnings transcript.",
    rank: 2,
    pillClass: "axis-certainty-documented",
  },
  EARLY_DISCLOSURE: {
    label: "Early Disclosure",
    shortLabel: "Early Disclosure",
    description: "Initial disclosed program or single early corporate filing awaiting follow-through.",
    rank: 3,
    pillClass: "axis-certainty-provisional",
  },
  EXITED_DIVESTED: {
    label: "Exited / Divested",
    shortLabel: "Exited",
    description: "Archival status: business unit was sold, carved out, or formally discontinued.",
    rank: 99,
    pillClass: "axis-certainty-exited",
  },
  INSUFFICIENT_OR_EXCLUDED: {
    label: "Insufficient / Excluded",
    shortLabel: "Unverified",
    description: "Insufficient primary disclosure to confirm active operating participation.",
    rank: 100,
    pillClass: "axis-certainty-unverified",
    dashed: true,
  },
};

export const FINANCIAL_MATERIALITY_META: Readonly<Record<FinancialMateriality, AxisOptionMeta>> = {
  PRIMARY: {
    label: "Primary (>25%)",
    shortLabel: "Primary (>25%)",
    description: "Core revenue, profit, or capital allocation pillar exceeding 25% of consolidated business.",
    rank: 1,
    pillClass: "axis-materiality-core",
  },
  MEANINGFUL: {
    label: "Meaningful (5–25%)",
    shortLabel: "Meaningful (5–25%)",
    description: "Disclosed meaningful operating vertical contributing roughly 5% to 25%.",
    rank: 2,
    pillClass: "axis-materiality-meaningful",
  },
  MINOR: {
    label: "Minor (<5%)",
    shortLabel: "Minor (<5%)",
    description: "Verified commercial or order-book participation currently below 5% of consolidated revenue.",
    rank: 3,
    pillClass: "axis-materiality-secondary",
  },
  UNDISCLOSED_BELOW_THRESHOLD: {
    label: "Undisclosed (<10% Ind-AS)",
    shortLabel: "Undisclosed (<10%)",
    description: "Confirmed business line embedded inside a broader segment without standalone revenue breakout.",
    rank: 4,
    pillClass: "axis-materiality-undisclosed",
    dashed: true,
  },
  NONE_OR_EXITED: {
    label: "None / Exited",
    shortLabel: "None / Exited",
    description: "Zero continuing financial exposure following divestiture or demerger.",
    rank: 99,
    pillClass: "axis-materiality-exited",
  },
};

export const COMMERCIAL_MATURITY_META: Readonly<Record<CommercialMaturity, AxisOptionMeta>> = {
  AT_SCALE: {
    label: "At Scale",
    shortLabel: "At Scale",
    description: "Established commercial deliveries and recurring operating revenue at industrial scale.",
    rank: 1,
    pillClass: "axis-maturity-scale",
  },
  SCALING_ORDER_BOOK: {
    label: "Scaling / Order Book",
    shortLabel: "Scaling / Order Book",
    description: "Binding multi-year contracts, meaningful order book ramp, or plant commissioning underway.",
    rank: 2,
    pillClass: "axis-maturity-scaling",
  },
  PILOT_MOU_RD: {
    label: "Pilot / MoU / R&D",
    shortLabel: "Pilot / MoU / R&D",
    description: "Strategic MoU, approved capex program, qualification samples, or pre-commercial R&D.",
    rank: 3,
    pillClass: "axis-maturity-pilot",
  },
  DIVESTED_WINDING_DOWN: {
    label: "Divested / Winding Down",
    shortLabel: "Divested",
    description: "Transferred, demerged, or formally winding down operations.",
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
// 2. Archetypes, Mineral Pastel Families & Value-Chain Edges
// ---------------------------------------------------------------------------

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
  UPSTREAM_SUPPLIES: { label: "Upstream Supply", zone: "upstream", badgeSymbol: "↑" },
  SHARED_CAPABILITY_BRIDGE: { label: "Shared Capability", zone: "upstream", badgeSymbol: "↔" },
  ENABLES_TECH: { label: "Enabling Technology", zone: "upstream", badgeSymbol: "↑" },
  SUBSTITUTES: { label: "Supply Substitute", zone: "substitute", badgeSymbol: "⇄" },
  DISRUPTS_LEGACY: { label: "Structural Shift", zone: "substitute", badgeSymbol: "↻" },
  COMPETES_WITH: { label: "Parallel Path", zone: "substitute", badgeSymbol: "⇄" },
  DOWNSTREAM_BUYS: { label: "Downstream Demand", zone: "downstream", badgeSymbol: "↓" },
  CO_BENEFICIARY_MACRO: { label: "Macro Co-Movement", zone: "downstream", badgeSymbol: "↓" },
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

export interface ValueChainEdge {
  readonly targetThemeId: string;
  readonly edgeType: ValueChainEdgeType;
  readonly strengthTier?: string;
  readonly relationshipVerb: string;
}

// ---------------------------------------------------------------------------
// 3. Citations, Memberships, Theme Cards & Company Profiles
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

export interface Citation {
  readonly citationId: string;
  readonly sourceType: string;
  readonly documentTitle: string;
  readonly filingDate: string;
  readonly fiscalPeriodEndDate?: string | null;
  readonly verbatimQuote: string;
  readonly verifiedInSource: boolean;
  readonly pageRef?: string | null;
  readonly claimFacet?: string | null;
  readonly sourceUrl?: string | null;
  readonly contextBefore?: string | null;
  readonly contextAfter?: string | null;
  readonly citationRole?: "LEGACY_EXPOSURE" | "ADAPTATION_PIVOT" | string | null;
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
  readonly isin: string;
  readonly nseSymbol: string;
  readonly companyName: string;
  readonly status: "ACTIVE" | "EXITED_DIVESTED";
  readonly roleSummary: string;
  readonly contextThesis: string;
  readonly classification: ThreeAxisClassification;
  readonly citations: readonly Citation[];
  readonly exitEffectiveDate?: string | null;
  readonly archiveBadge?: string | null;
  readonly retainedThemeIds?: readonly string[];
  readonly valueChainLayer?: string | null;
  readonly financialCharacteristics?: readonly string[];
  readonly niftySubindex?: string;
  readonly capTier?: SpecificCapTier;
}

export interface ThemeCard {
  readonly themeId: string;
  readonly slug: string;
  readonly name: string;
  readonly archetypeId: ThemeArchetypeId;
  readonly pastelFamilyId: PastelFamilyId;
  readonly polarity: ThemePolarity;
  readonly oneLineThesis: string;
  readonly membershipModel: "VARIABLE_EVIDENCE_DRIVEN";
  readonly heroImage?: string | null;
  readonly heroAlt?: string | null;
  readonly activeMembers: readonly CompanyThemeMembership[];
  readonly exitedOrDivested: readonly CompanyThemeMembership[];
  readonly valueChainEdges: readonly ValueChainEdge[];
  readonly hypothesisTags?: readonly HypothesisTag[];
  readonly disambiguationNotes?: readonly string[];
  readonly isLaunchTheme?: boolean;
  readonly featuredOrder?: number;
}

export interface CompanyProfile {
  readonly isin: string;
  readonly nseSymbol: string;
  readonly companyName: string;
  readonly legalName: string;
  readonly niftySubindex: string;
  readonly capTier: SpecificCapTier;
  readonly legacyNseIndustry: string;
  readonly businessEssence?: string;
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
}

export interface AtlasSnapshot {
  readonly schemaVersion: string;
  readonly universe: string;
  readonly asOfDate: string;
  readonly generatedAtIso?: string;
  readonly archetypes: readonly ArchetypeDefinition[];
  readonly themes: readonly ThemeCard[];
  readonly companies: readonly CompanyProfile[];
  readonly crossSectorConnections: readonly CrossSectorConnection[];
  readonly curatedInquiries: readonly CuratedInquiry[];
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
// 5. Navigation, Personal Exploration Trail & Notebook State
// ---------------------------------------------------------------------------

export type PrimaryTab = "atlas" | "search" | "trails";

export type RouteState =
  | { readonly view: "home"; readonly archetypeFilter?: ThemeArchetypeId | "ALL" }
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

  // Lookups & formatters
  getTheme(themeId: string): ThemeCard | undefined;
  getArchetype(archetypeId: ThemeArchetypeId): ArchetypeDefinition | undefined;
  getCompany(symbolOrIsin: string): CompanyProfile | undefined;
  getQuote(symbol: string, isin?: string | null): SecondaryEodQuote | null;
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

  // Modals
  openCitation(payload: CitationModalPayload): void;
  closeCitation(): void;
  openMethodology(): void;
  closeMethodology(): void;
}

// View Props (owned by @pwa-atlas-builder)
export interface HomeAtlasViewProps {
  readonly archetypeFilter: ThemeArchetypeId | "ALL";
  readonly onSelectArchetype: (archetypeId: ThemeArchetypeId | "ALL") => void;
}

export interface ThemeDetailViewProps {
  readonly themeId: string;
  readonly initialExpandedSymbol?: string;
  readonly fromThemeId?: string;
}

export interface SplitFrameFolioCardProps {
  readonly theme: ThemeCard;
  readonly archetype?: ArchetypeDefinition;
  readonly variant?: "featured" | "full" | "compact";
  readonly activeCountOverride?: number;
  readonly onSelect: (themeId: string) => void;
}

export interface ThreeAxisPillsProps {
  readonly classification: ThreeAxisClassification;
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

// View Props (owned by @pwa-explorer-builder)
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
