/**
 * Lattice v2 Data Store, Knowledge Graph Selectors, Non-Blocking Market/Logo Loaders & Router
 *
 * Loads local snapshots cleanly in parallel:
 *   - /data/atlas-snapshot.json (core 500-company / 106-theme / 12-supertheme graph)
 *   - /data/quotes-latest.json (strictly isolated EOD quotes — never blocks discovery)
 *   - /data/market-index.json (strictly isolated NIFTY 50 indicator — never blocks render)
 *   - /logos/manifest.json (strictly isolated stock logo manifest — zero speculative 404s)
 *   - Official NIFTY 500 roster (@lattice/ontology/data/nifty500-roster.json)
 *
 * §12 Referential-Stability Guarantee:
 *   All derived selectors (`getCompanyMemberships`, `getThemesForFamily`, `getSubthemes`,
 *   `getThemesForSupertheme`, `getSuperthemesForTheme`, `getThemeRoleGroups`,
 *   `getThemeConnections`, `getVisualStoriesForTheme`, `getEconomicScenarios`) read from
 *   O(1) `useMemo([atlas])` Maps with frozen empty fallbacks so component renders NEVER
 *   receive freshly allocated arrays that trigger unintended accordion/effect resets.
 */

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  ACTIVE_MATURITY_ORDER,
  ARCHETYPE_TO_PASTEL,
  COMMERCIAL_MATURITY_META,
  EVIDENCE_CERTAINTY_META,
  FINANCIAL_MATERIALITY_META,
  VALUE_CHAIN_EDGE_META,
  type AdjacentThemeItem,
  type AdjacentThemeLink,
  type ArchetypeDefinition,
  type AssemblyInteractionMode,
  type AssemblySeparatePath,
  type AtlasSnapshot,
  type CapTier,
  type CharacteristicGroup,
  type CharacteristicGroupId,
  type Citation,
  type CitationModalPayload,
  type CitationMode,
  type CollectionIllustrations,
  type CommercialMaturity,
  type CompanyArchetype,
  type CompanyEconomicSensitivity,
  type CompanyHeroInsight,
  type CompanyHeroInsightProportionBar,
  type CompanyIllustration,
  type CompanyMembershipEntry,
  type CompanyMembershipsResult,
  type CompanyProfile,
  type CompanyThemeMembership,
  type ConsolidatedCitationGroup,
  type ConsolidatedSourceClaim,
  type ConsolidatedSourceDocument,
  type CrossSectorConnection,
  type CuratedInquiry,
  type DiscoveryPrompt,
  type EconomicSensitivityEntry,
  type EconomicSensitivityItem,
  type EnhancedSearchResult,
  type EvidenceCertainty,
  type ExposureStageLabel,
  type FinancialCharacteristicDef,
  type FinancialCompositionGroup,
  type FinancialDisclosureDisplayKind,
  type FinancialDisclosureItem,
  type FinancialExposureTable,
  type FinancialMateriality,
  type FinancialMetricType,
  type HomeJuxtaposition,
  type InteractiveAssemblyPart,
  type InteractiveAssemblySpec,
  type KnownOutsideIssuer,
  type LatticeAppContextValue,
  type LogoEntry,
  type LogoManifest,
  type MacroDetailsSpec,
  type MarketIndexDataKind,
  type MarketIndexSnapshot,
  type MarketIndexSparklinePoint,
  type MoneyFlowJourney,
  type NavigationOrigin,
  type PastelFamilyId,
  type PrimaryTab,
  type QuotesSnapshot,
  type ResolvedThemeConnection,
  type ResolvedThemeRoleGroup,
  type ReturnContext,
  type RosterMeta,
  type RouteState,
  type SavedNote,
  type SavedTrail,
  type ScenarioComparisonCard,
  type ScenarioComparisonState,
  type ScenarioDeepMechanic,
  type ScenarioDirectionKey,
  type ScenarioInteractiveComparison,
  type ScenarioMechanismItem,
  type SecondaryEodQuote,
  type SourceLinkKind,
  type SpecificCapTier,
  type StructuredFinancialDisclosures,
  type SuperthemeBranch,
  type SuperthemeDefinition,
  type SuperthemeHotspot,
  type SuperthemeId,
  type SuperthemePresentationMode,
  type SupplyChainGraph,
  type SupplyChainNodeLink,
  type ThemeArchetypeId,
  type ThemeCard,
  type ThemeCompanyCountSummary,
  type ThemeEconomicSensitivityLink,
  type ThemeFamily,
  type ThemeIllustrationMode,
  type ThemeKind,
  type ThemePolarity,
  type ThemeRoleGroup,
  type ThreeAxisClassification,
  type TrailStep,
  type ValueChainEdge,
  type ValueChainEdgeType,
  type VisualStoryCounterforce,
  type VisualStoryEdge,
  type VisualStoryEdgeKind,
  type VisualStoryEffectDirection,
  type VisualStoryNode,
  type VisualStoryNodeGroup,
  type VisualStoryParadigm,
  type VisualStorySpec,
} from "./types";
import {
  buildBrowserSearchIndex,
  searchLattice,
  type Nifty500RosterSnapshot,
  type SearchOptions,
} from "./searchEngine";

// ---------------------------------------------------------------------------
// 1. Complete Bespoke Illustration Maps (§3 — Zero Unrelated Topic Reuse)
// ---------------------------------------------------------------------------

export interface IllustrationAsset {
  readonly src: string;
  readonly fallbackSrc?: string;
  readonly alt: string;
  readonly mode?: ThemeIllustrationMode;
}

/**
 * Subpath-safe public asset URL resolver (`import.meta.env.BASE_URL`).
 * Turns root-relative paths like `"/illustrations/..."` or `"/data/..."` into
 * `${BASE_URL}illustrations/...` (working identically at `/`, `./`, or `/lattice/`),
 * while leaving `http(s)://`, `data:`, `blob:`, `./`, `../`, and already-prefixed paths untouched.
 */
export function resolveAssetUrl(path: string): string {
  if (!path) return path;
  if (
    /^(?:https?:|data:|blob:|mailto:|#|\/\/)/i.test(path) ||
    path.startsWith("./") ||
    path.startsWith("../")
  ) {
    return path;
  }
  const importMetaEnv =
    typeof import.meta !== "undefined"
      ? (import.meta as ImportMeta & { readonly env?: { readonly BASE_URL?: string } }).env
      : undefined;
  const rawBase =
    typeof importMetaEnv?.BASE_URL === "string" && importMetaEnv.BASE_URL.length > 0
      ? importMetaEnv.BASE_URL
      : "/";
  const normalizedBase = rawBase.endsWith("/") ? rawBase : `${rawBase}/`;
  if (normalizedBase !== "/" && normalizedBase !== "./" && path.startsWith(normalizedBase)) {
    return path;
  }
  const stripped = path.replace(/^\/+/, "");
  return `${normalizedBase}${stripped}`;
}

/**
 * True ONLY for legacy miniature 3D WebP paths (explicitly superseded by Technical Editorial Ink PNGs).
 * Retained as an exported helper for backward compatibility.
 */
export function isBlender3dAsset(src: string | null | undefined): boolean {
  if (!src) return false;
  return src.includes("/illustrations/3d/") || /\.webp(?:$|[?#])/i.test(src);
}

/** True for pure-#FFFFFF Technical Editorial Ink plates intended to blend via mix-blend-mode: multiply. */
export function isEditorialInkAsset(src: string | null | undefined): boolean {
  if (!src) return false;
  return (
    src.includes("/illustrations/editorial/") ||
    src.includes("/illustrations/sketch_") ||
    /\.png(?:$|[?#])/i.test(src)
  );
}

/** Wide-format Technical Editorial Hero illustration for the Homepage split hero (§4). */
export const HERO_ILLUSTRATION: IllustrationAsset = {
  src: resolveAssetUrl("/illustrations/editorial/hero_indian_economy.png"),
  fallbackSrc: resolveAssetUrl("/illustrations/sketch_super_urbanisation.png"),
  alt: "Wide architectural and industrial technical line drawing of India's urban, power, rail, and manufacturing economy",
  mode: "editorial",
};

/**
 * Indian Currency Formatting & Normalisation Utilities (lakh, crore, lakh crore).
 * Use ONLY on non-verbatim display copy — NEVER mutate VERIFIED_EXCERPT quotes!
 */
export function formatIndianNumber(value: number, maxFractionDigits = 2): string {
  if (!Number.isFinite(value)) return String(value);
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: maxFractionDigits,
  }).format(value);
}

export function formatIndianCroreAmount(
  crores: number,
  options?: { readonly compact?: boolean; readonly maxFractionDigits?: number }
): string {
  if (!Number.isFinite(crores)) return "";
  const abs = Math.abs(crores);
  const sign = crores < 0 ? "-" : "";
  const digits = options?.maxFractionDigits ?? 2;
  if (abs >= 100000) {
    const lakhCrores = abs / 100000;
    const rounded = Number(lakhCrores.toFixed(digits));
    return `${sign}₹${formatIndianNumber(rounded, digits)} lakh crore`;
  }
  if (abs >= 1) {
    const rounded = abs >= 100 ? Math.round(abs) : Number(abs.toFixed(digits));
    return `${sign}₹${formatIndianNumber(rounded, abs >= 100 ? 0 : digits)} crore`;
  }
  const lakhs = abs * 100;
  const rounded = Number(lakhs.toFixed(digits));
  return `${sign}₹${formatIndianNumber(rounded, digits)} lakh`;
}

/**
 * Converts display-only western INR billion strings (e.g. "₹13 bn", "₹33,274 bn", "₹9,205 billion")
 * into Indian units ("₹1,300 crore", "₹33.27 lakh crore", "₹9.21 lakh crore").
 * NEVER invoke on VERIFIED_EXCERPT verbatim quotes!
 */
export function normalizeIndianCurrencyDisplay(text: string): string {
  if (!text) return text;
  return text.replace(
    /₹\s*([0-9][0-9,]*(?:\.[0-9]+)?)\s*(?:bn|billion)\b/gi,
    (match, rawNum: string) => {
      const parsed = Number(rawNum.replace(/,/g, ""));
      if (!Number.isFinite(parsed)) return match;
      // 1 billion = 100 crore
      return formatIndianCroreAmount(parsed * 100);
    }
  );
}

/** Abstract financial characteristics rendered with crisp editorial typography (8 characteristics). */
export const ABSTRACT_TYPOGRAPHY_THEME_IDS: ReadonlySet<string> = new Set([
  "thm_customers_pay_first",
  "thm_negative_operating_wc",
  "thm_negative_wc_pricing_power",
  "thm_net_cash_businesses",
  "thm_pricing_power",
  "thm_recurring_renewal_revenue",
  "thm_installed_base_spare_parts",
  "thm_order_book_to_cash",
  "thm_export_receipts_natural_hedges",
]);

/** Dedicated bespoke pure-#FFFFFF pen-and-ink plates for all 8 Economic Scenarios. */
export const SCENARIO_ILLUSTRATION_MAP: Readonly<Record<string, IllustrationAsset>> = {
  thm_falling_crude_oil: {
    src: "/illustrations/editorial/ed_scen_crude_falls.png",
    fallbackSrc: "/illustrations/sketch_collection_scenarios.png",
    alt: "Technical pen-and-ink illustration of an oil barrel, refinery valve, and falling crude fuel pressure gauge",
    mode: "editorial",
  },
  thm_rates_remain_high: {
    src: "/illustrations/editorial/ed_scen_rates_high.png",
    fallbackSrc: "/illustrations/sketch_collection_scenarios.png",
    alt: "Technical pen-and-ink architectural drawing of a central bank facade with elevated interest-rate dial",
    mode: "editorial",
  },
  thm_rates_fall: {
    src: "/illustrations/editorial/ed_scen_rates_fall.png",
    fallbackSrc: "/illustrations/sketch_collection_scenarios.png",
    alt: "Technical pen-and-ink drawing of an easing credit gauge linked to residential housing and borrowing",
    mode: "editorial",
  },
  thm_rupee_weakens: {
    src: "/illustrations/editorial/ed_scen_rupee_weakens.png",
    fallbackSrc: "/illustrations/sketch_collection_scenarios.png",
    alt: "Technical pen-and-ink drawing of maritime export containers and currency exchange balance",
    mode: "editorial",
  },
  thm_gold_prices_change: {
    src: "/illustrations/editorial/ed_scen_gold_prices.png",
    fallbackSrc: "/illustrations/sketch_jewellery_gold.png",
    alt: "Technical pen-and-ink study of gold bullion bars, hallmarking loupe, and apothecary balance scale",
    mode: "editorial",
  },
  thm_trading_activity_cools: {
    src: "/illustrations/editorial/ed_scen_trading_cools.png",
    fallbackSrc: "/illustrations/sketch_stock_exchange.png",
    alt: "Technical pen-and-ink study of a quiet stock exchange clock and settlement ledger",
    mode: "editorial",
  },
  thm_public_investment_slows: {
    src: "/illustrations/editorial/ed_scen_public_capex_slows.png",
    fallbackSrc: "/illustrations/sketch_grid_transformers.png",
    alt: "Technical pen-and-ink drawing of an idle civil infrastructure gantry and steel viaduct pier",
    mode: "editorial",
  },
  thm_disruption_ai_ev_digital: {
    src: "/illustrations/editorial/ed_scen_transition_watch.png",
    fallbackSrc: "/illustrations/sketch_transition_watch.png",
    alt: "Technical pen-and-ink drawing contrasting a legacy mechanical gear with a modern silicon wafer and electric stator",
    mode: "editorial",
  },
};

/** Side-by-side Gold Prices Change comparison plates (Lenders vs Jewellers). */
export const GOLD_COMPARISON_ILLUSTRATIONS = {
  lenders: {
    src: "/illustrations/editorial/ed_gold_lenders_vault.png",
    fallbackSrc: "/illustrations/editorial/super_banking_credit.png",
    alt: "Technical pen-and-ink drawing of a reinforced bank gold-collateral vault and loan ledger",
  },
  jewellers: {
    src: "/illustrations/editorial/ed_gold_jewellers_scale.png",
    fallbackSrc: "/illustrations/sketch_jewellery_gold.png",
    alt: "Technical pen-and-ink drawing of a jeweller's brass weighing scale, gold ornament tray, and gemstone loupe",
  },
} as const;

/** Bespoke flagship company editorial pen-and-ink plates (automatic fallback to primary theme plate). */
export const COMPANY_EDITORIAL_ILLUSTRATION_MAP: Readonly<
  Record<string, { readonly src: string; readonly alt: string }>
> = {
  TITAN: {
    src: "/illustrations/editorial/co_titan.png",
    alt: "Technical pen-and-ink drawing of hallmarked Indian gold jewellery, precision mechanical wristwatch movement, and optical eyewear",
  },
  BHEL: {
    src: "/illustrations/editorial/co_bhel.png",
    alt: "Technical pen-and-ink cutaway of a utility steam turbine rotor, high-voltage power transformer, and heavy industrial boiler",
  },
  SONACOMS: {
    src: "/illustrations/editorial/co_sonacoms.png",
    alt: "Technical pen-and-ink engineering study of a precision differential bevel gear assembly, EV traction motor, and railway braking disc",
  },
  MUTHOOTFIN: {
    src: "/illustrations/editorial/co_muthootfin.png",
    alt: "Technical pen-and-ink study of a reinforced gold-collateral branch vault, precision assaying scale, and credit ledger",
  },
  INDIGO: {
    src: "/illustrations/editorial/co_indigo.png",
    alt: "Technical pen-and-ink architectural drawing of a narrow-body commercial passenger jet at an Indian airport boarding bridge",
  },
  ASIANPAINT: {
    src: "/illustrations/editorial/co_asianpaint.png",
    alt: "Technical pen-and-ink drawing of industrial tinting dispersion vessels, architectural paint rollers, and Indian residential facade",
  },
};

/**
 * V6 500-Company Audited Illustration Accuracy Overrides (#224):
 * Maps specific companies whose primary theme artwork would otherwise be inaccurate
 * (e.g. IRCTC -> railway instead of airplane; POWERGRID -> HV transmission instead of turbine;
 * MANAPPURAM/IIFL -> gold vault; GRAVITA/JAINREC -> molten metals instead of water clarifier).
 */
const COMPANY_ACCURATE_ILLUSTRATION_OVERRIDES: Readonly<
  Record<string, { readonly src: string; readonly alt: string }>
> = {
  IRCTC: {
    src: "/illustrations/sketch_railway_modernisation.png",
    alt: "Technical pen-and-ink drawing of a modern Indian electric passenger train on a rail viaduct",
  },
  IRFC: {
    src: "/illustrations/sketch_railway_modernisation.png",
    alt: "Technical pen-and-ink drawing of a modern Indian electric passenger train and rail infrastructure",
  },
  CONCOR: {
    src: "/illustrations/sketch_railway_modernisation.png",
    alt: "Technical pen-and-ink drawing of an Indian rail transport corridor",
  },
  GMRAIRPORT: {
    src: "/illustrations/editorial/super_travel_leisure.png",
    alt: "Architectural pen-and-ink perspective of a modern Indian international airport terminal canopy and aerobridges",
  },
  PVRINOX: {
    src: "/illustrations/editorial/ed_cinema_auditorium_section.png",
    alt: "Architectural cutaway of a modern multiplex cinema auditorium with tiered seating and curved screen",
  },
  PFOCUS: {
    src: "/illustrations/editorial/ed_cinema_auditorium_section.png",
    alt: "Architectural cutaway of a cinema auditorium and projection room",
  },
  POWERGRID: {
    src: "/illustrations/editorial/ed_hv_transmission_corridor.png",
    alt: "Technical perspective drawing of 765kV extra-high-voltage electricity transmission towers",
  },
  ADANIENSOL: {
    src: "/illustrations/editorial/ed_hv_transmission_corridor.png",
    alt: "Technical perspective drawing of high-voltage power transmission lines and grid infrastructure",
  },
  IEX: {
    src: "/illustrations/editorial/ed_hv_transmission_corridor.png",
    alt: "Technical perspective drawing of India's high-voltage electricity grid corridor",
  },
  MANAPPURAM: {
    src: "/illustrations/editorial/ed_gold_lenders_vault.png",
    alt: "Technical pen-and-ink drawing of a reinforced gold-collateral vault and lending ledger",
  },
  IIFL: {
    src: "/illustrations/editorial/ed_gold_lenders_vault.png",
    alt: "Technical pen-and-ink drawing of a reinforced gold-collateral vault and lending ledger",
  },
  GRAVITA: {
    src: "/illustrations/sketch_steel_metals.png",
    alt: "Technical pen-and-ink drawing of molten non-ferrous metal smelting and ingot casting",
  },
  JAINREC: {
    src: "/illustrations/sketch_steel_metals.png",
    alt: "Technical pen-and-ink drawing of refined non-ferrous metal smelting and ingot moulds",
  },
  TRITURBINE: {
    src: "/illustrations/editorial/ed_power_generation_turbine.png",
    alt: "Kevin Hulsey mechanical cutaway of a multi-stage industrial steam turbine and generator",
  },
  TDPOWERSYS: {
    src: "/illustrations/editorial/ed_power_generation_turbine.png",
    alt: "Mechanical cutaway of a steam turbine coupled to an AC synchronous electrical generator",
  },
  ENGINERSIN: {
    src: "/illustrations/editorial/ed_oil_refinery_distillation.png",
    alt: "Technical elevation of a petroleum refinery fractional distillation tower complex",
  },
  TECHNOE: {
    src: "/illustrations/sketch_grid_transformers.png",
    alt: "Technical pen-and-ink drawing of high-voltage substation transformers and transmission pylons",
  },
  HUDCO: {
    src: "/illustrations/editorial/super_banking_credit.png",
    alt: "Architectural elevation of an institutional Indian housing and urban finance building",
  },
  IFCI: {
    src: "/illustrations/editorial/super_banking_credit.png",
    alt: "Architectural elevation of an institutional Indian financial institution",
  },
  CREDITACC: {
    src: "/illustrations/editorial/super_banking_credit.png",
    alt: "Architectural elevation of an Indian retail credit and microfinance institution",
  },
  LTF: {
    src: "/illustrations/editorial/super_banking_credit.png",
    alt: "Architectural elevation of an Indian retail non-bank lending institution",
  },
  CHOLAFIN: {
    src: "/illustrations/editorial/super_banking_credit.png",
    alt: "Architectural elevation of an Indian vehicle and business finance institution",
  },
  HDBFS: {
    src: "/illustrations/editorial/super_banking_credit.png",
    alt: "Architectural elevation of an Indian commercial and consumer lending institution",
  },
  "M&MFIN": {
    src: "/illustrations/editorial/super_banking_credit.png",
    alt: "Architectural elevation of an Indian rural and vehicle lending institution",
  },
  SHRIRAMFIN: {
    src: "/illustrations/editorial/super_banking_credit.png",
    alt: "Architectural elevation of an Indian retail commercial vehicle and MSME finance institution",
  },
  SUNDARMFIN: {
    src: "/illustrations/editorial/super_banking_credit.png",
    alt: "Architectural elevation of an Indian vehicle and home finance institution",
  },
  BAJFINANCE: {
    src: "/illustrations/editorial/super_banking_credit.png",
    alt: "Architectural elevation of a major Indian consumer and business finance institution",
  },
  POONAWALLA: {
    src: "/illustrations/editorial/super_banking_credit.png",
    alt: "Architectural elevation of an Indian consumer and small-business lending institution",
  },
  SBICARD: {
    src: "/illustrations/sketch_payments_cards.png",
    alt: "Technical pen-and-ink drawing of a payment card and electronic merchant terminal",
  },
  INTELLECT: {
    src: "/illustrations/sketch_software_ai.png",
    alt: "Technical drawing of enterprise financial software architecture and workstation",
  },
  OFSS: {
    src: "/illustrations/sketch_software_ai.png",
    alt: "Technical drawing of enterprise core banking software infrastructure",
  },
  CYIENT: {
    src: "/illustrations/sketch_software_ai.png",
    alt: "Technical drawing of digital engineering software and schematic workstation",
  },
  KPITTECH: {
    src: "/illustrations/sketch_software_ai.png",
    alt: "Technical drawing of embedded automotive software engineering workstation",
  },
  LTTS: {
    src: "/illustrations/sketch_software_ai.png",
    alt: "Technical drawing of outsourced product and plant engineering workstation",
  },
  TATAELXSI: {
    src: "/illustrations/sketch_software_ai.png",
    alt: "Technical drawing of embedded vehicle software and product design workstation",
  },
  TATATECH: {
    src: "/illustrations/sketch_software_ai.png",
    alt: "Technical drawing of automotive and aerospace engineering workstation",
  },
  ATHERENERG: {
    src: "/illustrations/sketch_ev_components.png",
    alt: "Technical engineering drawing of an electric traction motor stator and drive assembly",
  },
  OLAELEC: {
    src: "/illustrations/sketch_ev_components.png",
    alt: "Technical engineering drawing of an electric mobility traction stator and drive assembly",
  },
  BSE: {
    src: "/illustrations/editorial/super_savings_markets.png",
    alt: "Architectural elevation of an Indian stock exchange tower and trading hall",
  },
  MCX: {
    src: "/illustrations/editorial/super_savings_markets.png",
    alt: "Architectural elevation of a financial and commodity derivatives exchange building",
  },
  JMFINANCIL: {
    src: "/illustrations/editorial/super_savings_markets.png",
    alt: "Architectural elevation of an Indian capital-markets and investment banking building",
  },
  BATAINDIA: {
    src: "/illustrations/editorial/super_indian_consumer.png",
    alt: "Architectural elevation of a contemporary Indian urban high-street retail storefront",
  },
  PHOENIXLTD: {
    src: "/illustrations/editorial/super_indian_consumer.png",
    alt: "Architectural elevation of a contemporary Indian urban retail and shopping complex",
  },
  GRAPHITE: {
    src: "/illustrations/sketch_steel_metals.png",
    alt: "Technical ink drawing of an electric-arc steel foundry crane ladle and molten metal",
  },
  RHIM: {
    src: "/illustrations/sketch_steel_metals.png",
    alt: "Technical ink drawing of a high-temperature steel furnace ladle and refractory lining",
  },
  ABB: {
    src: "/illustrations/editorial/super_making_in_india.png",
    alt: "Architectural cutaway of a modern industrial automation, drives, and factory control hall",
  },
  HONAUT: {
    src: "/illustrations/editorial/super_making_in_india.png",
    alt: "Architectural cutaway of a modern industrial plant automation and control facility",
  },
  JYOTICNC: {
    src: "/illustrations/editorial/super_making_in_india.png",
    alt: "Architectural cutaway of a precision CNC machining and automated manufacturing floor",
  },
  SIEMENS: {
    src: "/illustrations/editorial/super_making_in_india.png",
    alt: "Architectural cutaway of an automated industrial factory and electrical drive facility",
  },
  PFC: {
    src: "/illustrations/editorial/ed_hv_transmission_corridor.png",
    alt: "Technical drawing of India's high-voltage power generation and grid corridor",
  },
  RECLTD: {
    src: "/illustrations/editorial/ed_hv_transmission_corridor.png",
    alt: "Technical drawing of India's high-voltage power grid and electrification corridor",
  },
  IREDA: {
    src: "/illustrations/editorial/super_energy_power.png",
    alt: "Technical engineering perspective of utility solar arrays, wind turbine, and substation",
  },
};

/**
 * Homogeneous single-activity themes whose artwork accurately matches their non-excluded members.
 * Umbrella/multi-subsector/abstract themes are intentionally EXCLUDED so companies NEVER inherit
 * a misleading picture (e.g. IRCTC -> airplane, BLS -> airplane, AFFLE -> cinema, DOMS -> share certificates).
 */
const SAFE_COMPANY_INHERIT_THEME_IDS: ReadonlySet<string> = new Set([
  "thm_deposits_everyday_banking",
  "thm_home_loans",
  "thm_small_business_invoice_finance",
  "thm_branded_generic_medicines",
  "thm_drug_outsourcing_cdmo_apis",
  "thm_hospitals_clinical_care",
  "thm_diagnostic_labs",
  "thm_housing_development",
  "thm_steel_ferrous_pipes",
  "thm_aluminium_copper_zinc",
  "thm_specialty_industrial_chemicals",
  "thm_fertilisers_crop_protection",
  "thm_it_consulting_cloud_services",
  "thm_urban_connectivity",
  "thm_transformer_grid_bottlenecks",
  "thm_wiring_power_distribution",
  "thm_solar_wind_equipment",
  "thm_renewable_power_developers",
  "thm_power_generation_utilities",
  "thm_oil_gas_exploration_refining",
  "thm_gas_pipelines_city_gas",
  "thm_railway_modernisation",
  "thm_railway_braking_systems",
  "thm_metro_urban_rail",
  "thm_ports_maritime_shipping",
  "thm_passenger_commercial_vehicles",
  "thm_precision_engineering",
  "thm_building_materials",
  "thm_plumbing_sanitation",
  "thm_water_wastewater",
  "thm_hotels_hospitality",
  "thm_jewellery_watches_grading",
  "thm_sip_economy",
  "thm_stockbroking_margin_funding",
  "thm_fund_recordkeeping",
  "thm_demat_securities_records",
  "thm_merchant_payments",
  "thm_health_motor_insurance",
  "thm_semiconductor_packaging_esdm",
  "thm_datacentre_cooling_power",
  "thm_tractors_farm_machinery",
  "thm_agri_processing_staples",
  "thm_supermarkets_modern_retail",
  "thm_defence_aerospace_shipbuilding",
  "thm_holding_companies_investment_groups",
  "thm_industrial_gases_cryogenics",
  "thm_auto_parts_tyres_batteries",
  "thm_ev_components",
]);

/** Specific outlier companies inside safe themes whose actual product differs from the theme plate (returns null). */
const COMPANY_OMIT_ILLUSTRATION_SYMBOLS: ReadonlySet<string> = new Set([
  "CASTROLIND",
  "GRASIM",
  "PIDILITIND",
  "AVANTIFEED",
  "LENSKART",
  "SOLARINDS",
  "ZENTEC",
  "ADANIENT",
  "GODREJIND",
  "APOLLOTYRE",
  "BALKRISIND",
  "CEATLTD",
  "JKTYRE",
  "MRF",
  "ARE&M",
  "EXIDEIND",
  "ASAHIINDIA",
  "MSUMI",
  "MINDACORP",
  "MOTHERSON",
  "JBMA",
  "BLS",
  "TBOTEK",
  "AFFLE",
  "SUNTV",
  "ZEEL",
  "CUPID",
  "REDINGTON",
  "DELHIVERY",
  "DOMS",
  "PWL",
  "POLICYBZR",
]);

/** Built-in Gold Prices Change interactive comparison fallback (overridden by atlas-snapshot.json once compiled). */
const DEFAULT_GOLD_INTERACTIVE_COMPARISON: ScenarioInteractiveComparison = {
  defaultStateId: "rises",
  assumptionNote:
    "Illustrative 10% move on a ₹1,00,000 collateral pledge or household jewellery budget. Actual outcomes depend on loan ticket slab, hedging, and demand elasticity.",
  states: [
    {
      id: "rises",
      label: "Gold rises (+10%)",
      shortLabel: "Gold rises",
      deltaPct: 10,
      cards: [
        {
          id: "gold_lenders",
          title: "Gold-backed lenders",
          illustration: GOLD_COMPARISON_ILLUSTRATIONS.lenders.src,
          illustrationAlt: GOLD_COMPARISON_ILLUSTRATIONS.lenders.alt,
          headlineMetricLabel: "Pledged collateral value",
          beforeValue: "₹1,00,000",
          afterValue: "₹1,10,000",
          deltaLabel: "+10%",
          tone: "positive",
          summary:
            "Higher collateral value expands borrowing capacity per gram and widens safety cushions on existing loans.",
          roleGroupId: "gold_lenders",
        },
        {
          id: "gold_jewellers",
          title: "Jewellery retailers",
          illustration: GOLD_COMPARISON_ILLUSTRATIONS.jewellers.src,
          illustrationAlt: GOLD_COMPARISON_ILLUSTRATIONS.jewellers.alt,
          headlineMetricLabel: "Gold weight per ₹1,00,000 budget",
          beforeValue: "10.0g",
          afterValue: "9.1g",
          deltaLabel: "-9.1%",
          tone: "negative",
          summary:
            "Fixed household budgets buy fewer grams; rising ticket values can lift nominal sales while testing volume demand.",
          roleGroupId: "jewellery_retailers",
        },
      ],
    },
    {
      id: "falls",
      label: "Gold falls (-10%)",
      shortLabel: "Gold falls",
      deltaPct: -10,
      cards: [
        {
          id: "gold_lenders",
          title: "Gold-backed lenders",
          illustration: GOLD_COMPARISON_ILLUSTRATIONS.lenders.src,
          illustrationAlt: GOLD_COMPARISON_ILLUSTRATIONS.lenders.alt,
          headlineMetricLabel: "Pledged collateral value",
          beforeValue: "₹1,00,000",
          afterValue: "₹90,000",
          deltaLabel: "-10%",
          tone: "negative",
          summary:
            "Shrinking collateral buffers tighten loan-to-value headroom and can trigger top-up calls or collateral auctions.",
          roleGroupId: "gold_lenders",
        },
        {
          id: "gold_jewellers",
          title: "Jewellery retailers",
          illustration: GOLD_COMPARISON_ILLUSTRATIONS.jewellers.src,
          illustrationAlt: GOLD_COMPARISON_ILLUSTRATIONS.jewellers.alt,
          headlineMetricLabel: "Gold weight per ₹1,00,000 budget",
          beforeValue: "10.0g",
          afterValue: "11.1g",
          deltaLabel: "+11.1%",
          tone: "positive",
          summary:
            "Lower per-gram prices improve affordability for wedding and festive buyers, though unhedged inventory can face mark-to-market drag.",
          roleGroupId: "jewellery_retailers",
        },
      ],
    },
  ],
  deeperMechanics: [
    {
      id: "rbi_tiered_ltv",
      title: "RBI tiered loan-to-value limits",
      body: "RBI Gold and Silver Collateral Directions (2025, compliance by 1 April 2026) set tiered consumption-loan LTV ceilings per borrower: up to 85% for loans ≤ ₹2.5 lakh, 80% for > ₹2.5 lakh to ₹5 lakh, and 75% above ₹5 lakh, constraining how closely lenders can follow rising gold prices.",
      sourceLabel: "RBI Gold Collateral Directions (2025)",
      sourceUrl: "https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=12859&Mode=0",
    },
    {
      id: "gold_metal_loan_hedging",
      title: "Gold metal loans & inventory hedging",
      body: "Organised jewellers commonly fund inventory via gold metal loans or commodity hedges to insulate operating margins from raw bullion price swings, earning primarily on making charges and brand mix.",
    },
  ],
};

/** Superthemes presented as independent destination collections with zero 1-2-3 numbered pins (Page 3 & Page 6). */
export const INDEPENDENT_COLLECTION_SUPERTHEMES: ReadonlySet<string> = new Set([
  "sup_travel_leisure",
  "sup_banking_credit",
  "sup_indian_consumer",
  "sup_savings_markets",
  "sup_healthcare_longevity",
  "sup_industrial_materials",
  "sup_farm_to_shelf",
]);

/** Broad umbrella trends prohibited from appearing as Upstream suppliers or Downstream customers (Page 4 & #83). */
const UMBRELLA_TREND_IDS: ReadonlySet<string> = new Set([
  "thm_urbanisation",
  "thm_china_plus_one",
]);

const UPSTREAM_SUPPLY_EDGE_TYPES: ReadonlySet<ValueChainEdgeType> = new Set([
  "UPSTREAM_SUPPLIER",
  "ACTUAL_SUPPLIER",
  "INDUSTRY_DEPENDENCY",
  "UPSTREAM_SUPPLIES",
]);

const DOWNSTREAM_SUPPLY_EDGE_TYPES: ReadonlySet<ValueChainEdgeType> = new Set([
  "DOWNSTREAM_CUSTOMER",
  "ACTUAL_CUSTOMER",
  "ENABLES_DOWNSTREAM",
  "DOWNSTREAM_BUYS",
]);

const SENSITIVITY_EDGE_TYPES: ReadonlySet<ValueChainEdgeType> = new Set([
  "MACRO_EXPOSURE",
  "CO_BENEFICIARY_MACRO",
]);

const RAW_SUPERTHEME_SKETCH_MAP: Readonly<Record<string, IllustrationAsset>> = {
  sup_urbanisation: {
    src: "/illustrations/sketch_super_urbanisation.png",
    fallbackSrc: "/illustrations/sketch_super_urbanisation.png",
    alt: "Technical pen-and-ink isometric architectural cutaway of Indian apartment towers with rooftop chillers, elevated metro viaduct, underground water treatment basins, and electrical substation",
    mode: "editorial",
  },
  sup_making_in_india: {
    src: "/illustrations/editorial/super_making_in_india.png",
    fallbackSrc: "/illustrations/sketch_super_making_in_india.png",
    alt: "Manual-of-Section architectural cutaway of a modern Indian robotic production hall with 6-axis industrial robotic arm cell, CNC machining centre, metrology table, overhead bridge crane, and assembly conveyor",
    mode: "editorial",
  },
  sup_savings_markets: {
    src: "/illustrations/editorial/super_savings_markets.png",
    fallbackSrc: "/illustrations/sketch_super_savings_markets.png",
    alt: "Architectural elevation and sectional cutaway of a landmark Indian stock exchange tower with sandstone colonnade podium and multi-level glazed financial gallery",
    mode: "editorial",
  },
  sup_mobility_trade: {
    src: "/illustrations/editorial/super_mobility_trade.png",
    fallbackSrc: "/illustrations/sketch_super_mobility_trade.png",
    alt: "Unified architectural perspective of an Indian multimodal transport corridor featuring an electric train on an elevated viaduct, an electric vehicle on an expressway, and coastal container port gantry cranes loading a vessel",
    mode: "editorial",
  },
  sup_energy_power: {
    src: "/illustrations/editorial/super_energy_power.png",
    fallbackSrc: "/illustrations/sketch_super_energy_power.png",
    alt: "Cohesive technical engineering perspective of an Indian high-voltage electrical substation with oil-filled power transformer, 765kV lattice transmission pylons, ground-mounted solar arrays, and hillside wind turbine",
    mode: "editorial",
  },
  sup_digital_india: {
    src: "/illustrations/editorial/super_digital_india.png",
    fallbackSrc: "/illustrations/sketch_super_digital_india.png",
    alt: "Manual-of-Section one-point architectural cutaway down an Indian hyperscale data-centre server aisle exposing a semiconductor compute rack, raised-floor optical fibre trays, and server rows with overhead busways",
    mode: "editorial",
  },
  sup_healthcare_longevity: {
    src: "/illustrations/editorial/super_healthcare_longevity.png",
    fallbackSrc: "/illustrations/sketch_super_healthcare_longevity.png",
    alt: "Kevin Hulsey technical cutaway illustration of a binocular clinical research microscope beside an automated benchtop diagnostic biochemistry analyser",
    mode: "editorial",
  },
  sup_banking_credit: {
    src: "/illustrations/editorial/super_banking_credit.png",
    fallbackSrc: "/illustrations/sketch_super_banking_credit.png",
    alt: "Manual-of-Section architectural elevation and cutaway of a classical Indian sandstone institutional banking hall revealing public teller galleries and a subterranean steel treasury vault",
    mode: "editorial",
  },
  sup_farm_to_shelf: {
    src: "/illustrations/editorial/super_farm_to_shelf.png",
    fallbackSrc: "/illustrations/sketch_super_farm_to_shelf.png",
    alt: "Unified perspective technical landscape drawing of an Indian utility tractor working contoured irrigated farmland leading toward steel grain storage silos and an agro-processing intake facility",
    mode: "editorial",
  },
  sup_indian_consumer: {
    src: "/illustrations/editorial/super_indian_consumer.png",
    fallbackSrc: "/illustrations/sketch_super_indian_consumer.png",
    alt: "Manual-of-Section architectural elevation and shallow retail cutaway of a contemporary Indian urban high-street commercial building with striped awning, shaded colonnade, and stone jaali balconies",
    mode: "editorial",
  },
  sup_industrial_materials: {
    src: "/illustrations/editorial/super_industrial_materials.png",
    fallbackSrc: "/illustrations/sketch_super_industrial_materials.png",
    alt: "Manual-of-Section architectural cutaway of an Indian steel hot-strip rolling mill hall showing four-high roll stands, glowing strip roller tables, overhead bridge crane, and finished steel coils",
    mode: "editorial",
  },
  sup_travel_leisure: {
    src: "/illustrations/editorial/super_travel_leisure.png",
    fallbackSrc: "/illustrations/sketch_super_travel_leisure.png",
    alt: "Architectural perspective ink study of a contemporary Indian international airport terminal with sweeping curved steel-and-glass canopy, stone piers, glass aerobridges, and docked commercial airliner",
    mode: "editorial",
  },
};

export const SUPERTHEME_SKETCH_MAP: Readonly<Record<string, IllustrationAsset>> = Object.freeze(
  Object.fromEntries(
    Object.entries(RAW_SUPERTHEME_SKETCH_MAP).map(([id, asset]) => [
      id,
      Object.freeze({
        ...asset,
        src: resolveAssetUrl(asset.src),
        fallbackSrc: asset.fallbackSrc ? resolveAssetUrl(asset.fallbackSrc) : undefined,
      }),
    ])
  )
);

export const COLLECTION_SKETCH_MAP: Readonly<Record<"characteristics" | "scenarios", IllustrationAsset>> = {
  characteristics: {
    src: "/illustrations/sketch_collection_characteristics.png",
    fallbackSrc: "/illustrations/sketch_collection_characteristics.png",
    alt: "Technical pen-and-ink drawing of a laboratory balance scale paired with precision clockwork gears",
    mode: "editorial",
  },
  scenarios: {
    src: "/illustrations/sketch_collection_scenarios.png",
    fallbackSrc: "/illustrations/sketch_collection_scenarios.png",
    alt: "Technical pen-and-ink drawing of an aneroid barometer, compass rose, and economic dial gauge",
    mode: "editorial",
  },
};

const LEGACY_THEME_SKETCH_MAP: Readonly<Record<string, IllustrationAsset>> = {
  // 01. Urbanisation
  thm_urbanisation: {
    src: "/illustrations/sketch_urbanisation.png",
    alt: "Pen-and-ink architectural sketch of apartment towers, metro viaduct, and city utilities",
  },
  thm_housing_development: {
    src: "/illustrations/sketch_housing_dev.png",
    alt: "Pen-and-ink architectural blueprint of residential apartment blocks and construction tower crane",
  },
  thm_rental_offices_retail_space: {
    src: "/illustrations/sketch_housing_dev.png",
    alt: "Pen-and-ink architectural sketch of commercial office towers and retail plazas",
  },
  thm_housing_aftercare: {
    src: "/illustrations/sketch_housing_dev.png",
    alt: "Pen-and-ink architectural sketch of residential apartments and home finishing fittings",
  },
  thm_building_materials: {
    src: "/illustrations/sketch_building_materials.png",
    alt: "Pen-and-ink technical sketch of cement kiln, structural beams, tiles, and construction fittings",
  },
  thm_plumbing_sanitation: {
    src: "/illustrations/sketch_building_materials.png",
    alt: "Pen-and-ink technical sketch of plumbing pipes, valves, and building sanitation fittings",
  },
  thm_wiring_power_distribution: {
    src: "/illustrations/sketch_grid_transformers.png",
    alt: "Pen-and-ink technical sketch of electrical switchgear, cables, and power distribution equipment",
  },
  thm_cooling_heat_resilience: {
    src: "/illustrations/sketch_datacentre_power.png",
    alt: "Pen-and-ink technical sketch of precision cooling coils, chillers, and thermal management units",
  },
  thm_water_wastewater: {
    src: "/illustrations/sketch_water_wastewater.png",
    alt: "Pen-and-ink technical sketch of municipal water filtration vessels and circulation piping",
  },
  thm_waste_collection_recycling: {
    src: "/illustrations/sketch_water_wastewater.png",
    alt: "Pen-and-ink technical sketch of industrial recycling and municipal material recovery equipment",
  },
  thm_urban_connectivity: {
    src: "/illustrations/sketch_telecom_fibre.png",
    alt: "Pen-and-ink technical sketch of cellular telecom mast, optical fibre cable, and broadband dish",
  },
  thm_metro_urban_rail: {
    src: "/illustrations/sketch_railway_modernisation.png",
    alt: "Pen-and-ink technical sketch of an elevated electric metro train gliding along viaduct rails",
  },

  // 02. Making in India
  thm_robotics: {
    src: "/illustrations/sketch_robotics.png",
    alt: "Pen-and-ink technical sketch of an articulated robotic arm actuator joint",
  },
  thm_industrial_machinery_automation: {
    src: "/illustrations/sketch_robotics.png",
    alt: "Pen-and-ink technical sketch of factory automation machinery and motion controls",
  },
  thm_precision_engineering: {
    src: "/illustrations/sketch_precision_engineering.png",
    alt: "Pen-and-ink technical sketch of meshing precision gears and a machinist caliper",
  },
  thm_industrial_consumables_materials: {
    src: "/illustrations/sketch_precision_engineering.png",
    alt: "Pen-and-ink technical sketch of precision industrial consumables, bearings, and refractories",
  },
  thm_defence_aerospace_shipbuilding: {
    src: "/illustrations/sketch_defence_aerospace.png",
    alt: "Pen-and-ink technical sketch of a naval frigate hull, phased-array radar dome, and aero turbine",
  },
  thm_china_plus_one: {
    src: "/illustrations/sketch_china_plus_one.png",
    alt: "Pen-and-ink technical sketch of a sawtooth factory hall beside a port gantry crane",
  },
  thm_heavy_civil_epc_roads: {
    src: "/illustrations/sketch_building_materials.png",
    alt: "Pen-and-ink technical sketch of heavy civil infrastructure, bridge piers, and highway engineering",
  },

  // 03. Savings & Capital Markets
  thm_sip_economy: {
    src: "/illustrations/sketch_sip_economy.png",
    alt: "Pen-and-ink technical sketch representing steady monthly household savings and mutual fund flows",
  },
  thm_fund_recordkeeping: {
    src: "/illustrations/sketch_sip_economy.png",
    alt: "Pen-and-ink illustration of mutual fund ledgers and investor recordkeeping folios",
  },
  thm_wealth_management: {
    src: "/illustrations/sketch_super_savings_markets.png",
    alt: "Pen-and-ink illustration of open financial ledgers and investment securities",
  },
  thm_exchanges_clearing: {
    src: "/illustrations/sketch_stock_exchange.png",
    alt: "Pen-and-ink technical sketch of a classical exchange trading clock, order book, and clearing vault",
  },
  thm_demat_securities_records: {
    src: "/illustrations/sketch_stock_exchange.png",
    alt: "Pen-and-ink illustration of a securities depository vault and electronic ledger",
  },
  thm_stockbroking_margin_funding: {
    src: "/illustrations/sketch_stock_exchange.png",
    alt: "Pen-and-ink illustration of market trading terminals and securities settlement records",
  },
  thm_ipos_capital_raising: {
    src: "/illustrations/sketch_stock_exchange.png",
    alt: "Pen-and-ink illustration of capital-raising prospectuses and exchange bells",
  },
  thm_credit_ratings_bond_markets: {
    src: "/illustrations/sketch_super_savings_markets.png",
    alt: "Pen-and-ink illustration of fixed-income securities, bond certificates, and analytical scales",
  },
  thm_holding_companies_investment_groups: {
    src: "/illustrations/sketch_super_savings_markets.png",
    alt: "Pen-and-ink illustration of diversified industrial equity holdings and archival ledger",
  },

  // 04. Mobility & Trade
  thm_passenger_commercial_vehicles: {
    src: "/illustrations/sketch_super_mobility_trade.png",
    alt: "Pen-and-ink technical sketch of modern passenger vehicles and commercial road transport",
  },
  thm_two_wheelers_electric_mobility: {
    src: "/illustrations/sketch_ev_components.png",
    alt: "Pen-and-ink technical sketch of electric mobility propulsion and two-wheeler drivetrain",
  },
  thm_ev_components: {
    src: "/illustrations/sketch_ev_components.png",
    alt: "Pen-and-ink technical sketch of an electric traction motor stator and differential gears",
  },
  thm_rare_earth_critical_derisking: {
    src: "/illustrations/sketch_rare_earth_motors.png",
    alt: "Pen-and-ink technical sketch of a magnet-free motor rotor lamination cross-section",
  },
  thm_auto_parts_tyres_batteries: {
    src: "/illustrations/sketch_precision_engineering.png",
    alt: "Pen-and-ink technical sketch of automotive drivetrain gears, bearings, and precision parts",
  },
  thm_railway_modernisation: {
    src: "/illustrations/sketch_railway_modernisation.png",
    alt: "Pen-and-ink technical sketch of a streamlined electric train gliding along viaduct rails",
  },
  thm_railway_braking_systems: {
    src: "/illustrations/sketch_railway_modernisation.png",
    alt: "Pen-and-ink technical sketch of rolling-stock railway braking assemblies and bogie wheels",
  },
  thm_ports_maritime_shipping: {
    src: "/illustrations/sketch_ports_shipping.png",
    alt: "Pen-and-ink technical sketch of a container ship berthed beneath port gantry cranes",
  },
  thm_rail_express_freight_distribution: {
    src: "/illustrations/sketch_ports_shipping.png",
    alt: "Pen-and-ink technical sketch of intermodal freight logistics and container distribution",
  },

  // 05. Energy & Power
  thm_power_generation_utilities: {
    src: "/illustrations/sketch_super_energy_power.png",
    alt: "Pen-and-ink technical sketch of power generation stations and high-voltage grid towers",
  },
  thm_transformer_grid_bottlenecks: {
    src: "/illustrations/sketch_grid_transformers.png",
    alt: "Pen-and-ink technical sketch of high-voltage power transformer bushings and lattice tower",
  },
  thm_solar_wind_equipment: {
    src: "/illustrations/sketch_solar_wind.png",
    alt: "Pen-and-ink technical sketch of solar photovoltaic panels, utility wind turbine, and battery storage",
  },
  thm_renewable_power_developers: {
    src: "/illustrations/sketch_solar_wind.png",
    alt: "Pen-and-ink technical sketch of utility-scale solar arrays and wind generation turbines",
  },
  thm_oil_gas_exploration_refining: {
    src: "/illustrations/sketch_oil_gas_pipelines.png",
    alt: "Pen-and-ink technical sketch of an offshore platform rig, LNG tank, and pipeline pressure valve",
  },
  thm_gas_pipelines_city_gas: {
    src: "/illustrations/sketch_oil_gas_pipelines.png",
    alt: "Pen-and-ink technical sketch of gas transmission pipelines, LNG spheres, and metering valves",
  },

  // 06. Digital India
  thm_semiconductor_packaging_esdm: {
    src: "/illustrations/sketch_semiconductor_osat.png",
    alt: "Pen-and-ink technical sketch of a wire-bonded semiconductor package and leads",
  },
  thm_datacentre_cooling_power: {
    src: "/illustrations/sketch_datacentre_power.png",
    alt: "Pen-and-ink technical sketch of modular switchgear cabinets and liquid-cooling manifolds",
  },
  thm_it_consulting_cloud_services: {
    src: "/illustrations/sketch_software_ai.png",
    alt: "Pen-and-ink technical sketch of compute server nodes, logic diagrams, and software architecture",
  },
  thm_engineering_rd_embedded_software: {
    src: "/illustrations/sketch_software_ai.png",
    alt: "Pen-and-ink technical sketch of embedded circuit architecture and digital engineering systems",
  },
  thm_healthcare_enterprise_bpm: {
    src: "/illustrations/sketch_software_ai.png",
    alt: "Pen-and-ink technical sketch of enterprise digital operations and workflow terminals",
  },
  thm_financial_software_infrastructure: {
    src: "/illustrations/sketch_software_ai.png",
    alt: "Pen-and-ink technical sketch of core banking servers and payment network architecture",
  },

  // 07. Healthcare & Longevity
  thm_hospitals_clinical_care: {
    src: "/illustrations/sketch_hospitals_care.png",
    alt: "Pen-and-ink architectural sketch of a modern hospital building, surgical lamp, and clinical monitor",
  },
  thm_diagnostic_labs: {
    src: "/illustrations/sketch_diagnostics_health.png",
    alt: "Pen-and-ink technical sketch of laboratory diagnostic glassware and optical microscope",
  },
  thm_diagnostic_test_kits: {
    src: "/illustrations/sketch_diagnostics_health.png",
    alt: "Pen-and-ink technical sketch of in vitro diagnostic test instruments and precision pipettes",
  },
  thm_sexual_reproductive_health: {
    src: "/illustrations/sketch_diagnostics_health.png",
    alt: "Pen-and-ink technical sketch of healthcare and diagnostic medical instruments",
  },
  thm_medical_devices_consumables: {
    src: "/illustrations/sketch_hospitals_care.png",
    alt: "Pen-and-ink technical sketch of surgical lamps, clinical monitors, and medical equipment",
  },
  thm_branded_generic_medicines: {
    src: "/illustrations/sketch_pharma_molecules.png",
    alt: "Pen-and-ink technical sketch of pharmaceutical reactor vessel, tablet press, and molecular lattice",
  },
  thm_drug_outsourcing_cdmo_apis: {
    src: "/illustrations/sketch_pharma_molecules.png",
    alt: "Pen-and-ink technical sketch of active pharmaceutical ingredient synthesis reactors and molecules",
  },

  // 08. Banking, Credit & Insurance (Distinct illustrations — NEVER reusing SIP!)
  thm_deposits_everyday_banking: {
    src: "/illustrations/sketch_super_banking_credit.png",
    alt: "Pen-and-ink architectural sketch of a steel bank vault door and commercial deposit ledger",
  },
  thm_merchant_payments: {
    src: "/illustrations/sketch_payments_cards.png",
    alt: "Pen-and-ink technical sketch of a contactless payment terminal, EMV chip card, and merchant receipt ledger",
  },
  thm_cards_consumer_credit: {
    src: "/illustrations/sketch_payments_cards.png",
    alt: "Pen-and-ink technical sketch of payment cards, contactless point-of-sale terminal, and credit ledger",
  },
  thm_home_loans: {
    src: "/illustrations/sketch_housing_dev.png",
    alt: "Pen-and-ink architectural sketch of residential housing apartments financed by home mortgages",
  },
  thm_vehicle_equipment_finance: {
    src: "/illustrations/sketch_super_banking_credit.png",
    alt: "Pen-and-ink illustration of commercial credit ledgers and asset-backed lending",
  },
  thm_gold_backed_lending: {
    src: "/illustrations/sketch_jewellery_gold.png",
    alt: "Pen-and-ink technical sketch of hallmarked gold bullion, jeweller loupe, and collateral vault",
  },
  thm_small_business_invoice_finance: {
    src: "/illustrations/sketch_super_banking_credit.png",
    alt: "Pen-and-ink illustration of commercial lending ledgers and credit vault",
  },
  thm_microfinance_rural_credit: {
    src: "/illustrations/sketch_super_banking_credit.png",
    alt: "Pen-and-ink illustration of household credit ledgers and regional banking branches",
  },
  thm_infrastructure_power_finance: {
    src: "/illustrations/sketch_grid_transformers.png",
    alt: "Pen-and-ink technical sketch of power grid infrastructure backed by long-term project finance",
  },
  thm_life_insurance_retirement: {
    src: "/illustrations/sketch_insurance_protection.png",
    alt: "Pen-and-ink technical sketch of an architectural keystone shield, umbrella, and policy folio",
  },
  thm_health_motor_insurance: {
    src: "/illustrations/sketch_insurance_protection.png",
    alt: "Pen-and-ink illustration of a protective keystone shield and insurance underwriting folio",
  },
  thm_reinsurance: {
    src: "/illustrations/sketch_insurance_protection.png",
    alt: "Pen-and-ink illustration of layered actuarial shields and institutional risk capacity",
  },
  thm_insurance_distribution: {
    src: "/illustrations/sketch_insurance_protection.png",
    alt: "Pen-and-ink illustration of insurance policy documents and advisory protection emblem",
  },

  // 09. Farm to Shelf
  thm_fertilisers_crop_protection: {
    src: "/illustrations/sketch_agri_food.png",
    alt: "Pen-and-ink technical sketch of irrigated farm rows, crop inputs, and agricultural machinery",
  },
  thm_tractors_farm_machinery: {
    src: "/illustrations/sketch_super_farm_to_shelf.png",
    alt: "Pen-and-ink technical sketch of an agricultural tractor, cultivated fields, and grain silo",
  },
  thm_agri_processing_staples: {
    src: "/illustrations/sketch_agri_food.png",
    alt: "Pen-and-ink technical sketch of stainless food-processing vessels, grain silos, and harvest machinery",
  },
  thm_packaged_foods_beverages: {
    src: "/illustrations/sketch_agri_food.png",
    alt: "Pen-and-ink illustration of food-processing equipment and packaged nutrition lines",
  },
  thm_spirits_beer_tobacco: {
    src: "/illustrations/sketch_agri_food.png",
    alt: "Pen-and-ink technical sketch of beverage fermentation vessels and regulated consumer goods",
  },

  // 10. Changing Indian Consumer
  thm_personal_home_care: {
    src: "/illustrations/sketch_super_indian_consumer.png",
    alt: "Pen-and-ink illustration of household consumer products and Indian retail shopfront",
  },
  thm_home_appliances_electronics: {
    src: "/illustrations/sketch_super_indian_consumer.png",
    alt: "Pen-and-ink technical sketch of modern domestic appliances and consumer electronics",
  },
  thm_apparel_footwear_textiles: {
    src: "/illustrations/sketch_retail_commerce.png",
    alt: "Pen-and-ink illustration of modern apparel retail displays and organised storefronts",
  },
  thm_jewellery_watches_grading: {
    src: "/illustrations/sketch_jewellery_gold.png",
    alt: "Pen-and-ink technical sketch of a jeweller loupe, faceted gemstone blueprint, and gold bullion",
  },
  thm_supermarkets_modern_retail: {
    src: "/illustrations/sketch_retail_commerce.png",
    alt: "Pen-and-ink technical sketch of organised retail shelving, barcode scanner, and checkout counter",
  },
  thm_quick_commerce_food_delivery: {
    src: "/illustrations/sketch_retail_commerce.png",
    alt: "Pen-and-ink illustration of rapid fulfilment parcel boxes, retail stock, and digital orders",
  },
  thm_online_marketplaces_classifieds: {
    src: "/illustrations/sketch_retail_commerce.png",
    alt: "Pen-and-ink illustration of digital marketplace storefronts and parcel logistics",
  },
  thm_education_stationery: {
    src: "/illustrations/sketch_super_indian_consumer.png",
    alt: "Pen-and-ink illustration of classical notebooks, drafting instruments, and learning materials",
  },

  // 11. Industrial Materials
  thm_coal_mining_engineering: {
    src: "/illustrations/sketch_steel_metals.png",
    alt: "Pen-and-ink technical sketch of mineral extraction and bulk industrial commodities",
  },
  thm_steel_ferrous_pipes: {
    src: "/illustrations/sketch_steel_metals.png",
    alt: "Pen-and-ink technical sketch of a blast furnace ladle, rolled steel coil, and industrial pipes",
  },
  thm_aluminium_copper_zinc: {
    src: "/illustrations/sketch_steel_metals.png",
    alt: "Pen-and-ink technical sketch of smelted non-ferrous metal ingots and copper cathodes",
  },
  thm_specialty_industrial_chemicals: {
    src: "/illustrations/sketch_chemicals_plant.png",
    alt: "Pen-and-ink technical sketch of a specialty chemical distillation column, condenser, and reactor pipes",
  },
  thm_industrial_gases_cryogenics: {
    src: "/illustrations/sketch_chemicals_plant.png",
    alt: "Pen-and-ink technical sketch of cryogenic storage vessels and industrial gas separation columns",
  },

  // 12. Travel, Experiences & Leisure
  thm_airlines_airports_travel: {
    src: "/illustrations/sketch_aviation_airports.png",
    alt: "Pen-and-ink technical sketch of a turbofan passenger aircraft at an airport boarding bridge and control tower",
  },
  thm_hotels_hospitality: {
    src: "/illustrations/sketch_hospitality_hotels.png",
    alt: "Pen-and-ink architectural sketch of a grand Indian heritage hotel facade with arched portico and brass key",
  },
  thm_media_cinemas_vfx: {
    src: "/illustrations/sketch_super_travel_leisure.png",
    alt: "Pen-and-ink illustration of a cinema projector reel and live entertainment venues",
  },

  // Business Characteristics (§10A — 8 verified themes)
  thm_negative_wc_pricing_power: {
    src: "/illustrations/sketch_negative_wc.png",
    alt: "Pen-and-ink technical sketch of a precision laboratory balance scale in equilibrium",
  },
  thm_negative_operating_wc: {
    src: "/illustrations/sketch_negative_wc.png",
    alt: "Pen-and-ink technical sketch of a precision laboratory balance scale representing working-capital float",
  },
  thm_customers_pay_first: {
    src: "/illustrations/sketch_negative_wc.png",
    alt: "Pen-and-ink technical sketch of a precision balance scale representing upfront customer advances",
  },
  thm_pricing_power: {
    src: "/illustrations/sketch_collection_characteristics.png",
    alt: "Pen-and-ink technical sketch of precision balance scale and meshing gears representing durable margins",
  },
  thm_net_cash_businesses: {
    src: "/illustrations/sketch_super_banking_credit.png",
    alt: "Pen-and-ink illustration of a strong balance-sheet vault and liquid reserves",
  },
  thm_recurring_renewal_revenue: {
    src: "/illustrations/sketch_collection_characteristics.png",
    alt: "Pen-and-ink technical sketch of meshing clockwork gears representing recurring renewal cycles",
  },
  thm_installed_base_spare_parts: {
    src: "/illustrations/sketch_precision_engineering.png",
    alt: "Pen-and-ink technical sketch of precision gears and aftermarket replacement parts",
  },
  thm_order_book_to_cash: {
    src: "/illustrations/sketch_collection_characteristics.png",
    alt: "Pen-and-ink technical sketch of a cash-conversion wheel and multi-year execution ledger",
  },
  thm_export_receipts_natural_hedges: {
    src: "/illustrations/sketch_china_plus_one.png",
    alt: "Pen-and-ink technical sketch of export manufacturing halls beside a maritime port crane",
  },

  // Economic Scenarios (§10B — 8 verified themes)
  thm_falling_crude_oil: {
    src: "/illustrations/sketch_falling_crude.png",
    alt: "Pen-and-ink technical sketch of a jet engine turbofan nacelle beside distillation towers",
  },
  thm_rates_remain_high: {
    src: "/illustrations/sketch_collection_scenarios.png",
    alt: "Pen-and-ink illustration of a precision barometer and economic rate dial",
  },
  thm_rates_fall: {
    src: "/illustrations/sketch_collection_scenarios.png",
    alt: "Pen-and-ink illustration of an aneroid barometer and monetary transmission gauge",
  },
  thm_rupee_weakens: {
    src: "/illustrations/sketch_ports_shipping.png",
    alt: "Pen-and-ink illustration of maritime export trade and currency corridors",
  },
  thm_gold_prices_change: {
    src: "/illustrations/sketch_jewellery_gold.png",
    alt: "Pen-and-ink technical sketch of hallmarked gold bullion and gemstone geometry",
  },
  thm_trading_activity_cools: {
    src: "/illustrations/sketch_stock_exchange.png",
    alt: "Pen-and-ink technical sketch of an exchange trading clock and market order book",
  },
  thm_public_investment_slows: {
    src: "/illustrations/sketch_grid_transformers.png",
    alt: "Pen-and-ink technical sketch of public power and civil infrastructure assets",
  },
  thm_disruption_ai_ev_digital: {
    src: "/illustrations/sketch_transition_watch.png",
    alt: "Pen-and-ink technical sketch contrasting a classic gear with an optical silicon blade",
  },
};

/**
 * Certified v4 Technical Editorial plate upgrades synced 1:1 with `editorial-manifest.json` (#152).
 * Every plate is normalized to pure `#FFFFFF` (`borderNonWhite=0`) for seamless `mix-blend-mode: multiply`.
 */
const EDITORIAL_THEME_UPGRADES: Readonly<Record<string, { readonly src: string; readonly alt?: string }>> = {
  thm_urbanisation: {
    src: "/illustrations/sketch_super_urbanisation.png",
    alt: "Isometric architectural cutaway of Indian apartment towers, elevated metro viaduct, water systems, and power substation",
  },
  thm_housing_development: {
    src: "/illustrations/editorial/ed_housing_construction_section.png",
    alt: "Manual-of-Section architectural cutaway of an Indian multi-storey residential apartment tower under construction alongside a lattice tower crane",
  },
  thm_wiring_power_distribution: {
    src: "/illustrations/editorial/ed_power_distribution_switchgear.png",
    alt: "Kevin Hulsey technical cutaway of an urban electrical ring-main switchgear cabinet, copper busbars, vacuum circuit breakers, and armoured underground cable",
  },
  thm_metro_urban_rail: {
    src: "/illustrations/editorial/ed_metro_urban_rail.png",
    alt: "Architectural engineering perspective of an Alstom Chennai Metro raked rapid-transit trainset gliding over a precast concrete box-girder viaduct",
  },
  thm_rental_offices_retail_space: { src: "/illustrations/editorial/super_indian_consumer.png" },
  thm_stockbroking_margin_funding: { src: "/illustrations/editorial/super_savings_markets.png" },
  thm_exchanges_clearing: { src: "/illustrations/editorial/super_savings_markets.png" },
  thm_ipos_capital_raising: { src: "/illustrations/editorial/super_savings_markets.png" },
  thm_home_loans: { src: "/illustrations/editorial/super_banking_credit.png" },
  thm_vehicle_equipment_finance: { src: "/illustrations/editorial/super_mobility_trade.png" },
  thm_small_business_invoice_finance: { src: "/illustrations/editorial/super_banking_credit.png" },
  thm_microfinance_rural_credit: { src: "/illustrations/editorial/super_farm_to_shelf.png" },
  thm_deposits_everyday_banking: { src: "/illustrations/editorial/super_banking_credit.png" },
  thm_infrastructure_power_finance: {
    src: "/illustrations/editorial/ed_hv_transmission_corridor.png",
    alt: "Technical perspective drawing of 765kV extra-high-voltage transmission towers along an Indian power corridor",
  },
  thm_insurance_distribution: { src: "/illustrations/editorial/super_banking_credit.png" },
  thm_diagnostic_labs: { src: "/illustrations/editorial/super_healthcare_longevity.png" },
  thm_medical_devices_consumables: { src: "/illustrations/editorial/super_healthcare_longevity.png" },
  thm_tractors_farm_machinery: { src: "/illustrations/editorial/super_farm_to_shelf.png" },
  thm_agri_processing_staples: { src: "/illustrations/editorial/super_farm_to_shelf.png" },
  thm_home_appliances_electronics: { src: "/illustrations/editorial/super_indian_consumer.png" },
  thm_apparel_footwear_textiles: { src: "/illustrations/editorial/super_indian_consumer.png" },
  thm_quick_commerce_food_delivery: { src: "/illustrations/editorial/super_indian_consumer.png" },
  thm_hotels_hospitality: {
    src: "/illustrations/editorial/ed_hotel_courtyard_section.png",
    alt: "Manual-of-Section symmetrical architectural cutaway of an Indian heritage sandstone courtyard hotel with cusped arches, chhatri pavilions, date palms, and reflection pool",
  },
  thm_airlines_airports_travel: { src: "/illustrations/editorial/super_travel_leisure.png" },
  thm_media_cinemas_vfx: {
    src: "/illustrations/editorial/ed_cinema_auditorium_section.png",
    alt: "Manual-of-Section architectural cutaway of a modern multiplex cinema auditorium showing tiered raked seating, acoustic ceiling baffles, timber panels, projection booth, and curved screen",
  },
  thm_power_generation_utilities: {
    src: "/illustrations/editorial/ed_power_generation_turbine.png",
    alt: "Kevin Hulsey mechanical cutaway of a multi-stage utility steam turbine coupled to a copper-wound synchronous electrical generator",
  },
  thm_renewable_power_developers: { src: "/illustrations/editorial/super_energy_power.png" },
  thm_oil_gas_exploration_refining: {
    src: "/illustrations/editorial/ed_oil_refinery_distillation.png",
    alt: "Technical architectural elevation of a modern petroleum refinery fractional distillation tower complex, pipe racks, and heat exchangers",
  },
  thm_coal_mining_engineering: { src: "/illustrations/editorial/super_industrial_materials.png" },
  thm_steel_ferrous_pipes: { src: "/illustrations/editorial/super_industrial_materials.png" },
  thm_industrial_gases_cryogenics: { src: "/illustrations/editorial/ed_oil_refinery_distillation.png" },
  thm_industrial_machinery_automation: { src: "/illustrations/editorial/super_making_in_india.png" },
  thm_heavy_civil_epc_roads: { src: "/illustrations/editorial/super_mobility_trade.png" },
  thm_passenger_commercial_vehicles: { src: "/illustrations/editorial/super_mobility_trade.png" },
  thm_railway_braking_systems: {
    src: "/illustrations/editorial/ed_railway_braking_assembly.png",
    alt: "Kevin Hulsey mechanical engineering cutaway of a Knorr-Bremse railway wheelset, ventilated cast-iron brake disc, forged caliper housing, pneumatic actuator cylinder, and braided air line",
  },
  thm_semiconductor_packaging_esdm: {
    src: "/illustrations/editorial/ed_semiconductor_wafer_fab.png",
    alt: "Kevin Hulsey precision engineering drawing of a cleanroom robotic wafer-handling gripper holding a patterned 300mm silicon wafer beside a FOUP cassette",
  },
  thm_datacentre_cooling_power: { src: "/illustrations/editorial/super_digital_india.png" },
  thm_holding_companies_investment_groups: { src: "/illustrations/editorial/super_banking_credit.png" },
};

/**
 * V4 Technical Editorial Illustration Map (§2, §3):
 * - Supersedes miniature 3D WebP plinths in favour of Technical Editorial Ink plates
 *   (22 certified `/illustrations/editorial/*.png` upgrades + preserved `/illustrations/sketch_*.png` baseline).
 * - All 16 abstract financial/macro concepts resolve to `mode: "typography"` (clear editorial typography).
 */
export const DEFAULT_THEME_SKETCH_MAP: Readonly<Record<string, IllustrationAsset>> = Object.freeze(
  Object.fromEntries(
    Object.entries(LEGACY_THEME_SKETCH_MAP).map(([themeId, legacy]) => {
      if (ABSTRACT_TYPOGRAPHY_THEME_IDS.has(themeId)) {
        return [
          themeId,
          {
            src: "",
            fallbackSrc: legacy.src,
            alt: legacy.alt,
            mode: "typography" as const,
          },
        ];
      }
      const scenarioPlate = SCENARIO_ILLUSTRATION_MAP[themeId];
      if (scenarioPlate) {
        return [themeId, scenarioPlate];
      }
      const upgrade = EDITORIAL_THEME_UPGRADES[themeId];
      return [
        themeId,
        {
          src: upgrade?.src ?? legacy.src,
          fallbackSrc: legacy.src,
          alt: upgrade?.alt ?? legacy.alt,
          mode: "editorial" as const,
        },
      ];
    })
  )
);

/** Default fallback Technical CAD Line-Art + Hotspot-Diagram interactive assemblies (8 domains). */
export const DEFAULT_INTERACTIVE_ASSEMBLIES: readonly InteractiveAssemblySpec[] = [
  {
    assemblyId: "assembly_robotics",
    themeId: "thm_robotics",
    interactionMode: "cad_layers",
    title: "Inside an industrial robotic arm",
    subtitle: "Inspect the four mechanical components inside an articulated robot joint.",
    overviewImage: "/illustrations/editorial/asm_robotics_overview.png",
    overviewAlt: "Technical CAD line-art cutaway of a 6-axis industrial robotic arm",
    explodedImage: "/illustrations/editorial/asm_robotics_exploded.png",
    explodedAlt: "Exploded technical line-art view of a robot actuator joint revealing motor, gearbox, bearings, and optical encoder",
    caveat: "A company's robotics work alone cannot establish that it supplies the depicted machine.",
    parts: [
      {
        id: "motor",
        label: "Servo Motor",
        shortRole: "Converts electrical power into precise rotational torque at each joint.",
        highlightImage: "/illustrations/editorial/asm_robotics_part_motor.png",
        linkedThemeId: "thm_robotics",
        companySymbols: ["SONACOMS", "CGPOWER", "SIEMENS"],
      },
      {
        id: "gearbox",
        label: "Precision Gearbox",
        shortRole: "Reduces motor speed and multiplies torque with minimal backlash.",
        highlightImage: "/illustrations/editorial/asm_robotics_part_gearbox.png",
        linkedThemeId: "thm_precision_engineering",
        companySymbols: ["SONACOMS", "BHARATFORG", "CRAFTSMAN"],
      },
      {
        id: "bearings",
        label: "Crossed-Roller Bearings",
        shortRole: "Supports radial and axial loads so heavy robotic arms pivot smoothly.",
        highlightImage: "/illustrations/editorial/asm_robotics_part_bearings.png",
        linkedThemeId: "thm_precision_engineering",
        companySymbols: ["SCHAEFFLER", "TIMKEN", "SKFINDIA"],
      },
      {
        id: "encoder",
        label: "Optical Encoder",
        shortRole: "Measures angular joint position for closed-loop motion control.",
        highlightImage: "/illustrations/editorial/asm_robotics_part_encoder.png",
        linkedThemeId: "thm_engineering_rd_embedded_software",
        companySymbols: ["SIEMENS", "HONAUT", "TATAELXSI"],
      },
    ],
    separatePaths: [
      {
        id: "path_warehouse_automation",
        label: "Warehouse & Factory Automation",
        description: "Conveyors, automated material handling, and plant-floor motion systems.",
        targetThemeId: "thm_industrial_machinery_automation",
      },
      {
        id: "path_defence_robotics",
        label: "Defence & Autonomous Systems",
        description: "Unmanned aerial platforms, autonomous vehicles, and defence electronics.",
        targetThemeId: "thm_defence_aerospace_shipbuilding",
      },
    ],
  },
  {
    assemblyId: "assembly_metro",
    themeId: "thm_metro_urban_rail",
    linkedThemeIds: ["thm_railway_braking_systems", "thm_railway_modernisation"],
    title: "Inside a modern metro coach",
    subtitle: "Inspect the braking, traction, and signalling assemblies beneath a metropolitan rail car.",
    overviewImage: "/illustrations/editorial/asm_metro_overview.png",
    overviewAlt: "Technical CAD line-art cutaway of a modern Indian metro coach and bogie assembly",
    caveat: "Illustrative mechanical subsystems. Named supply contracts require separate filing evidence.",
    parts: [
      {
        id: "brakes",
        label: "Braking Assembly",
        shortRole: "Ventilated brake discs, calipers, and pneumatic control units slowing multi-car sets safely.",
        highlightImage: "/illustrations/editorial/asm_metro_part_brakes.png",
        linkedThemeId: "thm_railway_braking_systems",
        companySymbols: ["SONACOMS", "JWL"],
      },
      {
        id: "traction",
        label: "Traction & Propulsion",
        shortRole: "Pantograph power collection, traction converters, and bogie drive motors.",
        highlightImage: "/illustrations/editorial/asm_metro_part_traction.png",
        linkedThemeId: "thm_railway_modernisation",
        companySymbols: ["BEML", "BHEL", "CGPOWER", "SIEMENS"],
      },
      {
        id: "signalling",
        label: "Signalling & Control",
        shortRole: "Automated train protection, interlocking, and wayside communications.",
        highlightImage: "/illustrations/editorial/asm_metro_part_signalling.png",
        linkedThemeId: "thm_metro_urban_rail",
        companySymbols: ["SIEMENS", "HBLENGINE", "KEC"],
      },
    ],
  },
  {
    assemblyId: "assembly_ev",
    themeId: "thm_ev_components",
    linkedThemeIds: ["thm_rare_earth_critical_derisking"],
    title: "Inside an electric vehicle powertrain",
    subtitle: "Inspect the battery pack, traction motor, power electronics, and drivetrain.",
    overviewImage: "/illustrations/editorial/asm_ev_overview.png",
    overviewAlt: "Technical CAD cutaway line drawing of an electric vehicle powertrain",
    caveat: "Illustrative powertrain architecture. Named supply awards require disclosure evidence.",
    parts: [
      {
        id: "battery",
        label: "Battery Pack",
        shortRole: "Floor-mounted lithium-ion cell modules, thermal plates, and enclosures.",
        highlightImage: "/illustrations/editorial/asm_ev_part_battery.png",
        linkedThemeId: "thm_auto_parts_tyres_batteries",
        companySymbols: ["EXIDEIND", "ARE&M"],
      },
      {
        id: "motor",
        label: "Traction Motor",
        shortRole: "High-efficiency electric motor, including rare-earth-free designs.",
        highlightImage: "/illustrations/editorial/asm_ev_part_motor.png",
        linkedThemeId: "thm_rare_earth_critical_derisking",
        companySymbols: ["SONACOMS", "CGPOWER", "UNOMINDA"],
      },
      {
        id: "electronics",
        label: "Power Electronics",
        shortRole: "Traction inverters, DC-DC converters, and onboard battery management.",
        highlightImage: "/illustrations/editorial/asm_ev_part_electronics.png",
        linkedThemeId: "thm_ev_components",
        companySymbols: ["SONACOMS", "UNOMINDA", "KPITTECH"],
      },
      {
        id: "drivetrain",
        label: "Drivetrain & Gears",
        shortRole: "Single-speed reduction gearboxes, differential assemblies, and axles.",
        highlightImage: "/illustrations/editorial/asm_ev_part_drivetrain.png",
        linkedThemeId: "thm_ev_components",
        companySymbols: ["SONACOMS", "BHARATFORG", "MOTHERSON"],
      },
    ],
  },
  {
    assemblyId: "assembly_datacentre",
    themeId: "thm_datacentre_cooling_power",
    title: "Inside a modern data centre",
    subtitle: "Inspect grid power, backup generation, thermal cooling, and server compute aisles.",
    overviewImage: "/illustrations/editorial/asm_datacentre_overview.png",
    overviewAlt: "Architectural technical section through a modern Indian data centre hall",
    caveat: "Illustrative facility architecture. Site-specific equipment contracts require filing evidence.",
    parts: [
      {
        id: "power",
        label: "Power Supply & Switchgear",
        shortRole: "High-voltage transformers, busducts, and medium-voltage switchgear.",
        highlightImage: "/illustrations/editorial/asm_datacentre_part_power.png",
        linkedThemeId: "thm_transformer_grid_bottlenecks",
        companySymbols: ["ABB", "SIEMENS", "SCHNEIDER", "POWERINDIA"],
      },
      {
        id: "backup",
        label: "Backup Power & Fuel Cells",
        shortRole: "Standby diesel gensets, UPS systems, and stationary fuel-cell assemblies.",
        highlightImage: "/illustrations/editorial/asm_datacentre_part_backup.png",
        linkedThemeId: "thm_datacentre_cooling_power",
        companySymbols: ["CUMMINSIND", "KIRLOSENG", "MTARTECH"],
      },
      {
        id: "cooling",
        label: "Precision Cooling",
        shortRole: "Chillers, liquid-cooling manifolds, and thermal management units.",
        highlightImage: "/illustrations/editorial/asm_datacentre_part_cooling.png",
        linkedThemeId: "thm_cooling_heat_resilience",
        companySymbols: ["BLUESTARCO", "VOLTAS"],
      },
      {
        id: "compute",
        label: "Servers & Fibre Compute",
        shortRole: "AI server racks, network integration, and high-density optical fibre.",
        highlightImage: "/illustrations/editorial/asm_datacentre_part_compute.png",
        linkedThemeId: "thm_datacentre_cooling_power",
        companySymbols: ["NETWEB", "BBOX", "STLTECH"],
      },
    ],
  },
  // V6 4 New Hotspot-Diagram `Explore visually` Domains (exact verified coordinates from editorial-manifest.json v6.0.0 #233)
  {
    assemblyId: "assembly_aircraft",
    themeId: "thm_airlines_airports_travel",
    interactionMode: "hotspots",
    title: "Inside commercial aviation & airports",
    subtitle: "Inspect the turbofan engine, swept airframe, fuselage operations, and engine MRO.",
    overviewImage: "/illustrations/editorial/co_indigo.png",
    overviewAlt: "Technical pen-and-ink drawing of a commercial passenger aircraft showing turbofan engine, swept wing, fuselage, and engine pylon",
    caveat: "Illustrative commercial aviation architecture. Named OEM or airline supply contracts require separate filing evidence.",
    parts: [
      {
        id: "engine",
        label: "High-bypass turbofan engine",
        shortRole: "Precision turbine blades, superalloy castings, and propulsion forgings powering commercial jet engines.",
        highlightImage: "/illustrations/editorial/co_indigo.png",
        linkedThemeId: "thm_precision_engineering",
        companySymbols: ["AZAD", "PTCIL", "BHARATFORG"],
        demonstratedCompanySymbols: ["AZAD", "PTCIL"],
        adjacentCompanySymbols: ["BHARATFORG"],
        anchor: { x: 52, y: 62 },
      },
      {
        id: "airframe",
        label: "Swept wing & airframe structure",
        shortRole: "Aerospace structural assemblies, avionics engineering, and precision machined wing components.",
        highlightImage: "/illustrations/editorial/co_indigo.png",
        linkedThemeId: "thm_defence_aerospace_shipbuilding",
        companySymbols: ["HAL", "CYIENT", "SANSERA"],
        demonstratedCompanySymbols: ["HAL"],
        adjacentCompanySymbols: ["CYIENT", "SANSERA"],
        anchor: { x: 64, y: 37 },
      },
      {
        id: "fuselage",
        label: "Pressurised fuselage & airline operations",
        shortRole: "Scheduled commercial passenger airlines and airport terminal networks moving domestic and international travellers.",
        highlightImage: "/illustrations/editorial/co_indigo.png",
        linkedThemeId: "thm_airlines_airports_travel",
        companySymbols: ["INDIGO", "GMRAIRPORT"],
        demonstratedCompanySymbols: ["INDIGO", "GMRAIRPORT"],
        adjacentCompanySymbols: [],
        anchor: { x: 23, y: 35 },
      },
      {
        id: "pylon_mro",
        label: "Engine pylon, nacelle & MRO",
        shortRole: "Aircraft overhaul, nacelle maintenance engineering, and airport-adjacent hangar infrastructure.",
        highlightImage: "/illustrations/editorial/co_indigo.png",
        linkedThemeId: "thm_airlines_airports_travel",
        companySymbols: ["GMRAIRPORT", "HAL", "TATATECH"],
        demonstratedCompanySymbols: ["GMRAIRPORT", "HAL"],
        adjacentCompanySymbols: ["TATATECH"],
        anchor: { x: 52, y: 48 },
      },
    ],
  },
  {
    assemblyId: "assembly_power_transformers",
    themeId: "thm_transformer_grid_bottlenecks",
    interactionMode: "hotspots",
    title: "Inside high-voltage grid equipment",
    subtitle: "Inspect porcelain bushings, transformer core windings, and transmission lattice towers.",
    overviewImage: "/illustrations/sketch_grid_transformers.png",
    overviewAlt: "Technical pen-and-ink drawing of high-voltage porcelain transformer bushings, oil-cooled tank, and transmission lattice pylon",
    caveat: "Illustrative grid architecture. Project-specific utility awards require separate filing disclosure.",
    parts: [
      {
        id: "bushings",
        label: "Porcelain high-voltage bushings & insulators",
        shortRole: "High-voltage porcelain and composite bushings safely isolating live grid conductors entering substation tanks.",
        highlightImage: "/illustrations/sketch_grid_transformers.png",
        linkedThemeId: "thm_transformer_grid_bottlenecks",
        companySymbols: ["POWERINDIA", "GVT&D", "OLECTRA"],
        demonstratedCompanySymbols: ["POWERINDIA", "GVT&D"],
        adjacentCompanySymbols: ["OLECTRA"],
        anchor: { x: 31, y: 54 },
      },
      {
        id: "core_tank",
        label: "Transformer tank, core windings & switchgear",
        shortRole: "Extra-high-voltage power transformers, copper-wound magnetic cores, and gas-insulated substation switchgear.",
        highlightImage: "/illustrations/sketch_grid_transformers.png",
        linkedThemeId: "thm_transformer_grid_bottlenecks",
        companySymbols: ["ENRIN", "TARIL", "CGPOWER", "SCHNEIDER", "ABB"],
        demonstratedCompanySymbols: ["ENRIN", "TARIL", "CGPOWER", "SCHNEIDER"],
        adjacentCompanySymbols: ["ABB"],
        anchor: { x: 36, y: 86 },
      },
      {
        id: "transmission_tower",
        label: "Transmission lattice tower & conductors",
        shortRole: "Extra-high-voltage lattice pylons, overhead aluminium conductors, and national transmission corridors.",
        highlightImage: "/illustrations/sketch_grid_transformers.png",
        linkedThemeId: "thm_transformer_grid_bottlenecks",
        companySymbols: ["APARINDS", "POWERGRID", "KEC", "KPIL"],
        demonstratedCompanySymbols: ["APARINDS", "POWERGRID"],
        adjacentCompanySymbols: ["KEC", "KPIL"],
        anchor: { x: 63, y: 42 },
      },
    ],
  },
  {
    assemblyId: "assembly_semiconductor_fab",
    themeId: "thm_semiconductor_packaging_esdm",
    interactionMode: "hotspots",
    title: "Inside semiconductor packaging & assembly",
    subtitle: "Inspect wafer handling, 300mm OSAT packaging, FOUP carriers, and cleanroom utilities.",
    overviewImage: "/illustrations/editorial/ed_semiconductor_wafer_fab.png",
    overviewAlt: "Technical engineering drawing of a cleanroom robotic wafer gripper holding a 300mm silicon wafer beside a FOUP cassette",
    caveat: "Illustrative OSAT and electronics packaging workflow. Commercial volume ramps depend on customer qualification.",
    parts: [
      {
        id: "wafer_handler",
        label: "Wafer-handling robotic wrist & automation",
        shortRole: "Cleanroom motion control, precision mechatronics, and industrial electronics assembly lines.",
        highlightImage: "/illustrations/editorial/ed_semiconductor_wafer_fab.png",
        linkedThemeId: "thm_semiconductor_packaging_esdm",
        companySymbols: ["SIEMENS", "HONAUT", "SYRMA"],
        demonstratedCompanySymbols: ["SYRMA"],
        adjacentCompanySymbols: ["SIEMENS", "HONAUT"],
        anchor: { x: 24, y: 45 },
      },
      {
        id: "silicon_wafer",
        label: "Patterned 300mm silicon wafer & OSAT packaging",
        shortRole: "Outsourced semiconductor assembly, wire-bonding, and final chip testing (OSAT) facilities in India.",
        highlightImage: "/illustrations/editorial/ed_semiconductor_wafer_fab.png",
        linkedThemeId: "thm_semiconductor_packaging_esdm",
        companySymbols: ["KAYNES", "CGPOWER"],
        demonstratedCompanySymbols: ["KAYNES", "CGPOWER"],
        adjacentCompanySymbols: [],
        anchor: { x: 47, y: 61 },
      },
      {
        id: "foup_cassette",
        label: "FOUP wafer cassette & carrier",
        shortRole: "Sealed wafer transfer modules alongside printed circuit board and electronic subsystem assembly.",
        highlightImage: "/illustrations/editorial/ed_semiconductor_wafer_fab.png",
        linkedThemeId: "thm_semiconductor_packaging_esdm",
        companySymbols: ["SYRMA", "DIXON", "AMBER"],
        demonstratedCompanySymbols: ["SYRMA"],
        adjacentCompanySymbols: ["DIXON", "AMBER"],
        anchor: { x: 69, y: 55 },
      },
      {
        id: "cleanroom_utilities",
        label: "Cleanroom enclosure & ultra-pure utilities",
        shortRole: "Ultra-pure industrial gases, specialty electronic chemicals, and precision cleanroom cooling.",
        highlightImage: "/illustrations/editorial/ed_semiconductor_wafer_fab.png",
        linkedThemeId: "thm_industrial_gases_cryogenics",
        companySymbols: ["LINDEINDIA", "ACUTAAS", "BLUESTARCO"],
        demonstratedCompanySymbols: [],
        adjacentCompanySymbols: ["LINDEINDIA", "ACUTAAS", "BLUESTARCO"],
        anchor: { x: 79, y: 36 },
      },
    ],
  },
  {
    assemblyId: "assembly_industrial_machinery",
    themeId: "thm_industrial_machinery_automation",
    interactionMode: "hotspots",
    title: "Inside heavy power & industrial turbines",
    subtitle: "Inspect inlet valves, multi-stage steam rotors, heavy cast casings, and synchronous generators.",
    overviewImage: "/illustrations/editorial/co_bhel.png",
    overviewAlt: "Technical pen-and-ink cutaway of a multi-stage utility steam turbine rotor, high-pressure valves, cast casing, and synchronous generator",
    caveat: "Illustrative heavy industrial equipment cutaway. Specific plant supply contracts require filing evidence.",
    parts: [
      {
        id: "inlet_valves",
        label: "High-pressure inlet valves & piping",
        shortRole: "High-pressure industrial boilers, engineered valves, pumps, and thermal steam piping systems.",
        highlightImage: "/illustrations/editorial/co_bhel.png",
        linkedThemeId: "thm_industrial_machinery_automation",
        companySymbols: ["THERMAX", "KSB", "KIRLOSBROS"],
        demonstratedCompanySymbols: ["THERMAX", "KSB", "KIRLOSBROS"],
        adjacentCompanySymbols: [],
        anchor: { x: 22, y: 26 },
      },
      {
        id: "turbine_rotor",
        label: "Multi-stage steam turbine rotor",
        shortRole: "High-precision bladed steam turbine shafts converting thermal steam energy into mechanical rotation.",
        highlightImage: "/illustrations/editorial/co_bhel.png",
        linkedThemeId: "thm_industrial_machinery_automation",
        companySymbols: ["BHEL", "TRITURBINE", "AZAD"],
        demonstratedCompanySymbols: ["BHEL", "TRITURBINE"],
        adjacentCompanySymbols: ["AZAD"],
        anchor: { x: 44, y: 48 },
      },
      {
        id: "turbine_casing",
        label: "Heavy cast-steel casing & exhaust",
        shortRole: "Heavy alloy steel pressure casings, forgings, and CNC-machined structural housings.",
        highlightImage: "/illustrations/editorial/co_bhel.png",
        linkedThemeId: "thm_industrial_machinery_automation",
        companySymbols: ["BHEL", "JYOTICNC", "BHARATFORG"],
        demonstratedCompanySymbols: ["BHEL"],
        adjacentCompanySymbols: ["JYOTICNC", "BHARATFORG"],
        anchor: { x: 43, y: 73 },
      },
      {
        id: "generator_stator",
        label: "Synchronous generator & copper stator",
        shortRole: "AC electrical generators, industrial drives, and automated plant control systems.",
        highlightImage: "/illustrations/editorial/co_bhel.png",
        linkedThemeId: "thm_industrial_machinery_automation",
        companySymbols: ["TDPOWERSYS", "ABB", "SIEMENS", "HONAUT"],
        demonstratedCompanySymbols: ["TDPOWERSYS", "ABB", "SIEMENS", "HONAUT"],
        adjacentCompanySymbols: [],
        anchor: { x: 79, y: 36 },
      },
    ],
  },
];

export const FAMILY_FALLBACK_SKETCH_MAP: Readonly<Record<string, string>> = {
  fam_growing_cities: "/illustrations/sketch_super_urbanisation.png",
  fam_markets_savings: "/illustrations/sketch_super_savings_markets.png",
  fam_banking_lending: "/illustrations/sketch_super_banking_credit.png",
  fam_insurance_fintech: "/illustrations/sketch_insurance_protection.png",
  fam_health_medicines: "/illustrations/sketch_super_healthcare_longevity.png",
  fam_food_farming: "/illustrations/sketch_agri_food.png",
  fam_households_retail: "/illustrations/sketch_retail_commerce.png",
  fam_travel_media_learning: "/illustrations/sketch_aviation_airports.png",
  fam_electricity_clean_energy: "/illustrations/sketch_super_energy_power.png",
  fam_fuels_metals_chemicals: "/illustrations/sketch_steel_metals.png",
  fam_factories_defence: "/illustrations/sketch_robotics.png",
  fam_mobility_rail: "/illustrations/sketch_ev_components.png",
  fam_ports_logistics: "/illustrations/sketch_ports_shipping.png",
  fam_chips_digital_infra: "/illustrations/sketch_semiconductor_osat.png",
  fam_software_services: "/illustrations/sketch_software_ai.png",
  fam_ownership_capital: "/illustrations/sketch_super_savings_markets.png",
  fam_how_cash_moves: "/illustrations/sketch_collection_characteristics.png",
  fam_what_could_change: "/illustrations/sketch_collection_scenarios.png",
};

export function hasDedicatedThemeSketch(themeId: string): boolean {
  return Object.prototype.hasOwnProperty.call(DEFAULT_THEME_SKETCH_MAP, themeId);
}

export function getFallbackSketchForFamily(
  familyId?: string | null,
  themeKind?: ThemeKind | null
): string {
  if (familyId && FAMILY_FALLBACK_SKETCH_MAP[familyId]) {
    return resolveAssetUrl(FAMILY_FALLBACK_SKETCH_MAP[familyId]);
  }
  if (themeKind === "FINANCIAL_CHARACTERISTIC") {
    return resolveAssetUrl(COLLECTION_SKETCH_MAP.characteristics.src);
  }
  if (themeKind === "MACRO_SCENARIO") {
    return resolveAssetUrl(COLLECTION_SKETCH_MAP.scenarios.src);
  }
  return resolveAssetUrl("/illustrations/sketch_precision_engineering.png");
}

export const DEFAULT_THEME_IMAGE_MAP: Readonly<Record<string, IllustrationAsset>> =
  DEFAULT_THEME_SKETCH_MAP;

// ---------------------------------------------------------------------------
// 2. Fallback 12-Supertheme Hierarchy & 4 Business Characteristic Groups
//    (Used seamlessly if an older snapshot lacks v2 top-level collections)
// ---------------------------------------------------------------------------

export const DEFAULT_SUPERTHEMES: readonly SuperthemeDefinition[] = [
  {
    id: "sup_urbanisation",
    order: 1,
    slug: "urbanisation",
    title: "Urbanisation",
    oneLineIntro: "How growing Indian cities drive housing, civic utilities, cooling, and metropolitan transit.",
    accentTint: "#EFECE4",
    accentInk: "#2A475E",
    pastelFamilyId: "clay",
    heroIllustration: SUPERTHEME_SKETCH_MAP.sup_urbanisation.src,
    heroAlt: SUPERTHEME_SKETCH_MAP.sup_urbanisation.alt,
    featuredStoryId: "story_urbanisation_ecosystem",
    searchSynonyms: ["urbanization", "growing cities", "real estate", "smart cities", "civic infrastructure"],
    hotspots: [
      { id: "hs_urb_apartments", label: "Apartment towers", x: 34, y: 31, targetThemeId: "thm_housing_development", branchId: "br_urban_housing" },
      { id: "hs_urb_cooling", label: "Rooftop AC chillers", x: 38, y: 12, targetThemeId: "thm_cooling_heat_resilience", branchId: "br_urban_building" },
      { id: "hs_urb_metro", label: "Elevated metro rail", x: 56, y: 44, targetThemeId: "thm_metro_urban_rail", branchId: "br_urban_mobility" },
      { id: "hs_urb_water", label: "Water tower & treatment", x: 29, y: 76, targetThemeId: "thm_water_wastewater", branchId: "br_urban_utilities" },
      { id: "hs_urb_power", label: "Power substation & grid", x: 75, y: 56, targetThemeId: "thm_wiring_power_distribution", branchId: "br_urban_building" },
    ],
    branches: [
      {
        id: "br_urban_housing",
        title: "Housing & commercial development",
        themeIds: ["thm_urbanisation", "thm_housing_development", "thm_home_loans", "thm_rental_offices_retail_space", "thm_housing_aftercare"],
      },
      {
        id: "br_urban_building",
        title: "Building infrastructure",
        themeIds: ["thm_building_materials", "thm_plumbing_sanitation", "thm_wiring_power_distribution", "thm_cooling_heat_resilience"],
      },
      {
        id: "br_urban_utilities",
        title: "Urban utilities",
        themeIds: ["thm_water_wastewater", "thm_waste_collection_recycling", "thm_urban_connectivity"],
      },
      {
        id: "br_urban_mobility",
        title: "Urban mobility",
        themeIds: ["thm_metro_urban_rail", "thm_heavy_civil_epc_roads"],
      },
    ],
  },
  {
    id: "sup_making_in_india",
    order: 2,
    slug: "making-in-india",
    title: "Making in India",
    oneLineIntro: "Precision factories, industrial automation, strategic defence, and global export supply chains.",
    accentTint: "#EAEFF4",
    accentInk: "#1E4466",
    pastelFamilyId: "periwinkle",
    heroIllustration: SUPERTHEME_SKETCH_MAP.sup_making_in_india.src,
    heroAlt: SUPERTHEME_SKETCH_MAP.sup_making_in_india.alt,
    featuredStoryId: "story_robotics_decomposition",
    searchSynonyms: ["manufacturing", "industrial", "china+1", "automation", "defence", "factories"],
    hotspots: [
      { id: "hs_mii_robotics", label: "Industrial robotic arm", x: 25, y: 53, targetThemeId: "thm_robotics", branchId: "br_mak_automation" },
      { id: "hs_mii_precision", label: "Precision gears & metrology", x: 54, y: 68, targetThemeId: "thm_precision_engineering", branchId: "br_mak_precision" },
      { id: "hs_mii_gantry", label: "Factory gantry & drives", x: 70, y: 36, targetThemeId: "thm_industrial_machinery_automation", branchId: "br_mak_automation" },
      { id: "hs_mii_export", label: "Automated export assembly", x: 72, y: 70, targetThemeId: "thm_china_plus_one", branchId: "br_mak_exports" },
    ],
    branches: [
      {
        id: "br_mak_automation",
        title: "Industrial automation",
        themeIds: ["thm_robotics", "thm_industrial_machinery_automation"],
      },
      {
        id: "br_mak_precision",
        title: "Precision manufacturing",
        themeIds: ["thm_precision_engineering", "thm_industrial_consumables_materials"],
      },
      {
        id: "br_mak_strategic",
        title: "Strategic manufacturing",
        themeIds: ["thm_defence_aerospace_shipbuilding", "thm_semiconductor_packaging_esdm"],
      },
      {
        id: "br_mak_exports",
        title: "Global supply-chain diversification",
        themeIds: ["thm_china_plus_one"],
      },
    ],
  },
  {
    id: "sup_savings_markets",
    order: 3,
    slug: "savings-and-capital-markets",
    title: "Savings & Capital Markets",
    oneLineIntro: "Household financialisation flowing through SIPs, exchanges, depositories, and capital formation.",
    accentTint: "#EFEBF4",
    accentInk: "#453463",
    pastelFamilyId: "lavender",
    heroIllustration: SUPERTHEME_SKETCH_MAP.sup_savings_markets.src,
    heroAlt: SUPERTHEME_SKETCH_MAP.sup_savings_markets.alt,
    featuredStoryId: "story_sip_flow",
    searchSynonyms: ["capital markets", "mutual funds", "sip", "stock exchanges", "demat", "wealth"],
    hotspots: [
      { id: "hs_sav_sip", label: "SIP & mutual funds", x: 62, y: 28, targetThemeId: "thm_sip_economy", branchId: "br_sav_household" },
      { id: "hs_sav_rta", label: "Financial ledger", x: 31, y: 52, targetThemeId: "thm_fund_recordkeeping", branchId: "br_sav_household" },
      { id: "hs_sav_exch", label: "Share certificates", x: 65, y: 72, targetThemeId: "thm_exchanges_clearing", branchId: "br_sav_infra" },
    ],
    branches: [
      {
        id: "br_sav_household",
        title: "Household investments",
        themeIds: ["thm_sip_economy", "thm_fund_recordkeeping", "thm_wealth_management"],
      },
      {
        id: "br_sav_infra",
        title: "Market infrastructure",
        themeIds: ["thm_exchanges_clearing", "thm_demat_securities_records", "thm_stockbroking_margin_funding"],
      },
      {
        id: "br_sav_capital",
        title: "Capital formation",
        themeIds: ["thm_ipos_capital_raising", "thm_credit_ratings_bond_markets", "thm_holding_companies_investment_groups"],
      },
    ],
  },
  {
    id: "sup_mobility_trade",
    order: 4,
    slug: "mobility-and-trade",
    title: "Mobility & Trade",
    oneLineIntro: "Vehicles, electric drivetrains, modern rail systems, and maritime corridors moving people and freight.",
    accentTint: "#F1EFE2",
    accentInk: "#464323",
    pastelFamilyId: "sand",
    heroIllustration: SUPERTHEME_SKETCH_MAP.sup_mobility_trade.src,
    heroAlt: SUPERTHEME_SKETCH_MAP.sup_mobility_trade.alt,
    featuredStoryId: "story_ev_decomposition",
    searchSynonyms: ["mobility", "automobiles", "electric vehicles", "railways", "ports", "logistics", "trade"],
    hotspots: [
      { id: "hs_mob_rail", label: "Electric passenger train", x: 42, y: 28, targetThemeId: "thm_railway_modernisation", branchId: "br_mob_rail" },
      { id: "hs_mob_ev", label: "Electric vehicle", x: 25, y: 71, targetThemeId: "thm_ev_components", branchId: "br_mob_ev" },
      { id: "hs_mob_ports", label: "Port gantry & vessel", x: 77, y: 50, targetThemeId: "thm_ports_maritime_shipping", branchId: "br_mob_trade" },
    ],
    branches: [
      {
        id: "br_mob_road",
        title: "Road transportation",
        themeIds: ["thm_passenger_commercial_vehicles", "thm_two_wheelers_electric_mobility", "thm_auto_parts_tyres_batteries"],
      },
      {
        id: "br_mob_ev",
        title: "Electric mobility",
        themeIds: ["thm_ev_components", "thm_rare_earth_critical_derisking"],
      },
      {
        id: "br_mob_rail",
        title: "Rail transportation",
        themeIds: ["thm_railway_modernisation", "thm_railway_braking_systems", "thm_metro_urban_rail"],
      },
      {
        id: "br_mob_trade",
        title: "Trade & logistics",
        themeIds: ["thm_ports_maritime_shipping", "thm_rail_express_freight_distribution", "thm_heavy_civil_epc_roads"],
      },
    ],
  },
  {
    id: "sup_energy_power",
    order: 5,
    slug: "energy-and-power",
    title: "Energy & Power",
    oneLineIntro: "Power generation, high-voltage grid upgrades, clean energy hardware, and fuel pipelines.",
    accentTint: "#E8F0EB",
    accentInk: "#1F4938",
    pastelFamilyId: "sage",
    heroIllustration: SUPERTHEME_SKETCH_MAP.sup_energy_power.src,
    heroAlt: SUPERTHEME_SKETCH_MAP.sup_energy_power.alt,
    featuredStoryId: "story_power_grid_supply_chain",
    searchSynonyms: ["energy", "electricity", "power grid", "transformers", "solar", "wind", "oil and gas"],
    hotspots: [
      { id: "hs_enp_solar", label: "Solar photovoltaic array", x: 28, y: 76, targetThemeId: "thm_solar_wind_equipment", branchId: "br_en_transition" },
      { id: "hs_enp_transmission", label: "High-voltage pylon", x: 36, y: 36, targetThemeId: "thm_power_generation_utilities", branchId: "br_en_generation" },
      { id: "hs_enp_grid", label: "Grid power transformer", x: 66, y: 62, targetThemeId: "thm_transformer_grid_bottlenecks", branchId: "br_en_transmission" },
      { id: "hs_enp_wind", label: "Wind turbine & clean power", x: 76, y: 24, targetThemeId: "thm_renewable_power_developers", branchId: "br_en_transition" },
    ],
    branches: [
      {
        id: "br_en_generation",
        title: "Power generation",
        themeIds: ["thm_power_generation_utilities"],
      },
      {
        id: "br_en_transmission",
        title: "Power transmission",
        themeIds: ["thm_transformer_grid_bottlenecks", "thm_wiring_power_distribution"],
      },
      {
        id: "br_en_transition",
        title: "Energy transition",
        themeIds: ["thm_solar_wind_equipment", "thm_renewable_power_developers"],
      },
      {
        id: "br_en_conventional",
        title: "Conventional energy",
        themeIds: ["thm_oil_gas_exploration_refining", "thm_gas_pipelines_city_gas"],
      },
    ],
  },
  {
    id: "sup_digital_india",
    order: 6,
    slug: "digital-india",
    title: "Digital India",
    oneLineIntro: "Semiconductor packaging, AI data centres, telecom networks, and global software engineering.",
    accentTint: "#E9EFF6",
    accentInk: "#1E4466",
    pastelFamilyId: "periwinkle",
    heroIllustration: SUPERTHEME_SKETCH_MAP.sup_digital_india.src,
    heroAlt: SUPERTHEME_SKETCH_MAP.sup_digital_india.alt,
    featuredStoryId: "story_datacentre_ecosystem",
    searchSynonyms: ["digital", "semiconductors", "chips", "data centres", "data centers", "it services", "software", "telecom"],
    hotspots: [
      { id: "hs_dig_chips", label: "Silicon semiconductor compute rack", x: 25, y: 47, targetThemeId: "thm_semiconductor_packaging_esdm", branchId: "br_dig_semis" },
      { id: "hs_dig_fibre", label: "Optical fibre cable trays", x: 52, y: 77, targetThemeId: "thm_urban_connectivity", branchId: "br_dig_connectivity" },
      { id: "hs_dig_dc", label: "Data-centre server racks", x: 76, y: 54, targetThemeId: "thm_datacentre_cooling_power", branchId: "br_dig_compute" },
    ],
    branches: [
      {
        id: "br_dig_semis",
        title: "Semiconductors",
        themeIds: ["thm_semiconductor_packaging_esdm"],
      },
      {
        id: "br_dig_compute",
        title: "Computing infrastructure",
        themeIds: ["thm_datacentre_cooling_power"],
      },
      {
        id: "br_dig_software",
        title: "Software & technology",
        themeIds: ["thm_it_consulting_cloud_services", "thm_engineering_rd_embedded_software", "thm_healthcare_enterprise_bpm"],
      },
      {
        id: "br_dig_connectivity",
        title: "Connectivity",
        themeIds: ["thm_urban_connectivity"],
      },
      {
        id: "br_dig_fintech",
        title: "Digital financial infrastructure",
        themeIds: ["thm_financial_software_infrastructure", "thm_merchant_payments"],
      },
    ],
  },
  {
    id: "sup_healthcare_longevity",
    order: 7,
    slug: "healthcare-and-longevity",
    title: "Healthcare & Longevity",
    oneLineIntro: "Hospitals, diagnostics, pharmaceutical manufacturing, and evolving preventive care.",
    accentTint: "#E9F1EE",
    accentInk: "#1D4B4D",
    pastelFamilyId: "sage",
    heroIllustration: SUPERTHEME_SKETCH_MAP.sup_healthcare_longevity.src,
    heroAlt: SUPERTHEME_SKETCH_MAP.sup_healthcare_longevity.alt,
    searchSynonyms: ["healthcare", "hospitals", "pharma", "medicines", "diagnostics", "cdmo", "medical devices"],
    hotspots: [
      { id: "hs_hc_diag", label: "Diagnostic microscope", x: 32, y: 46, targetThemeId: "thm_diagnostic_labs", branchId: "br_hc_delivery" },
      { id: "hs_hc_pharma", label: "Laboratory flasks", x: 58, y: 53, targetThemeId: "thm_branded_generic_medicines", branchId: "br_hc_pharma" },
      { id: "hs_hc_hosp", label: "Clinical care", x: 68, y: 80, targetThemeId: "thm_hospitals_clinical_care", branchId: "br_hc_delivery" },
      { id: "hs_hc_bio", label: "APIs & biologics", x: 80, y: 35, targetThemeId: "thm_drug_outsourcing_cdmo_apis", branchId: "br_hc_pharma" },
    ],
    branches: [
      {
        id: "br_hc_delivery",
        title: "Healthcare delivery",
        themeIds: ["thm_hospitals_clinical_care", "thm_diagnostic_labs", "thm_healthcare_enterprise_bpm"],
      },
      {
        id: "br_hc_pharma",
        title: "Pharmaceuticals",
        themeIds: ["thm_branded_generic_medicines", "thm_drug_outsourcing_cdmo_apis"],
      },
      {
        id: "br_hc_medtech",
        title: "Medical technology",
        themeIds: ["thm_diagnostic_test_kits", "thm_medical_devices_consumables"],
      },
      {
        id: "br_hc_needs",
        title: "Changing healthcare needs",
        themeIds: ["thm_sexual_reproductive_health"],
      },
    ],
  },
  {
    id: "sup_banking_credit",
    order: 8,
    slug: "banking-credit-and-insurance",
    title: "Banking, Credit & Insurance",
    oneLineIntro: "Deposit franchises, retail and business lending, payment rails, and risk protection.",
    accentTint: "#EDEFF3",
    accentInk: "#223A52",
    pastelFamilyId: "periwinkle",
    heroIllustration: SUPERTHEME_SKETCH_MAP.sup_banking_credit.src,
    heroAlt: SUPERTHEME_SKETCH_MAP.sup_banking_credit.alt,
    featuredStoryId: "story_home_mortgage_flow",
    searchSynonyms: ["banking", "banks", "nbfc", "credit", "loans", "insurance", "payments", "gold loans"],
    hotspots: [
      { id: "hs_bk_vault", label: "Bank vault", x: 36, y: 52, targetThemeId: "thm_deposits_everyday_banking", branchId: "br_bk_everyday" },
      { id: "hs_bk_ledger", label: "Credit ledger", x: 72, y: 73, targetThemeId: "thm_home_loans", branchId: "br_bk_household" },
      { id: "hs_bk_cards", label: "Payment cards", x: 55, y: 84, targetThemeId: "thm_cards_consumer_credit", branchId: "br_bk_everyday" },
    ],
    branches: [
      {
        id: "br_bk_everyday",
        title: "Everyday banking",
        themeIds: ["thm_deposits_everyday_banking", "thm_merchant_payments", "thm_cards_consumer_credit"],
      },
      {
        id: "br_bk_household",
        title: "Household credit",
        themeIds: ["thm_home_loans", "thm_vehicle_equipment_finance", "thm_gold_backed_lending", "thm_microfinance_rural_credit"],
      },
      {
        id: "br_bk_business",
        title: "Business finance",
        themeIds: ["thm_small_business_invoice_finance", "thm_infrastructure_power_finance"],
      },
      {
        id: "br_bk_protection",
        title: "Protection",
        themeIds: ["thm_life_insurance_retirement", "thm_health_motor_insurance", "thm_reinsurance", "thm_insurance_distribution"],
      },
    ],
  },
  {
    id: "sup_farm_to_shelf",
    order: 9,
    slug: "farm-to-shelf",
    title: "Farm to Shelf",
    oneLineIntro: "Crop inputs, farm mechanisation, food processing, and packaged staples feeding India.",
    accentTint: "#EDF2E9",
    accentInk: "#2E5130",
    pastelFamilyId: "sage",
    heroIllustration: SUPERTHEME_SKETCH_MAP.sup_farm_to_shelf.src,
    heroAlt: SUPERTHEME_SKETCH_MAP.sup_farm_to_shelf.alt,
    searchSynonyms: ["agriculture", "farming", "fertilisers", "tractors", "food", "sugar", "dairy"],
    hotspots: [
      { id: "hs_ag_tractor", label: "Agricultural tractor", x: 28, y: 63, targetThemeId: "thm_tractors_farm_machinery", branchId: "br_ag_productivity" },
      { id: "hs_ag_inputs", label: "Irrigated fields", x: 48, y: 58, targetThemeId: "thm_fertilisers_crop_protection", branchId: "br_ag_inputs" },
      { id: "hs_ag_proc", label: "Food processing", x: 64, y: 39, targetThemeId: "thm_packaged_foods_beverages", branchId: "br_ag_processing" },
      { id: "hs_ag_silo", label: "Grain silo", x: 83, y: 38, targetThemeId: "thm_agri_processing_staples", branchId: "br_ag_processing" },
    ],
    branches: [
      {
        id: "br_ag_inputs",
        title: "Agricultural inputs",
        themeIds: ["thm_fertilisers_crop_protection"],
      },
      {
        id: "br_ag_productivity",
        title: "Agricultural productivity",
        themeIds: ["thm_tractors_farm_machinery"],
      },
      {
        id: "br_ag_processing",
        title: "Food processing & beverages",
        themeIds: ["thm_agri_processing_staples", "thm_packaged_foods_beverages", "thm_spirits_beer_tobacco"],
      },
    ],
  },
  {
    id: "sup_indian_consumer",
    order: 10,
    slug: "changing-indian-consumer",
    title: "Changing Indian Consumer",
    oneLineIntro: "Household staples, aspirational brands, durables, and rapid retail shifts across India.",
    accentTint: "#F5ECE8",
    accentInk: "#683529",
    pastelFamilyId: "clay",
    heroIllustration: SUPERTHEME_SKETCH_MAP.sup_indian_consumer.src,
    heroAlt: SUPERTHEME_SKETCH_MAP.sup_indian_consumer.alt,
    searchSynonyms: ["consumer", "fmcg", "retail", "quick commerce", "jewellery", "appliances", "fashion"],
    hotspots: [
      { id: "hs_con_retail", label: "Modern retail", x: 30, y: 48, targetThemeId: "thm_supermarkets_modern_retail", branchId: "br_con_retail" },
      { id: "hs_con_dur", label: "Home appliances", x: 61, y: 53, targetThemeId: "thm_home_appliances_electronics", branchId: "br_con_durables" },
      { id: "hs_con_care", label: "Personal care", x: 73, y: 61, targetThemeId: "thm_personal_home_care", branchId: "br_con_everyday" },
      { id: "hs_con_qcom", label: "Quick commerce", x: 84, y: 57, targetThemeId: "thm_quick_commerce_food_delivery", branchId: "br_con_retail" },
    ],
    branches: [
      {
        id: "br_con_everyday",
        title: "Everyday consumption",
        themeIds: ["thm_personal_home_care", "thm_packaged_foods_beverages", "thm_spirits_beer_tobacco"],
      },
      {
        id: "br_con_aspirational",
        title: "Aspirational consumption",
        themeIds: ["thm_jewellery_watches_grading", "thm_apparel_footwear_textiles"],
      },
      {
        id: "br_con_durables",
        title: "Consumer durables",
        themeIds: ["thm_home_appliances_electronics", "thm_cooling_heat_resilience"],
      },
      {
        id: "br_con_retail",
        title: "Changing retail behaviour",
        themeIds: ["thm_supermarkets_modern_retail", "thm_quick_commerce_food_delivery", "thm_online_marketplaces_classifieds"],
      },
      {
        id: "br_con_services",
        title: "Education & household services",
        themeIds: ["thm_education_stationery"],
      },
    ],
  },
  {
    id: "sup_industrial_materials",
    order: 11,
    slug: "industrial-materials",
    title: "Industrial Materials",
    oneLineIntro: "Mining, steel, non-ferrous metals, specialty chemicals, and industrial gases powering factories.",
    accentTint: "#EFECE3",
    accentInk: "#4E473D",
    pastelFamilyId: "sand",
    heroIllustration: SUPERTHEME_SKETCH_MAP.sup_industrial_materials.src,
    heroAlt: SUPERTHEME_SKETCH_MAP.sup_industrial_materials.alt,
    searchSynonyms: ["materials", "steel", "copper", "aluminium", "zinc", "chemicals", "mining", "metals"],
    hotspots: [
      { id: "hs_mat_steel", label: "Rolled steel coils", x: 28, y: 40, targetThemeId: "thm_steel_ferrous_pipes", branchId: "br_mat_metals" },
      { id: "hs_mat_copper", label: "Alloy pipes & metals", x: 44, y: 65, targetThemeId: "thm_aluminium_copper_zinc", branchId: "br_mat_metals" },
      { id: "hs_mat_chem", label: "Distillation columns", x: 76, y: 51, targetThemeId: "thm_specialty_industrial_chemicals", branchId: "br_mat_chemicals" },
    ],
    branches: [
      {
        id: "br_mat_mining",
        title: "Mining & resources",
        themeIds: ["thm_coal_mining_engineering"],
      },
      {
        id: "br_mat_metals",
        title: "Metals",
        themeIds: ["thm_steel_ferrous_pipes", "thm_aluminium_copper_zinc"],
      },
      {
        id: "br_mat_chemicals",
        title: "Chemicals & gases",
        themeIds: ["thm_specialty_industrial_chemicals", "thm_industrial_gases_cryogenics"],
      },
    ],
  },
  {
    id: "sup_travel_leisure",
    order: 12,
    slug: "travel-experiences-and-leisure",
    title: "Travel, Experiences & Leisure",
    oneLineIntro: "Aviation, airports, hospitality, cinemas, and experiential spending across a mobile population.",
    accentTint: "#F3EDF5",
    accentInk: "#543B64",
    pastelFamilyId: "lavender",
    heroIllustration: SUPERTHEME_SKETCH_MAP.sup_travel_leisure.src,
    heroAlt: SUPERTHEME_SKETCH_MAP.sup_travel_leisure.alt,
    searchSynonyms: ["travel", "airlines", "airports", "hotels", "hospitality", "tourism", "cinemas", "entertainment"],
    hotspots: [
      { id: "hs_trv_air", label: "Passenger aircraft", x: 34, y: 31, targetThemeId: "thm_airlines_airports_travel", branchId: "br_trv_travel" },
      { id: "hs_trv_hotel", label: "Heritage hotel", x: 68, y: 58, targetThemeId: "thm_hotels_hospitality", branchId: "br_trv_hospitality" },
      { id: "hs_trv_media", label: "Cinema film reel", x: 27, y: 71, targetThemeId: "thm_media_cinemas_vfx", branchId: "br_trv_entertainment" },
    ],
    branches: [
      {
        id: "br_trv_travel",
        title: "Travel",
        themeIds: ["thm_airlines_airports_travel"],
      },
      {
        id: "br_trv_hospitality",
        title: "Hospitality",
        themeIds: ["thm_hotels_hospitality"],
      },
      {
        id: "br_trv_entertainment",
        title: "Entertainment",
        themeIds: ["thm_media_cinemas_vfx"],
      },
    ],
  },
];

export const DEFAULT_CHARACTERISTIC_GROUPS: readonly CharacteristicGroup[] = [
  {
    id: "how_companies_earn",
    order: 1,
    title: "How companies earn",
    subtitle: "Durable pricing, recurring renewals, and aftermarket revenue from installed equipment.",
    themeIds: [
      "thm_recurring_renewal_revenue",
      "thm_installed_base_spare_parts",
      "thm_pricing_power",
    ],
    upcomingLabels: ["Subscription businesses", "Transaction-based businesses", "Asset-light businesses"],
  },
  {
    id: "how_companies_collect_cash",
    order: 2,
    title: "How companies collect cash",
    subtitle: "Upfront customer advances, structural cash float, and how multi-year order books convert to cash.",
    themeIds: [
      "thm_customers_pay_first",
      "thm_negative_operating_wc",
      "thm_order_book_to_cash",
    ],
    upcomingLabels: ["Fast cash conversion", "Long receivable cycles"],
  },
  {
    id: "how_companies_are_financed",
    order: 3,
    title: "How companies are financed",
    subtitle: "Balance-sheet liquidity, funding structures, and capital intensity verified from audited accounts.",
    themeIds: ["thm_net_cash_businesses"],
    upcomingLabels: ["Debt-intensive businesses", "Capital-intensive businesses", "Deposit-funded businesses"],
  },
  {
    id: "global_market_interaction",
    order: 4,
    title: "How companies interact with global markets",
    subtitle: "Foreign-currency export receipts, natural hedges, and cross-border revenue exposure.",
    themeIds: ["thm_export_receipts_natural_hedges"],
    upcomingLabels: ["Import-dependent companies", "Commodity-linked businesses"],
  },
];

export const DEFAULT_HOME_JUXTAPOSITIONS: readonly HomeJuxtaposition[] = [
  {
    id: "jux_mtar",
    nseSymbol: "MTARTECH",
    companyName: "MTAR Technologies",
    isin: "INE864I01014",
    conventionalLabel: "Aerospace & Defense",
    realEconomyLine:
      "Builds precision roller screws for space and defence, while most of its revenue comes from stationary fuel-cell assemblies.",
    themeId: "thm_datacentre_cooling_power",
    themeName: "Data-Centre Power & Cooling",
    secondaryThemeId: "thm_precision_engineering",
    secondaryThemeName: "Precision Engineering",
  },
  {
    id: "jux_amber",
    nseSymbol: "AMBER",
    companyName: "Amber Enterprises",
    isin: "INE371P01015",
    conventionalLabel: "Room AC contract maker",
    realEconomyLine:
      "Nearly half of Q2 FY27 revenue comes from industrial electronics and circuit boards rather than air conditioners.",
    themeId: "thm_semiconductor_packaging_esdm",
    themeName: "Semiconductor Packaging",
  },
  {
    id: "jux_sonacoms",
    nseSymbol: "SONACOMS",
    companyName: "Sona Comstar",
    isin: "INE073K01018",
    conventionalLabel: "Auto Components",
    realEconomyLine:
      "Over half of auto revenue is electric vehicles, owns Indian railway braking systems, and holds ₹900 crore of robotics orders.",
    themeId: "thm_robotics",
    themeName: "Robotics",
    secondaryThemeId: "thm_ev_components",
    secondaryThemeName: "EV Components",
  },
  {
    id: "jux_cgpower",
    nseSymbol: "CGPOWER",
    companyName: "CG Power",
    isin: "INE067A01029",
    conventionalLabel: "Heavy Electricals",
    realEconomyLine:
      "Builds utility grid transformers and industrial motors while launching commercial chip packaging in Sanand.",
    themeId: "thm_semiconductor_packaging_esdm",
    themeName: "Semiconductor Packaging",
    secondaryThemeId: "thm_transformer_grid_bottlenecks",
    secondaryThemeName: "Power Grid Bottlenecks",
  },
];

export const DEFAULT_FINANCIAL_DNA_CATALOG: Readonly<Record<string, FinancialCharacteristicDef>> = {
  dna_negative_working_capital: {
    id: "dna_negative_working_capital",
    label: "Negative Operating Working Capital",
    shortLabel: "Negative operating WC",
    description:
      "Collects customer cash before paying suppliers, generating structural cash float without stretching vendors.",
    searchAliases: ["negative working capital", "negative wc", "cash float", "upfront cash"],
  },
  dna_customers_pay_first: {
    id: "dna_customers_pay_first",
    label: "Customers Pay First",
    shortLabel: "Customers pay first",
    description: "Collects advances, subscriptions, or upfront retainers ahead of delivery.",
    searchAliases: ["customers pay first", "advances", "upfront cash"],
  },
  dna_pricing_power: {
    id: "dna_pricing_power",
    label: "Pricing Power",
    shortLabel: "Pricing power",
    description: "Sustained gross margin stability and market share through input-cost cycles.",
    searchAliases: ["pricing power", "gross margin", "brand pricing"],
  },
  dna_high_roce: {
    id: "dna_high_roce",
    label: "High Return on Capital",
    shortLabel: "High ROCE",
    description: "Consistently high pre-tax capital efficiency backed by multi-year audited filings.",
    searchAliases: ["high roce", "roce", "capital efficiency"],
  },
  dna_net_cash_fortress: {
    id: "dna_net_cash_fortress",
    label: "Net Cash Businesses",
    shortLabel: "Net cash",
    description: "Unrestricted cash and liquid investments exceeding borrowings.",
    searchAliases: ["net cash", "debt free", "balance sheet"],
  },
  dna_rd_led_moat: {
    id: "dna_rd_led_moat",
    label: "R&D-Led Engineering",
    shortLabel: "R&D-led",
    description: "Proprietary engineering, patents, and sustained disclosed research spending.",
    searchAliases: ["r&d", "patents", "engineering"],
  },
  dna_export_champion: {
    id: "dna_export_champion",
    label: "Export Receipts & Natural Hedges",
    shortLabel: "Export receipts",
    description: "Meaningful overseas revenue earned from qualified global buyers.",
    searchAliases: ["export", "rupee", "global oem"],
  },
  dna_high_switching_costs: {
    id: "dna_high_switching_costs",
    label: "High Switching Costs",
    shortLabel: "Switching costs",
    description: "Long customer qualification cycles, mission-critical specs, or embedded aftermarket service.",
    searchAliases: ["switching costs", "mission critical", "qualification"],
  },
  dna_operating_leverage: {
    id: "dna_operating_leverage",
    label: "Operating Leverage",
    shortLabel: "Operating leverage",
    description: "Fixed-asset manufacturing platforms where higher utilisation expands operating profit.",
    searchAliases: ["operating leverage", "capacity utilisation"],
  },
  dna_capex_self_funded: {
    id: "dna_capex_self_funded",
    label: "Self-Funded Expansion",
    shortLabel: "Self-funded capex",
    description: "Organic capacity expansion funded mainly from operating cash flow.",
    searchAliases: ["self-funded capex", "capex"],
  },
  dna_recurring_revenue: {
    id: "dna_recurring_revenue",
    label: "Recurring & Renewal Revenue",
    shortLabel: "Recurring revenue",
    description: "Subscription, maintenance, licence renewal, or contracted service income.",
    searchAliases: ["recurring", "annuity", "renewal", "service revenue"],
  },
  dna_asset_light_platform: {
    id: "dna_asset_light_platform",
    label: "Asset-Light Platform",
    shortLabel: "Asset-light",
    description: "Market infrastructure or software-led model requiring minimal physical plant.",
    searchAliases: ["asset light", "platform", "depository"],
  },
};

export const DEFAULT_CURATED_INQUIRIES: readonly CuratedInquiry[] = [
  {
    id: "inq_sip_fee",
    question: "Who earns a fee when you start a SIP?",
    subtitle: "Follow a monthly ₹5,000 investment from distributor to fund manager and registrar",
    themeId: "thm_sip_economy",
    searchQuery: "SIP",
  },
  {
    id: "inq_water_apartment",
    question: "What happens to water after it leaves your apartment?",
    subtitle: "Municipal plumbing, water treatment and urban utilities",
    themeId: "thm_water_wastewater",
    searchQuery: "water scarcity",
  },
  {
    id: "inq_train_brakes",
    question: "Who supplies the brakes on a train?",
    subtitle: "Rolling stock braking, couplers and rail propulsion systems",
    themeId: "thm_railway_braking_systems",
    searchQuery: "Companies manufacturing railway brakes",
  },
  {
    id: "inq_cash_before_delivery",
    question: "Which businesses collect cash before delivering?",
    subtitle: "Customer advances and negative operating working capital",
    themeId: "thm_customers_pay_first",
    searchQuery: "customers pay first",
  },
  {
    id: "inq_insures_insurer",
    question: "Who insures the insurer?",
    subtitle: "Domestic and global reinsurance risk capacity",
    themeId: "thm_reinsurance",
    searchQuery: "reinsurance",
  },
  {
    id: "inq_precision_fuel_cells",
    question: "What connects precision manufacturing and fuel cells?",
    subtitle: "High-tolerance machining bridging aerospace and stationary power",
    themeId: "thm_precision_engineering",
  },
];

// ---------------------------------------------------------------------------
// 3. Formatting, Citation Honesty, Relationship & Grouping Helpers
// ---------------------------------------------------------------------------

const INR_WHOLE_FMT = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

const INR_DEC_FMT = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatInrPrice(closeInr: number | null | undefined): string {
  if (typeof closeInr !== "number" || !Number.isFinite(closeInr)) return "—";
  return closeInr >= 1000 ? `₹${INR_WHOLE_FMT.format(Math.round(closeInr))}` : `₹${INR_DEC_FMT.format(closeInr)}`;
}

export function formatMarketIndexValue(value: number | null | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return INR_DEC_FMT.format(value);
}

export function formatMarketIndexChange(
  change: number | null | undefined,
  changePct: number | null | undefined
): string {
  if (typeof change !== "number" || !Number.isFinite(change)) return "—";
  const absSign = change > 0 ? "+" : "";
  const pctPart =
    typeof changePct === "number" && Number.isFinite(changePct)
      ? ` (${changePct > 0 ? "+" : ""}${changePct.toFixed(2)}%)`
      : "";
  return `${absSign}${INR_DEC_FMT.format(change)}${pctPart}`;
}

export function formatDayDelta(pct: number | null | undefined): string {
  if (typeof pct !== "number" || !Number.isFinite(pct)) return "—";
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toFixed(2)}%`;
}

export function formatShortDate(isoDate: string | null | undefined): string {
  if (!isoDate) return "";
  const parsed = Date.parse(isoDate.length === 10 ? `${isoDate}T00:00:00Z` : isoDate);
  if (Number.isNaN(parsed)) return isoDate;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(parsed));
}

export function formatMonthYear(isoDate: string | null | undefined): string {
  if (!isoDate) return "";
  const parsed = Date.parse(isoDate.length === 10 ? `${isoDate}T00:00:00Z` : isoDate);
  if (Number.isNaN(parsed)) return isoDate;
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(parsed));
}

export function getCompanyMonogram(companyName: string, nseSymbol?: string): string {
  const cleaned = (companyName || nseSymbol || "LT")
    .replace(/\b(Ltd|Limited|India|Industries|Technologies|Corporation|Pvt)\.?(?=\s|$)/gi, "")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  const base = words[0] || (nseSymbol || "LT").replace(/[^a-zA-Z0-9]/g, "");
  return base.slice(0, 2).toUpperCase();
}

export function deriveCapTier(niftySubindex?: string | null): SpecificCapTier {
  const norm = (niftySubindex || "").toUpperCase();
  if (norm.includes("SMALL")) return "SMALL";
  if (norm.includes("MID")) return "MID";
  return "LARGE";
}

export function formatSubindexLabel(niftySubindex?: string | null): string {
  const norm = (niftySubindex || "").toUpperCase();
  if (norm === "NIFTY_50") return "Nifty 50";
  if (norm === "NIFTY_NEXT_50") return "Nifty Next 50";
  if (norm === "NIFTY_100") return "Nifty 100";
  if (norm === "NIFTY_MIDCAP_150") return "Nifty Midcap 150";
  if (norm === "NIFTY_SMALLCAP_250") return "Nifty Smallcap 250";
  return norm ? norm.replace(/_/g, " ") : "NIFTY 500";
}

export function formatSourceTypeLabel(sourceType: string): string {
  const map: Record<string, string> = {
    AUDITED_SEGMENT_NOTE: "Audited segment report",
    AUDITED_FINANCIAL_STATEMENT: "Audited results",
    REG30_MATERIAL_EVENT: "Exchange filing",
    BRSR_SUSTAINABILITY_XBRL: "Sustainability report",
    TECH_ABSORPTION_RD_ANNEXURE: "R&D disclosure",
    RATING_RATIONALE: "Credit rating note",
    CONCALL_QA: "Earnings call",
    DRHP_BUSINESS_OVERVIEW: "Prospectus overview",
    INVESTOR_PPT_SLIDE: "Investor presentation",
    MDA: "Annual report",
    CONCALL_PREPARED_REMARKS: "Earnings remarks",
    CHAIRMAN_LETTER: "Chairman's letter",
    RISK_FACTORS: "Risk disclosure",
  };
  return map[sourceType] || sourceType.replace(/_/g, " ").toLowerCase();
}

/**
 * Strict Citation Honesty Gate:
 * Returns true ONLY when the excerpt has been programmatically verified
 * word-for-word against the exact linked primary document.
 */
export function isVerbatimVerified(citation: Citation | null | undefined): boolean {
  if (!citation) return false;
  return citation.citationMode === "VERIFIED_EXCERPT" && citation.verifiedVerbatim === true;
}

/**
 * Generates a compact, meaningful source label for mobile & inline drawer rows,
 * e.g. "Q2 FY27 earnings call · p.\u00A016".
 */
export function formatShortSourceLabel(citation: Citation): string {
  const nbspPages = (text: string) =>
    text.replace(/\b(pp?\.)\s+(\d+)/gi, "$1\u00A0$2");

  if (citation.shortSourceLabel && citation.shortSourceLabel.trim().length > 0) {
    return nbspPages(citation.shortSourceLabel.trim());
  }
  const typeLabel = formatSourceTypeLabel(citation.sourceType);
  const periodMatch =
    citation.fiscalPeriod ||
    citation.documentTitle.match(
      /\b(Q[1-4]\s*(?:FY|CY)\d{2}|H[12]\s*(?:FY|CY)\d{2}|9M\s*(?:FY|CY)\d{2}|(?:FY|CY)\s*20\d{2}|(?:FY|CY)\d{2})\b/i
    )?.[1];
  const base = periodMatch ? `${periodMatch} ${typeLabel.toLowerCase()}` : typeLabel;
  if (citation.pageNumber && citation.pageNumber > 0) {
    return `${base} · p.\u00A0${citation.pageNumber}`;
  }
  if (citation.pageRef && citation.pageRef.trim().length > 0 && citation.pageRef.trim().length <= 16) {
    return nbspPages(`${base} · ${citation.pageRef.trim()}`);
  }
  const datePart = formatMonthYear(citation.filingDate);
  return datePart ? `${base} · ${datePart}` : base;
}

export function formatSourceLinkLabel(
  kind?: SourceLinkKind | null,
  sourceUrl?: string | null
): { readonly ctaLabel: string; readonly archiveNote: string | null } {
  if (kind === "DIRECT_PDF" || (!kind && sourceUrl && /\.pdf(?:$|[?#])/i.test(sourceUrl))) {
    return { ctaLabel: "Open PDF", archiveNote: null };
  }
  if (kind === "DIRECT_FILING_PAGE") {
    return { ctaLabel: "Open disclosure", archiveNote: null };
  }
  if (kind === "IR_DOCUMENTS_ARCHIVE") {
    return {
      ctaLabel: "Investor filings archive",
      archiveNote: "Find this document in the company's official investor filings archive.",
    };
  }
  return { ctaLabel: "Open source document", archiveNote: null };
}

/**
 * Formats a concise, plain-English 3-fact summary for Level-2 drawers:
 * e.g. "Company filing · ₹900 Cr (~4%) of order book · Orders secured"
 */
export function formatPlainCompanyFacts(member: CompanyThemeMembership): {
  readonly source: string;
  readonly share: string;
  readonly stage: string;
} {
  const source = EVIDENCE_CERTAINTY_META[member.classification.evidenceCertainty].label;
  const baseShare = FINANCIAL_MATERIALITY_META[member.classification.financialMateriality].label;
  const share = member.plainShareSummary?.trim() || baseShare;
  const stage = COMMERCIAL_MATURITY_META[member.classification.commercialMaturity].label;
  return { source, share, stage };
}

/** Maps a membership's maturity & materiality into §11C human participation phrasing. */
export function getExposureStageLabel(
  classification: ThreeAxisClassification,
  status?: "ACTIVE" | "EXITED_DIVESTED"
): ExposureStageLabel {
  if (status === "EXITED_DIVESTED" || classification.commercialMaturity === "DIVESTED_WINDING_DOWN") {
    return "Historical or divested activity";
  }
  if (classification.commercialMaturity === "PILOT_MOU_RD") {
    return "Pilot or research initiative";
  }
  if (classification.commercialMaturity === "SCALING_ORDER_BOOK") {
    return classification.financialMateriality === "MINOR"
      ? "Emerging opportunity"
      : "Growing commercial activity";
  }
  if (classification.financialMateriality === "MINOR") {
    return "Emerging opportunity";
  }
  return "Established business";
}

/** Detects generic placeholder edge descriptions that must be suppressed (§9). */
export function isGenericEdgeBoilerplate(text: string | null | undefined): boolean {
  const trimmed = (text ?? "").trim();
  if (!trimmed) return true;
  return /^(?:connects operationally with|depends on .* across growing cities|related to|shares ecosystem with|operates alongside)\b/i.test(
    trimmed
  );
}

/** Adapts legacy MoneyFlowJourney records into VisualStorySpec when no custom story is present. */
export function convertJourneyToVisualStory(journey: MoneyFlowJourney): VisualStorySpec {
  const isUrban = journey.journeyId.includes("urbanisation");
  const paradigm: VisualStoryParadigm = isUrban ? "infrastructure_ecosystem" : "financial_flow";

  const nodes: VisualStoryNode[] = journey.steps.map((step, idx) => ({
    id: `${journey.journeyId}_step_${step.stepNumber}`,
    label: step.stage,
    shortCaption: step.feeUnit || step.timing || null,
    order: step.stepNumber ?? idx + 1,
    group: step.isOptionalOrParallel ? "optional" : idx === 0 ? "primary" : "support",
    whatItDoes: step.description || null,
    howTheyEarn: step.feeUnit || null,
    moneyFlowNote:
      step.payer && step.recipient ? `${step.payer} → ${step.recipient}` : null,
    timing: step.timing || null,
    keyRisk: step.risk || null,
    linkedThemeId: step.linkedThemeId || null,
    companySymbols: step.exampleNifty500Symbols ?? [],
  }));

  const edges: VisualStoryEdge[] = [];
  for (let i = 0; i < nodes.length - 1; i += 1) {
    const next = nodes[i + 1];
    edges.push({
      from: nodes[i].id,
      to: next.id,
      kind: next.group === "optional" ? "optional_intermediary" : isUrban ? "physical_flow" : "money_flow",
      label: null,
    });
  }

  return {
    storyId: `story_${journey.journeyId}`,
    paradigm,
    title: journey.question || journey.title,
    subtitle: journey.summary,
    journeyId: journey.journeyId,
    themeId: journey.steps.find((s) => s.linkedThemeId)?.linkedThemeId ?? null,
    heroIllustration: isUrban ? SUPERTHEME_SKETCH_MAP.sup_urbanisation.src : null,
    heroAlt: isUrban ? SUPERTHEME_SKETCH_MAP.sup_urbanisation.alt : null,
    caveat: journey.caveat || null,
    nodes,
    edges,
  };
}

export function groupActiveMembersByMaturity(
  activeMembers: readonly CompanyThemeMembership[]
): Record<CommercialMaturity, CompanyThemeMembership[]> {
  const sorted = [...activeMembers].sort((a, b) => {
    const matA = COMMERCIAL_MATURITY_META[a.classification.commercialMaturity]?.rank ?? 999;
    const matB = COMMERCIAL_MATURITY_META[b.classification.commercialMaturity]?.rank ?? 999;
    if (matA !== matB) return matA - matB;

    const finA = FINANCIAL_MATERIALITY_META[a.classification.financialMateriality]?.rank ?? 999;
    const finB = FINANCIAL_MATERIALITY_META[b.classification.financialMateriality]?.rank ?? 999;
    if (finA !== finB) return finA - finB;

    const certA = EVIDENCE_CERTAINTY_META[a.classification.evidenceCertainty]?.rank ?? 999;
    const certB = EVIDENCE_CERTAINTY_META[b.classification.evidenceCertainty]?.rank ?? 999;
    if (certA !== certB) return certA - certB;

    const latestA = a.citations.map((c) => c.filingDate).sort().at(-1) ?? "";
    const latestB = b.citations.map((c) => c.filingDate).sort().at(-1) ?? "";
    if (latestA !== latestB) return latestB.localeCompare(latestA);

    return a.nseSymbol.localeCompare(b.nseSymbol);
  });

  const groups: Record<CommercialMaturity, CompanyThemeMembership[]> = {
    AT_SCALE: [],
    SCALING_ORDER_BOOK: [],
    PILOT_MOU_RD: [],
    DIVESTED_WINDING_DOWN: [],
  };

  for (const member of sorted) {
    const bucket = groups[member.classification.commercialMaturity];
    if (bucket) {
      bucket.push(member);
    }
  }
  return groups;
}

export function getMaturitySummaryCounts(
  activeMembers: readonly CompanyThemeMembership[]
): { atScale: number; scaling: number; pilot: number } {
  let atScale = 0;
  let scaling = 0;
  let pilot = 0;
  for (const m of activeMembers) {
    if (m.classification.commercialMaturity === "AT_SCALE") atScale += 1;
    else if (m.classification.commercialMaturity === "SCALING_ORDER_BOOK") scaling += 1;
    else if (m.classification.commercialMaturity === "PILOT_MOU_RD") pilot += 1;
  }
  return { atScale, scaling, pilot };
}

// ---------------------------------------------------------------------------
// 4. Resilient JSON Snapshot Normalizers (camelCase + snake_case tolerant)
// ---------------------------------------------------------------------------

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RawRecord = Record<string, any>;

function pick<T>(obj: RawRecord | null | undefined, ...keys: string[]): T | undefined {
  if (!obj || typeof obj !== "object") return undefined;
  for (const key of keys) {
    if (obj[key] !== undefined) return obj[key] as T;
  }
  return undefined;
}

function deriveThemeKind(rawKind: unknown, archetypeId: ThemeArchetypeId, polarity: ThemePolarity): ThemeKind {
  if (
    rawKind === "BUSINESS_ACTIVITY" ||
    rawKind === "FINANCIAL_CHARACTERISTIC" ||
    rawKind === "MACRO_SCENARIO"
  ) {
    return rawKind;
  }
  if (archetypeId === "ARCH_FINANCIAL_CHARACTERISTICS") return "FINANCIAL_CHARACTERISTIC";
  if (
    archetypeId === "ARCH_COMMODITY_EXPOSURE" ||
    archetypeId === "ARCH_MACROECONOMIC" ||
    archetypeId === "ARCH_ECONOMIC_DISRUPTION" ||
    polarity === "DISRUPTION_HEADWIND" ||
    polarity === "INPUT_OR_MACRO_BENEFICIARY"
  ) {
    return "MACRO_SCENARIO";
  }
  return "BUSINESS_ACTIVITY";
}

function normalizeCitation(raw: RawRecord): Citation {
  const rawUrl = pick<string | null>(raw, "sourceUrl", "source_url") ?? null;
  const sanitizedUrl = rawUrl && /\/get-quote\/equity\//i.test(rawUrl) ? null : rawUrl;
  const rawKind = pick<SourceLinkKind | null>(raw, "sourceLinkKind", "source_link_kind") ?? null;
  const rawTitle = String(pick(raw, "documentTitle", "document_title") ?? "Company filing");
  const cleanTitle = rawTitle.replace(/\s*\(Ind[\s-]AS\s+108\)/gi, "").trim();

  const rawMode = pick<string>(raw, "citationMode", "citation_mode");
  const rawVerifiedVerbatim = pick<boolean>(raw, "verifiedVerbatim", "verified_verbatim");
  const verifiedVerbatim = rawMode === "VERIFIED_EXCERPT" && rawVerifiedVerbatim === true;
  const citationMode: CitationMode = verifiedVerbatim ? "VERIFIED_EXCERPT" : "LATTICE_SUMMARY";

  const quoteText = String(
    pick(raw, "verbatimQuote", "verbatim_quote", "verbatimExcerpt", "verbatim_excerpt", "excerpt", "summary") ?? ""
  );

  const pageNumberRaw = pick<number | string | null>(raw, "pageNumber", "page_number");
  const parsedPageNum =
    typeof pageNumberRaw === "number"
      ? pageNumberRaw
      : typeof pageNumberRaw === "string" && /^\d+$/.test(pageNumberRaw.trim())
        ? Number.parseInt(pageNumberRaw.trim(), 10)
        : null;

  const explicitFiscalPeriod = pick<string | null>(raw, "fiscalPeriod", "fiscal_period") ?? null;
  const shortSourceLabelRaw = pick<string | null>(raw, "shortSourceLabel", "short_source_label") ?? null;
  const periodRegex =
    /\b(Q[1-4]\s*(?:FY|CY)\s*\d{2,4}|H[12]\s*(?:FY|CY)\s*\d{2,4}|9M\s*(?:FY|CY)\s*\d{2,4}|(?:FY|CY)\s*20\d{2}|(?:FY|CY)\d{2})\b/i;
  const inferredPeriod =
    explicitFiscalPeriod ||
    shortSourceLabelRaw?.match(periodRegex)?.[1]?.replace(/\s+/g, " ") ||
    cleanTitle.match(periodRegex)?.[1]?.replace(/\s+/g, " ") ||
    null;

  return {
    citationId: String(pick(raw, "citationId", "citation_id") ?? "cit_unknown"),
    sourceType: String(pick(raw, "sourceType", "source_type") ?? "MDA"),
    documentTitle: cleanTitle || rawTitle,
    shortSourceLabel: shortSourceLabelRaw,
    filingDate: String(pick(raw, "filingDate", "filing_date") ?? ""),
    fiscalPeriod: inferredPeriod,
    fiscalPeriodEndDate: pick<string | null>(raw, "fiscalPeriodEndDate", "fiscal_period_end_date") ?? null,
    verbatimQuote: quoteText,
    citationMode,
    verifiedVerbatim,
    verifiedInSource: Boolean(pick(raw, "verifiedInSource", "verified_in_source") ?? verifiedVerbatim),
    pageRef: pick<string | null>(raw, "pageRef", "page_ref") ?? null,
    pageNumber: parsedPageNum,
    claimFacet: pick<string | null>(raw, "claimFacet", "claim_facet") ?? null,
    sourceUrl: sanitizedUrl,
    sourceLinkKind: sanitizedUrl ? rawKind : null,
    contextBefore: pick<string | null>(raw, "contextBefore", "context_before") ?? null,
    contextAfter: pick<string | null>(raw, "contextAfter", "context_after") ?? null,
    citationRole: pick<string | null>(raw, "citationRole", "citation_role") ?? null,
    invalidationCondition:
      pick<string | null>(raw, "invalidationCondition", "invalidation_condition") ?? null,
  };
}

function normalizeClassification(raw: RawRecord | undefined): ThreeAxisClassification {
  const src = raw ?? {};
  const certainty = String(
    pick(src, "evidenceCertainty", "evidence_certainty") ?? "FILING_DISCLOSED"
  ) as EvidenceCertainty;
  const materiality = String(
    pick(src, "financialMateriality", "financial_materiality") ?? "UNDISCLOSED_BELOW_THRESHOLD"
  ) as FinancialMateriality;
  const maturity = String(
    pick(src, "commercialMaturity", "commercial_maturity") ?? "AT_SCALE"
  ) as CommercialMaturity;

  return {
    evidenceCertainty: certainty in EVIDENCE_CERTAINTY_META ? certainty : "FILING_DISCLOSED",
    financialMateriality:
      materiality in FINANCIAL_MATERIALITY_META ? materiality : "UNDISCLOSED_BELOW_THRESHOLD",
    commercialMaturity: maturity in COMMERCIAL_MATURITY_META ? maturity : "AT_SCALE",
    materialityScopeNote:
      pick<string | null>(src, "materialityScopeNote", "materiality_scope_note") ?? null,
    hypothesisTag: pick(src, "hypothesisTag", "hypothesis_tag") ?? null,
  };
}

const VALUE_CHAIN_LAYER_LABELS: Readonly<Record<string, string>> = {
  vcr_L1_raw_materials: "Raw materials & minerals",
  vcr_L2_specialty_inputs: "Specialty inputs",
  vcr_L3_precision_subsystems: "Precision sub-systems",
  vcr_L4_tier1_ancillaries: "Tier-1 assemblies",
  vcr_L5_oems_integrators: "Equipment & system builders",
  vcr_L6_platforms_infra: "Platforms & infrastructure",
};

const MACRO_SENSITIVITY_LABELS: Readonly<Record<string, string>> = {
  mac_capex_supercycle: "Industrial capex cycle",
  mac_commodity_passthrough: "Raw-material pass-through",
  mac_crude_oil_inverse_beneficiary: "Lower crude oil tailwind",
  mac_orderbook_visibility: "Multi-year order book",
  mac_policy_pli_tailwind: "Domestic manufacturing incentives",
  mac_rupee_depreciation_tailwind: "Export currency tailwind",
  mac_secular_compounder: "Steady household demand",
};

export function formatValueChainLayer(raw: string | null | undefined): string | null {
  if (!raw) return null;
  if (VALUE_CHAIN_LAYER_LABELS[raw]) return VALUE_CHAIN_LAYER_LABELS[raw];
  if (raw.startsWith("vcr_")) {
    return raw
      .replace(/^vcr_L\d+_/i, "")
      .replace(/^vcr_/i, "")
      .replace(/_/g, " ")
      .replace(/^\w/, (ch) => ch.toUpperCase());
  }
  return raw;
}

export function formatMacroSensitivity(raw: string): string {
  if (MACRO_SENSITIVITY_LABELS[raw]) return MACRO_SENSITIVITY_LABELS[raw];
  if (raw.startsWith("mac_")) {
    return raw
      .replace(/^mac_/i, "")
      .replace(/_/g, " ")
      .replace(/^\w/, (ch) => ch.toUpperCase());
  }
  return raw;
}

function normalizeMembership(
  raw: RawRecord,
  companyLookup: Map<string, CompanyProfile>
): CompanyThemeMembership {
  const nseSymbol = String(pick(raw, "nseSymbol", "nse_symbol", "symbol") ?? "").toUpperCase();
  const isin = String(pick(raw, "isin") ?? "");
  const company = companyLookup.get(nseSymbol) || companyLookup.get(isin);
  const rawCitations = (pick<RawRecord[]>(raw, "citations") ?? []).slice(0, 2);
  const subindex =
    pick<string>(raw, "niftySubindex", "nifty_subindex") ?? company?.niftySubindex ?? "NIFTY_500";
  const roleSummary = String(pick(raw, "roleSummary", "role_summary") ?? "");
  const economicRole = pick<string | null>(raw, "economicRole", "economic_role") ?? null;
  const conciseSummary = pick<string | null>(raw, "conciseSummary", "concise_summary") ?? null;
  const contextThesis = String(pick(raw, "contextThesis", "context_thesis") ?? "");
  const contextualThesis =
    pick<string | null>(raw, "contextualThesis", "contextual_thesis") ?? null;
  const status: "ACTIVE" | "EXITED_DIVESTED" =
    pick<string>(raw, "status") === "EXITED_DIVESTED" ? "EXITED_DIVESTED" : "ACTIVE";
  const classification = normalizeClassification(pick<RawRecord>(raw, "classification"));

  return {
    companyId: pick<string>(raw, "companyId", "company_id") ?? company?.companyId,
    isin: isin || company?.isin || "",
    nseSymbol,
    companyName: String(pick(raw, "companyName", "company_name") ?? company?.companyName ?? nseSymbol),
    status,
    entityRole: pick<string | null>(raw, "entityRole", "entity_role") ?? null,
    roleGroupId: pick<string | null>(raw, "roleGroupId", "role_group_id") ?? null,
    roleGroupLabel: pick<string | null>(raw, "roleGroupLabel", "role_group_label") ?? null,
    isPrimaryBusiness: pick<boolean | undefined>(raw, "isPrimaryBusiness", "is_primary_business"),
    roleSummary,
    economicRole: economicRole || roleSummary,
    conciseSummary: conciseSummary || economicRole || roleSummary,
    plainShareSummary: pick<string | null>(raw, "plainShareSummary", "plain_share_summary") ?? null,
    materialityBasis: pick<string | null>(raw, "materialityBasis", "materiality_basis") ?? null,
    contextThesis,
    contextualThesis: contextualThesis || contextThesis,
    exposureStageLabel:
      pick<ExposureStageLabel | null>(raw, "exposureStageLabel", "exposure_stage_label") ??
      getExposureStageLabel(classification, status),
    entityScopeNote:
      pick<string | null>(raw, "entityScopeNote", "entity_scope_note") ??
      classification.materialityScopeNote ??
      null,
    classification,
    citations: rawCitations.map(normalizeCitation),
    exitEffectiveDate: pick<string | null>(raw, "exitEffectiveDate", "exit_effective_date") ?? null,
    archiveBadge: pick<string | null>(raw, "archiveBadge", "archive_badge") ?? null,
    retainedThemeIds: pick<string[]>(raw, "retainedThemeIds", "retained_theme_ids") ?? [],
    invalidationCondition:
      pick<string | null>(raw, "invalidationCondition", "invalidation_condition") ?? null,
    lastCheckedDate: pick<string | null>(raw, "lastCheckedDate", "last_checked_date") ?? null,
    valueChainLayer: formatValueChainLayer(
      pick<string | null>(raw, "valueChainLayer", "value_chain_layer") ?? null
    ),
    financialCharacteristics:
      pick<string[]>(raw, "financialCharacteristics", "financial_characteristics") ??
      company?.financialCharacteristics ??
      [],
    niftySubindex: subindex,
    capTier: company?.capTier ?? deriveCapTier(subindex),
  };
}

function normalizeSupertheme(raw: RawRecord, idx: number): SuperthemeDefinition {
  const id = String(pick(raw, "id", "superthemeId", "supertheme_id") ?? `sup_${idx + 1}`) as SuperthemeId;
  const fallback = DEFAULT_SUPERTHEMES.find((s) => s.id === id);
  const sketch = SUPERTHEME_SKETCH_MAP[id];

  const rawHotspots = pick<RawRecord[]>(raw, "hotspots") ?? [];
  const hotspots: SuperthemeHotspot[] = rawHotspots.map((h, hIdx) => ({
    id: String(pick(h, "id") ?? `${id}_hs_${hIdx + 1}`),
    label: String(pick(h, "label") ?? ""),
    x: Number(pick(h, "x", "xPct", "x_pct") ?? 50),
    y: Number(pick(h, "y", "yPct", "y_pct") ?? 50),
    description: pick<string | null>(h, "description", "shortHint", "short_hint") ?? null,
    targetThemeId: pick<string | null>(h, "targetThemeId", "target_theme_id") ?? null,
    branchId: pick<string | null>(h, "branchId", "branch_id", "targetBranchId") ?? null,
    companySymbols: pick<string[]>(h, "companySymbols", "company_symbols") ?? [],
  }));

  const rawBranches = pick<RawRecord[]>(raw, "branches") ?? [];
  const branches: SuperthemeBranch[] = rawBranches.map((b, bIdx) => {
    const primaryThemeIds = pick<string[]>(b, "primaryThemeIds", "primary_theme_ids");
    const secondaryThemeIds = pick<string[]>(b, "secondaryThemeIds", "secondary_theme_ids");
    const explicitThemeIds = pick<string[]>(b, "themeIds", "theme_ids");
    const combined = explicitThemeIds?.length
      ? explicitThemeIds
      : [...(primaryThemeIds ?? []), ...(secondaryThemeIds ?? [])];
    return {
      id: String(pick(b, "id") ?? `${id}_br_${bIdx + 1}`),
      title: String(pick(b, "title") ?? ""),
      description: pick<string | null>(b, "description", "summary") ?? null,
      themeIds: Array.from(new Set(combined)),
      primaryThemeIds,
      secondaryThemeIds,
    };
  });

  const defaultMode: SuperthemePresentationMode = INDEPENDENT_COLLECTION_SUPERTHEMES.has(id)
    ? "independent_collection"
    : "spatial_scene";
  const rawMode = pick<string>(raw, "presentationMode", "presentation_mode");
  const presentationMode: SuperthemePresentationMode =
    rawMode === "independent_collection" || rawMode === "spatial_scene" ? rawMode : defaultMode;

  const rawHero = pick<string | null>(raw, "heroIllustration", "hero_illustration");
  const isSuperseded3dHero = Boolean(rawHero && isBlender3dAsset(rawHero));
  // Supersede miniature 3D WebP plinth paths cleanly with Technical Editorial Ink plates (§2)
  const heroIllustration = resolveAssetUrl(
    rawHero && !isSuperseded3dHero
      ? rawHero
      : sketch?.src ?? fallback?.heroIllustration ?? "/illustrations/sketch_super_urbanisation.png"
  );

  return {
    id,
    order: Number(pick(raw, "order") ?? fallback?.order ?? idx + 1),
    slug: String(pick(raw, "slug") ?? fallback?.slug ?? id.replace(/^sup_/, "").replace(/_/g, "-")),
    title: String(pick(raw, "title") ?? fallback?.title ?? id),
    oneLineIntro: String(
      pick(raw, "oneLineIntro", "one_line_intro") ?? fallback?.oneLineIntro ?? ""
    ),
    accentTint: String(
      pick(raw, "accentTint", "accent_tint") ?? fallback?.accentTint ?? "#EFECE4"
    ),
    accentInk: String(
      pick(raw, "accentInk", "accent_ink", "accentColor", "accent_color") ??
        fallback?.accentInk ??
        "#1E4466"
    ),
    pastelFamilyId: (pick<PastelFamilyId>(raw, "pastelFamilyId", "pastel_family_id") ??
      fallback?.pastelFamilyId ??
      "sand") as PastelFamilyId,
    heroIllustration,
    heroFallbackIllustration: resolveAssetUrl(
      pick<string | null>(raw, "heroFallbackIllustration", "hero_fallback_illustration") ??
        sketch?.fallbackSrc ??
        fallback?.heroIllustration ??
        "/illustrations/sketch_super_urbanisation.png"
    ),
    heroAlt: String(
      pick(raw, "heroAlt", "hero_alt") ??
        sketch?.alt ??
        fallback?.heroAlt ??
        `Technical editorial illustration for ${String(pick(raw, "title") ?? id)}`
    ),
    presentationMode,
    featuredStoryId:
      pick<string | null>(raw, "featuredStoryId", "featured_story_id", "visualStoryId", "visual_story_id") ??
      fallback?.featuredStoryId ??
      null,
    hotspots: !isSuperseded3dHero && hotspots.length > 0 ? hotspots : fallback?.hotspots ?? hotspots,
    branches: branches.length > 0 ? branches : fallback?.branches ?? [],
    searchSynonyms: pick<string[]>(raw, "searchSynonyms", "search_synonyms") ?? fallback?.searchSynonyms ?? [],
  };
}

function normalizeEditorialAssemblyImage(
  rawUrl: string | null | undefined,
  fallbackUrl?: string | null
): string {
  const candidate = (rawUrl ?? "").trim();
  if (candidate && !isBlender3dAsset(candidate)) return resolveAssetUrl(candidate);
  if (candidate && isBlender3dAsset(candidate)) {
    // Automatically remap superseded /illustrations/3d/assembly_*.webp -> /illustrations/editorial/asm_*.png
    const remapped = candidate
      .replace("/illustrations/3d/assembly_", "/illustrations/editorial/asm_")
      .replace(/\.webp(?:$|[?#])/i, ".png");
    return resolveAssetUrl(remapped);
  }
  return fallbackUrl ? resolveAssetUrl(fallbackUrl) : "";
}

function normalizeInteractiveAssembly(raw: RawRecord, idx: number): InteractiveAssemblySpec {
  const assemblyId = String(pick(raw, "assemblyId", "assembly_id", "id") ?? `assembly_${idx + 1}`);
  const fallbackAsm = DEFAULT_INTERACTIVE_ASSEMBLIES.find((a) => a.assemblyId === assemblyId);
  const rawParts = pick<RawRecord[]>(raw, "parts") ?? [];
  const parts: InteractiveAssemblyPart[] = rawParts.map((p, pIdx) => {
    const partId = String(pick(p, "id") ?? `${assemblyId}_part_${pIdx + 1}`);
    const fallbackPart = fallbackAsm?.parts.find((fp) => fp.id === partId);
    const rawAnchor = pick<RawRecord | null>(p, "anchor");
    const anchor =
      rawAnchor && typeof rawAnchor.x === "number" && typeof rawAnchor.y === "number"
        ? { x: rawAnchor.x, y: rawAnchor.y }
        : null;
    const rawDemo = pick<string[]>(p, "demonstratedCompanySymbols", "demonstrated_company_symbols", "demonstratedCompanies", "demonstrated_companies");
    const rawAdj = pick<string[]>(p, "adjacentCompanySymbols", "adjacent_company_symbols", "adjacentCompanies", "adjacent_companies");
    const companySymbols = pick<string[]>(p, "companySymbols", "company_symbols") ?? [
      ...(rawDemo ?? []),
      ...(rawAdj ?? []),
    ];
    return {
      id: partId,
      label: String(pick(p, "label") ?? ""),
      shortRole: String(pick(p, "shortRole", "short_role", "explanation") ?? ""),
      explanation: pick<string | null>(p, "explanation", "detail") ?? null,
      detail: pick<string | null>(p, "detail", "explanation") ?? null,
      highlightImage: normalizeEditorialAssemblyImage(
        pick<string | null>(p, "highlightImage", "highlight_image"),
        fallbackPart?.highlightImage
      ),
      highlightAlt: pick<string | null>(p, "highlightAlt", "highlight_alt") ?? null,
      linkedThemeId: pick<string | null>(p, "linkedThemeId", "linked_theme_id") ?? null,
      companySymbols,
      demonstratedCompanySymbols: rawDemo ?? fallbackPart?.demonstratedCompanySymbols,
      adjacentCompanySymbols: rawAdj ?? fallbackPart?.adjacentCompanySymbols,
      evidenceNote: pick<string | null>(p, "evidenceNote", "evidence_note") ?? null,
      anchor: anchor ?? fallbackPart?.anchor ?? null,
    };
  });

  const rawPaths = pick<RawRecord[]>(raw, "separatePaths", "separate_paths") ?? [];
  const separatePaths: AssemblySeparatePath[] = rawPaths.map((sp, sIdx) => ({
    id: String(pick(sp, "id") ?? `${assemblyId}_path_${sIdx + 1}`),
    label: String(pick(sp, "label") ?? ""),
    description: String(pick(sp, "description") ?? ""),
    targetThemeId: String(pick(sp, "targetThemeId", "target_theme_id") ?? ""),
    companySymbols: pick<string[]>(sp, "companySymbols", "company_symbols") ?? [],
  }));

  const themeId = String(pick(raw, "themeId", "theme_id") ?? "");
  const linkedThemeIds = pick<string[]>(raw, "linkedThemeIds", "linked_theme_ids");
  const rawExploded = pick<string | null>(raw, "explodedImage", "exploded_image");
  const rawMode = pick<string>(raw, "interactionMode", "interaction_mode");
  const interactionMode: AssemblyInteractionMode | undefined =
    rawMode === "cad_layers" || rawMode === "hotspots"
      ? rawMode
      : fallbackAsm?.interactionMode;

  return {
    assemblyId,
    themeId,
    linkedThemeIds: linkedThemeIds?.length ? linkedThemeIds : themeId ? [themeId] : [],
    interactionMode,
    title: String(pick(raw, "title") ?? ""),
    subtitle: pick<string | null>(raw, "subtitle") ?? null,
    overviewImage: normalizeEditorialAssemblyImage(
      pick<string | null>(raw, "overviewImage", "overview_image"),
      fallbackAsm?.overviewImage
    ),
    overviewAlt: pick<string | null>(raw, "overviewAlt", "overview_alt") ?? null,
    explodedImage: rawExploded
      ? normalizeEditorialAssemblyImage(rawExploded, fallbackAsm?.explodedImage)
      : fallbackAsm?.explodedImage ?? null,
    explodedAlt: pick<string | null>(raw, "explodedAlt", "exploded_alt") ?? null,
    caveat: pick<string | null>(raw, "caveat", "disclaimerNote", "disclaimer_note") ?? null,
    disclaimerNote: pick<string | null>(raw, "disclaimerNote", "disclaimer_note", "caveat") ?? null,
    parts,
    separatePaths: separatePaths.length > 0 ? separatePaths : undefined,
  };
}

/**
 * Normalizes and validates structured company financial disclosures (§8).
 * Enforces strict denominator/period/scope parity on any `composition_chart` group —
 * automatically downgrading mismatched or overlapping items into `selectedExposureTables`
 * or independent `headlineFacts` so incompatible figures can NEVER be plotted together.
 */
function normalizeFinancialDisclosureItem(
  raw: RawRecord,
  idx: number,
  symbol: string
): FinancialDisclosureItem | null {
  const reportedCategory = String(
    pick(raw, "reportedCategory", "reported_category", "category", "label") ?? ""
  ).trim();
  const formattedValue = String(
    pick(raw, "formattedValue", "formatted_value") ?? ""
  ).trim();
  const valueNum = Number(pick(raw, "value"));
  if (!reportedCategory || (!formattedValue && !Number.isFinite(valueNum))) return null;

  const rawKind = String(pick(raw, "displayKind", "display_kind") ?? "headline_fact");
  const displayKind: FinancialDisclosureDisplayKind =
    rawKind === "selected_exposure_table" || rawKind === "composition_chart"
      ? rawKind
      : "headline_fact";

  const calculatedShareRaw = pick<number | string | null>(
    raw,
    "calculatedSharePct",
    "calculated_share_pct",
    "sharePct",
    "share_pct"
  );
  const calculatedShareNum =
    calculatedShareRaw !== null && calculatedShareRaw !== undefined && calculatedShareRaw !== ""
      ? Number(calculatedShareRaw)
      : null;

  return {
    id: String(pick(raw, "id") ?? `fin_${symbol}_${idx + 1}`),
    displayKind,
    groupTitle: String(pick(raw, "groupTitle", "group_title") ?? "Disclosed financial figures"),
    metricType: String(pick(raw, "metricType", "metric_type") ?? "other") as FinancialMetricType,
    reportedCategory,
    value: Number.isFinite(valueNum) ? valueNum : 0,
    formattedValue: formattedValue || String(valueNum),
    valueDisplay: pick<string | null>(raw, "valueDisplay", "value_display") ?? null,
    calculatedSharePct:
      calculatedShareNum !== null && Number.isFinite(calculatedShareNum)
        ? calculatedShareNum
        : null,
    unit: String(pick(raw, "unit") ?? ""),
    denominator: String(pick(raw, "denominator") ?? ""),
    period: String(pick(raw, "period") ?? ""),
    scope: String(pick(raw, "scope") ?? ""),
    sourceDocumentTitle: String(
      pick(raw, "sourceDocumentTitle", "source_document_title", "sourceTitle") ?? "Company filing"
    ),
    sourceUrl: pick<string | null>(raw, "sourceUrl", "source_url") ?? null,
    sourcePage: pick<number | string | null>(raw, "sourcePage", "source_page") ?? null,
    isCalculated: Boolean(pick(raw, "isCalculated", "is_calculated") ?? false),
    overlapsWithOthers: Boolean(pick(raw, "overlapsWithOthers", "overlaps_with_others") ?? false),
    note: pick<string | null>(raw, "note") ?? null,
    linkedThemeId: pick<string | null>(raw, "linkedThemeId", "linked_theme_id") ?? null,
  };
}

function normalizeCompanyHeroInsight(raw: RawRecord | null | undefined): CompanyHeroInsight | null {
  if (!raw || typeof raw !== "object") return null;
  const headlineValue = String(pick(raw, "headlineValue", "headline_value", "value") ?? "").trim();
  const label = String(pick(raw, "label", "title") ?? "").trim();
  if (!headlineValue || !label) return null;

  const rawBars = pick<RawRecord[]>(raw, "proportionBars", "proportion_bars", "bars") ?? [];
  const parsedBars: CompanyHeroInsightProportionBar[] = rawBars
    .map((b): CompanyHeroInsightProportionBar | null => {
      const bLabel = String(pick(b, "label", "category") ?? "").trim();
      const pct = Number(pick(b, "valuePct", "value_pct", "pct", "value"));
      const fmt = String(pick(b, "formattedValue", "formatted_value") ?? "").trim();
      const rawAccent = pick<string>(b, "accent");
      const accent: CompanyHeroInsightProportionBar["accent"] =
        rawAccent === "primary" || rawAccent === "secondary" || rawAccent === "muted"
          ? rawAccent
          : undefined;
      if (!bLabel || !Number.isFinite(pct) || pct <= 0) return null;
      return Object.freeze({
        label: bLabel,
        valuePct: pct,
        formattedValue: fmt || `${pct}%`,
        accent,
      });
    })
    .filter((b): b is CompanyHeroInsightProportionBar => b !== null);

  // Strict single-denominator visual guard: only allow proportion bars if >=2 and sum <= 105%
  const barsSum = parsedBars.reduce((acc, b) => acc + b.valuePct, 0);
  const safeBars = parsedBars.length >= 2 && barsSum <= 105 ? Object.freeze(parsedBars) : undefined;

  return Object.freeze({
    headlineValue,
    label,
    subtitle: String(pick(raw, "subtitle", "detail") ?? "").trim(),
    period: String(pick(raw, "period") ?? "").trim(),
    scope: pick<string | null>(raw, "scope") ?? null,
    denominator: pick<string | null>(raw, "denominator") ?? null,
    isCalculated: Boolean(pick(raw, "isCalculated", "is_calculated") ?? false),
    caveat: pick<string | null>(raw, "caveat", "note") ?? null,
    sourceDocumentTitle:
      pick<string | null>(raw, "sourceDocumentTitle", "source_document_title", "sourceTitle") ?? null,
    sourceUrl: pick<string | null>(raw, "sourceUrl", "source_url") ?? null,
    sourcePage: pick<number | string | null>(raw, "sourcePage", "source_page") ?? null,
    proportionBars: safeBars,
  });
}

function normalizeStructuredFinancialDisclosures(
  raw: unknown,
  symbol: string
): StructuredFinancialDisclosures | null {
  if (!raw) return null;

  let rawItems: RawRecord[] = [];
  let lastVerifiedDate: string | null = null;
  let archetype: CompanyArchetype | null = null;
  let heroInsight: CompanyHeroInsight | null = null;
  const groupNotes = new Map<string, string>();
  const groupMeta = new Map<
    string,
    {
      methodologyNote?: string | null;
      sourceNote?: string | null;
      sourceDocumentTitle?: string | null;
      sourceUrl?: string | null;
      sourcePage?: number | string | null;
    }
  >();

  if (Array.isArray(raw)) {
    rawItems = raw as RawRecord[];
  } else if (typeof raw === "object") {
    const obj = raw as RawRecord;
    lastVerifiedDate = pick<string | null>(obj, "lastVerifiedDate", "last_verified_date") ?? null;
    archetype = (pick<string | null>(obj, "archetype") as CompanyArchetype | null) ?? null;
    heroInsight = normalizeCompanyHeroInsight(
      pick<RawRecord>(obj, "heroInsight", "hero_insight")
    );
    const rawTables = pick<RawRecord[]>(obj, "selectedExposureTables", "selected_exposure_tables") ?? [];
    const rawCharts = pick<RawRecord[]>(obj, "compositionCharts", "composition_charts") ?? [];
    for (const grp of [...rawTables, ...rawCharts]) {
      const title = String(pick(grp, "groupTitle", "group_title") ?? "").trim();
      const note = String(pick(grp, "note") ?? "").trim();
      if (title && note && !groupNotes.has(title)) groupNotes.set(title, note);
      if (title && !groupMeta.has(title)) {
        groupMeta.set(title, {
          methodologyNote: pick<string | null>(grp, "methodologyNote", "methodology_note") ?? null,
          sourceNote: pick<string | null>(grp, "sourceNote", "source_note") ?? null,
          sourceDocumentTitle:
            pick<string | null>(grp, "sourceDocumentTitle", "source_document_title") ?? null,
          sourceUrl: pick<string | null>(grp, "sourceUrl", "source_url") ?? null,
          sourcePage: pick<number | string | null>(grp, "sourcePage", "source_page") ?? null,
        });
      }
    }

    const explicitItems = pick<RawRecord[]>(obj, "items", "disclosures");
    if (Array.isArray(explicitItems) && explicitItems.length > 0) {
      rawItems = explicitItems;
    } else {
      const headlines = pick<RawRecord[]>(obj, "headlineFacts", "headline_facts") ?? [];
      rawItems = [
        ...headlines.map((h) => ({ ...h, displayKind: "headline_fact" })),
        ...rawTables.flatMap((t) =>
          (pick<RawRecord[]>(t, "rows") ?? []).map((r) => ({
            groupTitle: pick(t, "groupTitle", "group_title"),
            denominator: pick(t, "denominator"),
            period: pick(t, "period"),
            scope: pick(t, "scope"),
            ...r,
            displayKind: "selected_exposure_table",
          }))
        ),
        ...rawCharts.flatMap((c) =>
          (pick<RawRecord[]>(c, "segments") ?? []).map((s) => ({
            groupTitle: pick(c, "groupTitle", "group_title"),
            denominator: pick(c, "denominator"),
            period: pick(c, "period"),
            scope: pick(c, "scope"),
            ...s,
            displayKind: "composition_chart",
          }))
        ),
      ];
    }
  }

  const items = rawItems
    .map((item, idx) => normalizeFinancialDisclosureItem(item, idx, symbol))
    .filter((item): item is FinancialDisclosureItem => item !== null);

  if (items.length === 0 && !heroInsight) return null;

  const headlineFacts: FinancialDisclosureItem[] = [];
  const tableBuckets = new Map<string, FinancialDisclosureItem[]>();
  const chartBuckets = new Map<string, FinancialDisclosureItem[]>();

  for (const item of items) {
    if (item.displayKind === "headline_fact") {
      headlineFacts.push(item);
    } else if (item.displayKind === "selected_exposure_table") {
      const key = `${item.groupTitle}||${item.denominator}||${item.period}||${item.scope}`;
      const bucket = tableBuckets.get(key) ?? [];
      bucket.push(item);
      tableBuckets.set(key, bucket);
    } else if (item.displayKind === "composition_chart") {
      const key = item.groupTitle;
      const bucket = chartBuckets.get(key) ?? [];
      bucket.push(item);
      chartBuckets.set(key, bucket);
    }
  }

  const compositionCharts: FinancialCompositionGroup[] = [];
  for (const [groupTitle, segments] of chartBuckets.entries()) {
    // Hard §8 anti-misrepresentation gate: composition charts MUST share one exact denominator,
    // period, and scope, have >=2 non-overlapping segments, and total <= 105%.
    const first = segments[0];
    const hasMixedBasis = segments.some(
      (s) =>
        s.overlapsWithOthers ||
        s.denominator.toLowerCase() !== first.denominator.toLowerCase() ||
        s.period.toLowerCase() !== first.period.toLowerCase() ||
        s.scope.toLowerCase() !== first.scope.toLowerCase() ||
        s.unit !== first.unit
    );
    const totalPct = first.unit === "%" ? segments.reduce((acc, s) => acc + s.value, 0) : 0;
    const exceedsWhole = first.unit !== "%" || totalPct > 105;

    if (segments.length < 2 || hasMixedBasis || exceedsWhole) {
      // Automatically downgrade to safe selected exposure table (never mix incompatible denominators in a chart!)
      const tableKey = `${groupTitle}||${first.denominator}||${first.period}||${first.scope}`;
      const existing = tableBuckets.get(tableKey) ?? [];
      existing.push(...segments);
      tableBuckets.set(tableKey, existing);
    } else {
      compositionCharts.push(
        Object.freeze({
          id: `chart_${symbol}_${compositionCharts.length + 1}`,
          groupTitle,
          denominator: first.denominator,
          period: first.period,
          scope: first.scope,
          note: groupNotes.get(groupTitle) ?? segments.find((s) => s.note)?.note ?? null,
          segments: Object.freeze(segments),
        })
      );
    }
  }

  const selectedExposureTables: FinancialExposureTable[] = [];
  for (const rows of tableBuckets.values()) {
    const first = rows[0];
    const meta = groupMeta.get(first.groupTitle);
    // Defense-in-depth: if all rows share an identical non-empty note, lift it to table-level methodologyNote
    const rowNotes = rows.map((r) => (r.note ?? "").trim()).filter(Boolean);
    const allRowsShareSameNote =
      rows.length > 1 && rowNotes.length === rows.length && new Set(rowNotes).size === 1;
    const liftedNote = allRowsShareSameNote ? rowNotes[0] : null;
    const cleanedRows = allRowsShareSameNote
      ? rows.map((r) => Object.freeze({ ...r, note: null }))
      : rows;
    const tableNote = groupNotes.get(first.groupTitle) ?? liftedNote ?? null;
    const methodologyNote = meta?.methodologyNote ?? liftedNote ?? tableNote;
    const sourceNote = meta?.sourceNote ?? null;

    selectedExposureTables.push(
      Object.freeze({
        id: `tbl_${symbol}_${selectedExposureTables.length + 1}`,
        groupTitle: first.groupTitle,
        denominator: first.denominator,
        period: first.period,
        scope: first.scope,
        note: tableNote,
        methodologyNote,
        sourceNote,
        sourceDocumentTitle: meta?.sourceDocumentTitle ?? first.sourceDocumentTitle ?? null,
        sourceUrl: meta?.sourceUrl ?? first.sourceUrl ?? null,
        sourcePage: meta?.sourcePage ?? first.sourcePage ?? null,
        rows: Object.freeze(cleanedRows),
      })
    );
  }

  return Object.freeze({
    companySymbol: symbol,
    lastVerifiedDate,
    archetype,
    heroInsight,
    headlineFacts: Object.freeze(headlineFacts),
    selectedExposureTables: Object.freeze(selectedExposureTables),
    compositionCharts: Object.freeze(compositionCharts),
    items: Object.freeze(items),
  });
}

/** Normalizes a filing URL to its canonical document identity by stripping #page=N and tracking params (§9). */
export function canonicalizeDocumentUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    parsed.hash = "";
    const dropKeys: string[] = [];
    parsed.searchParams.forEach((_val, key) => {
      if (/^(?:utm_|fbclid|gclid|ref$|source$)/i.test(key)) {
        dropKeys.push(key);
      }
    });
    for (const k of dropKeys) parsed.searchParams.delete(k);
    const cleanedPath = parsed.pathname.replace(/\/+$/, "");
    const search = parsed.searchParams.toString();
    return `${parsed.protocol.toLowerCase()}//${parsed.host.toLowerCase()}${cleanedPath}${search ? `?${search}` : ""}`;
  } catch {
    return trimmed.split("#")[0].replace(/\/+$/, "");
  }
}

function inferCitationPublisher(canonicalUrl: string | null, sourceType: string): string {
  if (canonicalUrl) {
    try {
      const host = new URL(canonicalUrl).hostname.toLowerCase();
      if (host.includes("nseindia.com")) return "NSE filing";
      if (host.includes("bseindia.com")) return "BSE filing";
      if (host.includes("rbi.org.in")) return "Reserve Bank of India";
      if (host.includes("sebi.gov.in")) return "SEBI";
      return host.replace(/^www\./, "");
    } catch {
      // Fall through to sourceType label
    }
  }
  const lower = (sourceType || "").toLowerCase();
  if (lower.includes("annual")) return "Annual report";
  if (lower.includes("presentation") || lower.includes("deck")) return "Investor presentation";
  if (lower.includes("press") || lower.includes("release")) return "Results release";
  return "Company filing";
}

function formatPagesLabel(pages: readonly number[]): string {
  if (pages.length === 0) return "";
  if (pages.length === 1) return `Page ${pages[0]}`;
  if (pages.length === 2) return `Pages ${pages[0]} and ${pages[1]}`;
  return `Pages ${pages.slice(0, -1).join(", ")} and ${pages[pages.length - 1]}`;
}

function formatExcerptCountLabel(count: number): string {
  if (count <= 1) return "One supporting excerpt";
  if (count === 2) return "Two supporting excerpts";
  if (count === 3) return "Three supporting excerpts";
  if (count === 4) return "Four supporting excerpts";
  return `${count} supporting excerpts`;
}

/**
 * V6 Expanded-Row Citation Consolidation (#220):
 * Groups multiple citations from the same canonical filing document (stripping `#page=N`
 * and normalizing NSE/BSE mirror filenames) into ONE consolidated source entry with
 * deduplicated sorted page numbers and clean prose counts ("Pages 2, 4 and 7", "Three supporting excerpts").
 */
export function consolidateCitationsByDocument(
  citations: readonly Citation[]
): readonly ConsolidatedCitationGroup[] {
  if (!citations || citations.length === 0) return [];

  const buckets = new Map<
    string,
    {
      docKey: string;
      title: string;
      publisher: string;
      filingDate: string;
      fiscalPeriod: string | null;
      canonicalUrl: string | null;
      sourceLinkKind: SourceLinkKind | null;
      pages: Set<number>;
      citations: Citation[];
      seenIds: Set<string>;
    }
  >();

  for (const cit of citations) {
    const canonicalUrl = canonicalizeDocumentUrl(cit.sourceUrl);
    const title = (cit.documentTitle || cit.shortSourceLabel || "Company filing").trim();
    const normTitle = title.toLowerCase().replace(/\s+/g, " ");
    let docKey: string;
    if (canonicalUrl) {
      const lowerUrl = canonicalUrl.toLowerCase();
      const isExchangeMirror =
        lowerUrl.includes("nseindia.com") || lowerUrl.includes("bseindia.com");
      const filenameMatch = lowerUrl.match(/\/([^/?#]+\.pdf)$/);
      docKey =
        isExchangeMirror && filenameMatch
          ? `pdf::${filenameMatch[1]}`
          : `url::${lowerUrl}`;
    } else {
      docKey = `title::${normTitle}::${(cit.filingDate || "").trim()}`;
    }

    let bucket = buckets.get(docKey);
    if (!bucket) {
      bucket = {
        docKey,
        title,
        publisher: inferCitationPublisher(canonicalUrl, cit.sourceType),
        filingDate: cit.filingDate || "",
        fiscalPeriod: cit.fiscalPeriod ?? null,
        canonicalUrl,
        sourceLinkKind: cit.sourceLinkKind ?? null,
        pages: new Set<number>(),
        citations: [],
        seenIds: new Set<string>(),
      };
      buckets.set(docKey, bucket);
    }

    if (typeof cit.pageNumber === "number" && Number.isFinite(cit.pageNumber) && cit.pageNumber > 0) {
      bucket.pages.add(Math.round(cit.pageNumber));
    } else if (cit.pageRef) {
      for (const m of cit.pageRef.matchAll(/\b(\d{1,4})\b/g)) {
        const pNum = Number(m[1]);
        if (Number.isFinite(pNum) && pNum > 0 && pNum < 2000) bucket.pages.add(pNum);
      }
    }

    if (!bucket.canonicalUrl && canonicalUrl) bucket.canonicalUrl = canonicalUrl;
    if (!bucket.seenIds.has(cit.citationId)) {
      bucket.seenIds.add(cit.citationId);
      bucket.citations.push(cit);
    }
  }

  return Object.freeze(
    Array.from(buckets.values()).map((b) => {
      const sortedPages = Object.freeze(Array.from(b.pages).sort((a, z) => a - z));
      const count = b.citations.length;
      return Object.freeze({
        docKey: b.docKey,
        title: b.title,
        publisher: b.publisher,
        filingDate: b.filingDate,
        fiscalPeriod: b.fiscalPeriod,
        canonicalUrl: b.canonicalUrl,
        sourceLinkKind: b.sourceLinkKind,
        pages: sortedPages,
        pagesLabel: formatPagesLabel(sortedPages),
        excerptCount: count,
        excerptCountLabel: formatExcerptCountLabel(count),
        hasVerbatimExcerpt: b.citations.some((c) => isVerbatimVerified(c)),
        citations: Object.freeze(b.citations),
      });
    })
  );
}

function normalizeVisualStory(raw: RawRecord, idx: number): VisualStorySpec {
  const storyId = String(pick(raw, "storyId", "story_id", "id") ?? `story_${idx + 1}`);
  const rawNodes = pick<RawRecord[]>(raw, "nodes") ?? [];
  const nodes: VisualStoryNode[] = rawNodes.map((n, nIdx) => ({
    id: String(pick(n, "id") ?? `${storyId}_node_${nIdx + 1}`),
    label: String(pick(n, "label") ?? ""),
    shortCaption: pick<string | null>(n, "shortCaption", "short_caption", "shortSublabel") ?? null,
    order: pick<number>(n, "order", "stageOrder", "stage_order") ?? nIdx + 1,
    group: pick<VisualStoryNodeGroup>(n, "group"),
    parentNodeId: pick<string | null>(n, "parentNodeId", "parent_node_id") ?? null,
    illustration: (() => {
      const rawIllus = pick<string | null>(n, "illustration");
      return rawIllus ? resolveAssetUrl(rawIllus) : null;
    })(),
    iconKey: pick<string | null>(n, "iconKey", "icon_key") ?? null,
    x: pick<number>(n, "x", "xPct", "x_pct"),
    y: pick<number>(n, "y", "yPct", "y_pct"),
    whatItDoes: pick<string | null>(n, "whatItDoes", "what_it_does", "role") ?? null,
    howTheyEarn: pick<string | null>(n, "howTheyEarn", "how_they_earn") ?? null,
    moneyFlowNote: pick<string | null>(n, "moneyFlowNote", "money_flow_note") ?? null,
    timing: pick<string | null>(n, "timing") ?? null,
    keyRisk: pick<string | null>(n, "keyRisk", "key_risk", "keyRisks") ?? null,
    valueGenerated: pick<string | null>(n, "valueGenerated", "value_generated", "valueTiming") ?? null,
    effectDirection: pick<VisualStoryEffectDirection>(n, "effectDirection", "effect_direction"),
    conditionNote: pick<string | null>(n, "conditionNote", "condition_note") ?? null,
    linkedThemeId: pick<string | null>(n, "linkedThemeId", "linked_theme_id") ?? null,
    companySymbols: pick<string[]>(n, "companySymbols", "company_symbols") ?? [],
    evidenceNote: pick<string | null>(n, "evidenceNote", "evidence_note") ?? null,
  }));

  const rawEdges = pick<RawRecord[]>(raw, "edges") ?? [];
  const edges: VisualStoryEdge[] = rawEdges.map((e) => ({
    from: String(pick(e, "from") ?? ""),
    to: String(pick(e, "to") ?? ""),
    kind: String(pick(e, "kind") ?? "physical_flow") as VisualStoryEdgeKind,
    label: pick<string | null>(e, "label") ?? null,
  }));

  const rawCounterforces = pick<RawRecord[]>(raw, "counterforces") ?? [];
  const counterforces: VisualStoryCounterforce[] = rawCounterforces.map((c, cIdx) => ({
    id: String(pick(c, "id") ?? `${storyId}_cf_${cIdx + 1}`),
    label: String(pick(c, "label", "title") ?? ""),
    explanation: String(pick(c, "explanation") ?? ""),
    condition: pick<string | null>(c, "condition") ?? null,
    affectsNodeIds: pick<string[]>(c, "affectsNodeIds", "affects_node_ids", "affectedNodeIds") ?? [],
  }));

  const themeId = pick<string | null>(raw, "themeId", "theme_id") ?? null;
  const linkedThemeIds = pick<string[]>(raw, "linkedThemeIds", "linked_theme_ids");

  return {
    storyId,
    paradigm: String(pick(raw, "paradigm") ?? "physical_supply_chain") as VisualStoryParadigm,
    title: String(pick(raw, "title") ?? ""),
    subtitle: pick<string | null>(raw, "subtitle") ?? null,
    themeId: themeId ?? linkedThemeIds?.[0] ?? null,
    linkedThemeIds: linkedThemeIds?.length ? linkedThemeIds : themeId ? [themeId] : [],
    journeyId: pick<string | null>(raw, "journeyId", "journey_id", "legacyJourneyId") ?? null,
    superthemeId: pick<string | null>(raw, "superthemeId", "supertheme_id") ?? null,
    heroIllustration: (() => {
      const rawHeroIllus = pick<string | null>(raw, "heroIllustration", "hero_illustration");
      return rawHeroIllus ? resolveAssetUrl(rawHeroIllus) : null;
    })(),
    heroAlt: pick<string | null>(raw, "heroAlt", "hero_alt") ?? null,
    caveat: pick<string | null>(raw, "caveat") ?? null,
    nodes,
    edges,
    counterforces,
  };
}

function normalizeScenarioInteractiveComparison(
  raw: RawRecord | null | undefined
): ScenarioInteractiveComparison | null {
  if (!raw || typeof raw !== "object") return null;
  const rawStates = pick<RawRecord[]>(raw, "states", "directions") ?? [];
  const states: ScenarioComparisonState[] = rawStates
    .map((st): ScenarioComparisonState | null => {
      const rawId = String(pick(st, "id", "key") ?? "").toLowerCase();
      const id: ScenarioDirectionKey = rawId === "falls" ? "falls" : "rises";
      const rawCards = pick<RawRecord[]>(st, "cards", "sides") ?? [];
      const cards: ScenarioComparisonCard[] = rawCards
        .map((card, cIdx): ScenarioComparisonCard | null => {
          const title = String(pick(card, "title", "roleTitle", "role_title") ?? "").trim();
          if (!title) return null;
          const cardId = String(pick(card, "id") ?? `side_${cIdx + 1}`);
          const rawIllus = pick<string>(card, "illustration", "image");
          const fallbackIllus =
            cardId.includes("jewel")
              ? GOLD_COMPARISON_ILLUSTRATIONS.jewellers.src
              : GOLD_COMPARISON_ILLUSTRATIONS.lenders.src;
          const rawTone = pick<string>(card, "tone");
          const tone: ScenarioComparisonCard["tone"] =
            rawTone === "positive" || rawTone === "negative" || rawTone === "neutral"
              ? rawTone
              : undefined;
          return Object.freeze({
            id: cardId,
            title,
            illustration: resolveAssetUrl(
              rawIllus && !isBlender3dAsset(rawIllus) ? rawIllus : fallbackIllus
            ),
            illustrationAlt: pick<string | null>(card, "illustrationAlt", "illustration_alt") ?? null,
            headlineMetricLabel: String(
              pick(card, "headlineMetricLabel", "headline_metric_label", "metricLabel") ?? ""
            ),
            beforeValue: String(pick(card, "beforeValue", "before_value") ?? ""),
            afterValue: String(pick(card, "afterValue", "after_value") ?? ""),
            deltaLabel: pick<string | null>(card, "deltaLabel", "delta_label") ?? null,
            tone,
            summary: String(pick(card, "summary", "headline") ?? ""),
            roleGroupId: pick<string | null>(card, "roleGroupId", "role_group_id") ?? null,
          });
        })
        .filter((c): c is ScenarioComparisonCard => c !== null);

      if (cards.length === 0) return null;
      const deltaPctNum = Number(pick(st, "deltaPct", "delta_pct") ?? (id === "falls" ? -10 : 10));
      return Object.freeze({
        id,
        label: String(pick(st, "label") ?? (id === "falls" ? "Falls (-10%)" : "Rises (+10%)")),
        shortLabel: pick<string | null>(st, "shortLabel", "short_label") ?? null,
        deltaPct: Number.isFinite(deltaPctNum) ? deltaPctNum : id === "falls" ? -10 : 10,
        cards: Object.freeze(cards),
      });
    })
    .filter((s): s is ScenarioComparisonState => s !== null);

  if (states.length === 0) return null;

  const rawDevs = pick<RawRecord[]>(raw, "deeperMechanics", "deeper_mechanics", "deepMechanics", "deep_mechanics") ?? [];
  const deeperMechanics: ScenarioDeepMechanic[] = rawDevs
    .map((m, idx): ScenarioDeepMechanic | null => {
      const title = String(pick(m, "title") ?? "").trim();
      const body = String(pick(m, "body", "detail") ?? "").trim();
      if (!title || !body) return null;
      return Object.freeze({
        id: String(pick(m, "id") ?? `mech_deep_${idx + 1}`),
        title,
        body,
        sourceLabel: pick<string | null>(m, "sourceLabel", "source_label") ?? null,
        sourceUrl: pick<string | null>(m, "sourceUrl", "source_url") ?? null,
      });
    })
    .filter((m): m is ScenarioDeepMechanic => m !== null);

  const rawDefault = String(pick(raw, "defaultStateId", "default_state_id", "defaultDirection") ?? "rises").toLowerCase();
  return Object.freeze({
    defaultStateId: rawDefault === "falls" ? "falls" : "rises",
    states: Object.freeze(states),
    assumptionNote: String(pick(raw, "assumptionNote", "assumption_note") ?? ""),
    deeperMechanics: deeperMechanics.length > 0 ? Object.freeze(deeperMechanics) : undefined,
  });
}

function normalizeMacroDetails(raw: RawRecord | null | undefined): MacroDetailsSpec | null {
  if (!raw || typeof raw !== "object") return null;
  const rawMechanisms = pick<RawRecord[]>(raw, "mechanisms") ?? [];
  const mechanisms: ScenarioMechanismItem[] = rawMechanisms.map((m, idx) => ({
    id: String(pick(m, "id") ?? `mech_${idx + 1}`),
    label: String(pick(m, "label") ?? ""),
    direction: String(pick(m, "direction") ?? "conditional") as VisualStoryEffectDirection,
    detail: String(pick(m, "detail") ?? ""),
    linkedThemeIds: pick<string[]>(m, "linkedThemeIds", "linked_theme_ids") ?? [],
  }));

  const interactiveComparison = normalizeScenarioInteractiveComparison(
    pick<RawRecord>(raw, "interactiveComparison", "interactive_comparison", "interactiveModel", "interactive_model")
  );

  const rawDeep = pick<RawRecord[]>(raw, "deeperMechanics", "deeper_mechanics", "deepMechanics", "deep_mechanics") ?? [];
  const deeperMechanics: ScenarioDeepMechanic[] = rawDeep
    .map((m, idx): ScenarioDeepMechanic | null => {
      const title = String(pick(m, "title") ?? "").trim();
      const body = String(pick(m, "body", "detail") ?? "").trim();
      if (!title || !body) return null;
      return Object.freeze({
        id: String(pick(m, "id") ?? `deep_${idx + 1}`),
        title,
        body,
        sourceLabel: pick<string | null>(m, "sourceLabel", "source_label") ?? null,
        sourceUrl: pick<string | null>(m, "sourceUrl", "source_url") ?? null,
      });
    })
    .filter((m): m is ScenarioDeepMechanic => m !== null);

  return {
    code: pick<string>(raw, "code"),
    shock: String(pick(raw, "shock") ?? ""),
    transmissionPath: String(pick(raw, "transmissionPath", "transmission_path") ?? ""),
    timeHorizon: pick<string>(raw, "timeHorizon", "time_horizon"),
    counterforce: String(pick(raw, "counterforce") ?? ""),
    failureCondition: String(pick(raw, "failureCondition", "failure_condition") ?? ""),
    dualCitationRequired: pick<boolean>(raw, "dualCitationRequired", "dual_citation_required"),
    directorySummary: pick<string | null>(raw, "directorySummary", "directory_summary") ?? null,
    mechanisms: mechanisms.length > 0 ? mechanisms : undefined,
    counteractingFactors: pick<string[]>(raw, "counteractingFactors", "counteracting_factors"),
    dominanceConditions: pick<string[]>(raw, "dominanceConditions", "dominance_conditions"),
    interactiveComparison,
    deeperMechanics: deeperMechanics.length > 0 ? Object.freeze(deeperMechanics) : undefined,
  };
}

function normalizeAtlasSnapshot(
  raw: RawRecord,
  roster: Nifty500RosterSnapshot | null
): AtlasSnapshot {
  const rawArchetypes = pick<RawRecord[]>(raw, "archetypes") ?? [];
  const archetypes: ArchetypeDefinition[] = rawArchetypes.map((a, idx) => {
    const archetypeId = String(
      pick(a, "archetypeId", "archetype_id") ?? "ARCH_INDUSTRY"
    ) as ThemeArchetypeId;
    const pastelFamilyId = (pick<string>(a, "pastelFamilyId", "pastel_family_id") ??
      ARCHETYPE_TO_PASTEL[archetypeId] ??
      "sand") as PastelFamilyId;
    return {
      order: Number(pick(a, "order") ?? idx + 1),
      archetypeId,
      name: String(pick(a, "name") ?? archetypeId),
      navigationBand: String(pick(a, "navigationBand", "navigation_band") ?? "Real-Economy Structure"),
      defaultPolarity: String(
        pick(a, "defaultPolarity", "default_polarity") ?? "BENEFICIARY_TAILWIND"
      ) as ThemePolarity,
      pastelFamilyId,
      dualCitationRequired: Boolean(pick(a, "dualCitationRequired", "dual_citation_required")),
      description: String(pick(a, "description") ?? ""),
    };
  });

  const rawFamilies = pick<RawRecord[]>(raw, "families") ?? [];
  const families: ThemeFamily[] = rawFamilies.map((f, idx) => ({
    familyId: String(pick(f, "familyId", "family_id") ?? `fam_${idx}`),
    order: Number(pick(f, "order") ?? idx + 1),
    name: String(pick(f, "name") ?? ""),
    themeKind: (pick<ThemeKind>(f, "themeKind", "theme_kind") ?? "BUSINESS_ACTIVITY") as ThemeKind,
    pastelFamilyId: (pick<PastelFamilyId>(f, "pastelFamilyId", "pastel_family_id") ?? "sand") as PastelFamilyId,
    discoveryQuestion: pick<string | null>(f, "discoveryQuestion", "discovery_question") ?? null,
    description: pick<string | null>(f, "description") ?? null,
    liveThemeIds: pick<string[]>(f, "liveThemeIds", "live_theme_ids") ?? [],
    pendingThemeIds: pick<string[]>(f, "pendingThemeIds", "pending_theme_ids") ?? [],
  }));

  const rawCompanies = pick<RawRecord[]>(raw, "companies") ?? [];
  const companies: CompanyProfile[] = rawCompanies.map((c) => {
    const niftySubindex = String(pick(c, "niftySubindex", "nifty_subindex") ?? "NIFTY_MIDCAP_150");
    const nseSymbol = String(pick(c, "nseSymbol", "nse_symbol", "symbol") ?? "").toUpperCase();
    const isin = String(pick(c, "isin") ?? "");
    const activeThemeIds = pick<string[]>(c, "activeThemeIds", "active_theme_ids") ?? [];
    const explicitCoverage = pick<"ACTIVE" | "PENDING_RESEARCH">(
      c,
      "coverageStatus",
      "coverage_status"
    );
    return {
      companyId: pick<string>(c, "companyId", "company_id") ?? (isin ? `co_${isin}` : undefined),
      isin,
      nseSymbol,
      companyName: String(pick(c, "companyName", "company_name", "displayName") ?? nseSymbol),
      legalName: String(
        pick(c, "legalName", "legal_name", "registeredName", "companyName") ?? nseSymbol
      ),
      niftySubindex,
      capTier:
        (pick<SpecificCapTier>(c, "capTier", "cap_tier") as SpecificCapTier | undefined) ??
        deriveCapTier(niftySubindex),
      series: pick<string>(c, "series") ?? "EQ",
      legacyNseIndustry: String(
        pick(c, "legacyNseIndustry", "legacy_nse_industry", "nseIndustry") ?? "NIFTY 500"
      ),
      coverageStatus: explicitCoverage ?? (activeThemeIds.length > 0 ? "ACTIVE" : "PENDING_RESEARCH"),
      membershipStatus: pick<string>(c, "membershipStatus", "membership_status") ?? "ACTIVE",
      whatItDoes: pick<string | null>(c, "whatItDoes", "what_it_does") ?? null,
      businessOverview: pick<string | null>(c, "businessOverview", "business_overview") ?? null,
      businessEssence: pick<string>(c, "businessEssence", "business_essence"),
      aliases: pick<string[]>(c, "aliases") ?? [],
      historicalNames: pick<string[]>(c, "historicalNames", "historical_names") ?? [],
      geographyCorridor: pick<string>(c, "geographyCorridor", "geography_corridor"),
      valueChainLayers: (pick<string[]>(c, "valueChainLayers", "value_chain_layers") ?? [])
        .map((v) => formatValueChainLayer(v))
        .filter((v): v is string => Boolean(v)),
      financialCharacteristics:
        pick<string[]>(c, "financialCharacteristics", "financial_characteristics") ?? [],
      macroSensitivities: (pick<string[]>(c, "macroSensitivities", "macro_sensitivities") ?? []).map(
        formatMacroSensitivity
      ),
      supplyChainNeighbors: pick(c, "supplyChainNeighbors", "supply_chain_neighbors"),
      ...(() => {
        const financialDisclosures = normalizeStructuredFinancialDisclosures(
          pick(c, "financialDisclosures", "financial_disclosures"),
          nseSymbol
        );
        const topArchetype = pick<CompanyArchetype | null>(c, "archetype") ?? null;
        const topHeroInsight = normalizeCompanyHeroInsight(
          pick<RawRecord>(c, "heroInsight", "hero_insight")
        );
        const hasExplicitProfileIllus =
          "profileIllustration" in c || "profile_illustration" in c;
        const rawProfileIllus = hasExplicitProfileIllus
          ? (pick<string | null>(c, "profileIllustration", "profile_illustration") ?? null)
          : undefined;
        const profileIllustration =
          rawProfileIllus === undefined
            ? undefined
            : rawProfileIllus === null || !rawProfileIllus.trim()
              ? null
              : resolveAssetUrl(rawProfileIllus.trim());
        const profileIllustrationAlt =
          pick<string | null>(c, "profileIllustrationAlt", "profile_illustration_alt") ?? null;
        return {
          financialDisclosures,
          archetype: topArchetype ?? financialDisclosures?.archetype ?? null,
          heroInsight: topHeroInsight ?? financialDisclosures?.heroInsight ?? null,
          profileIllustration,
          profileIllustrationAlt,
        };
      })(),
      activeThemeIds,
      exitedThemeIds: pick<string[]>(c, "exitedThemeIds", "exited_theme_ids") ?? [],
    };
  });

  const companyLookup = new Map<string, CompanyProfile>();
  for (const c of companies) {
    if (c.nseSymbol) companyLookup.set(c.nseSymbol, c);
    if (c.isin) companyLookup.set(c.isin, c);
    if (c.companyId) companyLookup.set(c.companyId, c);
  }

  // Normalize Superthemes (from snapshot when present; fallback to canonical 12-supertheme map)
  const rawSuperthemes = pick<RawRecord[]>(raw, "superthemes");
  const superthemes: SuperthemeDefinition[] = rawSuperthemes?.length
    ? rawSuperthemes.map(normalizeSupertheme).sort((a, b) => a.order - b.order)
    : DEFAULT_SUPERTHEMES.map((s) => ({
        ...s,
        heroIllustration: resolveAssetUrl(s.heroIllustration),
        heroFallbackIllustration: s.heroFallbackIllustration
          ? resolveAssetUrl(s.heroFallbackIllustration)
          : s.heroFallbackIllustration,
      }));

  // Reverse map themeId -> superthemeIds so every ThemeCard gets accurate supertheme links
  const themePrimarySup = new Map<string, SuperthemeId>();
  const themeSecondarySups = new Map<string, SuperthemeId[]>();
  for (const sup of superthemes) {
    for (const branch of sup.branches) {
      for (const tid of branch.themeIds) {
        if (!themePrimarySup.has(tid)) {
          themePrimarySup.set(tid, sup.id);
        } else if (themePrimarySup.get(tid) !== sup.id) {
          const list = themeSecondarySups.get(tid) ?? [];
          if (!list.includes(sup.id)) {
            list.push(sup.id);
            themeSecondarySups.set(tid, list);
          }
        }
      }
    }
  }

  // Normalize Characteristic Groups (§10A)
  const rawCharGroups = pick<RawRecord[]>(raw, "characteristicGroups", "characteristic_groups");
  const characteristicGroups: CharacteristicGroup[] = rawCharGroups?.length
    ? rawCharGroups
        .map((g, idx) => ({
          id: String(pick(g, "id") ?? `group_${idx + 1}`) as CharacteristicGroupId,
          order: Number(pick(g, "order") ?? idx + 1),
          title: String(pick(g, "title") ?? ""),
          subtitle: String(pick(g, "subtitle", "summary") ?? ""),
          themeIds: pick<string[]>(g, "themeIds", "theme_ids") ?? [],
          upcomingLabels: pick<string[]>(g, "upcomingLabels", "upcoming_labels"),
        }))
        .sort((a, b) => a.order - b.order)
    : [...DEFAULT_CHARACTERISTIC_GROUPS];

  const themeCharGroupMap = new Map<string, CharacteristicGroupId>();
  for (const g of characteristicGroups) {
    for (const tid of g.themeIds) {
      themeCharGroupMap.set(tid, g.id);
    }
  }

  const rawThemes = pick<RawRecord[]>(raw, "themes", "themeCards", "theme_cards") ?? [];
  const themes: ThemeCard[] = rawThemes
    .filter((t) => pick<string>(t, "status") !== "REJECTED")
    .map((t, idx) => {
      const themeId = String(pick(t, "themeId", "theme_id") ?? `thm_${idx}`);
      const archetypeId = String(
        pick(t, "archetypeId", "archetype_id") ?? "ARCH_INDUSTRY"
      ) as ThemeArchetypeId;
      const polarity = String(pick(t, "polarity") ?? "BENEFICIARY_TAILWIND") as ThemePolarity;
      const themeKind = deriveThemeKind(
        pick(t, "themeKind", "theme_kind"),
        archetypeId,
        polarity
      );
      const familyId = pick<string | null>(t, "familyId", "family_id") ?? null;
      const pastelFamilyId = (pick<string>(t, "pastelFamilyId", "pastel_family_id") ??
        ARCHETYPE_TO_PASTEL[archetypeId] ??
        "sand") as PastelFamilyId;
      const rawEdges = pick<RawRecord[]>(t, "valueChainEdges", "value_chain_edges") ?? [];
      const valueChainEdges: ValueChainEdge[] = rawEdges.map((e) => {
        const edgeTypeRaw = String(
          pick(e, "edgeType", "edge_type", "relationshipType", "relationship_type") ??
            "COMPLEMENTARY_PRODUCT"
        );
        const edgeType: ValueChainEdgeType =
          edgeTypeRaw in VALUE_CHAIN_EDGE_META
            ? (edgeTypeRaw as ValueChainEdgeType)
            : "COMPLEMENTARY_PRODUCT";
        return {
          targetThemeId: String(pick(e, "targetThemeId", "target_theme_id") ?? ""),
          edgeType,
          strengthTier: pick<string>(e, "strengthTier", "strength_tier"),
          relationshipVerb: String(pick(e, "relationshipVerb", "relationship_verb") ?? ""),
          description: pick<string | null>(e, "description", "explanation") ?? null,
          reverseVerb: pick<string | null>(e, "reverseVerb", "reverse_verb") ?? null,
          reverseDescription:
            pick<string | null>(e, "reverseDescription", "reverse_description", "reverseExplanation") ??
            null,
          roleLabel: pick<string | null>(e, "roleLabel", "role_label") ?? null,
          reverseRoleLabel: pick<string | null>(e, "reverseRoleLabel", "reverse_role_label") ?? null,
          verifiedByFiling: pick<boolean>(e, "verifiedByFiling", "verified_by_filing"),
          citationId: pick<string | null>(e, "citationId", "citation_id") ?? null,
        };
      });

      const rawSensitivities =
        pick<RawRecord[]>(t, "economicSensitivities", "economic_sensitivities") ?? [];
      const economicSensitivities: EconomicSensitivityItem[] = rawSensitivities.map((s, sIdx) => ({
        id: String(pick(s, "id") ?? `sens_${themeId}_${sIdx + 1}`),
        themeId: pick<string | null>(s, "themeId", "theme_id", "targetThemeId", "target_theme_id") ?? null,
        targetThemeId:
          pick<string | null>(s, "targetThemeId", "target_theme_id", "themeId", "theme_id") ?? null,
        label: pick<string>(s, "label", "title"),
        title: pick<string>(s, "title", "label"),
        kind: pick<"MACRO_SCENARIO" | "FINANCIAL_CHARACTERISTIC" | "ECONOMIC_DRIVER">(s, "kind"),
        direction: pick<VisualStoryEffectDirection>(s, "direction"),
        explanation: String(pick(s, "explanation", "detail") ?? ""),
        note: pick<string | null>(s, "note") ?? null,
      }));

      const rawAdjacent = pick<RawRecord[]>(t, "adjacentThemes", "adjacent_themes") ?? [];
      const adjacentThemes: AdjacentThemeItem[] = rawAdjacent.map((adj) => {
        const relRaw = String(
          pick(adj, "relationshipType", "relationship_type", "edgeType", "edge_type") ??
            "COMPLEMENTARY_PRODUCT"
        );
        const relType: ValueChainEdgeType =
          relRaw in VALUE_CHAIN_EDGE_META
            ? (relRaw as ValueChainEdgeType)
            : "COMPLEMENTARY_PRODUCT";
        return {
          targetThemeId: String(pick(adj, "targetThemeId", "target_theme_id") ?? ""),
          relationshipType: relType,
          edgeType: relType,
          label: pick<string>(adj, "label", "relationshipLabel", "relationship_label"),
          relationshipLabel: pick<string>(adj, "relationshipLabel", "relationship_label", "label"),
          explanation: String(pick(adj, "explanation", "description") ?? ""),
        };
      });

      const rawRoleGroups = pick<RawRecord[]>(t, "roleGroups", "role_groups") ?? [];
      const roleGroups: ThemeRoleGroup[] = rawRoleGroups
        .map((rg, rgIdx) => ({
          id: String(pick(rg, "id") ?? `rg_${rgIdx + 1}`),
          label: String(pick(rg, "label") ?? ""),
          description: String(pick(rg, "description") ?? ""),
          order: Number(pick(rg, "order") ?? rgIdx + 1),
        }))
        .sort((a, b) => a.order - b.order);

      const activeMembers = (pick<RawRecord[]>(t, "activeMembers", "active_members") ?? []).map((m) =>
        normalizeMembership(m, companyLookup)
      );
      const exitedOrDivested = (
        pick<RawRecord[]>(t, "exitedOrDivested", "exited_or_divested") ?? []
      ).map((m) => normalizeMembership({ ...m, status: "EXITED_DIVESTED" }, companyLookup));

      const defaultSketch = DEFAULT_THEME_SKETCH_MAP[themeId];
      const fallbackSketch = getFallbackSketchForFamily(familyId, themeKind);
      const oneLineThesis = String(pick(t, "oneLineThesis", "one_line_thesis") ?? "");
      const shortThesis = pick<string | null>(t, "shortThesis", "short_thesis") ?? null;
      const name = String(pick(t, "name") ?? themeId);

      const rawIllustrationMode = pick<string>(t, "illustrationMode", "illustration_mode");
      const illustrationMode: ThemeIllustrationMode =
        themeKind === "MACRO_SCENARIO"
          ? "editorial"
          : rawIllustrationMode === "typography"
            ? "typography"
            : rawIllustrationMode === "editorial"
              ? "editorial"
              : themeKind === "BUSINESS_ACTIVITY"
                ? "editorial"
                : "typography";

      const rawSketch = pick<string | null>(t, "sketchImage", "sketch_image");
      const rawLegacy = pick<string | null>(t, "legacySketchImage", "legacy_sketch_image");
      // Supersede /illustrations/3d/*.webp with certified v4 Technical Editorial Ink plates (§2, #152)
      const resolvedSketchImage =
        illustrationMode === "typography"
          ? null
          : resolveAssetUrl(
              rawSketch && !isBlender3dAsset(rawSketch)
                ? rawSketch
                : defaultSketch?.src
                  ? defaultSketch.src
                  : rawLegacy && !isBlender3dAsset(rawLegacy)
                    ? rawLegacy
                    : fallbackSketch
            );
      const legacySketchImage = resolveAssetUrl(
        rawLegacy && !isBlender3dAsset(rawLegacy)
          ? rawLegacy
          : defaultSketch?.fallbackSrc ?? fallbackSketch
      );

      const primarySuperthemeId =
        pick<SuperthemeId | null>(t, "primarySuperthemeId", "primary_supertheme_id") ??
        themePrimarySup.get(themeId) ??
        null;
      const secondarySuperthemeIds =
        pick<SuperthemeId[]>(t, "secondarySuperthemeIds", "secondary_supertheme_ids") ??
        themeSecondarySups.get(themeId) ??
        [];

      return {
        themeId,
        slug: String(pick(t, "slug") ?? themeId),
        name,
        shortName: pick<string | null>(t, "shortName", "short_name") ?? null,
        familyId,
        themeKind,
        status: pick<"LIVE" | "PENDING" | "REJECTED">(t, "status") ?? "LIVE",
        archetypeId,
        pastelFamilyId,
        polarity,
        primarySuperthemeId,
        secondarySuperthemeIds,
        characteristicGroupId:
          pick<CharacteristicGroupId | null>(t, "characteristicGroupId", "characteristic_group_id") ??
          themeCharGroupMap.get(themeId) ??
          null,
        visualStoryId: pick<string | null>(t, "visualStoryId", "visual_story_id") ?? null,
        assemblyId: pick<string | null>(t, "assemblyId", "assembly_id") ?? null,
        illustrationMode,
        legacySketchImage,
        roleGroups: roleGroups.length > 0 ? roleGroups : undefined,
        economicSensitivities: economicSensitivities.length > 0 ? economicSensitivities : undefined,
        adjacentThemes: adjacentThemes.length > 0 ? adjacentThemes : undefined,
        question: pick<string | null>(t, "question") ?? null,
        oneLineThesis,
        shortThesis: shortThesis || oneLineThesis,
        inclusionRule: pick<string | null>(t, "inclusionRule", "inclusion_rule") ?? null,
        exclusionRule: pick<string | null>(t, "exclusionRule", "exclusion_rule") ?? null,
        evidenceRequired: pick<string | null>(t, "evidenceRequired", "evidence_required") ?? null,
        parentThemeId: pick<string | null>(t, "parentThemeId", "parent_theme_id") ?? null,
        subthemeIds: pick<string[]>(t, "subthemeIds", "subtheme_ids") ?? [],
        relatedThemeIds: pick<string[]>(t, "relatedThemeIds", "related_theme_ids") ?? [],
        searchSynonyms: pick<string[]>(t, "searchSynonyms", "search_synonyms") ?? [],
        workedNarrative: pick<string | null>(t, "workedNarrative", "worked_narrative") ?? null,
        financialRule: pick(t, "financialRule", "financial_rule") ?? null,
        macroDetails: normalizeMacroDetails(pick<RawRecord>(t, "macroDetails", "macro_details")),
        membershipModel: "VARIABLE_EVIDENCE_DRIVEN",
        heroImage: (() => {
          const h = pick<string | null>(t, "heroImage", "hero_image");
          return h ? resolveAssetUrl(h) : null;
        })(),
        heroAlt: pick<string | null>(t, "heroAlt", "hero_alt") ?? null,
        sketchImage: resolvedSketchImage,
        sketchAlt:
          pick<string | null>(t, "sketchAlt", "sketch_alt") ??
          defaultSketch?.alt ??
          `Technical editorial illustration for ${name}`,
        activeMembers,
        exitedOrDivested,
        valueChainEdges,
        hypothesisTags: pick(t, "hypothesisTags", "hypothesis_tags") ?? [],
        disambiguationNotes: pick<string[]>(t, "disambiguationNotes", "disambiguation_notes"),
        isLaunchTheme: Boolean(
          pick(t, "isLaunchTheme", "is_launch_theme") ?? activeMembers.length > 0
        ),
        featuredOrder: pick<number>(t, "featuredOrder", "featured_order", "order") ?? idx + 1,
      };
    });

  // Backfill any company encountered in theme memberships
  const enrichedCompanies = [...companies];
  for (const theme of themes) {
    for (const member of [...theme.activeMembers, ...theme.exitedOrDivested]) {
      let existing = companyLookup.get(member.nseSymbol);
      if (!existing) {
        existing = {
          companyId: member.companyId ?? (member.isin ? `co_${member.isin}` : undefined),
          isin: member.isin,
          nseSymbol: member.nseSymbol,
          companyName: member.companyName,
          legalName: member.companyName,
          niftySubindex: member.niftySubindex ?? "NIFTY_500",
          capTier: member.capTier ?? deriveCapTier(member.niftySubindex),
          series: "EQ",
          legacyNseIndustry: "NIFTY 500",
          coverageStatus: member.status === "ACTIVE" ? "ACTIVE" : "PENDING_RESEARCH",
          membershipStatus: "ACTIVE",
          financialCharacteristics: member.financialCharacteristics ?? [],
          activeThemeIds: member.status === "ACTIVE" ? [theme.themeId] : [],
          exitedThemeIds: member.status === "EXITED_DIVESTED" ? [theme.themeId] : [],
        };
        companyLookup.set(existing.nseSymbol, existing);
        if (existing.isin) companyLookup.set(existing.isin, existing);
        if (existing.companyId) companyLookup.set(existing.companyId, existing);
        enrichedCompanies.push(existing);
      }
    }
  }

  // Merge all official NIFTY 500 roster issuers so EVERY constituent is immediately navigable
  if (roster && Array.isArray(roster.issuers)) {
    for (const issuer of roster.issuers) {
      const sym = issuer.nseSymbol.toUpperCase();
      const existing =
        companyLookup.get(sym) ||
        (issuer.isin ? companyLookup.get(issuer.isin.toUpperCase()) : undefined);
      if (existing) {
        const idx = enrichedCompanies.indexOf(existing);
        if (idx >= 0) {
          const updated: CompanyProfile = {
            ...existing,
            companyId: existing.companyId || issuer.companyId,
            isin: issuer.isin || existing.isin,
            series: issuer.series || existing.series || "EQ",
            aliases: existing.aliases?.length ? existing.aliases : issuer.aliases ?? [],
            historicalNames: existing.historicalNames?.length
              ? existing.historicalNames
              : issuer.historicalNames ?? [],
          };
          enrichedCompanies[idx] = updated;
          companyLookup.set(sym, updated);
          if (updated.isin) companyLookup.set(updated.isin.toUpperCase(), updated);
          if (updated.companyId) companyLookup.set(updated.companyId, updated);
        }
      } else {
        const synthesized: CompanyProfile = {
          companyId: issuer.companyId,
          isin: issuer.isin,
          nseSymbol: sym,
          companyName: issuer.displayName || issuer.registeredName,
          legalName: issuer.registeredName,
          niftySubindex: "NIFTY_500",
          capTier: "MID",
          series: issuer.series || "EQ",
          legacyNseIndustry: issuer.nseIndustry || "NIFTY 500",
          coverageStatus: "PENDING_RESEARCH",
          membershipStatus: issuer.membershipStatus || "ACTIVE",
          whatItDoes: issuer.businessEssence ?? null,
          businessEssence: issuer.businessEssence,
          aliases: issuer.aliases ?? [],
          historicalNames: issuer.historicalNames ?? [],
          financialCharacteristics: [],
          activeThemeIds: [],
          exitedThemeIds: [],
        };
        companyLookup.set(sym, synthesized);
        if (synthesized.isin) companyLookup.set(synthesized.isin.toUpperCase(), synthesized);
        if (synthesized.companyId) companyLookup.set(synthesized.companyId, synthesized);
        enrichedCompanies.push(synthesized);
      }
    }
  }

  const rawConnections =
    pick<RawRecord[]>(raw, "crossSectorConnections", "cross_sector_connections") ?? [];
  const crossSectorConnections: CrossSectorConnection[] = rawConnections.map((conn, idx) => {
    const nseSymbol = String(pick(conn, "nseSymbol", "nse_symbol") ?? "").toUpperCase();
    const company = companyLookup.get(nseSymbol);
    const rawCit = pick<RawRecord | null>(conn, "citation");
    return {
      id: String(pick(conn, "id", "connectionId", "connection_id") ?? `conn_${idx}`),
      isin: String(pick(conn, "isin") ?? company?.isin ?? ""),
      nseSymbol,
      companyName: String(pick(conn, "companyName", "company_name") ?? company?.companyName ?? nseSymbol),
      legacyNseIndustry: String(
        pick(conn, "legacyNseIndustry", "legacy_nse_industry") ?? company?.legacyNseIndustry ?? "NIFTY 500"
      ),
      eyebrow: String(pick(conn, "eyebrow") ?? "Across industries"),
      bridgeNote: String(pick(conn, "bridgeNote", "bridge_note", "summary") ?? ""),
      originThemeId: String(pick(conn, "originThemeId", "origin_theme_id") ?? "thm_robotics"),
      targetThemeIds: pick<string[]>(conn, "targetThemeIds", "target_theme_ids") ?? [],
      highlightSummary: pick<string>(conn, "highlightSummary", "highlight_summary"),
      citation: rawCit ? normalizeCitation(rawCit) : null,
      axisSummary: (pick<RawRecord[]>(conn, "axisSummary", "axis_summary") ?? []).map((item) => ({
        themeId: String(pick(item, "themeId", "theme_id") ?? ""),
        themeName: String(pick(item, "themeName", "theme_name") ?? ""),
        classification: normalizeClassification(pick<RawRecord>(item, "classification")),
      })),
    };
  });

  const rawJux = pick<RawRecord[]>(raw, "homeJuxtapositions", "home_juxtapositions");
  const homeJuxtapositions: readonly HomeJuxtaposition[] = rawJux?.length
    ? rawJux.map((j, idx) => {
        const nseSymbol = String(pick(j, "nseSymbol", "nse_symbol") ?? "").toUpperCase();
        const company = companyLookup.get(nseSymbol);
        return {
          id: String(pick(j, "id") ?? `jux_${idx}`),
          nseSymbol,
          companyName: String(pick(j, "companyName", "company_name") ?? company?.companyName ?? nseSymbol),
          isin: pick<string>(j, "isin") ?? company?.isin,
          conventionalLabel: String(
            pick(j, "conventionalLabel", "conventional_label", "legacyNseIndustry") ??
              company?.legacyNseIndustry ??
              "NIFTY 500"
          ),
          realEconomyLine: String(pick(j, "realEconomyLine", "real_economy_line", "summary") ?? ""),
          themeId: String(pick(j, "themeId", "theme_id") ?? "thm_robotics"),
          themeName: pick<string>(j, "themeName", "theme_name"),
          secondaryThemeId: pick<string>(j, "secondaryThemeId", "secondary_theme_id"),
          secondaryThemeName: pick<string>(j, "secondaryThemeName", "secondary_theme_name"),
        };
      })
    : DEFAULT_HOME_JUXTAPOSITIONS;

  const rawJourneys = pick<RawRecord[]>(raw, "moneyFlowJourneys", "money_flow_journeys") ?? [];
  const moneyFlowJourneys: MoneyFlowJourney[] = rawJourneys.map((j, idx) => ({
    journeyId: String(pick(j, "journeyId", "journey_id", "id") ?? `journey_${idx}`),
    title: String(pick(j, "title") ?? ""),
    question: pick<string>(j, "question"),
    summary: String(pick(j, "summary") ?? ""),
    caveat: pick<string>(j, "caveat"),
    steps: (pick<RawRecord[]>(j, "steps") ?? []).map((s, sIdx) => ({
      stepNumber: Number(pick(s, "stepNumber", "step_number") ?? sIdx + 1),
      stage: String(pick(s, "stage") ?? ""),
      payer: pick<string>(s, "payer"),
      recipient: pick<string>(s, "recipient"),
      feeUnit: pick<string>(s, "feeUnit", "fee_unit"),
      timing: pick<string>(s, "timing"),
      risk: pick<string>(s, "risk"),
      isOptionalOrParallel: Boolean(pick(s, "isOptionalOrParallel", "is_optional_or_parallel")),
      linkedThemeId: pick<string>(s, "linkedThemeId", "linked_theme_id"),
      exampleNifty500Symbols: pick<string[]>(s, "exampleNifty500Symbols", "example_nifty500_symbols"),
      description: pick<string>(s, "description"),
    })),
  }));

  // Normalize Visual Stories (§8) + seamlessly backfill any legacy MoneyFlowJourney
  const rawVisualStories = pick<RawRecord[]>(raw, "visualStories", "visual_stories") ?? [];
  const visualStories: VisualStorySpec[] = rawVisualStories.map(normalizeVisualStory);
  const coveredJourneyIds = new Set(
    visualStories.map((s) => s.journeyId).filter((id): id is string => Boolean(id))
  );
  for (const journey of moneyFlowJourneys) {
    if (!coveredJourneyIds.has(journey.journeyId)) {
      visualStories.push(convertJourneyToVisualStory(journey));
    }
  }

  // Normalize Interactive CAD + Hotspot-Diagram Assemblies (merge 4 new default hotspot domains if snapshot lacks them)
  const rawAssemblies = pick<RawRecord[]>(raw, "interactiveAssemblies", "interactive_assemblies");
  const normalizedSnapshotAssemblies: InteractiveAssemblySpec[] = rawAssemblies?.length
    ? rawAssemblies.map(normalizeInteractiveAssembly)
    : [];
  const presentAssemblyIds = new Set(normalizedSnapshotAssemblies.map((a) => a.assemblyId));
  const presentAssemblyThemeIds = new Set(normalizedSnapshotAssemblies.map((a) => a.themeId));
  const fallbackAdditions: InteractiveAssemblySpec[] = DEFAULT_INTERACTIVE_ASSEMBLIES.filter(
    (a) => !presentAssemblyIds.has(a.assemblyId) && !presentAssemblyThemeIds.has(a.themeId)
  ).map((a) => ({
    ...a,
    overviewImage: resolveAssetUrl(a.overviewImage),
    explodedImage: a.explodedImage ? resolveAssetUrl(a.explodedImage) : a.explodedImage,
    parts: a.parts.map((p) => ({
      ...p,
      highlightImage: resolveAssetUrl(p.highlightImage),
    })),
  }));
  const interactiveAssemblies: InteractiveAssemblySpec[] = [
    ...normalizedSnapshotAssemblies,
    ...fallbackAdditions,
  ];

  const rawCollectionIllus = pick<RawRecord>(raw, "collectionIllustrations", "collection_illustrations");
  const rawCharIllus = pick<string>(rawCollectionIllus, "characteristics");
  const rawScenIllus = pick<string>(rawCollectionIllus, "scenarios");
  const collectionIllustrations: CollectionIllustrations = {
    characteristics: resolveAssetUrl(
      rawCharIllus && !isBlender3dAsset(rawCharIllus)
        ? rawCharIllus
        : COLLECTION_SKETCH_MAP.characteristics.src
    ),
    scenarios: resolveAssetUrl(
      rawScenIllus && !isBlender3dAsset(rawScenIllus)
        ? rawScenIllus
        : COLLECTION_SKETCH_MAP.scenarios.src
    ),
  };

  const curatedHomepageThemeIds =
    pick<string[]>(raw, "curatedHomepageThemeIds", "curated_homepage_theme_ids") ??
    themes.slice(0, 7).map((t) => t.themeId);

  const rawPrompts = pick<RawRecord[]>(raw, "curatedDiscoveryPrompts", "curated_discovery_prompts") ?? [];
  const curatedDiscoveryPrompts: DiscoveryPrompt[] = rawPrompts.map((p, idx) => ({
    promptId: String(pick(p, "promptId", "prompt_id", "id") ?? `prompt_${idx}`),
    question: String(pick(p, "question") ?? ""),
    subtitle: pick<string>(p, "subtitle"),
    targetThemeIds: pick<string[]>(p, "targetThemeIds", "target_theme_ids") ?? [],
    journeyId: pick<string>(p, "journeyId", "journey_id"),
    searchQuery: pick<string>(p, "searchQuery", "search_query"),
  }));

  const deprecatedThemeRedirects: Record<string, string> = {
    thm_grid_transformers: "thm_transformer_grid_bottlenecks",
    thm_datacentre_power: "thm_datacentre_cooling_power",
    thm_rare_earth_motors: "thm_rare_earth_critical_derisking",
    ...(pick<Record<string, string>>(raw, "deprecatedThemeRedirects", "deprecated_theme_redirects") ??
      {}),
  };

  const rawOutside =
    pick<RawRecord[]>(raw, "knownOutsideUniverse", "known_outside_universe") ??
    (roster?.knownOutsideUniverse as RawRecord[] | undefined) ??
    [];
  const knownOutsideUniverse: KnownOutsideIssuer[] = rawOutside.map((o) => ({
    nseSymbol: String(pick(o, "nseSymbol", "nse_symbol") ?? "").toUpperCase(),
    isin: pick<string>(o, "isin"),
    registeredName: String(pick(o, "registeredName", "registered_name") ?? ""),
    displayName: String(pick(o, "displayName", "display_name", "registeredName") ?? ""),
    aliases: pick<string[]>(o, "aliases") ?? [],
    note: pick<string>(o, "note"),
    checkedAgainstSnapshotDate: pick<string>(
      o,
      "checkedAgainstSnapshotDate",
      "checked_against_snapshot_date"
    ),
  }));

  const rawRosterMeta = pick<RawRecord>(raw, "rosterMeta", "roster_meta");
  const rosterMeta: RosterMeta | null = rawRosterMeta
    ? {
        indexName: String(pick(rawRosterMeta, "indexName", "index_name") ?? "NIFTY 500"),
        effectiveDate: String(
          pick(rawRosterMeta, "effectiveDate", "effective_date") ?? roster?.effectiveDate ?? "2026-12-23"
        ),
        sourceUrl: pick<string>(rawRosterMeta, "sourceUrl", "source_url") ?? roster?.sourceUrl,
        contentSha256:
          pick<string>(rawRosterMeta, "contentSha256", "content_sha256") ?? roster?.contentSha256,
        freshnessStatus:
          pick<string>(rawRosterMeta, "freshnessStatus", "freshness_status") ??
          roster?.freshnessStatus,
        totalIssuers: Number(
          pick(rawRosterMeta, "totalIssuers", "total_issuers") ?? roster?.issuers.length ?? 500
        ),
        bySeries: pick<Record<string, number>>(rawRosterMeta, "bySeries", "by_series"),
      }
    : roster
      ? {
          indexName: roster.indexName || "NIFTY 500",
          effectiveDate: roster.effectiveDate,
          sourceUrl: roster.sourceUrl,
          contentSha256: roster.contentSha256,
          freshnessStatus: roster.freshnessStatus,
          totalIssuers: roster.issuers.length,
        }
      : null;

  const rawCatalog = pick<RawRecord>(
    raw,
    "financialCharacteristicsCatalog",
    "financial_characteristics_catalog"
  );

  const rawInquiries = pick<RawRecord[]>(raw, "curatedInquiries", "curated_inquiries");
  const curatedInquiries: readonly CuratedInquiry[] = rawInquiries?.length
    ? rawInquiries.map((q, idx) => ({
        id: String(pick(q, "id") ?? `inq_${idx}`),
        question: String(pick(q, "question") ?? ""),
        subtitle: pick<string>(q, "subtitle"),
        themeId: pick<string>(q, "themeId", "theme_id"),
        searchQuery: pick<string>(q, "searchQuery", "search_query"),
        lenses: pick<string[]>(q, "lenses"),
        journeyId: pick<string>(q, "journeyId", "journey_id"),
      }))
    : DEFAULT_CURATED_INQUIRIES;

  return {
    schemaVersion: String(pick(raw, "schemaVersion", "schema_version") ?? "4.0.0"),
    redesignVersion: String(pick(raw, "redesignVersion", "redesign_version") ?? "2.0.0"),
    universe: String(pick(raw, "universe") ?? "NIFTY_500_INDIA"),
    asOfDate: String(pick(raw, "asOfDate", "as_of_date") ?? "2026-12-24"),
    generatedAtIso: pick<string>(raw, "generatedAtIso", "generated_at_iso"),
    rosterMeta,
    superthemes,
    visualStories,
    interactiveAssemblies,
    characteristicGroups,
    collectionIllustrations,
    archetypes,
    families,
    themes,
    companies: enrichedCompanies,
    crossSectorConnections,
    homeJuxtapositions,
    moneyFlowJourneys,
    curatedHomepageThemeIds,
    curatedDiscoveryPrompts,
    curatedInquiries,
    deprecatedThemeRedirects,
    knownOutsideUniverse,
    financialCharacteristicsCatalog: {
      ...DEFAULT_FINANCIAL_DNA_CATALOG,
      ...(rawCatalog as Record<string, FinancialCharacteristicDef> | undefined),
    },
  };
}

function normalizeQuotesSnapshot(raw: RawRecord): QuotesSnapshot {
  const quotesBySymbol: Record<string, SecondaryEodQuote> = {};
  const quotesByIsin: Record<string, SecondaryEodQuote> = {};

  const ingestQuote = (q: RawRecord, fallbackSymbol?: string) => {
    const symbol = String(pick(q, "symbol", "nseSymbol", "nse_symbol") ?? fallbackSymbol ?? "").toUpperCase();
    const closeInr = Number(pick(q, "closeInr", "close_inr", "close"));
    if (!symbol || !Number.isFinite(closeInr)) return;

    const prevRaw = pick<number | null>(q, "prevCloseInr", "prev_close_inr", "prevClose");
    const deltaRaw = pick<number | null>(q, "dayChangePct", "day_change_pct", "changePct");
    const isin = pick<string | null>(q, "isin") ?? null;

    const quote: SecondaryEodQuote = {
      isin,
      symbol,
      closeInr,
      prevCloseInr: typeof prevRaw === "number" ? prevRaw : null,
      dayChangePct: typeof deltaRaw === "number" ? deltaRaw : null,
      tradeDate: String(pick(q, "tradeDate", "trade_date") ?? pick(raw, "tradeDate", "trade_date") ?? ""),
      sourceName: String(
        pick(q, "sourceName", "source_name") ??
          pick(raw, "source", "sourceName") ??
          "NSE India End-of-Day Quotes (Personal Non-Commercial Use)"
      ),
      commercialPermitted: Boolean(pick(q, "commercialPermitted", "commercial_permitted") ?? false),
      pricesAdjusted: Boolean(pick(q, "pricesAdjusted", "prices_adjusted") ?? false),
      corporateActionNotice: pick(q, "corporateActionNotice", "corporate_action_notice") ?? null,
      fetchedAtIso: pick<string>(q, "fetchedAtIso", "fetched_at_iso"),
    };

    quotesBySymbol[symbol] = quote;
    if (isin) quotesByIsin[isin] = quote;
  };

  const mapObj = pick<Record<string, RawRecord>>(raw, "quotesBySymbol", "quotes_by_symbol");
  if (mapObj && typeof mapObj === "object" && !Array.isArray(mapObj)) {
    for (const [sym, q] of Object.entries(mapObj)) {
      ingestQuote(q, sym);
    }
  }

  const listObj = pick<RawRecord[]>(raw, "quotes");
  if (Array.isArray(listObj)) {
    for (const q of listObj) {
      ingestQuote(q);
    }
  } else if (listObj && typeof listObj === "object") {
    for (const [sym, q] of Object.entries(listObj as Record<string, RawRecord>)) {
      ingestQuote(q, sym);
    }
  }

  const providerMeta = pick<RawRecord>(raw, "providerMetadata", "provider_metadata") ?? {};
  return {
    generatedAtIso: String(
      pick(raw, "generatedAtIso", "generated_at_iso") ?? new Date().toISOString()
    ),
    tradeDate: pick<string | null>(raw, "tradeDate", "trade_date") ?? null,
    source: String(
      pick(raw, "source", "displayName") ??
        pick(providerMeta, "displayName") ??
        "NSE India End-of-Day Quotes (Personal Non-Commercial Use)"
    ),
    providerId: String(
      pick(raw, "providerId", "provider_id") ?? pick(providerMeta, "id") ?? "nse-mcp"
    ),
    licenseScope: String(
      pick(raw, "licenseScope", "license_scope") ??
        pick(providerMeta, "licenseScope") ??
        "PERSONAL_NON_COMMERCIAL"
    ),
    commercialPermitted: Boolean(
      pick(raw, "commercialPermitted", "commercial_permitted") ??
        pick(providerMeta, "commercialPermitted") ??
        false
    ),
    attributionText: String(
      pick(raw, "attributionText", "attribution_text") ??
        pick(providerMeta, "attributionText") ??
        "Delayed end-of-day prices via NSE India (personal educational use)."
    ),
    quotesBySymbol,
    quotesByIsin,
  };
}

function normalizeMarketIndexSnapshot(raw: RawRecord): MarketIndexSnapshot | null {
  const value = Number(pick(raw, "value", "last", "close"));
  if (!Number.isFinite(value) || value <= 0) return null;

  const previousCloseRaw = Number(pick(raw, "previousClose", "previous_close", "prevClose"));
  const previousClose = Number.isFinite(previousCloseRaw) ? previousCloseRaw : value;
  const changeRaw = Number(pick(raw, "change", "dayChange", "day_change"));
  const change = Number.isFinite(changeRaw) ? changeRaw : Number((value - previousClose).toFixed(2));
  const changePctRaw = Number(pick(raw, "changePct", "change_pct", "pChange"));
  const changePct = Number.isFinite(changePctRaw)
    ? changePctRaw
    : previousClose > 0
      ? Number(((change / previousClose) * 100).toFixed(2))
      : 0;

  const rawDataKind = String(pick(raw, "dataKind", "data_kind") ?? "EOD");
  const dataKind: MarketIndexDataKind =
    rawDataKind === "DELAYED_INTRADAY" || rawDataKind === "PREVIOUS_CLOSE"
      ? rawDataKind
      : "EOD";

  const rawSparkline = pick<RawRecord[]>(raw, "sparkline");
  const sparkline: MarketIndexSparklinePoint[] | undefined = Array.isArray(rawSparkline)
    ? rawSparkline
        .map((pt) => {
          const v = Number(pick(pt, "value", "close"));
          if (!Number.isFinite(v)) return null;
          return {
            label: String(pick(pt, "label", "date") ?? ""),
            value: v,
            date: pick<string>(pt, "date"),
          };
        })
        .filter((p): p is NonNullable<typeof p> => p !== null)
    : undefined;

  return {
    symbol: String(pick(raw, "symbol") ?? "NIFTY 50"),
    value,
    change,
    changePct,
    previousClose,
    asOfDate: String(pick(raw, "asOfDate", "as_of_date", "tradeDate") ?? ""),
    asOfTime: String(pick(raw, "asOfTime", "as_of_time") ?? "15:30 IST"),
    dataKind,
    marketStatus: String(pick(raw, "marketStatus", "market_status") ?? "Market closed · EOD"),
    source: String(pick(raw, "source") ?? "NSE India"),
    sourceUrl: String(pick(raw, "sourceUrl", "source_url") ?? "https://www.nseindia.com"),
    disclaimer: String(
      pick(raw, "disclaimer") ?? "End-of-day index snapshot for personal educational use."
    ),
    sparkline: sparkline && sparkline.length > 0 ? sparkline : undefined,
    sparklineCaption: pick<string>(raw, "sparklineCaption", "sparkline_caption"),
    open: pick<number | null>(raw, "open") ?? null,
    high: pick<number | null>(raw, "high") ?? null,
    low: pick<number | null>(raw, "low") ?? null,
    generatedAtIso: pick<string>(raw, "generatedAtIso", "generated_at_iso"),
    licenseScope: pick<string>(raw, "licenseScope", "license_scope"),
    commercialPermitted: pick<boolean>(raw, "commercialPermitted", "commercial_permitted"),
    aiTrainingPermitted: pick<boolean>(raw, "aiTrainingPermitted", "ai_training_permitted"),
  };
}

function normalizeLogoManifest(raw: RawRecord): LogoManifest | null {
  const logosRaw = pick<Record<string, RawRecord>>(raw, "logos");
  if (!logosRaw || typeof logosRaw !== "object") return null;

  const logos: Record<string, LogoEntry> = {};
  for (const [sym, entry] of Object.entries(logosRaw)) {
    if (!entry || typeof entry.path !== "string") continue;
    logos[sym.toUpperCase()] = {
      path: resolveAssetUrl(entry.path),
      bytes: Number(entry.bytes ?? 0),
    };
  }

  return {
    schemaVersion: pick<string>(raw, "schemaVersion"),
    generatedAtIso: pick<string>(raw, "generatedAtIso"),
    rosterEffectiveDate: pick<string | null>(raw, "rosterEffectiveDate") ?? null,
    totalUniverse: Number(pick(raw, "totalUniverse") ?? 500),
    matchedCount: Number(pick(raw, "matchedCount") ?? Object.keys(logos).length),
    missingCount: Number(pick(raw, "missingCount") ?? 0),
    missingSymbols: pick<string[]>(raw, "missingSymbols") ?? [],
    logos,
  };
}

// ---------------------------------------------------------------------------
// 5. URL Hash Routing Helpers (All 7 Legacy Routes + 3 V2 Routes)
// ---------------------------------------------------------------------------

const VALID_CHAR_GROUPS = new Set<CharacteristicGroupId>([
  "how_companies_earn",
  "how_companies_collect_cash",
  "how_companies_are_financed",
  "global_market_interaction",
]);

export function parseHashToRoute(hashString: string): RouteState {
  const cleaned = hashString.replace(/^#/, "") || "/";
  const [pathname, searchStr = ""] = cleaned.split("?");
  const params = new URLSearchParams(searchStr);
  const segments = pathname.split("/").filter(Boolean);

  if (segments[0] === "supertheme" && segments[1]) {
    return {
      view: "supertheme",
      superthemeId: decodeURIComponent(segments[1]),
      branchId: params.get("branch") || undefined,
      focusPartId: params.get("part") || undefined,
    };
  }
  if (segments[0] === "characteristics") {
    const rawGroup = segments[1] ? decodeURIComponent(segments[1]) : params.get("group");
    const groupId =
      rawGroup && VALID_CHAR_GROUPS.has(rawGroup as CharacteristicGroupId)
        ? (rawGroup as CharacteristicGroupId)
        : undefined;
    return { view: "characteristics", groupId };
  }
  if (segments[0] === "scenarios") {
    return {
      view: "scenarios",
      scenarioId: segments[1] ? decodeURIComponent(segments[1]) : params.get("id") || undefined,
    };
  }
  if (segments[0] === "themes") {
    const rawKind = params.get("kind");
    const kindFilter: ThemeKind | "ALL" =
      rawKind === "BUSINESS_ACTIVITY" ||
      rawKind === "FINANCIAL_CHARACTERISTIC" ||
      rawKind === "MACRO_SCENARIO"
        ? rawKind
        : "ALL";
    return {
      view: "directory",
      familyId: segments[1] ? decodeURIComponent(segments[1]) : undefined,
      kindFilter,
    };
  }
  if (segments[0] === "theme" && segments[1]) {
    const rawDir = params.get("dir");
    const scenarioDirection: ScenarioDirectionKey | undefined =
      rawDir === "rises" || rawDir === "falls" ? rawDir : undefined;
    return {
      view: "theme",
      themeId: decodeURIComponent(segments[1]),
      expandSymbol: params.get("expand")?.toUpperCase() || undefined,
      fromThemeId: params.get("from") || undefined,
      focusPartId: params.get("part") || undefined,
      focusStageId: params.get("stage") || undefined,
      scenarioDirection,
    };
  }
  if (segments[0] === "chain" && segments[1]) {
    return {
      view: "value-chain",
      themeId: decodeURIComponent(segments[1]),
    };
  }
  if (segments[0] === "search") {
    const lensesRaw = params.get("lenses");
    return {
      view: "search",
      query: params.get("q") || undefined,
      lenses: lensesRaw ? lensesRaw.split(",").filter(Boolean) : undefined,
    };
  }
  if (segments[0] === "trails") {
    return { view: "trails" };
  }
  if (segments[0] === "company" && segments[1]) {
    const rawDir = params.get("dir");
    const fromScenarioDir: ScenarioDirectionKey | undefined =
      rawDir === "rises" || rawDir === "falls" ? rawDir : undefined;
    const rawOrigin = params.get("origin") as NavigationOrigin | null;
    const validOrigins = new Set<NavigationOrigin>([
      "search",
      "theme",
      "supertheme",
      "scenarios",
      "characteristics",
      "directory",
      "trails",
      "home",
    ]);
    const fromOrigin: NavigationOrigin | undefined =
      rawOrigin && validOrigins.has(rawOrigin) ? rawOrigin : undefined;
    return {
      view: "company",
      symbol: decodeURIComponent(segments[1]).toUpperCase(),
      fromOrigin,
      fromLabel: params.get("fromLabel") || undefined,
      fromSearchQuery: params.get("q") || undefined,
      fromThemeId: params.get("from") || undefined,
      fromPartId: params.get("part") || undefined,
      fromStageId: params.get("stage") || undefined,
      fromScenarioDir,
      fromExpandedSymbol: params.get("exp")?.toUpperCase() || undefined,
    };
  }

  const arch = params.get("archetype") as ThemeArchetypeId | "ALL" | null;
  return {
    view: "home",
    archetypeFilter: arch || "ALL",
  };
}

export function serializeRouteToHash(route: RouteState): string {
  switch (route.view) {
    case "home":
      if (route.archetypeFilter && route.archetypeFilter !== "ALL") {
        return `#/?archetype=${encodeURIComponent(route.archetypeFilter)}`;
      }
      return "#/";
    case "supertheme": {
      const p = new URLSearchParams();
      if (route.branchId) p.set("branch", route.branchId);
      if (route.focusPartId) p.set("part", route.focusPartId);
      const q = p.toString();
      return `#/supertheme/${encodeURIComponent(route.superthemeId)}${q ? `?${q}` : ""}`;
    }
    case "characteristics":
      return route.groupId
        ? `#/characteristics/${encodeURIComponent(route.groupId)}`
        : "#/characteristics";
    case "scenarios":
      return route.scenarioId
        ? `#/scenarios/${encodeURIComponent(route.scenarioId)}`
        : "#/scenarios";
    case "directory": {
      const base = route.familyId ? `#/themes/${encodeURIComponent(route.familyId)}` : "#/themes";
      if (route.kindFilter && route.kindFilter !== "ALL") {
        return `${base}?kind=${encodeURIComponent(route.kindFilter)}`;
      }
      return base;
    }
    case "theme": {
      const p = new URLSearchParams();
      if (route.expandSymbol) p.set("expand", route.expandSymbol);
      if (route.fromThemeId) p.set("from", route.fromThemeId);
      if (route.focusPartId) p.set("part", route.focusPartId);
      if (route.focusStageId) p.set("stage", route.focusStageId);
      if (route.scenarioDirection) p.set("dir", route.scenarioDirection);
      const q = p.toString();
      return `#/theme/${encodeURIComponent(route.themeId)}${q ? `?${q}` : ""}`;
    }
    case "value-chain":
      return `#/chain/${encodeURIComponent(route.themeId)}`;
    case "search": {
      const p = new URLSearchParams();
      if (route.query) p.set("q", route.query);
      if (route.lenses && route.lenses.length > 0) p.set("lenses", route.lenses.join(","));
      const q = p.toString();
      return `#/search${q ? `?${q}` : ""}`;
    }
    case "trails":
      return "#/trails";
    case "company": {
      const p = new URLSearchParams();
      if (route.fromOrigin) p.set("origin", route.fromOrigin);
      if (route.fromLabel) p.set("fromLabel", route.fromLabel);
      if (route.fromSearchQuery) p.set("q", route.fromSearchQuery);
      if (route.fromThemeId) p.set("from", route.fromThemeId);
      if (route.fromPartId) p.set("part", route.fromPartId);
      if (route.fromStageId) p.set("stage", route.fromStageId);
      if (route.fromScenarioDir) p.set("dir", route.fromScenarioDir);
      if (route.fromExpandedSymbol) p.set("exp", route.fromExpandedSymbol);
      const q = p.toString();
      return `#/company/${encodeURIComponent(route.symbol)}${q ? `?${q}` : ""}`;
    }
  }
}

export function getPrimaryTabForRoute(route: RouteState): PrimaryTab {
  if (route.view === "search") return "search";
  if (route.view === "trails") return "trails";
  return "atlas";
}

// ---------------------------------------------------------------------------
// 6. LocalStorage Persistence Helpers & Frozen Empty Sentinels (§12)
// ---------------------------------------------------------------------------

const STORAGE_KEYS = {
  trail: "lattice:v1:trail",
  notes: "lattice:v1:notes",
  savedTrails: "lattice:v1:savedTrails",
  bookmarkedThemes: "lattice:v1:bookmarkedThemes",
} as const;

const EMPTY_THEMES: readonly ThemeCard[] = Object.freeze([]);
const EMPTY_SUPERTHEMES: readonly SuperthemeDefinition[] = Object.freeze([]);
const EMPTY_ROLE_GROUPS: readonly ResolvedThemeRoleGroup[] = Object.freeze([]);
const EMPTY_CONNECTIONS: readonly ResolvedThemeConnection[] = Object.freeze([]);
const EMPTY_VISUAL_STORIES: readonly VisualStorySpec[] = Object.freeze([]);
const EMPTY_ASSEMBLIES: readonly InteractiveAssemblySpec[] = Object.freeze([]);
const DEFAULT_SUPPLY_CHAIN_FOOTNOTE =
  "Illustrative industry roles. A named supply contract requires separate evidence.";
const EMPTY_SUPPLY_CHAIN_GRAPH: SupplyChainGraph = Object.freeze({
  upstream: Object.freeze([]) as readonly SupplyChainNodeLink[],
  downstream: Object.freeze([]) as readonly SupplyChainNodeLink[],
  economicSensitivities: Object.freeze([]) as readonly EconomicSensitivityEntry[],
  adjacentThemes: Object.freeze([]) as readonly AdjacentThemeLink[],
  illustrativeFootnote: DEFAULT_SUPPLY_CHAIN_FOOTNOTE,
});
const EMPTY_CONSOLIDATED_SOURCES: readonly ConsolidatedSourceDocument[] = Object.freeze([]);
const EMPTY_SENSITIVITY_LINKS: readonly ThemeEconomicSensitivityLink[] = Object.freeze([]);
const EMPTY_COMPANY_SENSITIVITIES: readonly CompanyEconomicSensitivity[] = Object.freeze([]);
const EMPTY_THEME_COUNT_SUMMARY: ThemeCompanyCountSummary = Object.freeze({
  directCount: 0,
  networkCount: 0,
  subthemeCount: 0,
  headerLabel: "0 companies",
  companiesSectionLabel: "0 companies",
});
const EMPTY_MEMBERSHIPS: CompanyMembershipsResult = Object.freeze({
  active: Object.freeze([]) as readonly CompanyMembershipEntry[],
  exited: Object.freeze([]) as readonly CompanyMembershipEntry[],
});

interface HistoryFrame extends ReturnContext {
  readonly focusPartId?: string;
  readonly focusStageId?: string;
}

interface ViewMemoryEntry {
  readonly partId: string | null;
  readonly stageId: string | null;
  readonly scenarioDirection?: ScenarioDirectionKey | null;
  readonly selectedCompanySymbol?: string | null;
  readonly expandedCompanySymbol?: string | null;
  readonly searchQuery?: string;
  readonly filters?: readonly string[];
  readonly scrollY: number;
}

function getRouteMemoryKey(r: RouteState): string | null {
  if (r.view === "theme") return `theme:${r.themeId}`;
  if (r.view === "supertheme") return `supertheme:${r.superthemeId}`;
  if (r.view === "search") return `search:${r.query ?? ""}::${(r.lenses ?? []).join(",")}`;
  if (r.view === "scenarios") return `scenarios:${r.scenarioId ?? "all"}`;
  if (r.view === "characteristics") return `characteristics:${r.groupId ?? "all"}`;
  if (r.view === "directory") return `directory:${r.familyId ?? "all"}::${r.kindFilter ?? "ALL"}`;
  if (r.view === "home") return `home:${r.archetypeFilter ?? "ALL"}`;
  return null;
}

function restoreWindowScroll(targetY: number): void {
  if (typeof window === "undefined") return;
  const clamped = Math.max(0, Math.round(targetY));
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.scrollTo({ top: clamped, behavior: "instant" as ScrollBehavior });
    });
  });
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode restrictions gracefully
  }
}

// ---------------------------------------------------------------------------
// 7. React Context Provider & Hook
// ---------------------------------------------------------------------------

const LatticeContext = createContext<LatticeAppContextValue | null>(null);

function runWithViewTransition(update: () => void): void {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => unknown;
  };
  if (!prefersReduced && typeof doc.startViewTransition === "function") {
    doc.startViewTransition(() => {
      update();
    });
  } else {
    update();
  }
}

async function loadOfficialRoster(): Promise<Nifty500RosterSnapshot | null> {
  try {
    const res = await fetch(resolveAssetUrl("/data/nifty500-roster.json"), { cache: "no-cache" });
    if (res.ok) {
      const parsed = (await res.json()) as Nifty500RosterSnapshot;
      if (parsed && Array.isArray(parsed.issuers) && parsed.issuers.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall through cleanly to bundled official roster snapshot
  }

  try {
    const mod = await import("@lattice/ontology/data/nifty500-roster.json");
    const snapshot = (mod.default ?? mod) as unknown as Nifty500RosterSnapshot;
    if (snapshot && Array.isArray(snapshot.issuers) && snapshot.issuers.length > 0) {
      return snapshot;
    }
  } catch {
    // Non-fatal; search engine degrades gracefully to INDEX_UNAVAILABLE if both fail
  }
  return null;
}

export function LatticeProvider({ children }: { readonly children: React.ReactNode }) {
  const [atlas, setAtlas] = useState<AtlasSnapshot | null>(null);
  const [roster, setRoster] = useState<Nifty500RosterSnapshot | null>(null);
  const [quotes, setQuotes] = useState<QuotesSnapshot | null>(null);
  const [marketIndex, setMarketIndex] = useState<MarketIndexSnapshot | null>(null);
  const [logoManifest, setLogoManifest] = useState<LogoManifest | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [route, setRoute] = useState<RouteState>(() =>
    typeof window !== "undefined"
      ? parseHashToRoute(window.location.hash)
      : { view: "home", archetypeFilter: "ALL" }
  );
  const historyStackRef = useRef<HistoryFrame[]>([]);
  const partScrollMemoryRef = useRef<Map<string, ViewMemoryEntry>>(new Map());
  const lastModalTriggerRef = useRef<HTMLElement | null>(null);

  const [capTier, setCapTierState] = useState<CapTier>("ALL");
  const [monochromeQuotes, setMonochromeQuotes] = useState<boolean>(false);

  const [trail, setTrail] = useState<TrailStep[]>(() =>
    readStorage<TrailStep[]>(STORAGE_KEYS.trail, [])
  );
  const [savedNotes, setSavedNotes] = useState<SavedNote[]>(() =>
    readStorage<SavedNote[]>(STORAGE_KEYS.notes, [])
  );
  const [savedTrails, setSavedTrails] = useState<SavedTrail[]>(() =>
    readStorage<SavedTrail[]>(STORAGE_KEYS.savedTrails, [])
  );
  const [bookmarkedThemeIds, setBookmarkedThemeIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.bookmarkedThemes, [])
  );

  const [activeCitation, setActiveCitation] = useState<CitationModalPayload | null>(null);
  const [isMethodologyOpen, setIsMethodologyOpen] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.dataset.monochromeQuotes = monochromeQuotes ? "true" : "false";
  }, [monochromeQuotes]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.trail, trail);
  }, [trail]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.notes, savedNotes);
  }, [savedNotes]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.savedTrails, savedTrails);
  }, [savedTrails]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.bookmarkedThemes, bookmarkedThemeIds);
  }, [bookmarkedThemeIds]);

  // Fetch local JSON snapshots + decoupled 500-company roster + non-blocking market index & logos
  useEffect(() => {
    let cancelled = false;
    async function loadSnapshots() {
      setLoading(true);
      setError(null);

      // Fire strictly non-blocking ancillary loads (market-index & logo manifest) independently
      fetch(resolveAssetUrl("/data/market-index.json"), { cache: "no-cache" })
        .then((res) => (res.ok ? res.json() : null))
        .then((raw) => {
          if (!cancelled && raw) {
            const parsed = normalizeMarketIndexSnapshot(raw as RawRecord);
            if (parsed) setMarketIndex(parsed);
          }
        })
        .catch(() => {
          // Missing/unavailable market index NEVER blocks render
        });

      fetch(resolveAssetUrl("/logos/manifest.json"), { cache: "no-cache" })
        .then((res) => (res.ok ? res.json() : null))
        .then((raw) => {
          if (!cancelled && raw) {
            const parsed = normalizeLogoManifest(raw as RawRecord);
            if (parsed) setLogoManifest(parsed);
          }
        })
        .catch(() => {
          // Missing/unavailable logo manifest NEVER blocks render
        });

      try {
        const [atlasRes, quotesRes, officialRoster] = await Promise.all([
          fetch(resolveAssetUrl("/data/atlas-snapshot.json"), { cache: "no-cache" }).catch(() => null),
          fetch(resolveAssetUrl("/data/quotes-latest.json"), { cache: "no-cache" }).catch(() => null),
          loadOfficialRoster(),
        ]);

        if (cancelled) return;

        setRoster(officialRoster);

        if (atlasRes && atlasRes.ok) {
          const rawAtlas = (await atlasRes.json()) as RawRecord;
          setAtlas(normalizeAtlasSnapshot(rawAtlas, officialRoster));
        } else if (officialRoster) {
          setAtlas(
            normalizeAtlasSnapshot(
              { schemaVersion: "4.0.0", asOfDate: officialRoster.effectiveDate, themes: [], companies: [] },
              officialRoster
            )
          );
        } else {
          setError("Atlas data snapshot (/data/atlas-snapshot.json) is not available yet.");
        }

        if (quotesRes && quotesRes.ok) {
          try {
            const rawQuotes = (await quotesRes.json()) as RawRecord;
            setQuotes(normalizeQuotesSnapshot(rawQuotes));
          } catch {
            // Malformed EOD quotes never block discovery
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unable to load Lattice snapshots.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    loadSnapshots();
    return () => {
      cancelled = true;
    };
  }, []);

  // Route-Change Modal Guard: synchronously close any open native <dialog> on browser Back/Forward
  useEffect(() => {
    const closeOpenDialogsSynchronously = () => {
      document.querySelectorAll("dialog[open]").forEach((el) => {
        try {
          (el as HTMLDialogElement).close();
        } catch {
          // Ignore already-closed dialog
        }
      });
    };

    const handleHistoryNavigation = () => {
      closeOpenDialogsSynchronously();
      setActiveCitation(null);
      setIsMethodologyOpen(false);
      const parsed = parseHashToRoute(window.location.hash);
      const memKey = getRouteMemoryKey(parsed);
      const remembered = memKey ? partScrollMemoryRef.current.get(memKey) : undefined;
      let hydratedRoute: RouteState = parsed;
      if (parsed.view === "theme" && remembered) {
        hydratedRoute = {
          ...parsed,
          focusPartId: parsed.focusPartId ?? remembered.partId ?? undefined,
          focusStageId: parsed.focusStageId ?? remembered.stageId ?? undefined,
          scenarioDirection:
            parsed.scenarioDirection ?? remembered.scenarioDirection ?? undefined,
          expandSymbol:
            parsed.expandSymbol ?? remembered.expandedCompanySymbol ?? undefined,
        };
      } else if (parsed.view === "supertheme" && remembered?.partId && !parsed.focusPartId) {
        hydratedRoute = { ...parsed, focusPartId: remembered.partId };
      } else if (parsed.view === "search" && remembered) {
        hydratedRoute = {
          ...parsed,
          query: parsed.query ?? remembered.searchQuery,
          lenses:
            parsed.lenses && parsed.lenses.length > 0 ? parsed.lenses : remembered.filters,
        };
      }
      setRoute(hydratedRoute);
      const trigger = lastModalTriggerRef.current;
      if (trigger && trigger.isConnected) {
        requestAnimationFrame(() => {
          trigger.focus({ preventScroll: true });
        });
      }
      if (remembered && remembered.scrollY > 0) {
        restoreWindowScroll(remembered.scrollY);
      } else {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
    };

    window.addEventListener("popstate", handleHistoryNavigation);
    window.addEventListener("hashchange", handleHistoryNavigation);
    return () => {
      window.removeEventListener("popstate", handleHistoryNavigation);
      window.removeEventListener("hashchange", handleHistoryNavigation);
    };
  }, []);

  // Memoized production search index across all 500 NIFTY 500 issuers, 106 themes, and 12 superthemes
  const searchIndex = useMemo(() => {
    if (!atlas && !roster) return null;
    return buildBrowserSearchIndex(atlas, roster);
  }, [atlas, roster]);

  // -------------------------------------------------------------------------
  // Precomputed O(1) Memoized Lookup Maps (Strict §12 Referential Stability!)
  // -------------------------------------------------------------------------

  const themeById = useMemo(() => {
    const map = new Map<string, ThemeCard>();
    if (atlas) {
      for (const t of atlas.themes) {
        map.set(t.themeId, t);
        if (t.slug) map.set(t.slug, t);
      }
    }
    return map;
  }, [atlas]);

  const familyById = useMemo(() => {
    const map = new Map<string, ThemeFamily>();
    if (atlas) {
      for (const f of atlas.families) map.set(f.familyId, f);
    }
    return map;
  }, [atlas]);

  const archetypeById = useMemo(() => {
    const map = new Map<ThemeArchetypeId, ArchetypeDefinition>();
    if (atlas) {
      for (const a of atlas.archetypes) map.set(a.archetypeId, a);
    }
    return map;
  }, [atlas]);

  const companyByKey = useMemo(() => {
    const map = new Map<string, CompanyProfile>();
    if (atlas) {
      for (const c of atlas.companies) {
        map.set(c.nseSymbol.toUpperCase(), c);
        if (c.isin) map.set(c.isin.toUpperCase(), c);
        if (c.companyId) map.set(c.companyId.toUpperCase(), c);
      }
    }
    return map;
  }, [atlas]);

  const resolveThemeId = useCallback(
    (themeIdOrSlug: string): string => {
      if (!themeIdOrSlug) return themeIdOrSlug;
      const redirected = atlas?.deprecatedThemeRedirects[themeIdOrSlug] ?? themeIdOrSlug;
      const found = themeById.get(redirected) ?? themeById.get(themeIdOrSlug);
      return found ? found.themeId : redirected;
    },
    [atlas, themeById]
  );

  // Precomputed O(1) memberships map — PERMANENT FIX for §12 snap-back bug!
  const membershipsByKey = useMemo(() => {
    const bucketMap = new Map<
      string,
      { active: CompanyMembershipEntry[]; exited: CompanyMembershipEntry[] }
    >();
    const result = new Map<string, CompanyMembershipsResult>();
    if (!atlas) return result;

    const getBucket = (key: string) => {
      let b = bucketMap.get(key);
      if (!b) {
        b = { active: [], exited: [] };
        bucketMap.set(key, b);
      }
      return b;
    };

    for (const theme of atlas.themes) {
      for (const m of theme.activeMembers) {
        const canonical = m.nseSymbol.toUpperCase();
        getBucket(canonical).active.push({ theme, member: m });
      }
      for (const m of theme.exitedOrDivested) {
        const canonical = m.nseSymbol.toUpperCase();
        getBucket(canonical).exited.push({ theme, member: m });
      }
    }

    for (const [symbolKey, bucket] of bucketMap.entries()) {
      bucket.active.sort((a, b) => {
        const priA = a.member.isPrimaryBusiness ? 0 : a.theme.themeKind === "BUSINESS_ACTIVITY" ? 1 : 2;
        const priB = b.member.isPrimaryBusiness ? 0 : b.theme.themeKind === "BUSINESS_ACTIVITY" ? 1 : 2;
        if (priA !== priB) return priA - priB;
        const matA = COMMERCIAL_MATURITY_META[a.member.classification.commercialMaturity]?.rank ?? 99;
        const matB = COMMERCIAL_MATURITY_META[b.member.classification.commercialMaturity]?.rank ?? 99;
        if (matA !== matB) return matA - matB;
        const finA = FINANCIAL_MATERIALITY_META[a.member.classification.financialMateriality]?.rank ?? 99;
        const finB = FINANCIAL_MATERIALITY_META[b.member.classification.financialMateriality]?.rank ?? 99;
        return finA - finB;
      });

      const frozen: CompanyMembershipsResult = Object.freeze({
        active: Object.freeze(bucket.active),
        exited: Object.freeze(bucket.exited),
      });
      result.set(symbolKey, frozen);

      const profile = companyByKey.get(symbolKey);
      if (profile?.isin) result.set(profile.isin.toUpperCase(), frozen);
      if (profile?.companyId) result.set(profile.companyId.toUpperCase(), frozen);
    }

    return result;
  }, [atlas, companyByKey]);

  const themesByFamilyId = useMemo(() => {
    const map = new Map<string, readonly ThemeCard[]>();
    if (!atlas) return map;

    for (const fam of atlas.families) {
      const list =
        fam.liveThemeIds.length > 0
          ? fam.liveThemeIds
              .map((id) => themeById.get(id))
              .filter((t): t is ThemeCard => Boolean(t))
          : atlas.themes.filter((t) => t.familyId === fam.familyId && t.status !== "REJECTED");
      map.set(fam.familyId, Object.freeze(list));
    }
    return map;
  }, [atlas, themeById]);

  const subthemesByThemeId = useMemo(() => {
    const map = new Map<string, readonly ThemeCard[]>();
    if (!atlas) return map;
    for (const theme of atlas.themes) {
      if (!theme.subthemeIds?.length) continue;
      const subs = theme.subthemeIds
        .map((id) => themeById.get(resolveThemeId(id)))
        .filter((t): t is ThemeCard => Boolean(t));
      map.set(theme.themeId, Object.freeze(subs));
    }
    return map;
  }, [atlas, resolveThemeId, themeById]);

  const dedupThemeCountById = useMemo(() => {
    const map = new Map<string, number>();
    if (!atlas) return map;
    for (const theme of atlas.themes) {
      const seen = new Set<string>();
      for (const m of theme.activeMembers) {
        seen.add((m.isin || m.nseSymbol).toUpperCase());
      }
      const subs = subthemesByThemeId.get(theme.themeId) ?? EMPTY_THEMES;
      for (const sub of subs) {
        for (const m of sub.activeMembers) {
          seen.add((m.isin || m.nseSymbol).toUpperCase());
        }
      }
      map.set(theme.themeId, seen.size);
    }
    return map;
  }, [atlas, subthemesByThemeId]);

  // V2 Supertheme Lookup Maps
  const superthemes = useMemo<readonly SuperthemeDefinition[]>(
    () => (atlas?.superthemes ? atlas.superthemes : EMPTY_SUPERTHEMES),
    [atlas]
  );

  const superthemeById = useMemo(() => {
    const map = new Map<string, SuperthemeDefinition>();
    for (const sup of superthemes) {
      map.set(sup.id, sup);
      if (sup.slug) map.set(sup.slug, sup);
    }
    return map;
  }, [superthemes]);

  const themesBySuperthemeId = useMemo(() => {
    const map = new Map<string, readonly ThemeCard[]>();
    if (!atlas) return map;
    for (const sup of superthemes) {
      const seen = new Set<string>();
      const collected: ThemeCard[] = [];
      for (const branch of sup.branches) {
        for (const tid of branch.themeIds) {
          const canonical = resolveThemeId(tid);
          if (seen.has(canonical)) continue;
          const theme = themeById.get(canonical);
          if (theme && theme.status !== "REJECTED") {
            seen.add(canonical);
            collected.push(theme);
          }
        }
      }
      map.set(sup.id, Object.freeze(collected));
    }
    return map;
  }, [atlas, superthemes, resolveThemeId, themeById]);

  const superthemesForThemeId = useMemo(() => {
    const temp = new Map<string, SuperthemeDefinition[]>();
    if (!atlas) return new Map<string, readonly SuperthemeDefinition[]>();

    for (const theme of atlas.themes) {
      const list: SuperthemeDefinition[] = [];
      const addSup = (id?: string | null) => {
        if (!id) return;
        const sup = superthemeById.get(id);
        if (sup && !list.some((s) => s.id === sup.id)) list.push(sup);
      };
      addSup(theme.primarySuperthemeId);
      for (const secId of theme.secondarySuperthemeIds ?? []) addSup(secId);
      if (list.length === 0) {
        for (const sup of superthemes) {
          if (sup.branches.some((b) => b.themeIds.includes(theme.themeId))) {
            addSup(sup.id);
          }
        }
      }
      temp.set(theme.themeId, list);
    }

    const frozen = new Map<string, readonly SuperthemeDefinition[]>();
    for (const [k, v] of temp.entries()) {
      frozen.set(k, Object.freeze(v));
    }
    return frozen;
  }, [atlas, superthemeById, superthemes]);

  const dedupSuperthemeCountById = useMemo(() => {
    const map = new Map<string, number>();
    for (const sup of superthemes) {
      const seen = new Set<string>();
      const supThemes = themesBySuperthemeId.get(sup.id) ?? EMPTY_THEMES;
      for (const theme of supThemes) {
        for (const m of theme.activeMembers) {
          seen.add((m.isin || m.nseSymbol).toUpperCase());
        }
      }
      map.set(sup.id, seen.size);
    }
    return map;
  }, [superthemes, themesBySuperthemeId]);

  // V2 Economic Role Groups per Theme (§7)
  const roleGroupsByThemeId = useMemo(() => {
    const map = new Map<string, readonly ResolvedThemeRoleGroup[]>();
    if (!atlas) return map;

    for (const theme of atlas.themes) {
      if (theme.roleGroups && theme.roleGroups.length > 0) {
        const byGroupId = new Map<string, CompanyThemeMembership[]>();
        const ungrouped: CompanyThemeMembership[] = [];
        for (const rg of theme.roleGroups) byGroupId.set(rg.id, []);

        for (const member of theme.activeMembers) {
          if (member.roleGroupId && byGroupId.has(member.roleGroupId)) {
            byGroupId.get(member.roleGroupId)!.push(member);
          } else {
            ungrouped.push(member);
          }
        }

        const resolved: ResolvedThemeRoleGroup[] = [];
        for (const rg of theme.roleGroups) {
          const members = byGroupId.get(rg.id) ?? [];
          if (members.length > 0) {
            resolved.push(Object.freeze({ group: rg, members: Object.freeze(members) }));
          }
        }
        if (ungrouped.length > 0) {
          resolved.push(
            Object.freeze({
              group: {
                id: "rg_other",
                label: "Other participants",
                description: "Additional verified listed participants in this theme",
                order: 999,
              },
              members: Object.freeze(ungrouped),
            })
          );
        }
        map.set(theme.themeId, Object.freeze(resolved));
      } else {
        // Fallback: group cleanly by maturity when theme lacks explicit industry role groups
        const byMat = groupActiveMembersByMaturity(theme.activeMembers);
        const resolved: ResolvedThemeRoleGroup[] = [];
        let order = 1;
        for (const mat of ACTIVE_MATURITY_ORDER) {
          const members = byMat[mat];
          if (members.length === 0) continue;
          const meta = COMMERCIAL_MATURITY_META[mat];
          resolved.push(
            Object.freeze({
              group: {
                id: `rg_${mat.toLowerCase()}`,
                label: meta.groupHeading ?? meta.label,
                description: meta.description,
                order: order++,
              },
              members: Object.freeze(members),
            })
          );
        }
        map.set(theme.themeId, Object.freeze(resolved));
      }
    }
    return map;
  }, [atlas]);

  // V2 Typed Theme Connections (§9 — Zero generic boilerplate)
  const connectionsByThemeId = useMemo(() => {
    const map = new Map<string, readonly ResolvedThemeConnection[]>();
    if (!atlas) return map;

    for (const theme of atlas.themes) {
      const subIds = new Set(theme.subthemeIds ?? []);
      const seen = new Set<string>([theme.themeId]);
      const resolved: ResolvedThemeConnection[] = [];

      for (const edge of theme.valueChainEdges) {
        const canonicalTarget = resolveThemeId(edge.targetThemeId);
        if (seen.has(canonicalTarget) || subIds.has(canonicalTarget)) continue;
        const targetTheme = themeById.get(canonicalTarget);
        if (!targetTheme || targetTheme.status === "REJECTED") continue;

        // Suppress unverified ACTUAL_SUPPLIER / ACTUAL_CUSTOMER claims lacking filing verification (§9)
        const meta = VALUE_CHAIN_EDGE_META[edge.edgeType] ?? VALUE_CHAIN_EDGE_META.COMPLEMENTARY_PRODUCT;
        if (meta.requiresFilingEvidence && !edge.verifiedByFiling && !edge.citationId) {
          continue;
        }

        const rawDesc = (edge.description || edge.relationshipVerb || "").trim();
        if (isGenericEdgeBoilerplate(rawDesc)) {
          // Omit weak unexplained connections until meaningfully described (§9)
          continue;
        }

        seen.add(canonicalTarget);
        const explanation = rawDesc.replace(/^[a-z]/, (c) => c.toUpperCase());
        resolved.push(
          Object.freeze({
            edge,
            targetTheme,
            meta,
            explanation,
          })
        );
      }

      map.set(theme.themeId, Object.freeze(resolved));
    }
    return map;
  }, [atlas, resolveThemeId, themeById]);

  // V3 Purified Page 4 Supply Chain Graph (HARD RUNTIME GUARD: ZERO macro/financial or umbrella-trend leaks!)
  const supplyChainByThemeId = useMemo(() => {
    const map = new Map<string, SupplyChainGraph>();
    if (!atlas) return map;

    const capitalizeFirst = (s: string) => s.replace(/^[a-z]/, (c) => c.toUpperCase());

    for (const theme of atlas.themes) {
      const upstream: SupplyChainNodeLink[] = [];
      const downstream: SupplyChainNodeLink[] = [];
      const economicSensitivities: EconomicSensitivityEntry[] = [];
      const adjacentThemes: AdjacentThemeLink[] = [];

      const seenUpstream = new Set<string>([theme.themeId]);
      const seenDownstream = new Set<string>([theme.themeId]);
      const seenSens = new Set<string>();
      const seenAdjacent = new Set<string>([theme.themeId]);
      const subIds = new Set(theme.subthemeIds ?? []);

      const isCurrentValidBusiness =
        theme.themeKind === "BUSINESS_ACTIVITY" && !UMBRELLA_TREND_IDS.has(theme.themeId);

      // 1. Ingest explicit snapshot economicSensitivities (Page 4)
      for (const s of theme.economicSensitivities ?? []) {
        const refId = s.targetThemeId || s.themeId || null;
        const target = refId ? themeById.get(resolveThemeId(refId)) ?? null : null;
        const title = (s.title || s.label || target?.name || "").trim();
        const dedupKey = (target?.themeId || title).toLowerCase();
        if (!title || seenSens.has(dedupKey)) continue;
        seenSens.add(dedupKey);
        economicSensitivities.push(
          Object.freeze({
            id: s.id || `sens_${theme.themeId}_${economicSensitivities.length + 1}`,
            themeId: target?.themeId ?? refId,
            targetThemeId: target?.themeId ?? refId,
            targetTheme: target,
            title,
            explanation: s.explanation.trim(),
            note: s.note ?? null,
            direction: s.direction ?? "conditional",
            kind:
              s.kind ??
              (target?.themeKind === "FINANCIAL_CHARACTERISTIC"
                ? "FINANCIAL_CHARACTERISTIC"
                : target?.themeKind === "MACRO_SCENARIO"
                  ? "MACRO_SCENARIO"
                  : "ECONOMIC_DRIVER"),
          })
        );
      }

      // 2. Ingest explicit snapshot adjacentThemes (Page 4)
      for (const adj of theme.adjacentThemes ?? []) {
        const canonical = resolveThemeId(adj.targetThemeId);
        if (seenAdjacent.has(canonical) || subIds.has(canonical)) continue;
        const target = themeById.get(canonical);
        if (!target || target.status === "REJECTED") continue;
        if (target.themeKind !== "BUSINESS_ACTIVITY") continue;
        seenAdjacent.add(canonical);
        const edgeType = adj.relationshipType ?? adj.edgeType ?? "COMPLEMENTARY_PRODUCT";
        const meta = VALUE_CHAIN_EDGE_META[edgeType] ?? VALUE_CHAIN_EDGE_META.COMPLEMENTARY_PRODUCT;
        const rawAdjLabel = (adj.relationshipLabel || adj.label || "").trim();
        const useShortCustomLabel =
          rawAdjLabel.length > 0 &&
          rawAdjLabel.length <= 24 &&
          rawAdjLabel.split(/\s+/).length <= 3 &&
          !/[.?!;:]/.test(rawAdjLabel);
        adjacentThemes.push(
          Object.freeze({
            targetThemeId: target.themeId,
            targetTheme: target,
            relationshipLabel: useShortCustomLabel ? rawAdjLabel : meta.label,
            explanation: capitalizeFirst(adj.explanation.trim()),
            edgeType,
          })
        );
      }

      // 3. Classify valueChainEdges through STRICT Page 4 hard guards
      for (const edge of theme.valueChainEdges) {
        const canonicalTarget = resolveThemeId(edge.targetThemeId);
        if (canonicalTarget === theme.themeId || subIds.has(canonicalTarget)) continue;
        const target = themeById.get(canonicalTarget);
        if (!target || target.status === "REJECTED") continue;

        const meta = VALUE_CHAIN_EDGE_META[edge.edgeType] ?? VALUE_CHAIN_EDGE_META.COMPLEMENTARY_PRODUCT;
        if (meta.requiresFilingEvidence && !edge.verifiedByFiling && !edge.citationId) continue;

        const rawDesc = (edge.description || edge.relationshipVerb || "").trim();
        if (isGenericEdgeBoilerplate(rawDesc)) continue;
        const explanation = capitalizeFirst(rawDesc);

        // HARD GUARD A: Any edge involving MACRO_SCENARIO or FINANCIAL_CHARACTERISTIC or MACRO_EXPOSURE
        // is strictly routed to Economic Sensitivities (NEVER Upstream or Downstream!).
        if (
          target.themeKind === "MACRO_SCENARIO" ||
          target.themeKind === "FINANCIAL_CHARACTERISTIC" ||
          SENSITIVITY_EDGE_TYPES.has(edge.edgeType)
        ) {
          const dedupKey = target.themeId.toLowerCase();
          if (!seenSens.has(dedupKey)) {
            seenSens.add(dedupKey);
            economicSensitivities.push(
              Object.freeze({
                id: `sens_${theme.themeId}_${target.themeId}`,
                themeId: target.themeId,
                targetThemeId: target.themeId,
                targetTheme: target,
                title: target.name,
                explanation,
                note: null,
                direction: "conditional",
                kind:
                  target.themeKind === "FINANCIAL_CHARACTERISTIC"
                    ? "FINANCIAL_CHARACTERISTIC"
                    : "MACRO_SCENARIO",
              })
            );
          }
          continue;
        }

        // HARD GUARD B: Genuine supply-chain edges require BOTH endpoints to be non-umbrella BUSINESS_ACTIVITY themes
        const isTargetValidBusiness =
          target.themeKind === "BUSINESS_ACTIVITY" && !UMBRELLA_TREND_IDS.has(target.themeId);

        if (isCurrentValidBusiness && isTargetValidBusiness) {
          if (UPSTREAM_SUPPLY_EDGE_TYPES.has(edge.edgeType)) {
            if (!seenUpstream.has(target.themeId)) {
              seenUpstream.add(target.themeId);
              upstream.push(
                Object.freeze({
                  targetThemeId: target.themeId,
                  targetTheme: target,
                  roleLabel: edge.roleLabel?.trim() || target.shortName || target.name,
                  transferNote: explanation,
                  edgeType: edge.edgeType,
                  verifiedByFiling: edge.verifiedByFiling,
                  citationId: edge.citationId ?? null,
                })
              );
            }
            continue;
          }
          if (DOWNSTREAM_SUPPLY_EDGE_TYPES.has(edge.edgeType)) {
            if (!seenDownstream.has(target.themeId)) {
              seenDownstream.add(target.themeId);
              downstream.push(
                Object.freeze({
                  targetThemeId: target.themeId,
                  targetTheme: target,
                  roleLabel: edge.roleLabel?.trim() || target.shortName || target.name,
                  transferNote: explanation,
                  edgeType: edge.edgeType,
                  verifiedByFiling: edge.verifiedByFiling,
                  citationId: edge.citationId ?? null,
                })
              );
            }
            continue;
          }
        }

        // HARD GUARD C: Everything else (shared tech, alternatives, complementary, umbrella links) goes to adjacentThemes
        if (target.themeKind === "BUSINESS_ACTIVITY" && !seenAdjacent.has(target.themeId)) {
          seenAdjacent.add(target.themeId);
          adjacentThemes.push(
            Object.freeze({
              targetThemeId: target.themeId,
              targetTheme: target,
              relationshipLabel: meta.label,
              explanation,
              edgeType: edge.edgeType,
            })
          );
        }
      }

      // 4. Safe reverse lookup ONLY when the source edge provides an explicit directional reverseDescription/reverseVerb
      //    (Eliminates #83 bug where auto-reversing one-way edges produced absurd inverted descriptions or umbrella customers!)
      if (isCurrentValidBusiness) {
        for (const other of atlas.themes) {
          if (
            other.themeId === theme.themeId ||
            other.themeKind !== "BUSINESS_ACTIVITY" ||
            UMBRELLA_TREND_IDS.has(other.themeId) ||
            subIds.has(other.themeId)
          ) {
            continue;
          }
          for (const edge of other.valueChainEdges) {
            if (resolveThemeId(edge.targetThemeId) !== theme.themeId) continue;
            const revDesc = (edge.reverseDescription || edge.reverseVerb || "").trim();
            if (!revDesc || isGenericEdgeBoilerplate(revDesc)) continue;

            if (UPSTREAM_SUPPLY_EDGE_TYPES.has(edge.edgeType) && !seenDownstream.has(other.themeId)) {
              // other depends on theme -> other is downstream of theme
              seenDownstream.add(other.themeId);
              downstream.push(
                Object.freeze({
                  targetThemeId: other.themeId,
                  targetTheme: other,
                  roleLabel: edge.reverseRoleLabel?.trim() || other.shortName || other.name,
                  transferNote: capitalizeFirst(revDesc),
                  edgeType: "ENABLES_DOWNSTREAM",
                  verifiedByFiling: edge.verifiedByFiling,
                  citationId: edge.citationId ?? null,
                })
              );
            } else if (
              DOWNSTREAM_SUPPLY_EDGE_TYPES.has(edge.edgeType) &&
              !seenUpstream.has(other.themeId)
            ) {
              // other enables theme -> other is upstream of theme
              seenUpstream.add(other.themeId);
              upstream.push(
                Object.freeze({
                  targetThemeId: other.themeId,
                  targetTheme: other,
                  roleLabel: edge.reverseRoleLabel?.trim() || other.shortName || other.name,
                  transferNote: capitalizeFirst(revDesc),
                  edgeType: "INDUSTRY_DEPENDENCY",
                  verifiedByFiling: edge.verifiedByFiling,
                  citationId: edge.citationId ?? null,
                })
              );
            }
          }
        }
      }

      map.set(
        theme.themeId,
        Object.freeze({
          upstream: Object.freeze(upstream),
          downstream: Object.freeze(downstream),
          economicSensitivities: Object.freeze(economicSensitivities),
          adjacentThemes: Object.freeze(adjacentThemes),
          illustrativeFootnote: DEFAULT_SUPPLY_CHAIN_FOOTNOTE,
        })
      );
    }

    return map;
  }, [atlas, resolveThemeId, themeById]);

  // V4 Interactive Technical CAD Assemblies Maps (strictly bound to primary owning themeId / explicit t.assemblyId)
  const interactiveAssemblies = useMemo<readonly InteractiveAssemblySpec[]>(
    () => (atlas?.interactiveAssemblies ? atlas.interactiveAssemblies : EMPTY_ASSEMBLIES),
    [atlas]
  );

  const assemblyById = useMemo(() => {
    const map = new Map<string, InteractiveAssemblySpec>();
    for (const asm of interactiveAssemblies) {
      map.set(asm.assemblyId, asm);
    }
    return map;
  }, [interactiveAssemblies]);

  const assemblyByThemeId = useMemo(() => {
    const map = new Map<string, InteractiveAssemblySpec>();
    for (const asm of interactiveAssemblies) {
      if (asm.themeId) {
        map.set(resolveThemeId(asm.themeId), asm);
      }
    }
    if (atlas) {
      for (const t of atlas.themes) {
        if (t.assemblyId) {
          const found = assemblyById.get(t.assemblyId);
          if (found) map.set(t.themeId, found);
        }
      }
    }
    return map;
  }, [atlas, assemblyById, interactiveAssemblies, resolveThemeId]);

  // V2 Visual Stories Maps (§8)
  const visualStories = useMemo<readonly VisualStorySpec[]>(
    () => (atlas?.visualStories ? atlas.visualStories : EMPTY_VISUAL_STORIES),
    [atlas]
  );

  const visualStoryById = useMemo(() => {
    const map = new Map<string, VisualStorySpec>();
    for (const s of visualStories) {
      map.set(s.storyId, s);
      if (s.journeyId) map.set(s.journeyId, s);
    }
    return map;
  }, [visualStories]);

  const visualStoriesByThemeId = useMemo(() => {
    const temp = new Map<string, VisualStorySpec[]>();

    // Hard V5 Guard: Macro-scenario stories (cause_and_effect or MACRO_SCENARIO owners)
    // MUST NEVER attach to BUSINESS_ACTIVITY or FINANCIAL_CHARACTERISTIC themes!
    // Business themes surface macro exposure strictly via getThemeEconomicSensitivities().
    const isMacroScenarioStory = (story: VisualStorySpec): boolean => {
      if (story.paradigm === "cause_and_effect") return true;
      if (story.themeId) {
        const owner = themeById.get(resolveThemeId(story.themeId));
        if (owner?.themeKind === "MACRO_SCENARIO") return true;
      }
      return false;
    };

    const add = (tid: string | null | undefined, story: VisualStorySpec) => {
      if (!tid) return;
      const canonical = resolveThemeId(tid);
      const targetTheme = themeById.get(canonical);
      if (isMacroScenarioStory(story) && targetTheme && targetTheme.themeKind !== "MACRO_SCENARIO") {
        return;
      }
      const list = temp.get(canonical) ?? [];
      if (!list.some((s) => s.storyId === story.storyId)) {
        list.push(story);
        temp.set(canonical, list);
      }
    };

    for (const story of visualStories) {
      add(story.themeId, story);
      if (!isMacroScenarioStory(story)) {
        for (const tid of story.linkedThemeIds ?? []) add(tid, story);
      }
      for (const node of story.nodes) {
        if (story.paradigm === "financial_flow" && node.linkedThemeId === story.themeId) {
          add(node.linkedThemeId, story);
        }
      }
    }
    if (atlas) {
      for (const theme of atlas.themes) {
        if (theme.visualStoryId) {
          const found = visualStoryById.get(theme.visualStoryId);
          if (found) add(theme.themeId, found);
        }
      }
    }

    const frozen = new Map<string, readonly VisualStorySpec[]>();
    for (const [k, v] of temp.entries()) {
      frozen.set(k, Object.freeze(v));
    }
    return frozen;
  }, [atlas, resolveThemeId, themeById, visualStories, visualStoryById]);

  // V5 Business-Theme Macro Sensitivity Links (replaces embedded macro stories on business themes)
  const economicSensitivitiesByThemeId = useMemo(() => {
    const map = new Map<string, readonly ThemeEconomicSensitivityLink[]>();
    if (!atlas) return map;
    for (const theme of atlas.themes) {
      const graph = supplyChainByThemeId.get(theme.themeId);
      if (!graph || graph.economicSensitivities.length === 0) {
        map.set(theme.themeId, EMPTY_SENSITIVITY_LINKS);
        continue;
      }
      const links: ThemeEconomicSensitivityLink[] = graph.economicSensitivities.map((s) => {
        const targetId = s.targetThemeId ?? s.themeId ?? null;
        const target = s.targetTheme ?? (targetId ? themeById.get(resolveThemeId(targetId)) : undefined);
        const isScenario = target?.themeKind === "MACRO_SCENARIO" || s.kind === "MACRO_SCENARIO";
        return Object.freeze({
          id: s.id,
          scenarioId: isScenario ? target?.themeId ?? targetId : null,
          targetThemeId: target?.themeId ?? targetId,
          targetTheme: target,
          title: s.title,
          summary: s.explanation,
          exploreLabel: isScenario ? "Explore scenario →" : "Explore factor →",
          direction: s.direction,
          kind: s.kind,
        });
      });
      map.set(theme.themeId, Object.freeze(links));
    }
    return map;
  }, [atlas, resolveThemeId, supplyChainByThemeId, themeById]);

  const visualStoryBySuperthemeId = useMemo(() => {
    const map = new Map<string, VisualStorySpec>();
    for (const sup of superthemes) {
      if (sup.featuredStoryId) {
        const found = visualStoryById.get(sup.featuredStoryId);
        if (found) {
          map.set(sup.id, found);
          continue;
        }
      }
      const matched = visualStories.find((s) => s.superthemeId === sup.id);
      if (matched) map.set(sup.id, matched);
    }
    return map;
  }, [superthemes, visualStories, visualStoryById]);

  const characteristicGroups = useMemo<readonly CharacteristicGroup[]>(
    () => (atlas?.characteristicGroups ? atlas.characteristicGroups : DEFAULT_CHARACTERISTIC_GROUPS),
    [atlas]
  );

  const economicScenarios = useMemo<readonly ThemeCard[]>(() => {
    if (!atlas) return EMPTY_THEMES;
    return Object.freeze(
      atlas.themes
        .filter((t) => t.themeKind === "MACRO_SCENARIO" && t.status !== "REJECTED")
        .sort((a, b) => (a.featuredOrder ?? 999) - (b.featuredOrder ?? 999))
    );
  }, [atlas]);

  // -------------------------------------------------------------------------
  // Navigation, Trail & Selector Callbacks
  // -------------------------------------------------------------------------

  const recordThemeVisit = useCallback(
    (themeId: string, viaSymbol?: string, viaEdgeVerb?: string) => {
      const canonicalId = resolveThemeId(themeId);
      const theme = themeById.get(canonicalId);
      const themeName = theme?.name ?? canonicalId;
      setTrail((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.themeId === canonicalId) {
          return prev;
        }
        const filtered = prev.filter((step) => step.themeId !== canonicalId);
        const nextStep: TrailStep = {
          themeId: canonicalId,
          themeName,
          visitedAtIso: new Date().toISOString(),
          viaSymbol,
          viaEdgeVerb,
        };
        return [...filtered, nextStep].slice(-12);
      });
    },
    [resolveThemeId, themeById]
  );

  useEffect(() => {
    if (!atlas) return;
    if (route.view === "theme" || route.view === "value-chain") {
      const canonicalId = resolveThemeId(route.themeId);
      const t = themeById.get(canonicalId);
      if (t) {
        setTrail((prev) => {
          if (prev.some((s) => s.themeId === t.themeId)) return prev;
          return [
            ...prev,
            { themeId: t.themeId, themeName: t.name, visitedAtIso: new Date().toISOString() },
          ].slice(-12);
        });
      }
    }
  }, [atlas, resolveThemeId, route, themeById]);

  // V4 Canonical Company Source Document Consolidation (§9 — deduplicates citations by canonical URL/document)
  const consolidatedSourcesByKey = useMemo(() => {
    const map = new Map<string, readonly ConsolidatedSourceDocument[]>();
    if (!atlas) return map;

    const processedSymbols = new Set<string>();
    for (const company of atlas.companies) {
      const sym = company.nseSymbol.toUpperCase();
      if (processedSymbols.has(sym)) continue;
      processedSymbols.add(sym);

      const memberships = membershipsByKey.get(sym);
      if (!memberships || (memberships.active.length === 0 && memberships.exited.length === 0)) {
        map.set(sym, EMPTY_CONSOLIDATED_SOURCES);
        continue;
      }

      const buckets = new Map<
        string,
        {
          canonicalId: string;
          documentTitle: string;
          documentUrl: string | null;
          sourceLinkKind: SourceLinkKind | null;
          sourceType: string;
          filingDate: string;
          fiscalPeriod: string | null;
          pageNumbers: Set<number>;
          pageLabels: Set<string>;
          claims: ConsolidatedSourceClaim[];
          seenClaimKeys: Set<string>;
        }
      >();

      const ingest = (entry: CompanyMembershipEntry, isExited: boolean) => {
        for (const cit of entry.member.citations) {
          const cleanUrl = canonicalizeDocumentUrl(cit.sourceUrl);
          const docKey = cleanUrl
            ? `url:${cleanUrl}`
            : `doc:${cit.documentTitle.toLowerCase().trim()}::${cit.filingDate}`;

          let bucket = buckets.get(docKey);
          if (!bucket) {
            bucket = {
              canonicalId: docKey,
              documentTitle: cit.documentTitle,
              documentUrl: cleanUrl,
              sourceLinkKind: cit.sourceLinkKind ?? null,
              sourceType: cit.sourceType,
              filingDate: cit.filingDate,
              fiscalPeriod: cit.fiscalPeriod ?? null,
              pageNumbers: new Set<number>(),
              pageLabels: new Set<string>(),
              claims: [],
              seenClaimKeys: new Set<string>(),
            };
            buckets.set(docKey, bucket);
          } else {
            if (!bucket.fiscalPeriod && cit.fiscalPeriod) bucket.fiscalPeriod = cit.fiscalPeriod;
            if (cit.filingDate && (!bucket.filingDate || cit.filingDate > bucket.filingDate)) {
              bucket.filingDate = cit.filingDate;
            }
          }

          if (typeof cit.pageNumber === "number" && cit.pageNumber > 0) {
            bucket.pageNumbers.add(cit.pageNumber);
          } else if (cit.pageRef && cit.pageRef.trim()) {
            const numMatch = cit.pageRef.trim().match(/^(?:p\.?|page|slide)\s*(\d+)$/i);
            if (numMatch) {
              bucket.pageNumbers.add(Number.parseInt(numMatch[1], 10));
            } else {
              bucket.pageLabels.add(cit.pageRef.trim());
            }
          }

          const claimKey = `${cit.citationId}::${entry.theme.themeId}`;
          if (!bucket.seenClaimKeys.has(claimKey)) {
            bucket.seenClaimKeys.add(claimKey);
            bucket.claims.push(
              Object.freeze({
                citation: cit,
                themeId: entry.theme.themeId,
                themeName: entry.theme.name,
                roleSummary:
                  entry.member.conciseSummary ||
                  entry.member.economicRole ||
                  entry.member.roleSummary,
                pageNumber: cit.pageNumber ?? null,
                pageRef: cit.pageRef ?? null,
                isExited,
              })
            );
          }
        }
      };

      for (const entry of memberships.active) ingest(entry, false);
      for (const entry of memberships.exited) ingest(entry, true);

      const docs: ConsolidatedSourceDocument[] = Array.from(buckets.values())
        .map((b) => {
          const verbatimCount = b.claims.filter((c) => isVerbatimVerified(c.citation)).length;
          const sourceKind: ConsolidatedSourceDocument["sourceKind"] =
            verbatimCount === b.claims.length
              ? "VERIFIED_EXCERPT"
              : verbatimCount === 0
                ? "LATTICE_SUMMARY"
                : "MIXED";
          const sortedPages = Array.from(b.pageNumbers).sort((a, bNum) => a - bNum);
          const sortedLabels = Array.from(b.pageLabels);
          return Object.freeze({
            canonicalId: b.canonicalId,
            documentTitle: b.documentTitle,
            documentUrl: b.documentUrl,
            sourceLinkKind: b.sourceLinkKind,
            sourceType: b.sourceType,
            filingDate: b.filingDate,
            fiscalPeriod: b.fiscalPeriod,
            sourceKind,
            pageNumbers: Object.freeze(sortedPages),
            pageLabels: Object.freeze(sortedLabels),
            claims: Object.freeze(b.claims),
          });
        })
        .sort(
          (a, b) =>
            b.filingDate.localeCompare(a.filingDate) ||
            b.claims.length - a.claims.length ||
            a.documentTitle.localeCompare(b.documentTitle)
        );

      const frozenDocs = Object.freeze(docs);
      map.set(sym, frozenDocs);
      if (company.isin) map.set(company.isin.toUpperCase(), frozenDocs);
      if (company.companyId) map.set(company.companyId.toUpperCase(), frozenDocs);
    }

    return map;
  }, [atlas, membershipsByKey]);

  // V6 Direct Company-Level Economic Sensitivities (#220 P0 — ZERO business-theme inheritance!)
  // Returns ONLY sensitivities where THIS company is a direct, active member of a MACRO_SCENARIO theme.
  const companyEconomicSensitivitiesByKey = useMemo(() => {
    const map = new Map<string, readonly CompanyEconomicSensitivity[]>();
    if (!atlas) return map;

    for (const company of atlas.companies) {
      const sym = company.nseSymbol.toUpperCase();
      const memberships = membershipsByKey.get(sym);
      if (!memberships || memberships.active.length === 0) {
        map.set(sym, EMPTY_COMPANY_SENSITIVITIES);
        continue;
      }

      const items: CompanyEconomicSensitivity[] = [];
      for (const entry of memberships.active) {
        if (entry.theme.themeKind !== "MACRO_SCENARIO") continue;
        const m = entry.member;
        const companyImpact = (
          m.contextualThesis ||
          m.contextThesis ||
          m.conciseSummary ||
          m.economicRole ||
          m.roleSummary ||
          ""
        ).trim();
        if (!companyImpact) continue;
        const whatChanges = (
          entry.theme.macroDetails?.directorySummary ||
          entry.theme.macroDetails?.shock ||
          entry.theme.shortThesis ||
          entry.theme.oneLineThesis ||
          ""
        ).trim();
        items.push(
          Object.freeze({
            scenarioId: entry.theme.themeId,
            scenarioTitle: entry.theme.name,
            scenarioSlug: entry.theme.slug,
            whatChanges,
            companyImpact,
            quantSignal: m.plainShareSummary ?? null,
            polarity: entry.theme.polarity,
            citations: Object.freeze([...m.citations]),
          })
        );
      }

      const frozen = items.length > 0 ? Object.freeze(items) : EMPTY_COMPANY_SENSITIVITIES;
      map.set(sym, frozen);
      if (company.isin) map.set(company.isin.toUpperCase(), frozen);
      if (company.companyId) map.set(company.companyId.toUpperCase(), frozen);
    }

    return map;
  }, [atlas, membershipsByKey]);

  // V6 Clear Theme Direct vs Subtheme-Network Company Counts (#220)
  const themeCompanyCountSummaryById = useMemo(() => {
    const map = new Map<string, ThemeCompanyCountSummary>();
    if (!atlas) return map;
    for (const theme of atlas.themes) {
      const directCount = theme.activeMembers.length;
      const subthemeCount = (subthemesByThemeId.get(theme.themeId) ?? EMPTY_THEMES).length;
      const networkCount = dedupThemeCountById.get(theme.themeId) ?? directCount;
      const hasRollup = subthemeCount > 0 && networkCount > directCount;
      const headerLabel = hasRollup
        ? `${networkCount} companies across ${subthemeCount} ${subthemeCount === 1 ? "subtheme" : "subthemes"}`
        : `${directCount} ${directCount === 1 ? "company" : "companies"}`;
      const companiesSectionLabel = hasRollup
        ? `${directCount} directly associated ${directCount === 1 ? "company" : "companies"}`
        : headerLabel;
      map.set(
        theme.themeId,
        Object.freeze({
          directCount,
          networkCount,
          subthemeCount,
          headerLabel,
          companiesSectionLabel,
        })
      );
    }
    return map;
  }, [atlas, dedupThemeCountById, subthemesByThemeId]);

  const rememberViewContext = useCallback(
    (routeKey: string, patch: Partial<Omit<ReturnContext, "route">>) => {
      if (!routeKey) return;
      const y =
        typeof patch.scrollY === "number"
          ? patch.scrollY
          : typeof window !== "undefined"
            ? window.scrollY
            : 0;
      const prev = partScrollMemoryRef.current.get(routeKey);
      partScrollMemoryRef.current.set(routeKey, {
        partId: patch.assemblyPartId !== undefined ? patch.assemblyPartId : prev?.partId ?? null,
        stageId: patch.storyStageId !== undefined ? patch.storyStageId : prev?.stageId ?? null,
        scenarioDirection:
          patch.scenarioDirection !== undefined
            ? patch.scenarioDirection
            : prev?.scenarioDirection ?? null,
        selectedCompanySymbol:
          patch.selectedCompanySymbol !== undefined
            ? patch.selectedCompanySymbol
            : prev?.selectedCompanySymbol ?? null,
        expandedCompanySymbol:
          patch.expandedCompanySymbol !== undefined
            ? patch.expandedCompanySymbol
            : prev?.expandedCompanySymbol ?? null,
        searchQuery: patch.searchQuery !== undefined ? patch.searchQuery : prev?.searchQuery,
        filters: patch.filters !== undefined ? patch.filters : prev?.filters,
        scrollY: y,
      });
    },
    []
  );

  const getRememberedViewContext = useCallback(
    (routeKey: string): Partial<Omit<ReturnContext, "route">> | null => {
      if (!routeKey) return null;
      const mem = partScrollMemoryRef.current.get(routeKey);
      if (!mem) return null;
      return {
        assemblyPartId: mem.partId,
        storyStageId: mem.stageId,
        scenarioDirection: mem.scenarioDirection ?? null,
        selectedCompanySymbol: mem.selectedCompanySymbol ?? null,
        expandedCompanySymbol: mem.expandedCompanySymbol ?? null,
        searchQuery: mem.searchQuery,
        filters: mem.filters,
        scrollY: mem.scrollY,
      };
    },
    []
  );

  const rememberPartSelection = useCallback(
    (routeKey: string, partId: string | null, scrollY?: number) => {
      rememberViewContext(routeKey, { assemblyPartId: partId, scrollY });
    },
    [rememberViewContext]
  );

  const rememberStageSelection = useCallback(
    (routeKey: string, stageId: string | null, scrollY?: number) => {
      rememberViewContext(routeKey, { storyStageId: stageId, scrollY });
    },
    [rememberViewContext]
  );

  const navigate = useCallback(
    (
      rawNext: RouteState,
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
    ) => {
      document.querySelectorAll("dialog[open]").forEach((el) => {
        try {
          (el as HTMLDialogElement).close();
        } catch {
          // Ignore already-closed dialog
        }
      });
      setActiveCitation(null);
      setIsMethodologyOpen(false);

      const rc = options?.returnContext;
      const currentScrollY =
        typeof rc?.scrollY === "number"
          ? rc.scrollY
          : typeof options?.fromScrollY === "number"
            ? options.fromScrollY
            : typeof window !== "undefined"
              ? window.scrollY
              : 0;
      const activePartId =
        rc?.assemblyPartId ??
        options?.fromPartId ??
        (rawNext.view === "company" ? rawNext.fromPartId : undefined) ??
        undefined;
      const activeStageId =
        rc?.storyStageId ??
        options?.fromStageId ??
        (rawNext.view === "company" ? rawNext.fromStageId : undefined) ??
        undefined;
      const activeScenarioDir =
        rc?.scenarioDirection ??
        options?.fromScenarioDir ??
        (rawNext.view === "company" ? rawNext.fromScenarioDir : undefined) ??
        undefined;
      const activeExpandedSymbol =
        rc?.expandedCompanySymbol ??
        options?.fromExpandedSymbol ??
        (rawNext.view === "company" ? rawNext.fromExpandedSymbol : undefined) ??
        undefined;
      const activeSelectedSymbol =
        rc?.selectedCompanySymbol ??
        (rawNext.view === "company" ? rawNext.symbol : undefined) ??
        undefined;

      // Save current route's full ReturnContext so Back restores exact state & scroll position
      const currentMemKey = getRouteMemoryKey(route);
      if (currentMemKey) {
        const existing = partScrollMemoryRef.current.get(currentMemKey);
        partScrollMemoryRef.current.set(currentMemKey, {
          partId: activePartId ?? existing?.partId ?? null,
          stageId: activeStageId ?? existing?.stageId ?? null,
          scenarioDirection: activeScenarioDir ?? existing?.scenarioDirection ?? null,
          selectedCompanySymbol: activeSelectedSymbol ?? existing?.selectedCompanySymbol ?? null,
          expandedCompanySymbol: activeExpandedSymbol ?? existing?.expandedCompanySymbol ?? null,
          searchQuery:
            rc?.searchQuery ?? (route.view === "search" ? route.query : existing?.searchQuery),
          filters: rc?.filters ?? (route.view === "search" ? route.lenses : existing?.filters),
          scrollY: currentScrollY,
        });
      }

      let hydratedCurrentRoute: RouteState = route;
      if (route.view === "theme") {
        hydratedCurrentRoute = {
          ...route,
          focusPartId: activePartId ?? route.focusPartId,
          focusStageId: activeStageId ?? route.focusStageId,
          scenarioDirection: activeScenarioDir ?? route.scenarioDirection,
          expandSymbol: activeExpandedSymbol ?? route.expandSymbol,
        };
      } else if (route.view === "supertheme" && activePartId) {
        hydratedCurrentRoute = { ...route, focusPartId: activePartId };
      } else if (route.view === "search" && (rc?.searchQuery !== undefined || rc?.filters !== undefined)) {
        hydratedCurrentRoute = {
          ...route,
          query: rc?.searchQuery ?? route.query,
          lenses: rc?.filters ?? route.lenses,
        };
      }

      // Infer clean return origin & label from current route so Search -> Company shows "← Search" (#220)
      const inferredOrigin: NavigationOrigin =
        options?.fromOrigin ??
        rc?.fromOrigin ??
        (rawNext.view === "company" ? rawNext.fromOrigin : undefined) ??
        (route.view === "search"
          ? "search"
          : route.view === "theme" || route.view === "value-chain"
            ? "theme"
            : route.view === "supertheme"
              ? "supertheme"
              : route.view === "scenarios"
                ? "scenarios"
                : route.view === "characteristics"
                  ? "characteristics"
                  : route.view === "directory"
                    ? "directory"
                    : route.view === "trails"
                      ? "trails"
                      : "home");

      const inferredLabel: string | undefined =
        options?.fromLabel ??
        rc?.fromLabel ??
        (rawNext.view === "company" ? rawNext.fromLabel : undefined) ??
        (inferredOrigin === "search"
          ? "Search"
          : inferredOrigin === "theme" && (route.view === "theme" || route.view === "value-chain")
            ? themeById.get(resolveThemeId(route.themeId))?.name
            : inferredOrigin === "supertheme" && route.view === "supertheme"
              ? superthemeById.get(route.superthemeId)?.title
              : inferredOrigin === "scenarios"
                ? "Economic scenarios"
                : inferredOrigin === "characteristics"
                  ? "Business characteristics"
                  : inferredOrigin === "directory"
                    ? "All themes"
                    : inferredOrigin === "trails"
                      ? "Saved"
                      : "Home");

      const next: RouteState =
        rawNext.view === "theme"
          ? { ...rawNext, themeId: resolveThemeId(rawNext.themeId) }
          : rawNext.view === "value-chain"
            ? { ...rawNext, themeId: resolveThemeId(rawNext.themeId) }
            : rawNext.view === "company"
              ? {
                  ...rawNext,
                  fromOrigin: inferredOrigin,
                  fromLabel: inferredLabel,
                  fromSearchQuery:
                    rawNext.fromSearchQuery ??
                    (inferredOrigin === "search"
                      ? rc?.searchQuery ?? (route.view === "search" ? route.query : undefined)
                      : undefined),
                  fromThemeId:
                    inferredOrigin === "search"
                      ? undefined
                      : rawNext.fromThemeId
                        ? resolveThemeId(rawNext.fromThemeId)
                        : undefined,
                  fromPartId: rawNext.fromPartId ?? activePartId,
                  fromStageId: rawNext.fromStageId ?? activeStageId,
                  fromScenarioDir: rawNext.fromScenarioDir ?? activeScenarioDir,
                  fromExpandedSymbol: rawNext.fromExpandedSymbol ?? activeExpandedSymbol,
                  fromScrollY: rawNext.fromScrollY ?? currentScrollY,
                }
              : rawNext;

      const shouldRecord = options?.recordTrail !== false;
      historyStackRef.current.push({
        route: hydratedCurrentRoute,
        fromOrigin: inferredOrigin,
        fromLabel: inferredLabel,
        scrollY: currentScrollY,
        focusPartId: activePartId,
        focusStageId: activeStageId,
        assemblyPartId: activePartId ?? null,
        storyStageId: activeStageId ?? null,
        scenarioDirection: activeScenarioDir ?? null,
        selectedCompanySymbol: activeSelectedSymbol ?? null,
        expandedCompanySymbol: activeExpandedSymbol ?? null,
        searchQuery: rc?.searchQuery ?? (route.view === "search" ? route.query : undefined),
        filters: rc?.filters ?? (route.view === "search" ? route.lenses : undefined),
      });
      if (historyStackRef.current.length > 30) {
        historyStackRef.current.shift();
      }

      if (shouldRecord && (next.view === "theme" || next.view === "value-chain")) {
        recordThemeVisit(next.themeId, options?.viaSymbol, options?.viaEdgeVerb);
      }

      const nextHash = serializeRouteToHash(next);
      runWithViewTransition(() => {
        setRoute(next);
        if (window.location.hash !== nextHash) {
          window.history.pushState(null, "", nextHash);
        }
      });
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    },
    [recordThemeVisit, resolveThemeId, route, superthemeById, themeById]
  );

  const goBack = useCallback(() => {
    document.querySelectorAll("dialog[open]").forEach((el) => {
      try {
        (el as HTMLDialogElement).close();
      } catch {
        // Ignore already-closed dialog
      }
    });
    setActiveCitation(null);
    setIsMethodologyOpen(false);

    const frame = historyStackRef.current.pop();
    if (frame) {
      const memKey = getRouteMemoryKey(frame.route);
      const remembered = memKey ? partScrollMemoryRef.current.get(memKey) : undefined;
      const focusPartId =
        frame.focusPartId ??
        frame.assemblyPartId ??
        (route.view === "company" ? route.fromPartId : undefined) ??
        remembered?.partId ??
        undefined;
      const focusStageId =
        frame.focusStageId ??
        frame.storyStageId ??
        (route.view === "company" ? route.fromStageId : undefined) ??
        remembered?.stageId ??
        undefined;
      const scenarioDirection =
        frame.scenarioDirection ??
        (route.view === "company" ? route.fromScenarioDir : undefined) ??
        remembered?.scenarioDirection ??
        undefined;
      const expandedSymbol =
        frame.expandedCompanySymbol ??
        (route.view === "company" ? route.fromExpandedSymbol : undefined) ??
        remembered?.expandedCompanySymbol ??
        undefined;

      let restoredRoute: RouteState = frame.route;
      if (frame.route.view === "theme") {
        restoredRoute = {
          ...frame.route,
          focusPartId: focusPartId ?? frame.route.focusPartId,
          focusStageId: focusStageId ?? frame.route.focusStageId,
          scenarioDirection: scenarioDirection ?? frame.route.scenarioDirection,
          expandSymbol: expandedSymbol ?? frame.route.expandSymbol,
        };
      } else if (frame.route.view === "supertheme" && focusPartId) {
        restoredRoute = { ...frame.route, focusPartId };
      } else if (frame.route.view === "search") {
        restoredRoute = {
          ...frame.route,
          query: frame.searchQuery ?? remembered?.searchQuery ?? frame.route.query,
          lenses: frame.filters ?? remembered?.filters ?? frame.route.lenses,
        };
      }

      const targetScrollY =
        frame.scrollY > 0
          ? frame.scrollY
          : route.view === "company" && typeof route.fromScrollY === "number" && route.fromScrollY > 0
            ? route.fromScrollY
            : remembered?.scrollY ?? 0;

      const prevHash = serializeRouteToHash(restoredRoute);
      runWithViewTransition(() => {
        setRoute(restoredRoute);
        window.history.replaceState(null, "", prevHash);
      });
      restoreWindowScroll(targetScrollY);
      return;
    }

    // Direct-link fallback: return cleanly to Search when origin=search, or ?from=thm_...
    if (route.view === "company" && route.fromOrigin === "search") {
      const returnRoute: RouteState = {
        view: "search",
        query: route.fromSearchQuery,
      };
      const returnHash = serializeRouteToHash(returnRoute);
      runWithViewTransition(() => {
        setRoute(returnRoute);
        window.history.replaceState(null, "", returnHash);
      });
      const mem = partScrollMemoryRef.current.get(`search:${route.fromSearchQuery ?? ""}::`);
      restoreWindowScroll(route.fromScrollY ?? mem?.scrollY ?? 0);
      return;
    }

    if (route.view === "company" && route.fromThemeId) {
      const targetThemeId = resolveThemeId(route.fromThemeId);
      const mem = partScrollMemoryRef.current.get(`theme:${targetThemeId}`);
      const returnRoute: RouteState = {
        view: "theme",
        themeId: targetThemeId,
        focusPartId: route.fromPartId ?? mem?.partId ?? undefined,
        focusStageId: route.fromStageId ?? mem?.stageId ?? undefined,
        scenarioDirection: route.fromScenarioDir ?? mem?.scenarioDirection ?? undefined,
        expandSymbol: route.fromExpandedSymbol ?? mem?.expandedCompanySymbol ?? undefined,
      };
      const returnHash = serializeRouteToHash(returnRoute);
      runWithViewTransition(() => {
        setRoute(returnRoute);
        window.history.replaceState(null, "", returnHash);
      });
      restoreWindowScroll(route.fromScrollY ?? mem?.scrollY ?? 0);
      return;
    }

    navigate({ view: "home", archetypeFilter: "ALL" }, { recordTrail: false });
  }, [navigate, resolveThemeId, route]);

  const toggleMonochromeQuotes = useCallback(() => {
    setMonochromeQuotes((v) => !v);
  }, []);

  const openMethodology = useCallback(() => {
    setIsMethodologyOpen(true);
  }, []);

  const closeMethodology = useCallback(() => {
    setIsMethodologyOpen(false);
  }, []);

  const getTheme = useCallback(
    (id: string) => themeById.get(resolveThemeId(id)),
    [resolveThemeId, themeById]
  );

  const getFamily = useCallback((familyId: string) => familyById.get(familyId), [familyById]);

  const getThemesForFamily = useCallback(
    (familyId: string): readonly ThemeCard[] => themesByFamilyId.get(familyId) ?? EMPTY_THEMES,
    [themesByFamilyId]
  );

  const getSubthemes = useCallback(
    (themeId: string): readonly ThemeCard[] =>
      subthemesByThemeId.get(resolveThemeId(themeId)) ?? EMPTY_THEMES,
    [resolveThemeId, subthemesByThemeId]
  );

  const getDeduplicatedThemeCompanyCount = useCallback(
    (themeId: string): number => dedupThemeCountById.get(resolveThemeId(themeId)) ?? 0,
    [dedupThemeCountById, resolveThemeId]
  );

  const getThemeCompanyCountSummary = useCallback(
    (themeId: string): ThemeCompanyCountSummary =>
      themeCompanyCountSummaryById.get(resolveThemeId(themeId)) ?? EMPTY_THEME_COUNT_SUMMARY,
    [resolveThemeId, themeCompanyCountSummaryById]
  );

  const getJourneyForTheme = useCallback(
    (themeId: string): MoneyFlowJourney | undefined => {
      if (!atlas) return undefined;
      const canonicalId = resolveThemeId(themeId);
      if (canonicalId === "thm_urbanisation") {
        return atlas.moneyFlowJourneys.find((j) => j.journeyId.includes("urbanisation"));
      }
      return atlas.moneyFlowJourneys.find((j) =>
        j.steps.some((s) => s.linkedThemeId === canonicalId)
      );
    },
    [atlas, resolveThemeId]
  );

  const getArchetype = useCallback(
    (id: ThemeArchetypeId) => archetypeById.get(id),
    [archetypeById]
  );

  const getCompany = useCallback(
    (symbolOrIsinOrId: string) => companyByKey.get(symbolOrIsinOrId.toUpperCase()),
    [companyByKey]
  );

  const getQuote = useCallback(
    (symbol: string, isin?: string | null): SecondaryEodQuote | null => {
      if (!quotes) return null;
      const bySym = quotes.quotesBySymbol[symbol.toUpperCase()];
      if (bySym) return bySym;
      if (isin && quotes.quotesByIsin[isin]) return quotes.quotesByIsin[isin];
      return null;
    },
    [quotes]
  );

  const getCompanyLogoPath = useCallback(
    (symbol: string): string | null => {
      if (!logoManifest || !symbol) return null;
      const key = symbol.trim().toUpperCase();
      const rawPath = logoManifest.logos[key]?.path;
      return rawPath ? resolveAssetUrl(rawPath) : null;
    },
    [logoManifest]
  );

  const search = useCallback(
    (query: string, options?: SearchOptions): EnhancedSearchResult => {
      return searchLattice(searchIndex, query, options);
    },
    [searchIndex]
  );

  const getCompanyMemberships = useCallback(
    (symbolOrIsin: string): CompanyMembershipsResult => {
      if (!symbolOrIsin) return EMPTY_MEMBERSHIPS;
      return membershipsByKey.get(symbolOrIsin.toUpperCase()) ?? EMPTY_MEMBERSHIPS;
    },
    [membershipsByKey]
  );

  const getCompanyEconomicSensitivities = useCallback(
    (symbolOrIsin: string): readonly CompanyEconomicSensitivity[] => {
      if (!symbolOrIsin) return EMPTY_COMPANY_SENSITIVITIES;
      return companyEconomicSensitivitiesByKey.get(symbolOrIsin.toUpperCase()) ?? EMPTY_COMPANY_SENSITIVITIES;
    },
    [companyEconomicSensitivitiesByKey]
  );

  const getCompanyFinancialDisclosures = useCallback(
    (symbolOrIsin: string): StructuredFinancialDisclosures | null => {
      if (!symbolOrIsin) return null;
      const comp = companyByKey.get(symbolOrIsin.toUpperCase());
      return comp?.financialDisclosures ?? null;
    },
    [companyByKey]
  );

  const getConsolidatedCompanySources = useCallback(
    (symbolOrIsin: string): readonly ConsolidatedSourceDocument[] => {
      if (!symbolOrIsin) return EMPTY_CONSOLIDATED_SOURCES;
      return consolidatedSourcesByKey.get(symbolOrIsin.toUpperCase()) ?? EMPTY_CONSOLIDATED_SOURCES;
    },
    [consolidatedSourcesByKey]
  );

  const getSupertheme = useCallback(
    (idOrSlug: string): SuperthemeDefinition | undefined => superthemeById.get(idOrSlug),
    [superthemeById]
  );

  const getThemesForSupertheme = useCallback(
    (superthemeId: string): readonly ThemeCard[] => {
      const sup = superthemeById.get(superthemeId);
      return sup ? themesBySuperthemeId.get(sup.id) ?? EMPTY_THEMES : EMPTY_THEMES;
    },
    [superthemeById, themesBySuperthemeId]
  );

  const getSuperthemesForTheme = useCallback(
    (themeId: string): readonly SuperthemeDefinition[] =>
      superthemesForThemeId.get(resolveThemeId(themeId)) ?? EMPTY_SUPERTHEMES,
    [resolveThemeId, superthemesForThemeId]
  );

  const getDeduplicatedSuperthemeCompanyCount = useCallback(
    (superthemeId: string): number => {
      const sup = superthemeById.get(superthemeId);
      return sup ? dedupSuperthemeCountById.get(sup.id) ?? 0 : 0;
    },
    [dedupSuperthemeCountById, superthemeById]
  );

  const getThemeRoleGroups = useCallback(
    (themeId: string): readonly ResolvedThemeRoleGroup[] =>
      roleGroupsByThemeId.get(resolveThemeId(themeId)) ?? EMPTY_ROLE_GROUPS,
    [resolveThemeId, roleGroupsByThemeId]
  );

  const getThemeConnections = useCallback(
    (themeId: string): readonly ResolvedThemeConnection[] =>
      connectionsByThemeId.get(resolveThemeId(themeId)) ?? EMPTY_CONNECTIONS,
    [connectionsByThemeId, resolveThemeId]
  );

  const getSupplyChainGraph = useCallback(
    (themeId: string): SupplyChainGraph =>
      supplyChainByThemeId.get(resolveThemeId(themeId)) ?? EMPTY_SUPPLY_CHAIN_GRAPH,
    [resolveThemeId, supplyChainByThemeId]
  );

  const getAssembly = useCallback(
    (assemblyId: string): InteractiveAssemblySpec | undefined => assemblyById.get(assemblyId),
    [assemblyById]
  );

  const getAssemblyForTheme = useCallback(
    (themeId: string): InteractiveAssemblySpec | undefined =>
      assemblyByThemeId.get(resolveThemeId(themeId)),
    [assemblyByThemeId, resolveThemeId]
  );

  const getVisualStory = useCallback(
    (storyId: string): VisualStorySpec | undefined => visualStoryById.get(storyId),
    [visualStoryById]
  );

  const getVisualStoriesForTheme = useCallback(
    (themeId: string): readonly VisualStorySpec[] =>
      visualStoriesByThemeId.get(resolveThemeId(themeId)) ?? EMPTY_VISUAL_STORIES,
    [resolveThemeId, visualStoriesByThemeId]
  );

  const getStoriesForTheme = getVisualStoriesForTheme;

  const getThemeEconomicSensitivities = useCallback(
    (themeId: string): readonly ThemeEconomicSensitivityLink[] =>
      economicSensitivitiesByThemeId.get(resolveThemeId(themeId)) ?? EMPTY_SENSITIVITY_LINKS,
    [economicSensitivitiesByThemeId, resolveThemeId]
  );

  const getVisualStoryForSupertheme = useCallback(
    (superthemeId: string): VisualStorySpec | undefined => {
      const sup = superthemeById.get(superthemeId);
      return sup ? visualStoryBySuperthemeId.get(sup.id) : undefined;
    },
    [superthemeById, visualStoryBySuperthemeId]
  );

  const getEconomicScenarios = useCallback(
    (): readonly ThemeCard[] => economicScenarios,
    [economicScenarios]
  );

  const getScenarioIllustration = useCallback(
    (scenarioId: string): IllustrationAsset => {
      const canonical = resolveThemeId(scenarioId);
      const theme = themeById.get(canonical);
      const mapped = SCENARIO_ILLUSTRATION_MAP[canonical];
      if (theme?.sketchImage && !isBlender3dAsset(theme.sketchImage)) {
        return {
          src: resolveAssetUrl(theme.sketchImage),
          fallbackSrc: resolveAssetUrl(
            mapped?.fallbackSrc ?? "/illustrations/sketch_collection_scenarios.png"
          ),
          alt: theme.sketchAlt || mapped?.alt || `Technical editorial illustration for ${theme.name}`,
          mode: "editorial",
        };
      }
      if (mapped) {
        return {
          ...mapped,
          src: resolveAssetUrl(mapped.src),
          fallbackSrc: mapped.fallbackSrc ? resolveAssetUrl(mapped.fallbackSrc) : undefined,
        };
      }
      return {
        src: resolveAssetUrl("/illustrations/sketch_collection_scenarios.png"),
        fallbackSrc: resolveAssetUrl("/illustrations/sketch_collection_scenarios.png"),
        alt: `Technical editorial illustration for ${theme?.name ?? canonical}`,
        mode: "editorial",
      };
    },
    [resolveThemeId, themeById]
  );

  const getScenarioInteractiveModel = useCallback(
    (scenarioId: string): ScenarioInteractiveComparison | null => {
      const canonical = resolveThemeId(scenarioId);
      const theme = themeById.get(canonical);
      if (theme?.macroDetails?.interactiveComparison) {
        return theme.macroDetails.interactiveComparison;
      }
      if (canonical === "thm_gold_prices_change") {
        return {
          ...DEFAULT_GOLD_INTERACTIVE_COMPARISON,
          states: DEFAULT_GOLD_INTERACTIVE_COMPARISON.states.map((st) => ({
            ...st,
            cards: st.cards.map((c) => ({
              ...c,
              illustration: resolveAssetUrl(c.illustration),
            })),
          })),
        };
      }
      return null;
    },
    [resolveThemeId, themeById]
  );

  const getCollectionIllustration = useCallback(
    (kind: "characteristics" | "scenarios"): IllustrationAsset => {
      const fallback = COLLECTION_SKETCH_MAP[kind];
      const rawSrc = atlas?.collectionIllustrations?.[kind];
      const src = resolveAssetUrl(rawSrc && !isBlender3dAsset(rawSrc) ? rawSrc : fallback.src);
      return {
        src,
        fallbackSrc: fallback.fallbackSrc ? resolveAssetUrl(fallback.fallbackSrc) : undefined,
        alt: fallback.alt,
        mode: "editorial",
      };
    },
    [atlas]
  );

  const getThemeSketch = useCallback(
    (themeOrId: ThemeCard | string): IllustrationAsset => {
      const theme = typeof themeOrId === "string" ? getTheme(themeOrId) : themeOrId;
      const themeId = typeof themeOrId === "string" ? resolveThemeId(themeOrId) : themeOrId.themeId;

      // V5: All 8 Economic Scenarios carry bespoke pure-#FFFFFF pen-and-ink plates
      if (theme?.themeKind === "MACRO_SCENARIO" || SCENARIO_ILLUSTRATION_MAP[themeId]) {
        return getScenarioIllustration(themeId);
      }

      const mapped = DEFAULT_THEME_SKETCH_MAP[themeId];
      const mode: ThemeIllustrationMode =
        theme?.illustrationMode ??
        mapped?.mode ??
        (theme && theme.themeKind !== "BUSINESS_ACTIVITY" ? "typography" : "editorial");

      if (mode === "typography") {
        const fb = theme?.legacySketchImage ?? mapped?.fallbackSrc;
        return {
          src: "",
          fallbackSrc: fb ? resolveAssetUrl(fb) : undefined,
          alt: theme?.sketchAlt || mapped?.alt || `${theme?.name ?? themeId}`,
          mode: "typography",
        };
      }
      if (theme?.sketchImage && !isBlender3dAsset(theme.sketchImage)) {
        const fb = theme.legacySketchImage ?? mapped?.fallbackSrc;
        return {
          src: resolveAssetUrl(theme.sketchImage),
          fallbackSrc: fb ? resolveAssetUrl(fb) : undefined,
          alt: theme.sketchAlt || mapped?.alt || `Technical editorial illustration for ${theme.name}`,
          mode: "editorial",
        };
      }
      if (mapped) {
        return {
          ...mapped,
          src: resolveAssetUrl(mapped.src),
          fallbackSrc: mapped.fallbackSrc ? resolveAssetUrl(mapped.fallbackSrc) : undefined,
        };
      }
      if (theme?.primarySuperthemeId && SUPERTHEME_SKETCH_MAP[theme.primarySuperthemeId]) {
        const supSketch = SUPERTHEME_SKETCH_MAP[theme.primarySuperthemeId];
        return {
          ...supSketch,
          src: resolveAssetUrl(supSketch.src),
          fallbackSrc: supSketch.fallbackSrc ? resolveAssetUrl(supSketch.fallbackSrc) : undefined,
        };
      }
      return {
        src: getFallbackSketchForFamily(theme?.familyId, theme?.themeKind),
        alt: `Technical editorial illustration for ${theme?.name ?? themeId}`,
        mode: "editorial",
      };
    },
    [getScenarioIllustration, getTheme, resolveThemeId]
  );

  const getCompanyIllustration = useCallback(
    (symbol: string, primaryThemeId?: string | null): CompanyIllustration | null => {
      const sym = symbol.trim().toUpperCase();
      if (!sym) return null;

      // 1. Respect explicit audited `profileIllustration` on CompanyProfile (including explicit `null` — #224/#225!)
      const company = companyByKey.get(sym);
      if (company && company.profileIllustration !== undefined) {
        if (company.profileIllustration === null) return null;
        return {
          src: resolveAssetUrl(company.profileIllustration),
          alt:
            company.profileIllustrationAlt ||
            `Technical editorial illustration for ${company.companyName}`,
          isBespoke: Boolean(COMPANY_EDITORIAL_ILLUSTRATION_MAP[sym]),
        };
      }

      // 2. Bespoke flagship company editorial plates
      const bespoke = COMPANY_EDITORIAL_ILLUSTRATION_MAP[sym];
      if (bespoke) {
        return {
          src: resolveAssetUrl(bespoke.src),
          alt: bespoke.alt,
          isBespoke: true,
        };
      }

      // 3. Verified accurate per-company override (e.g. IRCTC -> railway, POWERGRID -> HV transmission, MANAPPURAM -> gold vault)
      const override = COMPANY_ACCURATE_ILLUSTRATION_OVERRIDES[sym];
      if (override) {
        return {
          src: resolveAssetUrl(override.src),
          alt: override.alt,
          isBespoke: false,
        };
      }

      // 4. Explicit omission for outlier companies whose product differs from their theme artwork
      if (COMPANY_OMIT_ILLUSTRATION_SYMBOLS.has(sym)) {
        return null;
      }

      // 5. Inherit ONLY from homogeneous single-industry themes in SAFE_COMPANY_INHERIT_THEME_IDS
      //    NEVER force an umbrella or multi-subsector plate onto a company!
      const memberships = membershipsByKey.get(sym);
      const candidateTheme =
        (primaryThemeId ? getTheme(primaryThemeId) : undefined) ??
        memberships?.active.find((e) => e.theme.themeKind === "BUSINESS_ACTIVITY")?.theme;

      if (
        !candidateTheme ||
        candidateTheme.themeKind !== "BUSINESS_ACTIVITY" ||
        !SAFE_COMPANY_INHERIT_THEME_IDS.has(candidateTheme.themeId)
      ) {
        return null;
      }

      const themePlate = getThemeSketch(candidateTheme);
      if (!themePlate || themePlate.mode === "typography" || !themePlate.src) {
        return null;
      }

      return {
        src: resolveAssetUrl(themePlate.src),
        fallbackSrc: themePlate.fallbackSrc ? resolveAssetUrl(themePlate.fallbackSrc) : undefined,
        alt: themePlate.alt || `Technical editorial illustration for ${candidateTheme.name}`,
        isBespoke: false,
      };
    },
    [companyByKey, getTheme, getThemeSketch, membershipsByKey]
  );

  const matchesCapTier = useCallback(
    (item: { capTier?: SpecificCapTier; niftySubindex?: string; nseSymbol?: string }): boolean => {
      if (capTier === "ALL") return true;
      if (item.capTier) return item.capTier === capTier;
      if (item.nseSymbol) {
        const comp = companyByKey.get(item.nseSymbol.toUpperCase());
        if (comp) return comp.capTier === capTier;
      }
      if (item.niftySubindex) return deriveCapTier(item.niftySubindex) === capTier;
      return true;
    },
    [capTier, companyByKey]
  );

  const rewindTrailTo = useCallback(
    (themeId: string) => {
      const canonicalId = resolveThemeId(themeId);
      setTrail((prev) => {
        const idx = prev.findIndex((s) => s.themeId === canonicalId);
        return idx >= 0 ? prev.slice(0, idx + 1) : prev;
      });
      navigate({ view: "theme", themeId: canonicalId }, { recordTrail: false });
    },
    [navigate, resolveThemeId]
  );

  const clearTrail = useCallback(() => setTrail([]), []);

  const saveCurrentTrail = useCallback(
    (customTitle?: string): SavedTrail | null => {
      if (trail.length === 0) return null;
      const defaultTitle = trail.map((s) => s.themeName.split("&")[0].trim()).join(" → ");
      const item: SavedTrail = {
        id: `trail_${Date.now()}`,
        title: customTitle?.trim() || defaultTitle,
        steps: [...trail],
        savedAtIso: new Date().toISOString(),
      };
      setSavedTrails((prev) => [item, ...prev].slice(0, 30));
      return item;
    },
    [trail]
  );

  const deleteSavedTrail = useCallback((id: string) => {
    setSavedTrails((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleBookmarkTheme = useCallback((themeId: string) => {
    setBookmarkedThemeIds((prev) =>
      prev.includes(themeId) ? prev.filter((id) => id !== themeId) : [themeId, ...prev]
    );
  }, []);

  const isThemeBookmarked = useCallback(
    (themeId: string) => bookmarkedThemeIds.includes(themeId),
    [bookmarkedThemeIds]
  );

  const saveNote = useCallback(
    (input: {
      kind: SavedNote["kind"];
      nseSymbol?: string;
      companyName?: string;
      themeId?: string;
      themeName?: string;
      noteText?: string;
    }): SavedNote => {
      const discoveryPath = trail.map((s) => s.themeName);
      const created: SavedNote = {
        id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        kind: input.kind,
        nseSymbol: input.nseSymbol,
        companyName: input.companyName,
        themeId: input.themeId,
        themeName: input.themeName,
        discoveryPath:
          discoveryPath.length > 0
            ? discoveryPath
            : input.themeName
              ? [input.themeName]
              : ["Atlas"],
        noteText: input.noteText ?? "",
        savedAtIso: new Date().toISOString(),
      };
      setSavedNotes((prev) => {
        const filtered = prev.filter(
          (n) => !(n.nseSymbol === input.nseSymbol && n.themeId === input.themeId && n.kind === input.kind)
        );
        return [created, ...filtered];
      });
      return created;
    },
    [trail]
  );

  const updateNoteText = useCallback((id: string, noteText: string) => {
    setSavedNotes((prev) => prev.map((n) => (n.id === id ? { ...n, noteText } : n)));
  }, []);

  const deleteNote = useCallback((id: string) => {
    setSavedNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const hasSavedNote = useCallback(
    (nseSymbol?: string, themeId?: string) =>
      savedNotes.some((n) => n.nseSymbol === nseSymbol && n.themeId === themeId),
    [savedNotes]
  );

  const openCitation = useCallback((payload: CitationModalPayload) => {
    if (document.activeElement instanceof HTMLElement) {
      lastModalTriggerRef.current = document.activeElement;
    }
    setActiveCitation(payload);
  }, []);

  const closeCitation = useCallback(() => {
    setActiveCitation(null);
    const trigger = lastModalTriggerRef.current;
    if (trigger && trigger.isConnected) {
      requestAnimationFrame(() => {
        trigger.focus({ preventScroll: true });
      });
    }
  }, []);

  const value: LatticeAppContextValue = useMemo(
    () => ({
      atlas,
      roster,
      searchIndex,
      quotes,
      marketIndex,
      logoManifest,
      superthemes,
      visualStories,
      interactiveAssemblies,
      characteristicGroups,
      loading,
      error,
      route,
      activeTab: getPrimaryTabForRoute(route),
      capTier,
      monochromeQuotes,
      trail,
      savedNotes,
      savedTrails,
      bookmarkedThemeIds,
      activeCitation,
      isMethodologyOpen,
      navigate,
      goBack,
      rememberPartSelection,
      rememberStageSelection,
      rememberViewContext,
      getRememberedViewContext,
      setCapTier: setCapTierState,
      toggleMonochromeQuotes,
      resolveThemeId,
      getTheme,
      getFamily,
      getThemesForFamily,
      getSubthemes,
      getDeduplicatedThemeCompanyCount,
      getThemeCompanyCountSummary,
      getJourneyForTheme,
      getArchetype,
      getCompany,
      getQuote,
      getCompanyLogoPath,
      search,
      getCompanyMemberships,
      getCompanyEconomicSensitivities,
      getCompanyFinancialDisclosures,
      getConsolidatedCompanySources,
      matchesCapTier,
      getSupertheme,
      getThemesForSupertheme,
      getSuperthemesForTheme,
      getDeduplicatedSuperthemeCompanyCount,
      getThemeRoleGroups,
      getThemeConnections,
      getSupplyChainGraph,
      getAssembly,
      getAssemblyForTheme,
      getVisualStory,
      getVisualStoriesForTheme,
      getStoriesForTheme,
      getVisualStoryForSupertheme,
      getThemeEconomicSensitivities,
      getEconomicScenarios,
      getScenarioIllustration,
      getScenarioInteractiveModel,
      getCompanyIllustration,
      getCollectionIllustration,
      getThemeSketch,
      rewindTrailTo,
      clearTrail,
      saveCurrentTrail,
      deleteSavedTrail,
      toggleBookmarkTheme,
      isThemeBookmarked,
      saveNote,
      updateNoteText,
      deleteNote,
      hasSavedNote,
      openCitation,
      closeCitation,
      openMethodology,
      closeMethodology,
    }),
    [
      atlas,
      roster,
      searchIndex,
      quotes,
      marketIndex,
      logoManifest,
      superthemes,
      visualStories,
      interactiveAssemblies,
      characteristicGroups,
      loading,
      error,
      route,
      capTier,
      monochromeQuotes,
      trail,
      savedNotes,
      savedTrails,
      bookmarkedThemeIds,
      activeCitation,
      isMethodologyOpen,
      navigate,
      goBack,
      rememberPartSelection,
      rememberStageSelection,
      rememberViewContext,
      getRememberedViewContext,
      toggleMonochromeQuotes,
      resolveThemeId,
      getTheme,
      getFamily,
      getThemesForFamily,
      getSubthemes,
      getDeduplicatedThemeCompanyCount,
      getThemeCompanyCountSummary,
      getJourneyForTheme,
      getArchetype,
      getCompany,
      getQuote,
      getCompanyLogoPath,
      search,
      getCompanyMemberships,
      getCompanyEconomicSensitivities,
      getCompanyFinancialDisclosures,
      getConsolidatedCompanySources,
      matchesCapTier,
      getSupertheme,
      getThemesForSupertheme,
      getSuperthemesForTheme,
      getDeduplicatedSuperthemeCompanyCount,
      getThemeRoleGroups,
      getThemeConnections,
      getSupplyChainGraph,
      getAssembly,
      getAssemblyForTheme,
      getVisualStory,
      getVisualStoriesForTheme,
      getStoriesForTheme,
      getVisualStoryForSupertheme,
      getThemeEconomicSensitivities,
      getEconomicScenarios,
      getScenarioIllustration,
      getScenarioInteractiveModel,
      getCompanyIllustration,
      getCollectionIllustration,
      getThemeSketch,
      rewindTrailTo,
      clearTrail,
      saveCurrentTrail,
      deleteSavedTrail,
      toggleBookmarkTheme,
      isThemeBookmarked,
      saveNote,
      updateNoteText,
      deleteNote,
      hasSavedNote,
      openCitation,
      closeCitation,
      openMethodology,
      closeMethodology,
    ]
  );

  return React.createElement(LatticeContext.Provider, { value }, children);
}

export function useLattice(): LatticeAppContextValue {
  const ctx = useContext(LatticeContext);
  if (!ctx) {
    throw new Error("useLattice() must be used inside <LatticeProvider>");
  }
  return ctx;
}

export { ACTIVE_MATURITY_ORDER };
