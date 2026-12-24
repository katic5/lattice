/**
 * Lattice Stage-1 Data Store, Normalizer, Hash Router & Persistent Notebook
 *
 * Loads static local JSON snapshots:
 *   - /data/atlas-snapshot.json
 *   - /data/quotes-latest.json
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
  type CommercialMaturity,
  type CompanyProfile,
  type CompanyThemeMembership,
  type CrossSectorConnection,
  type CuratedInquiry,
  type EvidenceCertainty,
  type FinancialCharacteristicDef,
  type FinancialMateriality,
  type LatticeAppContextValue,
  type PastelFamilyId,
  type PrimaryTab,
  type QuotesSnapshot,
  type RouteState,
  type SavedNote,
  type SavedTrail,
  type SecondaryEodQuote,
  type SpecificCapTier,
  type ThemeArchetypeId,
  type ThemeCard,
  type ThemePolarity,
  type ThreeAxisClassification,
  type TrailStep,
  type ValueChainEdge,
  type ValueChainEdgeType,
} from "./types";

// ---------------------------------------------------------------------------
// 1. Default Editorial Theme Plate Map & Financial DNA Catalog
// ---------------------------------------------------------------------------

export const DEFAULT_THEME_IMAGE_MAP: Readonly<Record<string, { src: string; alt: string }>> = {
  thm_robotics: {
    src: "/themes/theme_robotics.png",
    alt: "Sculptural matte-titanium robotic actuator joint resting on pale honed travertine in diffused daylight",
  },
  thm_precision_engineering: {
    src: "/themes/theme_precision_engineering.png",
    alt: "Precision machined steel planetary roller screw and bearings arranged on pale warm stone in morning light",
  },
  thm_china_plus_one: {
    src: "/themes/theme_china_plus_one.png",
    alt: "Sunlit modern Indian precision export manufacturing hall in warm morning daylight",
  },
  thm_transformer_grid_bottlenecks: {
    src: "/themes/theme_clean_energy_grid.png",
    alt: "High-voltage ceramic transformer bushings and clean transmission architecture against a pale morning sky",
  },
  thm_ev_components: {
    src: "/themes/theme_ev_components.png",
    alt: "Precision electric traction motor stator and differential gears photographed on warm alabaster stone",
  },
  thm_semiconductor_packaging_esdm: {
    src: "/themes/theme_semiconductor_osat.png",
    alt: "Packaged semiconductor lead-frame modules and precision circuit assembly in bright studio daylight",
  },
  thm_datacentre_cooling_power: {
    src: "/themes/theme_datacentre_power.png",
    alt: "Architectural modular power distribution switchgear and clean cooling manifolds in bright daylight",
  },
  thm_rare_earth_critical_derisking: {
    src: "/themes/theme_rare_earth_motors.png",
    alt: "Copper-wound ferrite synchronous motor laminations and mineral samples on pale linen stone",
  },
  thm_falling_crude_oil: {
    src: "/themes/theme_falling_crude.png",
    alt: "Architectural vessels, refined polymers, and aviation wing silhouette in crisp warm morning light",
  },
  thm_disruption_ai_ev_digital: {
    src: "/themes/theme_transition_watch.png",
    alt: "Warm sandstone architectural bridge linking traditional craftsmanship with modern industrial geometry",
  },
  thm_negative_wc_pricing_power: {
    src: "/themes/theme_negative_wc_pricing.png",
    alt: "Minimalist glass vessels and embossed archival paper ledger in calm north-window light",
  },
  thm_railway_modernisation: {
    src: "/themes/theme_railway_modernisation.png",
    alt: "Aerodynamic Indian electric train bogie and brushed steel rail tracks in golden morning daylight",
  },
};

export const DEFAULT_FINANCIAL_DNA_CATALOG: Readonly<Record<string, FinancialCharacteristicDef>> = {
  dna_negative_working_capital: {
    id: "dna_negative_working_capital",
    label: "Negative Working Capital Float",
    shortLabel: "Negative WC Float",
    description:
      "Businesses that collect customer cash before paying suppliers, generating structural cash float (screened with anti-distress guards).",
    searchAliases: ["negative working capital", "negative wc", "cash float", "upfront cash"],
  },
  dna_disciplined_wc: {
    id: "dna_disciplined_wc",
    label: "Working Capital Disciplined",
    shortLabel: "WC Disciplined",
    description:
      "Tight receivables and inventory turns with consistently strong operating cash flow conversion (search alias: Positive Working Capital).",
    searchAliases: ["positive working capital", "wc disciplined", "cash conversion", "working capital"],
  },
  dna_pricing_power: {
    id: "dna_pricing_power",
    label: "Pricing Power & Gross Margin Stability",
    shortLabel: "Pricing Power",
    description: "Sustained gross margin resilience across raw-material and inflation cycles.",
    searchAliases: ["pricing power", "gross margin", "moat"],
  },
  dna_high_roce: {
    id: "dna_high_roce",
    label: "High Return on Capital Employed",
    shortLabel: "High ROCE",
    description: "Structurally high pre-tax capital efficiency backed by audited multi-year filings.",
    searchAliases: ["high roce", "roce", "capital efficiency"],
  },
  dna_net_cash_fortress: {
    id: "dna_net_cash_fortress",
    label: "Net Cash Balance Sheet",
    shortLabel: "Net Cash",
    description: "Cash and liquid investments exceeding gross debt, enabling counter-cyclical capex.",
    searchAliases: ["net cash", "debt free", "balance sheet"],
  },
  dna_rd_led_moat: {
    id: "dna_rd_led_moat",
    label: "R&D-Led IP & Engineering",
    shortLabel: "R&D Moat",
    description: "Proprietary engineering, patents, or Form B Technology Absorption R&D investments.",
    searchAliases: ["r&d", "rd moat", "patents", "ip"],
  },
  dna_export_champion: {
    id: "dna_export_champion",
    label: "Global Export Franchise",
    shortLabel: "Export Franchise",
    description: "Meaningful overseas revenue earned from qualified global OEM and industrial customers.",
    searchAliases: ["export", "rupee tailwind", "global oem"],
  },
  dna_high_switching_costs: {
    id: "dna_high_switching_costs",
    label: "High Switching Costs",
    shortLabel: "Switching Costs",
    description: "Long customer qualification cycles, mission-critical specs, or embedded aftermarket service.",
    searchAliases: ["switching costs", "mission critical", "qualification"],
  },
  dna_operating_leverage: {
    id: "dna_operating_leverage",
    label: "Operating Leverage",
    shortLabel: "Operating Leverage",
    description: "Fixed-asset manufacturing platforms where incremental capacity utilisation expands margins.",
    searchAliases: ["operating leverage", "capacity utilisation"],
  },
  dna_capex_self_funded: {
    id: "dna_capex_self_funded",
    label: "Self-Funded Capex",
    shortLabel: "Self-Funded Capex",
    description: "Organic capacity expansion funded predominantly from internal operating cash accruals.",
    searchAliases: ["self-funded capex", "capex"],
  },
};

export const DEFAULT_CURATED_INQUIRIES: readonly CuratedInquiry[] = [
  {
    id: "inq_robotics_post_abb",
    question: "Which NSE 500 companies actually build robotics or autonomy post-ABB's exit?",
    subtitle: "6 active businesses · ABB India archived Mar 1, 2026",
    themeId: "thm_robotics",
  },
  {
    id: "inq_transformers_enrin",
    question: "Who supplies HV power transformers after Siemens' energy demerger?",
    subtitle: "ENRIN, CG Power & scoped MV/LV grid players",
    themeId: "thm_transformer_grid_bottlenecks",
  },
  {
    id: "inq_negative_wc_pricing",
    question: "Businesses collecting cash upfront (Negative Working Capital) with Pricing Power",
    subtitle: "Anti-distress guarded Financial Characteristics lens",
    themeId: "thm_negative_wc_pricing_power",
  },
  {
    id: "inq_falling_crude",
    question: "Which Indian businesses gain when Brent crude oil falls?",
    subtitle: "Sign-verified raw-material & fuel input beneficiaries",
    themeId: "thm_falling_crude_oil",
  },
  {
    id: "inq_robotics_wc",
    question: "Robotics & Autonomous Systems + Working Capital Disciplined",
    subtitle: "Multi-lens intersection across primary disclosures",
    searchQuery: "Robotics + Positive Working Capital",
    lenses: ["thm_robotics", "dna_disciplined_wc"],
  },
];

// ---------------------------------------------------------------------------
// 2. Formatting & Deterministic Grouping Helpers (Zero Opaque Scores!)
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
  return norm ? norm.replace(/_/g, " ") : "NSE 500";
}

export function formatSourceTypeLabel(sourceType: string): string {
  const map: Record<string, string> = {
    AUDITED_SEGMENT_NOTE: "Audited Segment Note",
    AUDITED_FINANCIAL_STATEMENT: "Audited Results",
    REG30_MATERIAL_EVENT: "BSE/NSE Reg 30",
    BRSR_SUSTAINABILITY_XBRL: "BRSR XBRL",
    TECH_ABSORPTION_RD_ANNEXURE: "Form B R&D Annexure",
    RATING_RATIONALE: "Rating Rationale",
    CONCALL_QA: "Earnings Call Q&A",
    DRHP_BUSINESS_OVERVIEW: "DRHP Overview",
    INVESTOR_PPT_SLIDE: "Investor Presentation",
    MDA: "Annual Report MD&A",
    CONCALL_PREPARED_REMARKS: "Earnings Remarks",
    CHAIRMAN_LETTER: "Chairman Letter",
    RISK_FACTORS: "Risk Disclosure",
  };
  return map[sourceType] || sourceType.replace(/_/g, " ");
}

/**
 * Deterministic 3-Axis grouping synced to packages/contracts/src/classification.mjs.
 * Never collapses dimensions into an opaque single score.
 */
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

function normalizeCitation(raw: RawRecord): Citation {
  return {
    citationId: String(pick(raw, "citationId", "citation_id") ?? "cit_unknown"),
    sourceType: String(pick(raw, "sourceType", "source_type") ?? "MDA"),
    documentTitle: String(pick(raw, "documentTitle", "document_title") ?? "Corporate Filing"),
    filingDate: String(pick(raw, "filingDate", "filing_date") ?? ""),
    fiscalPeriodEndDate: pick<string | null>(raw, "fiscalPeriodEndDate", "fiscal_period_end_date") ?? null,
    verbatimQuote: String(pick(raw, "verbatimQuote", "verbatim_quote") ?? ""),
    verifiedInSource: Boolean(pick(raw, "verifiedInSource", "verified_in_source") ?? true),
    pageRef: pick<string | null>(raw, "pageRef", "page_ref") ?? null,
    claimFacet: pick<string | null>(raw, "claimFacet", "claim_facet") ?? null,
    sourceUrl: pick<string | null>(raw, "sourceUrl", "source_url") ?? null,
    contextBefore: pick<string | null>(raw, "contextBefore", "context_before") ?? null,
    contextAfter: pick<string | null>(raw, "contextAfter", "context_after") ?? null,
    citationRole: pick<string | null>(raw, "citationRole", "citation_role") ?? null,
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
  vcr_L1_raw_materials: "L1 · Raw Materials & Minerals",
  vcr_L2_specialty_inputs: "L2 · Specialty Chemicals & Inputs",
  vcr_L3_precision_subsystems: "L3 · Precision Sub-Systems",
  vcr_L4_tier1_ancillaries: "L4 · Tier-1 Modules & Ancillaries",
  vcr_L5_oems_integrators: "L5 · OEMs & System Integrators",
  vcr_L6_platforms_infra: "L6 · Platforms & Infrastructure",
};

const MACRO_SENSITIVITY_LABELS: Readonly<Record<string, string>> = {
  mac_capex_supercycle: "Capex Supercycle",
  mac_commodity_passthrough: "Raw-Material Pass-Through",
  mac_crude_oil_inverse_beneficiary: "Falling Crude Oil Beneficiary",
  mac_orderbook_visibility: "Multi-Year Order Book Visibility",
  mac_policy_pli_tailwind: "PLI & Domestic Policy Support",
  mac_rupee_depreciation_tailwind: "Rupee Export Tailwind",
  mac_secular_compounder: "Secular Consumption Demand",
};

export function formatValueChainLayer(raw: string | null | undefined): string | null {
  if (!raw) return null;
  if (VALUE_CHAIN_LAYER_LABELS[raw]) return VALUE_CHAIN_LAYER_LABELS[raw];
  if (raw.startsWith("vcr_")) {
    return raw
      .replace(/^vcr_/, "")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }
  return raw;
}

export function formatMacroSensitivity(raw: string): string {
  if (MACRO_SENSITIVITY_LABELS[raw]) return MACRO_SENSITIVITY_LABELS[raw];
  if (raw.startsWith("mac_")) {
    return raw
      .replace(/^mac_/, "")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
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

  return {
    isin: isin || company?.isin || "",
    nseSymbol,
    companyName: String(pick(raw, "companyName", "company_name") ?? company?.companyName ?? nseSymbol),
    status:
      pick<string>(raw, "status") === "EXITED_DIVESTED" ? "EXITED_DIVESTED" : "ACTIVE",
    roleSummary: String(pick(raw, "roleSummary", "role_summary") ?? ""),
    contextThesis: String(pick(raw, "contextThesis", "context_thesis") ?? ""),
    classification: normalizeClassification(pick<RawRecord>(raw, "classification")),
    citations: rawCitations.map(normalizeCitation),
    exitEffectiveDate: pick<string | null>(raw, "exitEffectiveDate", "exit_effective_date") ?? null,
    archiveBadge: pick<string | null>(raw, "archiveBadge", "archive_badge") ?? null,
    retainedThemeIds: pick<string[]>(raw, "retainedThemeIds", "retained_theme_ids") ?? [],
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

function normalizeAtlasSnapshot(raw: RawRecord): AtlasSnapshot {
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

  const rawCompanies = pick<RawRecord[]>(raw, "companies") ?? [];
  const companies: CompanyProfile[] = rawCompanies.map((c) => {
    const niftySubindex = String(pick(c, "niftySubindex", "nifty_subindex") ?? "NIFTY_MIDCAP_150");
    return {
      isin: String(pick(c, "isin") ?? ""),
      nseSymbol: String(pick(c, "nseSymbol", "nse_symbol", "symbol") ?? "").toUpperCase(),
      companyName: String(pick(c, "companyName", "company_name") ?? ""),
      legalName: String(pick(c, "legalName", "legal_name", "companyName") ?? ""),
      niftySubindex,
      capTier:
        (pick<SpecificCapTier>(c, "capTier", "cap_tier") as SpecificCapTier | undefined) ??
        deriveCapTier(niftySubindex),
      legacyNseIndustry: String(pick(c, "legacyNseIndustry", "legacy_nse_industry") ?? "NSE 500"),
      businessEssence: pick<string>(c, "businessEssence", "business_essence"),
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
      activeThemeIds: pick<string[]>(c, "activeThemeIds", "active_theme_ids") ?? [],
      exitedThemeIds: pick<string[]>(c, "exitedThemeIds", "exited_theme_ids") ?? [],
    };
  });

  const companyLookup = new Map<string, CompanyProfile>();
  for (const c of companies) {
    if (c.nseSymbol) companyLookup.set(c.nseSymbol, c);
    if (c.isin) companyLookup.set(c.isin, c);
  }

  const rawThemes = pick<RawRecord[]>(raw, "themes", "themeCards", "theme_cards") ?? [];
  const themes: ThemeCard[] = rawThemes.map((t, idx) => {
    const themeId = String(pick(t, "themeId", "theme_id") ?? `thm_${idx}`);
    const archetypeId = String(
      pick(t, "archetypeId", "archetype_id") ?? "ARCH_INDUSTRY"
    ) as ThemeArchetypeId;
    const pastelFamilyId = (pick<string>(t, "pastelFamilyId", "pastel_family_id") ??
      ARCHETYPE_TO_PASTEL[archetypeId] ??
      "sand") as PastelFamilyId;
    const rawEdges = pick<RawRecord[]>(t, "valueChainEdges", "value_chain_edges") ?? [];
    const valueChainEdges: ValueChainEdge[] = rawEdges.map((e) => ({
      targetThemeId: String(pick(e, "targetThemeId", "target_theme_id") ?? ""),
      edgeType: String(pick(e, "edgeType", "edge_type") ?? "SHARED_CAPABILITY_BRIDGE") as ValueChainEdgeType,
      strengthTier: pick<string>(e, "strengthTier", "strength_tier"),
      relationshipVerb: String(pick(e, "relationshipVerb", "relationship_verb") ?? ""),
    }));

    const activeMembers = (pick<RawRecord[]>(t, "activeMembers", "active_members") ?? []).map((m) =>
      normalizeMembership(m, companyLookup)
    );
    const exitedOrDivested = (
      pick<RawRecord[]>(t, "exitedOrDivested", "exited_or_divested") ?? []
    ).map((m) => normalizeMembership({ ...m, status: "EXITED_DIVESTED" }, companyLookup));

    const defaultImg = DEFAULT_THEME_IMAGE_MAP[themeId];
    return {
      themeId,
      slug: String(pick(t, "slug") ?? themeId),
      name: String(pick(t, "name") ?? themeId),
      archetypeId,
      pastelFamilyId,
      polarity: String(pick(t, "polarity") ?? "BENEFICIARY_TAILWIND") as ThemePolarity,
      oneLineThesis: String(pick(t, "oneLineThesis", "one_line_thesis") ?? ""),
      membershipModel: "VARIABLE_EVIDENCE_DRIVEN",
      heroImage: pick<string | null>(t, "heroImage", "hero_image") ?? defaultImg?.src ?? null,
      heroAlt: pick<string | null>(t, "heroAlt", "hero_alt") ?? defaultImg?.alt ?? null,
      activeMembers,
      exitedOrDivested,
      valueChainEdges,
      hypothesisTags: pick(t, "hypothesisTags", "hypothesis_tags") ?? [],
      disambiguationNotes: pick<string[]>(t, "disambiguationNotes", "disambiguation_notes"),
      isLaunchTheme: Boolean(pick(t, "isLaunchTheme", "is_launch_theme") ?? activeMembers.length > 0),
      featuredOrder: pick<number>(t, "featuredOrder", "featured_order", "order") ?? idx + 1,
    };
  });

  // Backfill any company encountered in theme memberships that wasn't listed in top-level companies[]
  const enrichedCompanies = [...companies];
  for (const theme of themes) {
    for (const member of [...theme.activeMembers, ...theme.exitedOrDivested]) {
      let existing = companyLookup.get(member.nseSymbol);
      if (!existing) {
        existing = {
          isin: member.isin,
          nseSymbol: member.nseSymbol,
          companyName: member.companyName,
          legalName: member.companyName,
          niftySubindex: member.niftySubindex ?? "NIFTY_500",
          capTier: member.capTier ?? deriveCapTier(member.niftySubindex),
          legacyNseIndustry: "NSE 500",
          financialCharacteristics: member.financialCharacteristics ?? [],
          activeThemeIds: member.status === "ACTIVE" ? [theme.themeId] : [],
          exitedThemeIds: member.status === "EXITED_DIVESTED" ? [theme.themeId] : [],
        };
        companyLookup.set(existing.nseSymbol, existing);
        if (existing.isin) companyLookup.set(existing.isin, existing);
        enrichedCompanies.push(existing);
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
        pick(conn, "legacyNseIndustry", "legacy_nse_industry") ?? company?.legacyNseIndustry ?? "NSE 500"
      ),
      eyebrow: String(pick(conn, "eyebrow") ?? "CROSS-SECTOR CONNECTION"),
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
      }))
    : DEFAULT_CURATED_INQUIRIES;

  return {
    schemaVersion: String(pick(raw, "schemaVersion", "schema_version") ?? "3.0.0"),
    universe: String(pick(raw, "universe") ?? "NIFTY_500_INDIA"),
    asOfDate: String(pick(raw, "asOfDate", "as_of_date") ?? "2026-12-24"),
    generatedAtIso: pick<string>(raw, "generatedAtIso", "generated_at_iso"),
    archetypes,
    themes,
    companies: enrichedCompanies,
    crossSectorConnections,
    curatedInquiries,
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
          "Official NSE Bhavcopy MCP (Non-Commercial Personal Use)"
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
        "Official NSE Bhavcopy MCP (Non-Commercial Personal Use)"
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
        "EOD closing prices via replaceable NSE Bhavcopy feed (personal non-commercial use; prices secondary)."
    ),
    quotesBySymbol,
    quotesByIsin,
  };
}

// ---------------------------------------------------------------------------
// 4. URL Hash Routing Helpers
// ---------------------------------------------------------------------------

export function parseHashToRoute(hashString: string): RouteState {
  const cleaned = hashString.replace(/^#/, "") || "/";
  const [pathname, searchStr = ""] = cleaned.split("?");
  const params = new URLSearchParams(searchStr);
  const segments = pathname.split("/").filter(Boolean);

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
  monochromeQuotes: "lattice:v1:monochromeQuotes",
  capTier: "lattice:v1:capTier",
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

export function LatticeProvider({ children }: { readonly children: React.ReactNode }) {
  const [atlas, setAtlas] = useState<AtlasSnapshot | null>(null);
  const [quotes, setQuotes] = useState<QuotesSnapshot | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [route, setRoute] = useState<RouteState>(() =>
    typeof window !== "undefined" ? parseHashToRoute(window.location.hash) : { view: "home", archetypeFilter: "ALL" }
  );
  const historyStackRef = useRef<RouteState[]>([]);

  const [capTier, setCapTierState] = useState<CapTier>(() =>
    readStorage<CapTier>(STORAGE_KEYS.capTier, "ALL")
  );
  const [monochromeQuotes, setMonochromeQuotes] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.monochromeQuotes, false)
  );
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

  // Sync monochrome quote attribute on <html> so CSS applies cleanly across every view
  useEffect(() => {
    document.documentElement.dataset.monochromeQuotes = monochromeQuotes ? "true" : "false";
    writeStorage(STORAGE_KEYS.monochromeQuotes, monochromeQuotes);
  }, [monochromeQuotes]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.capTier, capTier);
  }, [capTier]);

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

  // Fetch local JSON snapshots on boot
  useEffect(() => {
    let cancelled = false;
    async function loadSnapshots() {
      setLoading(true);
      setError(null);
      try {
        const [atlasRes, quotesRes] = await Promise.allSettled([
          fetch("/data/atlas-snapshot.json", { cache: "no-cache" }),
          fetch("/data/quotes-latest.json", { cache: "no-cache" }),
        ]);

        if (cancelled) return;

        if (atlasRes.status === "fulfilled" && atlasRes.value.ok) {
          const rawAtlas = (await atlasRes.value.json()) as RawRecord;
          setAtlas(normalizeAtlasSnapshot(rawAtlas));
        } else {
          setError(
            "Atlas data snapshot (/data/atlas-snapshot.json) is not available yet. Run the local snapshot builder to populate the NSE 500 atlas."
          );
        }

        if (quotesRes.status === "fulfilled" && quotesRes.value.ok) {
          const rawQuotes = (await quotesRes.value.json()) as RawRecord;
          setQuotes(normalizeQuotesSnapshot(rawQuotes));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unable to load Lattice atlas snapshots.");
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

  // Listen to browser hash navigation (Back / Forward gestures)
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashToRoute(window.location.hash);
      setRoute(parsed);
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Fast indexed lookups
  const themeById = useMemo(() => {
    const map = new Map<string, ThemeCard>();
    if (atlas) {
      for (const t of atlas.themes) map.set(t.themeId, t);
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
      }
    }
    return map;
  }, [atlas]);

  const recordThemeVisit = useCallback(
    (themeId: string, viaSymbol?: string, viaEdgeVerb?: string) => {
      const theme = themeById.get(themeId);
      const themeName = theme?.name ?? themeId;
      setTrail((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.themeId === themeId) {
          return prev;
        }
        const filtered = prev.filter((step) => step.themeId !== themeId);
        const nextStep: TrailStep = {
          themeId,
          themeName,
          visitedAtIso: new Date().toISOString(),
          viaSymbol,
          viaEdgeVerb,
        };
        return [...filtered, nextStep].slice(-12);
      });
    },
    [themeById]
  );

  // If user directly deep-linked into a theme URL, record it once atlas loads
  useEffect(() => {
    if (!atlas) return;
    if (route.view === "theme" || route.view === "value-chain") {
      const t = themeById.get(route.themeId);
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
  }, [atlas, route, themeById]);

  const navigate = useCallback(
    (
      next: RouteState,
      options?: { recordTrail?: boolean; viaSymbol?: string; viaEdgeVerb?: string }
    ) => {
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
    [recordThemeVisit, route]
  );

  const goBack = useCallback(() => {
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

  const getTheme = useCallback((id: string) => themeById.get(id), [themeById]);
  const getArchetype = useCallback(
    (id: ThemeArchetypeId) => archetypeById.get(id),
    [archetypeById]
  );
  const getCompany = useCallback(
    (symbolOrIsin: string) => companyByKey.get(symbolOrIsin.toUpperCase()),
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

  const getCompanyMemberships = useCallback(
    (symbolOrIsin: string) => {
      const needle = symbolOrIsin.toUpperCase();
      const active: { theme: ThemeCard; member: CompanyThemeMembership }[] = [];
      const exited: { theme: ThemeCard; member: CompanyThemeMembership }[] = [];
      if (!atlas) return { active, exited };

      for (const theme of atlas.themes) {
        for (const m of theme.activeMembers) {
          if (m.nseSymbol.toUpperCase() === needle || m.isin.toUpperCase() === needle) {
            active.push({ theme, member: m });
          }
        }
        for (const m of theme.exitedOrDivested) {
          if (m.nseSymbol.toUpperCase() === needle || m.isin.toUpperCase() === needle) {
            exited.push({ theme, member: m });
          }
        }
      }
      active.sort((a, b) => {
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
      setTrail((prev) => {
        const idx = prev.findIndex((s) => s.themeId === themeId);
        return idx >= 0 ? prev.slice(0, idx + 1) : prev;
      });
      navigate({ view: "theme", themeId }, { recordTrail: false });
    },
    [navigate]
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
              : ["Economy Atlas"],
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

  const value: LatticeAppContextValue = useMemo(
    () => ({
      atlas,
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
      getTheme,
      getArchetype,
      getCompany,
      getQuote,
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
      openCitation: setActiveCitation,
      closeCitation: () => setActiveCitation(null),
      openMethodology: () => setIsMethodologyOpen(true),
      closeMethodology: () => setIsMethodologyOpen(false),
    }),
    [
      atlas,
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
      getTheme,
      getArchetype,
      getCompany,
      getQuote,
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
