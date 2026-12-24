import type {
  CompanyThemeMembership,
  ThemeCard,
  ThemePolarity,
  ValueChainEdgeType,
} from "../../contracts/src/classification.d.ts";
import type { PastelFamilyId, ThemeArchetypeId } from "../../tokens/src/tokens.d.ts";

export interface ArchetypeRecord {
  readonly order: number;
  readonly archetypeId: ThemeArchetypeId;
  readonly name: string;
  readonly navigationBand: string;
  readonly defaultPolarity: ThemePolarity;
  readonly dualCitationRequired?: boolean;
  readonly pastelFamilyId: PastelFamilyId;
  readonly palette: {
    readonly bg: string;
    readonly bgSubtle: string;
    readonly border: string;
    readonly ink: string;
    readonly accent: string;
  };
  readonly description: string;
}

export interface ThemeValueChainEdge {
  readonly targetThemeId: string;
  readonly edgeType: ValueChainEdgeType;
  readonly strengthTier: "PRIMARY_DIRECT" | "STRONG_STRUCTURAL" | "EMERGING_LINK";
  readonly relationshipVerb: string;
}

export interface DisambiguationLexicon {
  readonly positiveAnchors: readonly string[];
  readonly technicalSubterms: readonly string[];
  readonly negativeDisambiguators: readonly string[];
  readonly roleAndEntityGate: string;
}

export interface LaunchThemeRecord {
  readonly order: number;
  readonly themeId: string;
  readonly slug: string;
  readonly name: string;
  readonly archetypeId: ThemeArchetypeId;
  readonly pastelFamilyId: PastelFamilyId;
  readonly polarity: ThemePolarity;
  readonly requiredRoleDirection: string;
  readonly membershipModel: "VARIABLE_EVIDENCE_DRIVEN";
  readonly oneLineThesis: string;
  readonly representativeActiveSymbols: readonly string[];
  readonly archivedExitedSymbols?: readonly string[];
  readonly valueChainEdges: readonly ThemeValueChainEdge[];
  readonly disambiguationLexicon: DisambiguationLexicon;
}

export interface SeedCompanyRecord {
  readonly isin: string;
  readonly nseSymbol: string;
  readonly companyName: string;
  readonly legalName: string;
  readonly niftySubindex: string;
  readonly capTier?: "LARGE" | "MID" | "SMALL";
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

export interface OntologyIntegrityReport {
  readonly ok: boolean;
  readonly errors: string[];
  readonly stats: {
    readonly archetypesCount: number;
    readonly themesCount: number;
    readonly totalValueChainEdges: number;
    readonly seedCompaniesCount: number;
    readonly seedThemeCardsCount: number;
    readonly launchCompaniesCount: number;
    readonly launchThemeCardsCount: number;
    readonly launchActiveMembershipsCount: number;
    readonly roboticsActiveCount: number;
    readonly roboticsExitedCount: number;
    readonly tokensPaletteVersion: string;
  };
}

export declare const ARCHETYPES_DATA: {
  readonly schemaVersion: string;
  readonly universe: string;
  readonly asOfDate: string;
  readonly paletteSystem: string;
  readonly archetypes: readonly ArchetypeRecord[];
};

export declare const THEMES_DATA: {
  readonly schemaVersion: string;
  readonly universe: string;
  readonly asOfDate: string;
  readonly membershipModel: "VARIABLE_EVIDENCE_DRIVEN";
  readonly themes: readonly LaunchThemeRecord[];
};

export declare const ROBOTICS_VERIFIED_SEED: {
  readonly schemaVersion: string;
  readonly universe: string;
  readonly asOfDate: string;
  readonly auditSource: string;
  readonly abbMarch2026CanonicalEvent: Record<string, unknown>;
  readonly sonacomsQ2Fy27CanonicalEvent: Record<string, unknown>;
  readonly companies: readonly SeedCompanyRecord[];
  readonly themeCards: readonly ThemeCard[];
  readonly sonaComstarMultiThemeShift: {
    readonly isin: string;
    readonly nseSymbol: string;
    readonly themesCompared: readonly string[];
  };
  readonly threeHopDiscoveryTrail: {
    readonly originThemeId: string;
    readonly hops: readonly {
      readonly hop: number;
      readonly fromThemeId: string;
      readonly toThemeId: string;
      readonly edgeType: ValueChainEdgeType;
      readonly curiosityPrompt: string;
      readonly discoveredSymbols: readonly string[];
    }[];
  };
};

export declare const LAUNCH_DATASET: {
  readonly schemaVersion: string;
  readonly universe: string;
  readonly asOfDate: string;
  readonly auditSource: string;
  readonly abbMarch2026CanonicalEvent: Record<string, unknown>;
  readonly sonacomsQ2Fy27CanonicalEvent: Record<string, unknown>;
  readonly companies: readonly SeedCompanyRecord[];
  readonly themeCards: readonly ThemeCard[];
  readonly crossSectorConnections: readonly Record<string, unknown>[];
  readonly curatedInquiries: readonly Record<string, unknown>[];
  readonly financialCharacteristicsCatalog: Readonly<Record<string, Record<string, unknown>>>;
  readonly threeHopDiscoveryTrail: typeof ROBOTICS_VERIFIED_SEED.threeHopDiscoveryTrail;
};

export declare function loadOntology(): {
  readonly archetypes: readonly ArchetypeRecord[];
  readonly themes: readonly LaunchThemeRecord[];
  readonly seed: typeof ROBOTICS_VERIFIED_SEED;
  readonly launchDataset: typeof LAUNCH_DATASET;
};

export declare function getArchetypeById(archetypeId: string): ArchetypeRecord | null;
export declare function getThemeById(themeId: string): LaunchThemeRecord | null;
export declare function getSeedThemeCardById(themeId: string): ThemeCard | null;
export declare function getSeedCompanyBySymbol(nseSymbol: string): SeedCompanyRecord | null;
export declare function getLaunchThemeCardById(themeId: string): ThemeCard | null;
export declare function getLaunchCompanyBySymbol(nseSymbol: string): SeedCompanyRecord | null;
export declare function getLaunchUniqueSymbols(): string[];
export declare function getCompanySeedMemberships(nseSymbol: string): {
  readonly active: readonly {
    readonly themeId: string;
    readonly themeName: string;
    readonly member: CompanyThemeMembership;
  }[];
  readonly exited: readonly {
    readonly themeId: string;
    readonly themeName: string;
    readonly member: CompanyThemeMembership;
  }[];
};
export declare function getCompanyLaunchMemberships(nseSymbol: string): {
  readonly active: readonly {
    readonly themeId: string;
    readonly themeName: string;
    readonly member: CompanyThemeMembership;
  }[];
  readonly exited: readonly {
    readonly themeId: string;
    readonly themeName: string;
    readonly member: CompanyThemeMembership;
  }[];
};
export declare function isCompanyActiveInSeedTheme(nseSymbol: string, themeId: string): boolean;
export declare function isCompanyActiveInLaunchTheme(nseSymbol: string, themeId: string): boolean;
export declare function getGroupedSeedThemeRoster(themeId: string): {
  readonly themeId: string;
  readonly name: string;
  readonly activeCount: number;
  readonly exitedCount: number;
  readonly groups: {
    readonly AT_SCALE: CompanyThemeMembership[];
    readonly SCALING_ORDER_BOOK: CompanyThemeMembership[];
    readonly PILOT_MOU_RD: CompanyThemeMembership[];
  };
  readonly exitedOrDivested: readonly CompanyThemeMembership[];
} | null;
export declare function getGroupedLaunchThemeRoster(themeId: string): {
  readonly themeId: string;
  readonly name: string;
  readonly activeCount: number;
  readonly exitedCount: number;
  readonly groups: {
    readonly AT_SCALE: CompanyThemeMembership[];
    readonly SCALING_ORDER_BOOK: CompanyThemeMembership[];
    readonly PILOT_MOU_RD: CompanyThemeMembership[];
  };
  readonly exitedOrDivested: readonly CompanyThemeMembership[];
} | null;
export declare function validateOntologyIntegrity(): OntologyIntegrityReport;
