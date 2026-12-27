/**
 * Lattice v2 Core TypeScript Contracts (Complete NIFTY 500 Economic Atlas)
 *
 * Supports:
 * - 12 Superthemes -> Themes -> Subthemes -> Economic Role Groups -> Listed Companies
 * - Multi-parent canonical theme references (single canonical theme & company identity)
 * - Typed theme relationships (§9) with natural plain-English labels & zero boilerplate
 * - Reusable Visual Storytelling diagram specs across all 6 paradigms (§8)
 * - Reorganised Business Characteristics (§10A: 4 groups) & Economic Scenarios (§10B)
 * - Non-blocking NIFTY 50 Market Index snapshot (§2A) & Stock Logo manifest (§11)
 * - Strict Citation Honesty ("Verified excerpt" vs "Lattice summary")
 * - Full backward compatibility with all existing v1 views, routes, and 500-company coverage
 */

import type {
  LatticeSearchIndex,
  Nifty500RosterSnapshot,
  SearchCompanyResult,
  SearchOptions,
  SearchResult,
  SearchSuperthemeResult,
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

/** Plain-English exposure stages for Company Profile participation cards (§11C). */
export type ExposureStageLabel =
  | "Established business"
  | "Growing commercial activity"
  | "Emerging opportunity"
  | "Pilot or research initiative"
  | "Historical or divested activity";

// ---------------------------------------------------------------------------
// 2. Superthemes, Theme Kinds, Families, Archetypes & Typed Relationships
// ---------------------------------------------------------------------------

export type SuperthemeId =
  | "sup_urbanisation"
  | "sup_making_in_india"
  | "sup_savings_markets"
  | "sup_mobility_trade"
  | "sup_energy_power"
  | "sup_digital_india"
  | "sup_healthcare_longevity"
  | "sup_banking_credit"
  | "sup_farm_to_shelf"
  | "sup_indian_consumer"
  | "sup_industrial_materials"
  | "sup_travel_leisure"
  | (string & {});

export interface SuperthemeHotspot {
  readonly id: string;
  readonly label: string;
  /** Horizontal coordinate 0–100 on the 4:3 hero illustration */
  readonly x: number;
  /** Vertical coordinate 0–100 on the 4:3 hero illustration */
  readonly y: number;
  readonly description?: string | null;
  readonly targetThemeId?: string | null;
  readonly branchId?: string | null;
  readonly companySymbols?: readonly string[];
}

export interface SuperthemeBranch {
  readonly id: string;
  readonly title: string;
  readonly description?: string | null;
  /** Ordered canonical theme IDs belonging to this branch (primary + cross-linked) */
  readonly themeIds: readonly string[];
  readonly primaryThemeIds?: readonly string[];
  readonly secondaryThemeIds?: readonly string[];
}

export type SuperthemePresentationMode = "spatial_scene" | "independent_collection";

export type ThemeIllustrationMode = "editorial" | "3d" | "typography";

export type IllustrationRegistryStatus = "READY" | "PENDING_ART";

export interface IllustrationRegistrySuperthemeEntry {
  readonly id: SuperthemeId;
  readonly title: string;
  readonly path: string;
  readonly alt: string;
  readonly visualSubject: string;
  readonly status: IllustrationRegistryStatus;
}

export interface IllustrationRegistryThemeEntry {
  readonly themeId: string;
  readonly name: string;
  readonly themeKind: ThemeKind;
  readonly path: string;
  readonly alt: string;
  readonly visualSubject: string;
  readonly status: IllustrationRegistryStatus;
}

export interface IllustrationRegistry {
  readonly schemaVersion: string;
  readonly updatedAtIso: string;
  readonly owner: string;
  readonly description: string;
  readonly invariants: {
    readonly superthemeCount: number;
    readonly liveThemeCount: number;
    readonly totalUniqueAssets: number;
    readonly forbidLegacy3dPaths: boolean;
    readonly forbidDuplicatePaths: boolean;
    readonly forbidDuplicateSha256: boolean;
  };
  readonly superthemes: Readonly<Record<string, IllustrationRegistrySuperthemeEntry>>;
  readonly themes: Readonly<Record<string, IllustrationRegistryThemeEntry>>;
}

export interface SuperthemeDefinition {
  readonly id: SuperthemeId;
  readonly order: number;
  readonly slug: string;
  readonly title: string;
  readonly oneLineIntro: string;
  /** Subtle mineral paper tint hex/CSS colour for chapter identity */
  readonly accentTint: string;
  /** Deep mineral ink hex/CSS colour for active borders & accents */
  readonly accentInk: string;
  readonly pastelFamilyId: PastelFamilyId;
  readonly heroIllustration: string;
  readonly heroFallbackIllustration?: string | null;
  readonly heroAlt: string;
  /** Distinguishes spatial cutaway scenes (e.g. Urbanisation) from independent card collections (e.g. Travel, Banking) */
  readonly presentationMode?: SuperthemePresentationMode;
  readonly featuredStoryId?: string | null;
  readonly hotspots: readonly SuperthemeHotspot[];
  readonly branches: readonly SuperthemeBranch[];
  readonly searchSynonyms?: readonly string[];
}

export interface CollectionIllustrations {
  readonly characteristics: string;
  readonly scenarios: string;
}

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
    label: "Economic themes",
    shortLabel: "Business theme",
    description: "Real-economy products, services, and supply chains explaining how each business earns money.",
    cardClass: "theme-kind-business",
    badgeClass: "kind-badge kind-badge--business",
  },
  FINANCIAL_CHARACTERISTIC: {
    id: "FINANCIAL_CHARACTERISTIC",
    label: "Business characteristics",
    shortLabel: "Characteristic",
    description: "Cross-industry financial and operating patterns verified from multi-year company accounts.",
    cardClass: "theme-kind-financial",
    badgeClass: "kind-badge kind-badge--financial",
  },
  MACRO_SCENARIO: {
    id: "MACRO_SCENARIO",
    label: "Economic scenarios",
    shortLabel: "Scenario",
    description: "Conditional economic shifts showing transmission mechanisms, counterforces, and exposed businesses.",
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

/** V2/V3 Typed Theme Relationships (§9 & Page 4 — strictly separates genuine supply chains from sensitivities and adjacent themes). */
export type TypedRelationshipType =
  | "UPSTREAM_SUPPLIER"
  | "DOWNSTREAM_CUSTOMER"
  | "ACTUAL_SUPPLIER"
  | "ACTUAL_CUSTOMER"
  | "INDUSTRY_DEPENDENCY"
  | "ENABLES_DOWNSTREAM"
  | "SHARED_TECHNOLOGY"
  | "COMPLEMENTARY_PRODUCT"
  | "COMPETING_TECHNOLOGY"
  | "SUBSTITUTE"
  | "MACRO_EXPOSURE"
  | "FINANCIAL_INTERMEDIARY";

/** Legacy v1 edge types retained strictly for backward compatibility with older snapshots/views. */
export type LegacyValueChainEdgeType =
  | "UPSTREAM_SUPPLIES"
  | "DOWNSTREAM_BUYS"
  | "ENABLES_TECH"
  | "SUBSTITUTES"
  | "CO_BENEFICIARY_MACRO"
  | "SHARED_CAPABILITY_BRIDGE"
  | "COMPETES_WITH"
  | "DISRUPTS_LEGACY";

export type ValueChainEdgeType = TypedRelationshipType | LegacyValueChainEdgeType;

export type RelationshipDisplayGroup =
  | "needs"
  | "uses"
  | "shared_tech"
  | "connected"
  | "alternatives"
  | "macro"
  | "intermediary";

export interface EdgeTypeMeta {
  readonly label: string;
  readonly zone: "upstream" | "substitute" | "downstream";
  readonly displayGroup: RelationshipDisplayGroup;
  readonly direction: "incoming" | "outgoing" | "bidirectional";
  readonly badgeSymbol: string;
  readonly requiresFilingEvidence?: boolean;
}

export const TYPED_RELATIONSHIP_TYPES: readonly TypedRelationshipType[] = [
  "UPSTREAM_SUPPLIER",
  "DOWNSTREAM_CUSTOMER",
  "ACTUAL_SUPPLIER",
  "ACTUAL_CUSTOMER",
  "INDUSTRY_DEPENDENCY",
  "ENABLES_DOWNSTREAM",
  "SHARED_TECHNOLOGY",
  "COMPLEMENTARY_PRODUCT",
  "COMPETING_TECHNOLOGY",
  "SUBSTITUTE",
  "MACRO_EXPOSURE",
  "FINANCIAL_INTERMEDIARY",
];

export const VALUE_CHAIN_EDGE_META: Readonly<Record<ValueChainEdgeType, EdgeTypeMeta>> = {
  // Purified Supply Chain Types (Page 4)
  UPSTREAM_SUPPLIER: {
    label: "Upstream",
    zone: "upstream",
    displayGroup: "needs",
    direction: "incoming",
    badgeSymbol: "→",
  },
  DOWNSTREAM_CUSTOMER: {
    label: "Downstream",
    zone: "downstream",
    displayGroup: "uses",
    direction: "outgoing",
    badgeSymbol: "→",
  },
  // V2 Typed Relationships (§9)
  ACTUAL_SUPPLIER: {
    label: "Verified supplier",
    zone: "upstream",
    displayGroup: "needs",
    direction: "incoming",
    badgeSymbol: "→",
    requiresFilingEvidence: true,
  },
  INDUSTRY_DEPENDENCY: {
    label: "What it needs",
    zone: "upstream",
    displayGroup: "needs",
    direction: "incoming",
    badgeSymbol: "→",
  },
  ACTUAL_CUSTOMER: {
    label: "Verified customer",
    zone: "downstream",
    displayGroup: "uses",
    direction: "outgoing",
    badgeSymbol: "→",
    requiresFilingEvidence: true,
  },
  ENABLES_DOWNSTREAM: {
    label: "Who uses it",
    zone: "downstream",
    displayGroup: "uses",
    direction: "outgoing",
    badgeSymbol: "→",
  },
  SHARED_TECHNOLOGY: {
    label: "Shared technology",
    zone: "substitute",
    displayGroup: "shared_tech",
    direction: "bidirectional",
    badgeSymbol: "↔",
  },
  COMPLEMENTARY_PRODUCT: {
    label: "Connected industries",
    zone: "substitute",
    displayGroup: "connected",
    direction: "bidirectional",
    badgeSymbol: "↔",
  },
  FINANCIAL_INTERMEDIARY: {
    label: "Financial intermediary",
    zone: "substitute",
    displayGroup: "intermediary",
    direction: "bidirectional",
    badgeSymbol: "↔",
  },
  COMPETING_TECHNOLOGY: {
    label: "Alternatives",
    zone: "substitute",
    displayGroup: "alternatives",
    direction: "bidirectional",
    badgeSymbol: "⇄",
  },
  SUBSTITUTE: {
    label: "Alternatives",
    zone: "substitute",
    displayGroup: "alternatives",
    direction: "bidirectional",
    badgeSymbol: "⇄",
  },
  MACRO_EXPOSURE: {
    label: "What could affect it",
    zone: "substitute",
    displayGroup: "macro",
    direction: "incoming",
    badgeSymbol: "↗",
  },

  // Legacy v1 fallbacks (mapped to clean §9 labels without conflating shared tech/macro)
  UPSTREAM_SUPPLIES: {
    label: "What it needs",
    zone: "upstream",
    displayGroup: "needs",
    direction: "incoming",
    badgeSymbol: "→",
  },
  ENABLES_TECH: {
    label: "Shared technology",
    zone: "substitute",
    displayGroup: "shared_tech",
    direction: "bidirectional",
    badgeSymbol: "↔",
  },
  SHARED_CAPABILITY_BRIDGE: {
    label: "Shared technology",
    zone: "substitute",
    displayGroup: "shared_tech",
    direction: "bidirectional",
    badgeSymbol: "↔",
  },
  SUBSTITUTES: {
    label: "Alternatives",
    zone: "substitute",
    displayGroup: "alternatives",
    direction: "bidirectional",
    badgeSymbol: "⇄",
  },
  DISRUPTS_LEGACY: {
    label: "Alternatives",
    zone: "substitute",
    displayGroup: "alternatives",
    direction: "bidirectional",
    badgeSymbol: "↻",
  },
  COMPETES_WITH: {
    label: "Alternatives",
    zone: "substitute",
    displayGroup: "alternatives",
    direction: "bidirectional",
    badgeSymbol: "⇄",
  },
  DOWNSTREAM_BUYS: {
    label: "Who uses it",
    zone: "downstream",
    displayGroup: "uses",
    direction: "outgoing",
    badgeSymbol: "→",
  },
  CO_BENEFICIARY_MACRO: {
    label: "What could affect it",
    zone: "substitute",
    displayGroup: "macro",
    direction: "incoming",
    badgeSymbol: "↗",
  },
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
  readonly description?: string | null;
  readonly reverseVerb?: string | null;
  readonly reverseDescription?: string | null;
  readonly roleLabel?: string | null;
  readonly reverseRoleLabel?: string | null;
  readonly verifiedByFiling?: boolean;
  readonly citationId?: string | null;
}

export interface ResolvedThemeConnection {
  readonly edge: ValueChainEdge;
  readonly targetTheme: ThemeCard;
  readonly meta: EdgeTypeMeta;
  readonly explanation: string;
}

/** Snapshot item for Economic Sensitivities (strictly separate from Supply Chain — Page 4). */
export interface EconomicSensitivityItem {
  readonly id?: string;
  readonly themeId?: string | null;
  readonly targetThemeId?: string | null;
  readonly label?: string;
  readonly title?: string;
  readonly kind?: "MACRO_SCENARIO" | "FINANCIAL_CHARACTERISTIC" | "ECONOMIC_DRIVER";
  readonly direction?: VisualStoryEffectDirection;
  readonly explanation: string;
  readonly note?: string | null;
}

/** Snapshot item for Related / Adjacent Themes (shared tech, alternatives, connected industries — strictly outside Upstream/Downstream). */
export interface AdjacentThemeItem {
  readonly targetThemeId: string;
  readonly relationshipType?: ValueChainEdgeType;
  readonly edgeType?: ValueChainEdgeType;
  readonly label?: string;
  readonly relationshipLabel?: string;
  readonly explanation: string;
}

export interface SupplyChainNodeLink {
  readonly targetThemeId: string;
  readonly targetTheme: ThemeCard;
  readonly roleLabel: string;
  readonly transferNote: string;
  readonly edgeType: ValueChainEdgeType;
  readonly verifiedByFiling?: boolean;
  readonly citationId?: string | null;
}

export interface EconomicSensitivityEntry {
  readonly id: string;
  readonly themeId?: string | null;
  readonly targetThemeId?: string | null;
  readonly targetTheme?: ThemeCard | null;
  readonly title: string;
  readonly explanation: string;
  readonly note?: string | null;
  readonly direction?: VisualStoryEffectDirection;
  readonly kind: "MACRO_SCENARIO" | "FINANCIAL_CHARACTERISTIC" | "ECONOMIC_DRIVER";
}

export interface AdjacentThemeLink {
  readonly targetThemeId: string;
  readonly targetTheme: ThemeCard;
  readonly relationshipLabel: string;
  readonly explanation: string;
  readonly edgeType: ValueChainEdgeType;
}

/** Purified 3-class relationship model for Page 4 ThemeConnectionsGraph & ValueChainView. */
export interface SupplyChainGraph {
  readonly upstream: readonly SupplyChainNodeLink[];
  readonly downstream: readonly SupplyChainNodeLink[];
  readonly economicSensitivities: readonly EconomicSensitivityEntry[];
  readonly adjacentThemes: readonly AdjacentThemeLink[];
  readonly illustrativeFootnote: string;
}

// ---------------------------------------------------------------------------
// 3B. Interactive Explorable 3D Mechanical Assemblies (Page 3 & Page 6)
// ---------------------------------------------------------------------------

export interface AssemblyPartAnchor {
  readonly x: number;
  readonly y: number;
}

export interface InteractiveAssemblyPart {
  readonly id: string;
  readonly label: string;
  readonly shortRole: string;
  readonly explanation?: string | null;
  readonly detail?: string | null;
  readonly highlightImage: string;
  readonly highlightAlt?: string | null;
  readonly linkedThemeId?: string | null;
  readonly companySymbols: readonly string[];
  /** V6 explicit separation: filing-demonstrated participation vs adjacent manufacturing capability */
  readonly demonstratedCompanySymbols?: readonly string[];
  readonly adjacentCompanySymbols?: readonly string[];
  readonly evidenceNote?: string | null;
  readonly anchor?: AssemblyPartAnchor | null;
}

export interface AssemblySeparatePath {
  readonly id?: string;
  readonly label: string;
  readonly description: string;
  readonly targetThemeId: string;
  readonly companySymbols?: readonly string[];
}

export type AssemblyInteractionMode = "cad_layers" | "hotspots";

export interface InteractiveAssemblySpec {
  readonly assemblyId: string;
  readonly themeId: string;
  readonly linkedThemeIds?: readonly string[];
  readonly interactionMode?: AssemblyInteractionMode;
  readonly title: string;
  readonly subtitle?: string | null;
  readonly overviewImage: string;
  readonly overviewAlt?: string | null;
  readonly explodedImage?: string | null;
  readonly explodedAlt?: string | null;
  readonly caveat?: string | null;
  readonly disclaimerNote?: string | null;
  readonly parts: readonly InteractiveAssemblyPart[];
  readonly separatePaths?: readonly AssemblySeparatePath[];
}

// ---------------------------------------------------------------------------
// 3. Economic Role Groupings (§7), Visual Storytelling (§8) & Collections (§10)
// ---------------------------------------------------------------------------

export interface ThemeRoleGroup {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly order: number;
}

export interface ResolvedThemeRoleGroup {
  readonly group: ThemeRoleGroup;
  readonly members: readonly CompanyThemeMembership[];
}

export type VisualStoryParadigm =
  | "physical_supply_chain"
  | "product_decomposition"
  | "financial_flow"
  | "cause_and_effect"
  | "infrastructure_ecosystem"
  | "business_lifecycle";

export type VisualStoryNodeGroup =
  | "primary"
  | "support"
  | "optional"
  | "trigger"
  | "mechanism"
  | "outcome"
  | "component"
  | "subcomponent";

export type VisualStoryEffectDirection =
  | "tailwind"
  | "headwind"
  | "mixed"
  | "conditional";

export type VisualStoryEdgeKind =
  | "money_flow"
  | "operational_support"
  | "ownership"
  | "optional_intermediary"
  | "physical_flow"
  | "causal"
  | "counterforce"
  | "decomposition";

export interface VisualStoryNode {
  readonly id: string;
  /** Concise 2–5 word label (§13) */
  readonly label: string;
  readonly shortCaption?: string | null;
  readonly order?: number;
  readonly group?: VisualStoryNodeGroup;
  readonly parentNodeId?: string | null;
  readonly illustration?: string | null;
  readonly iconKey?: string | null;
  /** Optional percentage coordinates (0–100) for spatial diagrams */
  readonly x?: number;
  readonly y?: number;
  readonly whatItDoes?: string | null;
  readonly howTheyEarn?: string | null;
  readonly moneyFlowNote?: string | null;
  readonly timing?: string | null;
  readonly keyRisk?: string | null;
  readonly valueGenerated?: string | null;
  readonly effectDirection?: VisualStoryEffectDirection;
  readonly conditionNote?: string | null;
  readonly linkedThemeId?: string | null;
  readonly companySymbols?: readonly string[];
  readonly evidenceNote?: string | null;
}

export interface VisualStoryEdge {
  readonly from: string;
  readonly to: string;
  readonly kind: VisualStoryEdgeKind;
  readonly label?: string | null;
}

export interface VisualStoryCounterforce {
  readonly id: string;
  readonly label: string;
  readonly explanation: string;
  readonly condition?: string | null;
  readonly affectsNodeIds?: readonly string[];
}

export interface VisualStorySpec {
  readonly storyId: string;
  readonly paradigm: VisualStoryParadigm;
  readonly title: string;
  readonly subtitle?: string | null;
  readonly themeId?: string | null;
  readonly linkedThemeIds?: readonly string[];
  readonly journeyId?: string | null;
  readonly superthemeId?: string | null;
  readonly heroIllustration?: string | null;
  readonly heroAlt?: string | null;
  readonly caveat?: string | null;
  readonly nodes: readonly VisualStoryNode[];
  readonly edges?: readonly VisualStoryEdge[];
  readonly counterforces?: readonly VisualStoryCounterforce[];
}

export type CharacteristicGroupId =
  | "how_companies_earn"
  | "how_companies_collect_cash"
  | "how_companies_are_financed"
  | "global_market_interaction";

export interface CharacteristicGroup {
  readonly id: CharacteristicGroupId;
  readonly order: number;
  readonly title: string;
  readonly subtitle: string;
  readonly themeIds: readonly string[];
  readonly upcomingLabels?: readonly string[];
}

export interface ScenarioMechanismItem {
  readonly id: string;
  readonly label: string;
  readonly direction: VisualStoryEffectDirection;
  readonly detail: string;
  readonly linkedThemeIds?: readonly string[];
}

// ---------------------------------------------------------------------------
// 4. Citations (Strict Honesty Contract), Memberships, Themes & Journeys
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
  /** Matches ThemeCard.roleGroups[].id for industry-specific economic role grouping (§7) */
  readonly roleGroupId?: string | null;
  readonly roleGroupLabel?: string | null;
  readonly isPrimaryBusiness?: boolean;
  readonly roleSummary: string;
  /** Concise <=62-char plain-English role readable without truncation on 360px phones */
  readonly economicRole?: string | null;
  /** Concise 8–15 word list summary per §13 */
  readonly conciseSummary?: string | null;
  /** Tight 4-8 word share note (e.g. "₹900 Cr (~4%) of ₹25,100 Cr order book") */
  readonly plainShareSummary?: string | null;
  readonly materialityBasis?: string | null;
  readonly contextThesis: string;
  /** Tight 2-sentence factual summary with zero scope-note duplication */
  readonly contextualThesis?: string | null;
  /** Human-friendly exposure stage label (§11C) */
  readonly exposureStageLabel?: ExposureStageLabel | null;
  /** Entity-boundary provenance note kept out of primary UI (§13) */
  readonly entityScopeNote?: string | null;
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

export type ScenarioDirectionKey = "rises" | "falls";

export interface ScenarioComparisonCard {
  readonly id: string;
  readonly title: string;
  readonly illustration: string;
  readonly illustrationAlt?: string | null;
  readonly headlineMetricLabel: string;
  readonly beforeValue: string;
  readonly afterValue: string;
  readonly deltaLabel?: string | null;
  readonly tone?: "positive" | "negative" | "neutral";
  readonly summary: string;
  readonly roleGroupId?: string | null;
}

export interface ScenarioComparisonState {
  readonly id: ScenarioDirectionKey;
  readonly label: string;
  readonly shortLabel?: string | null;
  readonly deltaPct: number;
  readonly cards: readonly ScenarioComparisonCard[];
}

export interface ScenarioDeepMechanic {
  readonly id?: string;
  readonly title: string;
  readonly body: string;
  readonly sourceLabel?: string | null;
  readonly sourceUrl?: string | null;
}

export interface ScenarioInteractiveComparison {
  readonly defaultStateId: ScenarioDirectionKey;
  readonly states: readonly ScenarioComparisonState[];
  readonly assumptionNote: string;
  readonly deeperMechanics?: readonly ScenarioDeepMechanic[];
}

export type ScenarioInteractiveModel = ScenarioInteractiveComparison;

export interface ThemeEconomicSensitivityLink {
  readonly id: string;
  readonly scenarioId: string | null;
  readonly targetThemeId: string | null;
  readonly targetTheme?: ThemeCard;
  readonly title: string;
  readonly summary: string;
  readonly exploreLabel: string;
  readonly direction?: VisualStoryEffectDirection;
  readonly kind: "MACRO_SCENARIO" | "FINANCIAL_CHARACTERISTIC" | "ECONOMIC_DRIVER";
}

export interface MacroDetailsSpec {
  readonly code?: string;
  readonly shock: string;
  readonly transmissionPath: string;
  readonly timeHorizon?: string;
  readonly counterforce: string;
  readonly failureCondition: string;
  readonly dualCitationRequired?: boolean;
  /** Concise 1-sentence directory summary for the visual 8-card Scenario Directory */
  readonly directorySummary?: string | null;
  /** V2 structured transmission mechanisms & dominance conditions (§10B) */
  readonly mechanisms?: readonly ScenarioMechanismItem[];
  readonly counteractingFactors?: readonly string[];
  readonly dominanceConditions?: readonly string[];
  /** V5 interactive directional comparison (e.g., Gold rises +10% vs Gold falls -10%) */
  readonly interactiveComparison?: ScenarioInteractiveComparison | null;
  /** Expandable deeper structural mechanics (RBI regulation, hedging, market nuances) */
  readonly deeperMechanics?: readonly ScenarioDeepMechanic[];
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
  /** V2 canonical Supertheme home + secondary cross-links (§4, §5) */
  readonly primarySuperthemeId?: SuperthemeId | null;
  readonly secondarySuperthemeIds?: readonly SuperthemeId[];
  /** V2 Business Characteristic group (§10A) */
  readonly characteristicGroupId?: CharacteristicGroupId | null;
  /** V2 Visual Storytelling link (§8) */
  readonly visualStoryId?: string | null;
  /** V4 Interactive Technical CAD Line-Art Assembly link */
  readonly assemblyId?: string | null;
  /** "editorial" for concrete real-economy technical ink plates; "typography" for abstract financial/macro concepts; "3d" legacy alias */
  readonly illustrationMode?: ThemeIllustrationMode;
  /** Preserved pen-and-ink fallback sketch when 3D WebP is unavailable */
  readonly legacySketchImage?: string | null;
  /** V2 industry-specific economic role groups (§7) */
  readonly roleGroups?: readonly ThemeRoleGroup[];
  /** Purified Page 4 Economic Sensitivities (strictly separate from supply chain) */
  readonly economicSensitivities?: readonly EconomicSensitivityItem[];
  /** Purified Page 4 Related / Adjacent Themes (shared technology, alternatives, connected industries) */
  readonly adjacentThemes?: readonly AdjacentThemeItem[];
  readonly question?: string | null;
  readonly oneLineThesis: string;
  /** Tight <=100-char editorial summary for compact Theme header */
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
  /** Hand-drawn charcoal & Prussian-indigo pen-and-ink technical illustration (blended via multiply) */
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
  /** Verified structured financial disclosures (replaces regex scraping — §8) */
  readonly financialDisclosures?: StructuredFinancialDisclosures | null;
  /** Optional mirrored business archetype & flagship insight for redesigned company profiles */
  readonly archetype?: CompanyArchetype | null;
  readonly heroInsight?: CompanyHeroInsight | null;
  /** V6 audited company profile illustration path (`null` = intentionally omitted, NEVER force wrong plate) */
  readonly profileIllustration?: string | null;
  readonly profileIllustrationAlt?: string | null;
  readonly activeThemeIds: readonly string[];
  readonly exitedThemeIds: readonly string[];
}

export interface CompanyIllustration {
  readonly src: string;
  readonly fallbackSrc?: string;
  readonly alt: string;
  readonly isBespoke: boolean;
}

/** V6 strictly company-specific economic sensitivity (ONLY direct active MACRO_SCENARIO memberships!) */
export interface CompanyEconomicSensitivity {
  readonly scenarioId: string;
  readonly scenarioTitle: string;
  readonly scenarioSlug: string;
  readonly whatChanges: string;
  readonly companyImpact: string;
  readonly quantSignal?: string | null;
  readonly polarity?: ThemePolarity;
  readonly citations: readonly Citation[];
}

/** V6 clear direct vs subtheme-network company count summary */
export interface ThemeCompanyCountSummary {
  readonly directCount: number;
  readonly networkCount: number;
  readonly subthemeCount: number;
  readonly headerLabel: string;
  readonly companiesSectionLabel: string;
}

/** V6 consolidated expanded-row citation group (deduplicates same document across multiple pages) */
export interface ConsolidatedCitationGroup {
  readonly docKey: string;
  readonly title: string;
  readonly publisher: string;
  readonly filingDate: string;
  readonly fiscalPeriod?: string | null;
  readonly canonicalUrl: string | null;
  readonly sourceLinkKind: SourceLinkKind | null;
  readonly pages: readonly number[];
  readonly pagesLabel: string;
  readonly excerptCount: number;
  readonly excerptCountLabel: string;
  readonly hasVerbatimExcerpt: boolean;
  readonly citations: readonly Citation[];
}

// ---------------------------------------------------------------------------
// 4B. Structured Financial Disclosures (§8) & Consolidated Sources (§9)
// ---------------------------------------------------------------------------

export type CompanyArchetype =
  | "jewellery_retail"
  | "industrial"
  | "bank"
  | "nbfc_gold"
  | "auto_tech"
  | "aviation"
  | "consumer"
  | "amc_markets"
  | "general"
  | (string & {});

export interface CompanyHeroInsightProportionBar {
  readonly label: string;
  readonly valuePct: number;
  readonly formattedValue: string;
  readonly accent?: "primary" | "secondary" | "muted";
}

export interface CompanyHeroInsight {
  readonly headlineValue: string;
  readonly label: string;
  readonly subtitle: string;
  readonly period: string;
  readonly scope?: string | null;
  readonly denominator?: string | null;
  readonly isCalculated?: boolean;
  readonly caveat?: string | null;
  readonly sourceDocumentTitle?: string | null;
  readonly sourceUrl?: string | null;
  readonly sourcePage?: number | string | null;
  /** Optional single-denominator verified proportion bars (<=105% total, zero mixed bases) */
  readonly proportionBars?: readonly CompanyHeroInsightProportionBar[];
}

export type FinancialDisclosureDisplayKind =
  | "headline_fact"
  | "selected_exposure_table"
  | "composition_chart";

export type FinancialMetricType =
  | "revenue"
  | "revenue_share"
  | "order_book"
  | "order_book_share"
  | "deposits"
  | "deposit_share"
  | "advances"
  | "advance_share"
  | "fee_income_share"
  | "export_share"
  | "domestic_share"
  | "capacity"
  | "capex"
  | "volume"
  | "aum"
  | "other"
  | (string & {});

export interface FinancialDisclosureItem {
  readonly id: string;
  readonly displayKind: FinancialDisclosureDisplayKind;
  readonly groupTitle: string;
  readonly metricType: FinancialMetricType;
  /** Exact category name reported by the company (never misattributed to a narrower Lattice theme) */
  readonly reportedCategory: string;
  readonly value: number;
  readonly formattedValue: string;
  /** Optional clean table cell display string (e.g., "₹16,400 crore") */
  readonly valueDisplay?: string | null;
  /** Optional calculated share percentage for 3-column exposure tables (e.g., 6.4) */
  readonly calculatedSharePct?: number | null;
  readonly unit: string;
  readonly denominator: string;
  readonly period: string;
  readonly scope: string;
  readonly sourceDocumentTitle: string;
  readonly sourceUrl?: string | null;
  readonly sourcePage?: number | string | null;
  readonly isCalculated: boolean;
  readonly overlapsWithOthers: boolean;
  readonly note?: string | null;
  readonly linkedThemeId?: string | null;
}

export interface FinancialExposureTable {
  readonly id: string;
  readonly groupTitle: string;
  readonly denominator: string;
  readonly period: string;
  readonly scope: string;
  readonly note?: string | null;
  /** Single table-level methodology/calculation footnote (eliminates row-by-row repetition) */
  readonly methodologyNote?: string | null;
  /** Single table-level source attribution note */
  readonly sourceNote?: string | null;
  readonly sourceDocumentTitle?: string | null;
  readonly sourceUrl?: string | null;
  readonly sourcePage?: number | string | null;
  readonly rows: readonly FinancialDisclosureItem[];
}

export interface FinancialCompositionGroup {
  readonly id: string;
  readonly groupTitle: string;
  readonly denominator: string;
  readonly period: string;
  readonly scope: string;
  readonly note?: string | null;
  readonly segments: readonly FinancialDisclosureItem[];
}

export interface StructuredFinancialDisclosures {
  readonly companySymbol: string;
  readonly lastVerifiedDate?: string | null;
  readonly archetype?: CompanyArchetype | null;
  readonly heroInsight?: CompanyHeroInsight | null;
  readonly headlineFacts: readonly FinancialDisclosureItem[];
  readonly selectedExposureTables: readonly FinancialExposureTable[];
  readonly compositionCharts: readonly FinancialCompositionGroup[];
  readonly items: readonly FinancialDisclosureItem[];
}

export type CompanyStructuredFinancials = StructuredFinancialDisclosures;

export interface ConsolidatedSourceClaim {
  readonly citation: Citation;
  readonly themeId: string;
  readonly themeName: string;
  readonly roleSummary: string;
  readonly pageNumber: number | null;
  readonly pageRef: string | null;
  readonly isExited: boolean;
}

export interface ConsolidatedSourceDocument {
  readonly canonicalId: string;
  readonly documentTitle: string;
  readonly documentUrl: string | null;
  readonly sourceLinkKind: SourceLinkKind | null;
  readonly sourceType: string;
  readonly filingDate: string;
  readonly fiscalPeriod: string | null;
  readonly sourceKind: "VERIFIED_EXCERPT" | "LATTICE_SUMMARY" | "MIXED";
  readonly pageNumbers: readonly number[];
  readonly pageLabels: readonly string[];
  readonly claims: readonly ConsolidatedSourceClaim[];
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
  readonly redesignVersion?: string;
  readonly universe: string;
  readonly asOfDate: string;
  readonly generatedAtIso?: string;
  readonly rosterMeta?: RosterMeta | null;
  readonly superthemes: readonly SuperthemeDefinition[];
  readonly visualStories: readonly VisualStorySpec[];
  readonly interactiveAssemblies: readonly InteractiveAssemblySpec[];
  readonly characteristicGroups: readonly CharacteristicGroup[];
  readonly collectionIllustrations: CollectionIllustrations;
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
// 5. Market Index Snapshot (§2A), EOD Quotes & Stock Logo Manifest (§11)
// ---------------------------------------------------------------------------

export type MarketIndexDataKind = "EOD" | "DELAYED_INTRADAY" | "PREVIOUS_CLOSE";

export interface MarketIndexSparklinePoint {
  readonly label: string;
  readonly value: number;
  readonly date?: string;
}

export interface MarketIndexSnapshot {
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
  readonly generatedAtIso?: string;
  readonly licenseScope?: string;
  readonly commercialPermitted?: boolean;
  readonly aiTrainingPermitted?: boolean;
}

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

export interface LogoEntry {
  readonly path: string;
  readonly bytes: number;
}

export type LogoManifestEntry = LogoEntry;

export interface LogoManifest {
  readonly schemaVersion?: string;
  readonly generatedAtIso?: string;
  readonly rosterEffectiveDate?: string | null;
  readonly totalUniverse: number;
  readonly matchedCount: number;
  readonly missingCount: number;
  readonly missingSymbols: readonly string[];
  readonly logos: Readonly<Record<string, LogoEntry>>;
}

export type CompanyLogoSize = "xs" | "sm" | "md" | "lg" | "xl";

// ---------------------------------------------------------------------------
// 6. Navigation, Routes (All Existing Deep Links + V2 Routes), Trails & Notes
// ---------------------------------------------------------------------------

export type PrimaryTab = "atlas" | "search" | "trails";

export type NavigationOrigin =
  | "search"
  | "theme"
  | "supertheme"
  | "scenarios"
  | "characteristics"
  | "directory"
  | "trails"
  | "home";

export type RouteState =
  | { readonly view: "home"; readonly archetypeFilter?: ThemeArchetypeId | "ALL" }
  | {
      readonly view: "supertheme";
      readonly superthemeId: string;
      readonly branchId?: string;
      readonly focusPartId?: string;
    }
  | { readonly view: "characteristics"; readonly groupId?: CharacteristicGroupId }
  | { readonly view: "scenarios"; readonly scenarioId?: string }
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
      readonly focusPartId?: string;
      readonly focusStageId?: string;
      readonly scenarioDirection?: ScenarioDirectionKey;
    }
  | { readonly view: "value-chain"; readonly themeId: string }
  | { readonly view: "search"; readonly query?: string; readonly lenses?: readonly string[] }
  | { readonly view: "trails" }
  | {
      readonly view: "company";
      readonly symbol: string;
      readonly fromOrigin?: NavigationOrigin;
      readonly fromLabel?: string;
      readonly fromSearchQuery?: string;
      readonly fromThemeId?: string;
      readonly fromPartId?: string;
      readonly fromStageId?: string;
      readonly fromScenarioDir?: ScenarioDirectionKey;
      readonly fromExpandedSymbol?: string;
      readonly fromScrollY?: number;
    };

export type LatticeRoute = RouteState;

/** Full navigation return context restored across in-app Back and browser history */
export interface ReturnContext {
  readonly route: RouteState;
  readonly fromOrigin?: NavigationOrigin;
  readonly fromLabel?: string;
  readonly searchQuery?: string;
  readonly filters?: readonly string[];
  readonly selectedCompanySymbol?: string | null;
  readonly expandedCompanySymbol?: string | null;
  readonly scrollY: number;
  readonly scenarioDirection?: ScenarioDirectionKey | null;
  readonly storyStageId?: string | null;
  readonly assemblyPartId?: string | null;
}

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

export interface CompanyMembershipEntry {
  readonly theme: ThemeCard;
  readonly member: CompanyThemeMembership;
}

export interface CompanyMembershipsResult {
  readonly active: readonly CompanyMembershipEntry[];
  readonly exited: readonly CompanyMembershipEntry[];
}

export type SearchQueryIntent = "COMPANY_QUERY" | "PRODUCT_QUERY" | "THEME_QUERY" | "GENERAL";

export type SearchExposureTier = "direct" | "emerging" | "related" | "former";

export interface SearchThemeBadge {
  readonly themeId: string;
  readonly themeName: string;
  readonly isMatched: boolean;
}

export type EnhancedSearchCompanyResult = SearchCompanyResult & {
  readonly exposureTier?: SearchExposureTier;
  readonly matchedThemeIds?: readonly string[];
  readonly orderedThemeBadges?: readonly SearchThemeBadge[];
  readonly exitDate?: string | null;
  readonly exitReason?: string | null;
};

export type EnhancedSearchResult = SearchResult & {
  readonly superthemes?: readonly SearchSuperthemeResult[];
  readonly intent?: SearchQueryIntent;
  /** V6 4-tier mutually exclusive exposure buckets */
  readonly directExposure?: readonly EnhancedSearchCompanyResult[];
  readonly emergingExposure?: readonly EnhancedSearchCompanyResult[];
  readonly relatedBusinesses?: readonly EnhancedSearchCompanyResult[];
  readonly formerExposure?: readonly EnhancedSearchCompanyResult[];
  /** Backward-compatible aliases ([...directExposure, ...emergingExposure] and relatedBusinesses) */
  readonly directCompanies?: readonly EnhancedSearchCompanyResult[];
  readonly relatedCompanies?: readonly EnhancedSearchCompanyResult[];
};

// ---------------------------------------------------------------------------
// 7. Shared Context & Component Prop Contracts (Cross-Builder Interface)
// ---------------------------------------------------------------------------

export interface LatticeAppContextValue {
  readonly atlas: AtlasSnapshot | null;
  readonly roster: Nifty500RosterSnapshot | null;
  readonly searchIndex: LatticeSearchIndex | null;
  readonly quotes: QuotesSnapshot | null;
  readonly marketIndex: MarketIndexSnapshot | null;
  readonly logoManifest: LogoManifest | null;
  readonly superthemes: readonly SuperthemeDefinition[];
  readonly visualStories: readonly VisualStorySpec[];
  readonly interactiveAssemblies: readonly InteractiveAssemblySpec[];
  readonly characteristicGroups: readonly CharacteristicGroup[];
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

  // Navigation (with full ReturnContext & scroll restoration)
  navigate(
    next: RouteState,
    options?: {
      recordTrail?: boolean;
      viaSymbol?: string;
      viaEdgeVerb?: string;
      fromOrigin?: NavigationOrigin;
      fromLabel?: string;
      fromPartId?: string;
      fromStageId?: string;
      fromScenarioDir?: ScenarioDirectionKey;
      fromExpandedSymbol?: string;
      fromScrollY?: number;
      returnContext?: Partial<Omit<ReturnContext, "route">>;
    }
  ): void;
  goBack(): void;
  rememberPartSelection(routeKey: string, partId: string | null, scrollY?: number): void;
  rememberStageSelection(routeKey: string, stageId: string | null, scrollY?: number): void;
  rememberViewContext(routeKey: string, patch: Partial<Omit<ReturnContext, "route">>): void;
  getRememberedViewContext(routeKey: string): Partial<Omit<ReturnContext, "route">> | null;
  setCapTier(tier: CapTier): void;
  toggleMonochromeQuotes(): void;

  // Memoized Lookups (Referentially Stable Across Renders — §12)
  resolveThemeId(themeIdOrSlug: string): string;
  getTheme(themeId: string): ThemeCard | undefined;
  getFamily(familyId: string): ThemeFamily | undefined;
  getThemesForFamily(familyId: string): readonly ThemeCard[];
  getSubthemes(themeId: string): readonly ThemeCard[];
  getDeduplicatedThemeCompanyCount(themeId: string): number;
  /** V6 clear direct vs subtheme-network company count labels */
  getThemeCompanyCountSummary(themeId: string): ThemeCompanyCountSummary;
  getJourneyForTheme(themeId: string): MoneyFlowJourney | undefined;
  getArchetype(archetypeId: ThemeArchetypeId): ArchetypeDefinition | undefined;
  getCompany(symbolOrIsinOrId: string): CompanyProfile | undefined;
  getQuote(symbol: string, isin?: string | null): SecondaryEodQuote | null;
  getCompanyLogoPath(symbol: string): string | null;
  search(query: string, options?: SearchOptions): EnhancedSearchResult;
  getCompanyMemberships(symbolOrIsin: string): CompanyMembershipsResult;
  /** V6 strictly company-specific economic sensitivities (ONLY direct active MACRO_SCENARIO memberships!) */
  getCompanyEconomicSensitivities(symbolOrIsin: string): readonly CompanyEconomicSensitivity[];
  getCompanyFinancialDisclosures(symbolOrIsin: string): StructuredFinancialDisclosures | null;
  getConsolidatedCompanySources(symbolOrIsin: string): readonly ConsolidatedSourceDocument[];
  matchesCapTier(memberOrCompany: { capTier?: SpecificCapTier; niftySubindex?: string; nseSymbol?: string }): boolean;

  // V2/V3 Supertheme, Role Group, Supply Chain, Assembly, Visual Story & Collection Selectors (Memoized)
  getSupertheme(idOrSlug: string): SuperthemeDefinition | undefined;
  getThemesForSupertheme(superthemeId: string): readonly ThemeCard[];
  getSuperthemesForTheme(themeId: string): readonly SuperthemeDefinition[];
  getDeduplicatedSuperthemeCompanyCount(superthemeId: string): number;
  getThemeRoleGroups(themeId: string): readonly ResolvedThemeRoleGroup[];
  getThemeConnections(themeId: string): readonly ResolvedThemeConnection[];
  /** Purified Page 4 supply-chain graph (hard-guarded against macro/financial & reverse-hub leaks) */
  getSupplyChainGraph(themeId: string): SupplyChainGraph;
  getAssembly(assemblyId: string): InteractiveAssemblySpec | undefined;
  getAssemblyForTheme(themeId: string): InteractiveAssemblySpec | undefined;
  getVisualStory(storyId: string): VisualStorySpec | undefined;
  /** Strictly separates macro-scenario stories from business themes */
  getVisualStoriesForTheme(themeId: string): readonly VisualStorySpec[];
  /** Alias for getVisualStoriesForTheme — guaranteed zero macro-scenario stories on business themes */
  getStoriesForTheme(themeId: string): readonly VisualStorySpec[];
  getVisualStoryForSupertheme(superthemeId: string): VisualStorySpec | undefined;
  /** Concise macro-sensitivity links on business themes (replaces embedded macro stories) */
  getThemeEconomicSensitivities(themeId: string): readonly ThemeEconomicSensitivityLink[];
  getEconomicScenarios(): readonly ThemeCard[];
  getScenarioIllustration(scenarioId: string): {
    readonly src: string;
    readonly fallbackSrc?: string;
    readonly alt: string;
  };
  getScenarioInteractiveModel(scenarioId: string): ScenarioInteractiveComparison | null;
  /** V6 nullable company illustration resolver — returns null rather than forcing a misleading plate */
  getCompanyIllustration(
    symbol: string,
    primaryThemeId?: string | null
  ): CompanyIllustration | null;
  getCollectionIllustration(kind: "characteristics" | "scenarios"): {
    readonly src: string;
    readonly fallbackSrc?: string;
    readonly alt: string;
  };
  getThemeSketch(themeOrId: ThemeCard | string): {
    readonly src: string;
    readonly fallbackSrc?: string;
    readonly alt: string;
    readonly mode?: ThemeIllustrationMode;
  };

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

// ---------------------------------------------------------------------------
// 8. View & Component Prop Interfaces
// ---------------------------------------------------------------------------

export interface HomeAtlasViewProps {
  readonly archetypeFilter: ThemeArchetypeId | "ALL";
  readonly onSelectArchetype: (archetypeId: ThemeArchetypeId | "ALL") => void;
}

export interface SuperthemeViewProps {
  readonly superthemeId: string;
  readonly initialBranchId?: string;
  readonly focusPartId?: string;
}

export interface CharacteristicsViewProps {
  readonly initialGroupId?: CharacteristicGroupId;
}

export interface ScenariosViewProps {
  readonly initialScenarioId?: string;
}

export interface DirectoryViewProps {
  readonly familyId?: string;
  readonly kindFilter?: ThemeKind | "ALL";
}

export interface ThemeDetailViewProps {
  readonly themeId: string;
  readonly initialExpandedSymbol?: string;
  readonly fromThemeId?: string;
  readonly focusPartId?: string;
  readonly focusStageId?: string;
  readonly initialScenarioDirection?: ScenarioDirectionKey;
}

export interface InteractiveAssemblyViewerProps {
  readonly assembly: InteractiveAssemblySpec;
  readonly initialPartId?: string | null;
  readonly onSelectPart?: (partId: string | null) => void;
  readonly onNavigateTheme?: (themeId: string) => void;
  readonly onNavigateCompany?: (
    symbol: string,
    context?: { readonly fromThemeId?: string; readonly fromPartId?: string; readonly fromScrollY?: number }
  ) => void;
  readonly className?: string;
}

export interface CompanyLogoProps {
  readonly symbol: string;
  readonly name: string;
  readonly size?: CompanyLogoSize;
  readonly logoPath?: string | null;
  readonly className?: string;
}

export interface NiftyIndicatorProps {
  readonly marketIndex?: MarketIndexSnapshot | null;
  readonly monochrome?: boolean;
  readonly className?: string;
}

export interface VisualStoryEngineProps {
  readonly story?: VisualStorySpec | null;
  readonly legacyJourney?: MoneyFlowJourney | null;
  readonly initialStageId?: string | null;
  readonly onSelectStage?: (stageId: string | null) => void;
  readonly onNavigateTheme?: (themeId: string) => void;
  readonly onNavigateCompany?: (
    symbol: string,
    context?: { readonly fromThemeId?: string; readonly fromStageId?: string; readonly fromScrollY?: number }
  ) => void;
  readonly compact?: boolean;
  readonly className?: string;
}

export interface ThemeConnectionsGraphProps {
  readonly theme: ThemeCard;
  readonly onNavigateTheme?: (themeId: string, viaEdgeVerb?: string) => void;
  readonly defaultLimit?: number;
  readonly showHeader?: boolean;
  readonly className?: string;
}

export interface InteractiveEcosystemDiagramProps {
  readonly title: string;
  readonly subtitle?: string | null;
  readonly illustrationSrc: string;
  readonly illustrationAlt?: string;
  readonly accentTint?: string;
  readonly accentInk?: string;
  readonly hotspots: readonly SuperthemeHotspot[];
  readonly activeHotspotId?: string | null;
  readonly defaultActiveHotspotId?: string | null;
  readonly onSelectHotspot?: (hotspot: SuperthemeHotspot) => void;
  readonly onClearHotspot?: () => void;
  readonly onNavigateTheme?: (themeId: string) => void;
  readonly onNavigateCompany?: (symbol: string) => void;
  readonly className?: string;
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
  readonly fromOrigin?: NavigationOrigin;
  readonly fromLabel?: string;
  readonly fromSearchQuery?: string;
  readonly fromThemeId?: string;
  readonly fromPartId?: string;
  readonly fromStageId?: string;
  readonly fromScenarioDir?: ScenarioDirectionKey;
  readonly fromExpandedSymbol?: string;
  readonly fromScrollY?: number;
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
