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

export interface PillToken {
  readonly bg: string;
  readonly ink: string;
  readonly border: string;
  readonly dashed?: boolean;
}

export interface PastelFamilyToken {
  readonly id: PastelFamilyId;
  readonly label: string;
  readonly bg: string;
  readonly bgSubtle: string;
  readonly border: string;
  readonly ink: string;
  readonly accent: string;
}

export declare const PASTEL_FAMILY_IDS: readonly PastelFamilyId[];
export declare const THEME_ARCHETYPE_IDS: readonly ThemeArchetypeId[];

export declare const LATTICE_TOKENS: {
  readonly meta: {
    readonly paletteName: "Alabaster & Mineral Atelier";
    readonly polarity: "light-first";
    readonly version: string;
  };
  readonly surfaces: {
    readonly canvas: string;
    readonly card: string;
    readonly inset: string;
    readonly hover: string;
    readonly modal: string;
    readonly pillNeutral: string;
    readonly quoteHighlight: string;
    readonly dock: string;
  };
  readonly borders: {
    readonly subtle: string;
    readonly strong: string;
    readonly focus: string;
  };
  readonly ink: {
    readonly primary: string;
    readonly secondary: string;
    readonly muted: string;
    readonly tertiary: string;
    readonly onAccent: string;
  };
  readonly marketSecondary: {
    readonly priceInk: string;
    readonly deltaPositive: string;
    readonly deltaPositiveWash: string;
    readonly deltaNegative: string;
    readonly deltaNegativeWash: string;
    readonly deltaMonochrome: string;
  };
  readonly accent: {
    readonly primary: string;
    readonly hover: string;
    readonly wash: string;
    readonly border: string;
  };
  readonly classificationAxes: {
    readonly evidenceCertainty: {
      readonly DIRECT_FILING: PillToken;
      readonly DOCUMENTED: PillToken;
      readonly PROVISIONAL: PillToken;
      readonly UNVERIFIED: PillToken;
    };
    readonly financialMateriality: {
      readonly CORE: PillToken;
      readonly MEANINGFUL: PillToken;
      readonly SECONDARY: PillToken;
      readonly UNDISCLOSED: PillToken;
    };
    readonly commercialMaturity: {
      readonly COMMERCIAL_SCALE: PillToken;
      readonly SCALING: PillToken;
      readonly PILOT_MOU: PillToken;
      readonly RD_EXPLORATORY: PillToken;
      readonly DIVESTED_EXITED: PillToken;
    };
  };
  readonly pastelFamilies: Readonly<Record<PastelFamilyId, PastelFamilyToken>>;
  readonly archetypeToPastel: Readonly<Record<ThemeArchetypeId, PastelFamilyId>>;
  readonly typography: {
    readonly editorialDisplay: string;
    readonly uiSans: string;
    readonly minBodySizePx: number;
    readonly minEyebrowSizePx: number;
  };
  readonly cardFraming: {
    readonly homePattern: "EDITORIAL_SPLIT_FRAME";
    readonly expandedThemeHeaderPattern: "INSET_EDITORIAL_PLATE";
    readonly optionalStudioDissolveScrim: string;
  };
};

export declare function getArchetypePastel(archetype: ThemeArchetypeId): PastelFamilyToken;
export declare function parseHexColor(hex: string): [number, number, number];
export declare function computeRelativeLuminance(hex: string): number;
export declare function computeWcagContrastRatio(fgHex: string, bgHex: string): number;
export declare function blendOverlayOverHex(
  overlayHex: string,
  alpha: number,
  backdropHex: string
): string;
