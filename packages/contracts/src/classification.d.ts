import type { ThemeArchetypeId } from "../../tokens/src/tokens.d.ts";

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

export type HypothesisStatus =
  | "HYPOTHESIS_UNVALIDATED"
  | "EMPIRICALLY_VALIDATED"
  | "DETERMINISTIC_INVARIANT";

export type ThemePolarity =
  | "BENEFICIARY_TAILWIND"
  | "DISRUPTION_HEADWIND"
  | "INPUT_OR_MACRO_BENEFICIARY"
  | "STRUCTURAL_CHARACTERISTIC"
  | "DUAL_SENSITIVITY";

export type V2ValueChainEdgeType =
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

export type ValueChainEdgeType =
  | V2ValueChainEdgeType
  | "UPSTREAM_SUPPLIES"
  | "DOWNSTREAM_BUYS"
  | "ENABLES_TECH"
  | "SUBSTITUTES"
  | "CO_BENEFICIARY_MACRO"
  | "SHARED_CAPABILITY_BRIDGE"
  | "COMPETES_WITH"
  | "DISRUPTS_LEGACY";

export type CanonicalSectionType =
  | "AUDITED_SEGMENT_NOTE"
  | "AUDITED_FINANCIAL_STATEMENT"
  | "REG30_MATERIAL_EVENT"
  | "BRSR_SUSTAINABILITY_XBRL"
  | "TECH_ABSORPTION_RD_ANNEXURE"
  | "RATING_RATIONALE"
  | "CONCALL_QA"
  | "DRHP_BUSINESS_OVERVIEW"
  | "INVESTOR_PPT_SLIDE"
  | "MDA"
  | "CONCALL_PREPARED_REMARKS"
  | "CHAIRMAN_LETTER"
  | "RISK_FACTORS"
  | "RELATED_PARTY_DISCLOSURE"
  | "GOVERNANCE_CSR_BOILERPLATE";

export interface HypothesisTag {
  readonly status: HypothesisStatus;
  readonly needsEmpiricalValidation: boolean;
  readonly rationale: string;
  readonly parameterName?: string;
  readonly validationReference?: string;
}

export type SourceLinkKind =
  | "DIRECT_PDF"
  | "DIRECT_FILING_PAGE"
  | "IR_DOCUMENTS_ARCHIVE";

export type CitationMode = "VERIFIED_EXCERPT" | "LATTICE_SUMMARY";

export type ThemeKind =
  | "BUSINESS_ACTIVITY"
  | "FINANCIAL_CHARACTERISTIC"
  | "MACRO_SCENARIO";

export interface Citation {
  readonly citationId: string;
  readonly sourceType: CanonicalSectionType;
  readonly documentTitle: string;
  readonly shortSourceLabel?: string;
  readonly filingDate: string;
  readonly fiscalPeriodEndDate: string | null;
  readonly verbatimQuote: string;
  readonly citationMode?: CitationMode;
  readonly verifiedVerbatim?: boolean;
  readonly verifiedInSource: true;
  readonly pageRef?: string;
  readonly pageNumber?: number | null;
  readonly claimFacet?: string;
  readonly sourceUrl?: string;
  readonly sourceLinkKind?: SourceLinkKind;
}

export interface ThreeAxisClassification {
  readonly evidenceCertainty: EvidenceCertainty;
  readonly financialMateriality: FinancialMateriality;
  readonly commercialMaturity: CommercialMaturity;
  readonly materialityScopeNote?: string;
  readonly hypothesisTag?: HypothesisTag;
}

export interface CompanyThemeMembership {
  readonly isin: string;
  readonly nseSymbol: string;
  readonly companyName: string;
  readonly status: "ACTIVE" | "EXITED_DIVESTED";
  readonly roleSummary: string;
  readonly contextThesis: string;
  readonly classification: ThreeAxisClassification;
  readonly citations: readonly [Citation] | readonly [Citation, Citation];
  readonly exitEffectiveDate?: string;
  readonly archiveBadge?: string;
  readonly retainedThemeIds?: readonly string[];
}

export interface ValueChainLink {
  readonly targetThemeId: string;
  readonly edgeType: ValueChainEdgeType;
  readonly relationshipVerb: string;
  readonly hypothesisTag?: HypothesisTag;
}

export interface ThemeCard {
  readonly themeId: string;
  readonly slug?: string;
  readonly name: string;
  readonly archetypeId: ThemeArchetypeId;
  readonly polarity: ThemePolarity;
  readonly oneLineThesis: string;
  readonly membershipModel: "VARIABLE_EVIDENCE_DRIVEN";
  readonly activeMembers: readonly CompanyThemeMembership[];
  readonly exitedOrDivested?: readonly CompanyThemeMembership[];
  readonly valueChainLinks?: readonly ValueChainLink[];
  readonly hypothesisTags?: readonly HypothesisTag[];
}

export type DeploymentMode = "personal" | "commercial";
export type LicenseScope =
  | "PERSONAL_NON_COMMERCIAL"
  | "INTERNAL_FIXTURE"
  | "LICENSED_COMMERCIAL";
export type ProviderId = "nse-mcp" | "bhavcopy-csv" | "fixture" | "commercial";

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

export interface CorporateActionNotice {
  readonly exDate: string;
  readonly actionType: "SPLIT" | "BONUS" | "DIVIDEND" | "DEMERGER" | "OTHER" | string;
  readonly purpose: string;
  readonly adjustmentFactor: number;
}

export interface SecondaryEodQuote {
  readonly isin: string | null;
  readonly symbol: string;
  readonly closeInr: number;
  readonly prevCloseInr: number | null;
  readonly openInr?: number | null;
  readonly highInr?: number | null;
  readonly lowInr?: number | null;
  readonly volume?: number | null;
  readonly dayChangePct: number | null;
  readonly tradeDate: string;
  readonly sourceName: string;
  readonly commercialPermitted: boolean;
  readonly pricesAdjusted: boolean;
  readonly corporateActionNotice?: CorporateActionNotice | null;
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

export interface ValidationResult {
  readonly ok: boolean;
  readonly errors: string[];
}

export declare const EVIDENCE_CERTAINTY: Readonly<Record<EvidenceCertainty, EvidenceCertainty>>;
export declare const EVIDENCE_CERTAINTY_META: Readonly<
  Record<EvidenceCertainty, { readonly label: string; readonly paletteToken: string; readonly rank: number }>
>;
export declare const FINANCIAL_MATERIALITY: Readonly<
  Record<FinancialMateriality, FinancialMateriality>
>;
export declare const FINANCIAL_MATERIALITY_META: Readonly<
  Record<FinancialMateriality, { readonly label: string; readonly paletteToken: string; readonly rank: number }>
>;
export declare const COMMERCIAL_MATURITY: Readonly<Record<CommercialMaturity, CommercialMaturity>>;
export declare const COMMERCIAL_MATURITY_META: Readonly<
  Record<CommercialMaturity, { readonly label: string; readonly paletteToken: string; readonly rank: number }>
>;
export declare const HYPOTHESIS_STATUS: Readonly<Record<HypothesisStatus, HypothesisStatus>>;
export declare const THEME_POLARITIES: readonly ThemePolarity[];
export declare const CANONICAL_ARCHETYPE_IDS: readonly ThemeArchetypeId[];
export declare const V2_VALUE_CHAIN_EDGE_TYPES: readonly V2ValueChainEdgeType[];
export declare const VALUE_CHAIN_EDGE_TYPES: readonly ValueChainEdgeType[];
export declare const CANONICAL_SECTION_TYPES: readonly CanonicalSectionType[];
export declare const AUDITED_STATUTORY_SECTION_TYPES: readonly CanonicalSectionType[];
export declare const EXCLUSION_REASON_CODES: readonly string[];
export declare const SOURCE_LINK_KINDS: readonly SourceLinkKind[];
export declare const CITATION_MODES: Readonly<Record<CitationMode, CitationMode>>;
export declare const THEME_KINDS: Readonly<Record<ThemeKind, ThemeKind>>;
export declare const MAX_CITATIONS_PER_MEMBERSHIP: 2;
export declare const FORBIDDEN_COLLAPSED_SCORE_KEYS: readonly string[];

export declare function validateHypothesisTag(tag: unknown, fieldPath?: string): ValidationResult;
export declare function validateCitation(citation: unknown, fieldPath?: string): ValidationResult;
export declare function validateThreeAxisClassification(
  classification: unknown,
  fieldPath?: string
): ValidationResult;
export declare function validateCompanyThemeMembership(
  member: unknown,
  fieldPath?: string
): ValidationResult;
export declare function validateThemeCard(card: unknown, fieldPath?: string): ValidationResult;
export declare function groupActiveMembersByMaturity(
  activeMembers: readonly CompanyThemeMembership[]
): {
  readonly AT_SCALE: CompanyThemeMembership[];
  readonly SCALING_ORDER_BOOK: CompanyThemeMembership[];
  readonly PILOT_MOU_RD: CompanyThemeMembership[];
};
export declare function validateMarketDataProvider(provider: unknown): ValidationResult;
export declare function assertCommercialDataGuard(
  providerMetadata: Pick<ProviderMetadata, "id" | "commercialPermitted">,
  deploymentMode?: DeploymentMode
): void;
