/**
 * Lattice Stage-1 Data Store, Decoupled 500-Company Roster, Production Search & Router
 *
 * Loads local snapshots:
 *   - /data/atlas-snapshot.json
 *   - /data/quotes-latest.json (strictly isolated — missing/unavailable quotes NEVER block discovery)
 *   - Official NIFTY 500 roster (@lattice/ontology/data/nifty500-roster.json) decoupled from editorial coverage
 * Persists user reading state cleanly in localStorage (zero paid backend).
 */

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  ACTIVE_MATURITY_ORDER,
  ARCHETYPE_TO_PASTEL,
  COMMERCIAL_MATURITY_META,
  EVIDENCE_CERTAINTY_META,
  FINANCIAL_MATERIALITY_META,
  type ArchetypeDefinition,
  type AtlasSnapshot,
  type CapTier,
  type Citation,
  type CitationModalPayload,
  type CitationMode,
  type CommercialMaturity,
  type CompanyProfile,
  type CompanyThemeMembership,
  type CrossSectorConnection,
  type CuratedInquiry,
  type DiscoveryPrompt,
  type EvidenceCertainty,
  type FinancialCharacteristicDef,
  type FinancialMateriality,
  type HomeJuxtaposition,
  type KnownOutsideIssuer,
  type LatticeAppContextValue,
  type MoneyFlowJourney,
  type PastelFamilyId,
  type PrimaryTab,
  type QuotesSnapshot,
  type RosterMeta,
  type RouteState,
  type SavedNote,
  type SavedTrail,
  type SecondaryEodQuote,
  type SourceLinkKind,
  type SpecificCapTier,
  type ThemeArchetypeId,
  type ThemeCard,
  type ThemeFamily,
  type ThemeKind,
  type ThemePolarity,
  type ThreeAxisClassification,
  type TrailStep,
  type ValueChainEdge,
  type ValueChainEdgeType,
} from "./types";
import {
  buildBrowserSearchIndex,
  searchLattice,
  type Nifty500RosterSnapshot,
  type SearchOptions,
  type SearchResult,
} from "./searchEngine";

// ---------------------------------------------------------------------------
// 1. Hand-Drawn Technical Ink Sketch Map + Family Fallbacks
// ---------------------------------------------------------------------------

export const DEFAULT_THEME_SKETCH_MAP: Readonly<Record<string, { src: string; alt: string }>> = {
  thm_robotics: {
    src: "/illustrations/sketch_robotics.png",
    alt: "Pen-and-ink technical sketch of an articulated robotic arm actuator joint",
  },
  thm_precision_engineering: {
    src: "/illustrations/sketch_precision_engineering.png",
    alt: "Pen-and-ink technical sketch of meshing precision gears and a machinist caliper",
  },
  thm_ev_components: {
    src: "/illustrations/sketch_ev_components.png",
    alt: "Pen-and-ink technical sketch of an electric traction motor stator and differential gears",
  },
  thm_semiconductor_packaging_esdm: {
    src: "/illustrations/sketch_semiconductor_osat.png",
    alt: "Pen-and-ink technical sketch of a wire-bonded semiconductor package and leads",
  },
  thm_transformer_grid_bottlenecks: {
    src: "/illustrations/sketch_grid_transformers.png",
    alt: "Pen-and-ink technical sketch of high-voltage power transformer bushings and lattice tower",
  },
  thm_datacentre_cooling_power: {
    src: "/illustrations/sketch_datacentre_power.png",
    alt: "Pen-and-ink technical sketch of modular switchgear cabinets and liquid-cooling manifolds",
  },
  thm_rare_earth_critical_derisking: {
    src: "/illustrations/sketch_rare_earth_motors.png",
    alt: "Pen-and-ink technical sketch of a magnet-free motor rotor lamination cross-section",
  },
  thm_china_plus_one: {
    src: "/illustrations/sketch_china_plus_one.png",
    alt: "Pen-and-ink technical sketch of a sawtooth factory hall beside a port gantry crane",
  },
  thm_falling_crude_oil: {
    src: "/illustrations/sketch_falling_crude.png",
    alt: "Pen-and-ink technical sketch of a jet engine turbofan nacelle beside distillation towers",
  },
  thm_disruption_ai_ev_digital: {
    src: "/illustrations/sketch_transition_watch.png",
    alt: "Pen-and-ink technical sketch contrasting a classic gear with an optical silicon blade",
  },
  thm_negative_wc_pricing_power: {
    src: "/illustrations/sketch_negative_wc.png",
    alt: "Pen-and-ink technical sketch of a precision laboratory balance scale in equilibrium",
  },
  thm_negative_operating_wc: {
    src: "/illustrations/sketch_negative_wc.png",
    alt: "Pen-and-ink technical sketch of a precision laboratory balance scale in equilibrium",
  },
  thm_customers_pay_first: {
    src: "/illustrations/sketch_negative_wc.png",
    alt: "Pen-and-ink technical sketch of a precision laboratory balance scale in equilibrium",
  },
  thm_pricing_power: {
    src: "/illustrations/sketch_negative_wc.png",
    alt: "Pen-and-ink technical sketch of a precision laboratory balance scale in equilibrium",
  },
  thm_railway_modernisation: {
    src: "/illustrations/sketch_railway_modernisation.png",
    alt: "Pen-and-ink technical sketch of a streamlined electric train gliding along viaduct rails",
  },
  thm_metro_urban_rail: {
    src: "/illustrations/sketch_railway_modernisation.png",
    alt: "Pen-and-ink technical sketch of a streamlined electric train gliding along viaduct rails",
  },
  thm_railway_braking_systems: {
    src: "/illustrations/sketch_railway_modernisation.png",
    alt: "Pen-and-ink technical sketch of a streamlined electric train gliding along viaduct rails",
  },
  // Phase 5 additions (4 new hand-drawn sketches)
  thm_urbanisation: {
    src: "/illustrations/sketch_urbanisation.png",
    alt: "Pen-and-ink architectural sketch of apartment towers, metro viaduct, and city utilities",
  },
  thm_sip_economy: {
    src: "/illustrations/sketch_sip_economy.png",
    alt: "Pen-and-ink technical sketch representing steady monthly household savings and fund flows",
  },
  thm_water_wastewater: {
    src: "/illustrations/sketch_water_wastewater.png",
    alt: "Pen-and-ink technical sketch of municipal water filtration vessels and circulation piping",
  },
  thm_diagnostic_test_kits: {
    src: "/illustrations/sketch_diagnostics_health.png",
    alt: "Pen-and-ink technical sketch of laboratory diagnostic glassware and precision medical instruments",
  },
  thm_sexual_reproductive_health: {
    src: "/illustrations/sketch_diagnostics_health.png",
    alt: "Pen-and-ink technical sketch of precision healthcare and diagnostic instruments",
  },
};

export const FAMILY_FALLBACK_SKETCH_MAP: Readonly<Record<string, string>> = {
  fam_growing_cities: "/illustrations/sketch_urbanisation.png",
  fam_markets_savings: "/illustrations/sketch_sip_economy.png",
  fam_banking_lending: "/illustrations/sketch_sip_economy.png",
  fam_insurance_fintech: "/illustrations/sketch_sip_economy.png",
  fam_health_medicines: "/illustrations/sketch_diagnostics_health.png",
  fam_food_farming: "/illustrations/sketch_water_wastewater.png",
  fam_households_retail: "/illustrations/sketch_negative_wc.png",
  fam_travel_media_learning: "/illustrations/sketch_falling_crude.png",
  fam_electricity_clean_energy: "/illustrations/sketch_grid_transformers.png",
  fam_fuels_metals_chemicals: "/illustrations/sketch_falling_crude.png",
  fam_factories_defence: "/illustrations/sketch_robotics.png",
  fam_mobility_rail: "/illustrations/sketch_ev_components.png",
  fam_ports_logistics: "/illustrations/sketch_china_plus_one.png",
  fam_chips_digital_infra: "/illustrations/sketch_semiconductor_osat.png",
  fam_software_services: "/illustrations/sketch_datacentre_power.png",
  fam_ownership_capital: "/illustrations/sketch_negative_wc.png",
  fam_how_cash_moves: "/illustrations/sketch_negative_wc.png",
  fam_what_could_change: "/illustrations/sketch_transition_watch.png",
};

export function hasDedicatedThemeSketch(themeId: string): boolean {
  return Object.prototype.hasOwnProperty.call(DEFAULT_THEME_SKETCH_MAP, themeId);
}

export function getFallbackSketchForFamily(
  familyId?: string | null,
  themeKind?: ThemeKind | null
): string {
  if (familyId && FAMILY_FALLBACK_SKETCH_MAP[familyId]) {
    return FAMILY_FALLBACK_SKETCH_MAP[familyId];
  }
  if (themeKind === "FINANCIAL_CHARACTERISTIC") return "/illustrations/sketch_negative_wc.png";
  if (themeKind === "MACRO_SCENARIO") return "/illustrations/sketch_transition_watch.png";
  return "/illustrations/sketch_precision_engineering.png";
}

export const DEFAULT_THEME_IMAGE_MAP: Readonly<Record<string, { src: string; alt: string }>> =
  DEFAULT_THEME_SKETCH_MAP;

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
      "Over half of auto revenue is electric vehicles, owns Indian railway braking systems, and holds ₹900 Cr of robotics orders.",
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
    searchQuery: "wastewater",
  },
  {
    id: "inq_train_brakes",
    question: "Who supplies the brakes on a train?",
    subtitle: "Rolling stock braking, couplers and rail propulsion systems",
    themeId: "thm_railway_modernisation",
    searchQuery: "railway brakes",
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
// 2. Formatting, Citation Honesty & Deterministic Grouping Helpers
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
 * Strict Citation Honesty Gate (Part I §5 & Part II §3):
 * Returns true ONLY when the excerpt has been programmatically verified
 * word-for-word against the exact linked primary document.
 */
export function isVerbatimVerified(citation: Citation | null | undefined): boolean {
  if (!citation) return false;
  return citation.citationMode === "VERIFIED_EXCERPT" && citation.verifiedVerbatim === true;
}

/**
 * Generates a compact, meaningful source label for mobile & inline drawer rows,
 * e.g. "Q2 FY27 earnings call · p.\u00A016" (non-breaking space prevents "p.\n16" orphan wraps).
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
// 3. Resilient JSON Snapshot Normalizers (camelCase + snake_case tolerant)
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

  // Fail-closed citation honesty: only treat as VERIFIED_EXCERPT when explicitly attested verbatim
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
  const contextThesis = String(pick(raw, "contextThesis", "context_thesis") ?? "");
  const contextualThesis =
    pick<string | null>(raw, "contextualThesis", "contextual_thesis") ?? null;

  return {
    companyId: pick<string>(raw, "companyId", "company_id") ?? company?.companyId,
    isin: isin || company?.isin || "",
    nseSymbol,
    companyName: String(pick(raw, "companyName", "company_name") ?? company?.companyName ?? nseSymbol),
    status:
      pick<string>(raw, "status") === "EXITED_DIVESTED" ? "EXITED_DIVESTED" : "ACTIVE",
    entityRole: pick<string | null>(raw, "entityRole", "entity_role") ?? null,
    isPrimaryBusiness: pick<boolean | undefined>(raw, "isPrimaryBusiness", "is_primary_business"),
    roleSummary,
    economicRole: economicRole || roleSummary,
    plainShareSummary: pick<string | null>(raw, "plainShareSummary", "plain_share_summary") ?? null,
    materialityBasis: pick<string | null>(raw, "materialityBasis", "materiality_basis") ?? null,
    contextThesis,
    contextualThesis: contextualThesis || contextThesis,
    classification: normalizeClassification(pick<RawRecord>(raw, "classification")),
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
      const valueChainEdges: ValueChainEdge[] = rawEdges.map((e) => ({
        targetThemeId: String(pick(e, "targetThemeId", "target_theme_id") ?? ""),
        edgeType: String(
          pick(e, "edgeType", "edge_type") ?? "SHARED_CAPABILITY_BRIDGE"
        ) as ValueChainEdgeType,
        strengthTier: pick<string>(e, "strengthTier", "strength_tier"),
        relationshipVerb: String(pick(e, "relationshipVerb", "relationship_verb") ?? ""),
      }));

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

      return {
        themeId,
        slug: String(pick(t, "slug") ?? themeId),
        name,
        shortName: pick<string | null>(t, "shortName", "short_name") ?? null,
        familyId,
        themeKind,
        status: (pick<"LIVE" | "PENDING" | "REJECTED">(t, "status") ?? "LIVE"),
        archetypeId,
        pastelFamilyId,
        polarity,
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
        macroDetails: pick(t, "macroDetails", "macro_details") ?? null,
        membershipModel: "VARIABLE_EVIDENCE_DRIVEN",
        heroImage: pick<string | null>(t, "heroImage", "hero_image") ?? null,
        heroAlt: pick<string | null>(t, "heroAlt", "hero_alt") ?? null,
        sketchImage:
          pick<string | null>(t, "sketchImage", "sketch_image") ??
          defaultSketch?.src ??
          fallbackSketch,
        sketchAlt:
          pick<string | null>(t, "sketchAlt", "sketch_alt") ??
          defaultSketch?.alt ??
          `Technical ink illustration for ${name}`,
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
        // Reconcile official roster metadata (e.g., BOSCHLTD post-split ISIN, series, aliases)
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
    universe: String(pick(raw, "universe") ?? "NIFTY_500_INDIA"),
    asOfDate: String(pick(raw, "asOfDate", "as_of_date") ?? "2026-12-24"),
    generatedAtIso: pick<string>(raw, "generatedAtIso", "generated_at_iso"),
    rosterMeta,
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

// ---------------------------------------------------------------------------
// 4. URL Hash Routing Helpers (Includes #/themes & #/themes/:familyId)
// ---------------------------------------------------------------------------

export function parseHashToRoute(hashString: string): RouteState {
  const cleaned = hashString.replace(/^#/, "") || "/";
  const [pathname, searchStr = ""] = cleaned.split("?");
  const params = new URLSearchParams(searchStr);
  const segments = pathname.split("/").filter(Boolean);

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
    return {
      view: "theme",
      themeId: decodeURIComponent(segments[1]),
      expandSymbol: params.get("expand")?.toUpperCase() || undefined,
      fromThemeId: params.get("from") || undefined,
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
    return {
      view: "company",
      symbol: decodeURIComponent(segments[1]).toUpperCase(),
      fromThemeId: params.get("from") || undefined,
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
      const q = route.fromThemeId ? `?from=${encodeURIComponent(route.fromThemeId)}` : "";
      return `#/company/${encodeURIComponent(route.symbol)}${q}`;
    }
  }
}

export function getPrimaryTabForRoute(route: RouteState): PrimaryTab {
  if (route.view === "search") return "search";
  if (route.view === "trails") return "trails";
  return "atlas";
}

// ---------------------------------------------------------------------------
// 5. LocalStorage Persistence Helpers
// ---------------------------------------------------------------------------

const STORAGE_KEYS = {
  trail: "lattice:v1:trail",
  notes: "lattice:v1:notes",
  savedTrails: "lattice:v1:savedTrails",
  bookmarkedThemes: "lattice:v1:bookmarkedThemes",
} as const;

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
// 6. React Context Provider & Hook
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
  // 1. Prefer live static network snapshot if staged under /data/nifty500-roster.json
  try {
    const res = await fetch("/data/nifty500-roster.json", { cache: "no-cache" });
    if (res.ok) {
      const parsed = (await res.json()) as Nifty500RosterSnapshot;
      if (parsed && Array.isArray(parsed.issuers) && parsed.issuers.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall through cleanly to bundled official roster snapshot
  }

  // 2. Guaranteed bundled fallback from @lattice/ontology/data/nifty500-roster.json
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
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [route, setRoute] = useState<RouteState>(() =>
    typeof window !== "undefined"
      ? parseHashToRoute(window.location.hash)
      : { view: "home", archetypeFilter: "ALL" }
  );
  const historyStackRef = useRef<RouteState[]>([]);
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

  // Fetch local JSON snapshots + decoupled 500-company official roster on boot
  useEffect(() => {
    let cancelled = false;
    async function loadSnapshots() {
      setLoading(true);
      setError(null);
      try {
        const [atlasRes, quotesRes, officialRoster] = await Promise.all([
          fetch("/data/atlas-snapshot.json", { cache: "no-cache" }).catch(() => null),
          fetch("/data/quotes-latest.json", { cache: "no-cache" }).catch(() => null),
          loadOfficialRoster(),
        ]);

        if (cancelled) return;

        setRoster(officialRoster);

        if (atlasRes && atlasRes.ok) {
          const rawAtlas = (await atlasRes.json()) as RawRecord;
          setAtlas(normalizeAtlasSnapshot(rawAtlas, officialRoster));
        } else if (officialRoster) {
          // Even if atlas-snapshot.json is unavailable, keep 500-company search alive!
          setAtlas(
            normalizeAtlasSnapshot(
              { schemaVersion: "4.0.0", asOfDate: officialRoster.effectiveDate, themes: [], companies: [] },
              officialRoster
            )
          );
        } else {
          setError("Atlas data snapshot (/data/atlas-snapshot.json) is not available yet.");
        }

        // Isolated quote-feed boundary: missing or malformed EOD quotes NEVER block discovery
        if (quotesRes && quotesRes.ok) {
          try {
            const rawQuotes = (await quotesRes.json()) as RawRecord;
            setQuotes(normalizeQuotesSnapshot(rawQuotes));
          } catch {
            // Silently ignore malformed quote feed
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

  // Route-Change Modal Guard (Part III §9): close any open native <dialog> synchronously
  // on browser Back/Forward (`popstate` AND `hashchange`) and restore focus cleanly.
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
      setRoute(parsed);
      const trigger = lastModalTriggerRef.current;
      if (trigger && trigger.isConnected) {
        requestAnimationFrame(() => {
          trigger.focus({ preventScroll: true });
        });
      }
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    };

    window.addEventListener("popstate", handleHistoryNavigation);
    window.addEventListener("hashchange", handleHistoryNavigation);
    return () => {
      window.removeEventListener("popstate", handleHistoryNavigation);
      window.removeEventListener("hashchange", handleHistoryNavigation);
    };
  }, []);

  // Memoized decoupled production search index across all 500 official NIFTY 500 issuers
  const searchIndex = useMemo(() => {
    if (!atlas && !roster) return null;
    return buildBrowserSearchIndex(atlas, roster);
  }, [atlas, roster]);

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

  const navigate = useCallback(
    (
      rawNext: RouteState,
      options?: { recordTrail?: boolean; viaSymbol?: string; viaEdgeVerb?: string }
    ) => {
      // Always dismiss any open modal overlay synchronously on route navigation
      document.querySelectorAll("dialog[open]").forEach((el) => {
        try {
          (el as HTMLDialogElement).close();
        } catch {
          // Ignore already-closed dialog
        }
      });
      setActiveCitation(null);
      setIsMethodologyOpen(false);

      const next: RouteState =
        rawNext.view === "theme"
          ? { ...rawNext, themeId: resolveThemeId(rawNext.themeId) }
          : rawNext.view === "value-chain"
            ? { ...rawNext, themeId: resolveThemeId(rawNext.themeId) }
            : rawNext;

      const shouldRecord = options?.recordTrail !== false;
      historyStackRef.current.push(route);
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
    [recordThemeVisit, resolveThemeId, route]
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
    const previous = historyStackRef.current.pop();
    if (previous) {
      const prevHash = serializeRouteToHash(previous);
      runWithViewTransition(() => {
        setRoute(previous);
        window.history.replaceState(null, "", prevHash);
      });
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      return;
    }
    navigate({ view: "home", archetypeFilter: "ALL" }, { recordTrail: false });
  }, [navigate]);

  const getTheme = useCallback(
    (id: string) => themeById.get(resolveThemeId(id)),
    [resolveThemeId, themeById]
  );

  const getFamily = useCallback((familyId: string) => familyById.get(familyId), [familyById]);

  const getThemesForFamily = useCallback(
    (familyId: string): readonly ThemeCard[] => {
      if (!atlas) return [];
      const fam = familyById.get(familyId);
      if (fam && fam.liveThemeIds.length > 0) {
        return fam.liveThemeIds
          .map((id) => themeById.get(id))
          .filter((t): t is ThemeCard => Boolean(t));
      }
      return atlas.themes.filter((t) => t.familyId === familyId && t.status !== "REJECTED");
    },
    [atlas, familyById, themeById]
  );

  const getSubthemes = useCallback(
    (themeId: string): readonly ThemeCard[] => {
      const parent = getTheme(themeId);
      if (!parent || !parent.subthemeIds?.length) return [];
      return parent.subthemeIds
        .map((id) => themeById.get(resolveThemeId(id)))
        .filter((t): t is ThemeCard => Boolean(t));
    },
    [getTheme, resolveThemeId, themeById]
  );

  const getDeduplicatedThemeCompanyCount = useCallback(
    (themeId: string): number => {
      const theme = getTheme(themeId);
      if (!theme) return 0;
      const seen = new Set<string>();
      for (const m of theme.activeMembers) {
        seen.add((m.isin || m.nseSymbol).toUpperCase());
      }
      if (theme.subthemeIds && theme.subthemeIds.length > 0) {
        for (const subId of theme.subthemeIds) {
          const sub = themeById.get(resolveThemeId(subId));
          if (!sub) continue;
          for (const m of sub.activeMembers) {
            seen.add((m.isin || m.nseSymbol).toUpperCase());
          }
        }
      }
      return seen.size;
    },
    [getTheme, resolveThemeId, themeById]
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

  const search = useCallback(
    (query: string, options?: SearchOptions): SearchResult => {
      return searchLattice(searchIndex, query, options);
    },
    [searchIndex]
  );

  const getCompanyMemberships = useCallback(
    (symbolOrIsin: string) => {
      const needle = symbolOrIsin.toUpperCase();
      const active: { theme: ThemeCard; member: CompanyThemeMembership }[] = [];
      const exited: { theme: ThemeCard; member: CompanyThemeMembership }[] = [];
      if (!atlas) return { active, exited };

      for (const theme of atlas.themes) {
        for (const m of theme.activeMembers) {
          if (
            m.nseSymbol.toUpperCase() === needle ||
            m.isin.toUpperCase() === needle ||
            m.companyId?.toUpperCase() === needle
          ) {
            active.push({ theme, member: m });
          }
        }
        for (const m of theme.exitedOrDivested) {
          if (
            m.nseSymbol.toUpperCase() === needle ||
            m.isin.toUpperCase() === needle ||
            m.companyId?.toUpperCase() === needle
          ) {
            exited.push({ theme, member: m });
          }
        }
      }
      active.sort((a, b) => {
        // Primary business activity themes lead ahead of secondary financial/macro lenses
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
      return { active, exited };
    },
    [atlas]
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
      setCapTier: setCapTierState,
      toggleMonochromeQuotes: () => setMonochromeQuotes((v) => !v),
      resolveThemeId,
      getTheme,
      getFamily,
      getThemesForFamily,
      getSubthemes,
      getDeduplicatedThemeCompanyCount,
      getJourneyForTheme,
      getArchetype,
      getCompany,
      getQuote,
      search,
      getCompanyMemberships,
      matchesCapTier,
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
      openMethodology: () => setIsMethodologyOpen(true),
      closeMethodology: () => setIsMethodologyOpen(false),
    }),
    [
      atlas,
      roster,
      searchIndex,
      quotes,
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
      resolveThemeId,
      getTheme,
      getFamily,
      getThemesForFamily,
      getSubthemes,
      getDeduplicatedThemeCompanyCount,
      getJourneyForTheme,
      getArchetype,
      getCompany,
      getQuote,
      search,
      getCompanyMemberships,
      matchesCapTier,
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
