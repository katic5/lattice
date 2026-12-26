/**
 * Lattice v2 Browser Search Engine Bridge & Natural-Language Query Layer
 *
 * Wraps `@lattice/ontology/search` so the browser UI preserves 100% of the
 * isomorphic 500-company roster, exact identity, disambiguation (IVD != IVF),
 * filter-escape, and outside-index guarantees while adding:
 *   1. Direct Supertheme matching across all 12 economic chapters
 *   2. Natural-language query phrasing normalisation ("Companies manufacturing railway brakes")
 *   3. High-intent economic concept expansion ("Water scarcity", "Interest rates", "Data centres")
 *   4. Precision ranking for direct commodity/theme leaders (e.g. Copper -> HINDCOPPER/HINDALCO,
 *      Railway brakes -> SONACOMS/JWL) without ever inventing unverified memberships.
 */

import {
  MATCH_TIER,
  SEARCH_STATUS,
  createSearchIndex,
  normalizeEntityName,
  normalizeSearchText,
  searchLattice as baseSearchLattice,
  type LatticeSearchIndex,
  type Nifty500RosterSnapshot,
  type SearchCompanyResult,
  type SearchFilters,
  type SearchOptions,
  type SearchResult,
  type SearchStatus,
  type SearchSuggestion,
  type SearchThemeResult,
} from "@lattice/ontology/search";
import type {
  AtlasSnapshot,
  CompanyProfile,
  CompanyThemeMembership,
  EnhancedSearchCompanyResult,
  EnhancedSearchResult,
  SearchExposureTier,
  SearchQueryIntent,
  SearchThemeBadge,
  SuperthemeDefinition,
  ThemeCard,
} from "./types";

export {
  MATCH_TIER,
  SEARCH_STATUS,
  createSearchIndex,
  normalizeEntityName,
  normalizeSearchText,
};

export type {
  LatticeSearchIndex,
  Nifty500RosterSnapshot,
  SearchCompanyResult,
  SearchFilters,
  SearchOptions,
  SearchResult,
  SearchStatus,
  SearchSuggestion,
  SearchThemeResult,
};

export interface SearchSuperthemeResult {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly oneLineIntro: string;
  readonly heroIllustration: string;
  readonly accentTint: string;
  readonly branchCount: number;
  readonly themeCount: number;
  readonly matchReason: string;
  readonly score: number;
}

interface IndexedSuperthemeEntry {
  readonly supertheme: SuperthemeDefinition;
  readonly normalizedTitle: string;
  readonly themeIds: ReadonlySet<string>;
  readonly keywords: readonly string[];
}

interface SearchAtlasLookup {
  readonly themeById: ReadonlyMap<string, ThemeCard>;
  readonly companyBySymbol: ReadonlyMap<string, CompanyProfile>;
}

const superthemeRegistry = new WeakMap<LatticeSearchIndex, readonly IndexedSuperthemeEntry[]>();
const atlasLookupRegistry = new WeakMap<LatticeSearchIndex, SearchAtlasLookup>();

const EMERGING_MATURITIES = new Set([
  "PILOT_RND",
  "PILOT",
  "EXPLORATORY",
  "EARLY_STAGE",
]);

function formatExitMonthYear(isoDate?: string | null): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(parsed);
}

function buildFormerExitReason(theme: ThemeCard, exitedMember: CompanyThemeMembership): string {
  const monthYear = formatExitMonthYear(exitedMember.exitEffectiveDate);
  const themeShort = (theme.shortName || theme.name).toLowerCase();
  if (monthYear) {
    return `Exited ${themeShort} business in ${monthYear}`;
  }
  return (
    exitedMember.conciseSummary ||
    exitedMember.roleSummary ||
    `Former ${themeShort} exposure (divested)`
  );
}

function isEmergingMembership(member: CompanyThemeMembership): boolean {
  const mat = (member.classification?.commercialMaturity ?? "").toUpperCase();
  if (EMERGING_MATURITIES.has(mat)) return true;
  const stage = (member.exposureStageLabel ?? "").toLowerCase();
  if (
    mat !== "AT_SCALE" &&
    (stage.includes("pilot") || stage.includes("early") || stage.includes("emerging"))
  ) {
    return true;
  }
  return false;
}

function buildOrderedThemeBadges(
  activeThemeIds: readonly string[],
  matchedThemeIds: ReadonlySet<string>,
  leadThemeId: string | null,
  lookup: SearchAtlasLookup | undefined
): readonly SearchThemeBadge[] {
  if (!lookup) return [];
  const seen = new Set<string>();
  const matched: SearchThemeBadge[] = [];
  const others: SearchThemeBadge[] = [];

  // Put lead matched theme FIRST, then other matched themes, then remaining business themes
  const orderedIds = [
    ...(leadThemeId && activeThemeIds.includes(leadThemeId) ? [leadThemeId] : []),
    ...activeThemeIds,
  ];

  for (const tid of orderedIds) {
    if (seen.has(tid)) continue;
    seen.add(tid);
    const theme = lookup.themeById.get(tid);
    if (!theme || theme.status === "REJECTED") continue;
    const isMatched = matchedThemeIds.has(tid) || tid === leadThemeId;
    const badge: SearchThemeBadge = {
      themeId: theme.themeId,
      themeName: theme.name,
      isMatched,
    };
    if (isMatched) {
      matched.push(badge);
    } else if (theme.themeKind === "BUSINESS_ACTIVITY") {
      others.push(badge);
    }
  }
  return [...matched, ...others];
}

function createFormerHitFromExitedMember(
  exitedMember: CompanyThemeMembership,
  theme: ThemeCard,
  lookup: SearchAtlasLookup | undefined,
  matchedThemeIds: ReadonlySet<string>,
  leadThemeId: string | null
): EnhancedSearchCompanyResult {
  const sym = exitedMember.nseSymbol.toUpperCase();
  const profile = lookup?.companyBySymbol.get(sym);
  const exitReason = buildFormerExitReason(theme, exitedMember);
  const activeThemeIds = profile?.activeThemeIds ?? exitedMember.retainedThemeIds ?? [];

  return {
    companyId: exitedMember.companyId ?? profile?.companyId ?? `co_${exitedMember.isin || sym}`,
    nseSymbol: sym,
    isin: exitedMember.isin || profile?.isin || "",
    series: profile?.series || "EQ",
    displayName: exitedMember.companyName || profile?.companyName || sym,
    registeredName: profile?.legalName || exitedMember.companyName || sym,
    nseIndustry: profile?.legacyNseIndustry || "NIFTY 500",
    membershipStatus: "ACTIVE",
    researchStatus: "ACTIVE",
    researchStatusLabel: "Active",
    corporateActionNotes: null,
    activeThemeIds: [...activeThemeIds],
    activeThemes: [],
    exitedThemes: [
      {
        themeId: theme.themeId,
        themeName: theme.name,
        exitEffectiveDate: exitedMember.exitEffectiveDate ?? null,
        archiveBadge: exitedMember.archiveBadge ?? null,
      },
    ],
    businessEssence: profile?.whatItDoes || profile?.businessEssence || exitReason,
    matchedRole: exitReason,
    matchReason: "ARCHIVED_EXIT",
    matchTier: MATCH_TIER.ACTIVITY_OR_THEME,
    score: 4800,
    exposureTier: "former",
    matchedThemeIds: [theme.themeId],
    orderedThemeBadges: [
      { themeId: theme.themeId, themeName: theme.name, isMatched: true },
      ...buildOrderedThemeBadges(activeThemeIds, matchedThemeIds, leadThemeId, lookup).filter(
        (b) => b.themeId !== theme.themeId
      ),
    ],
    exitDate: exitedMember.exitEffectiveDate ?? null,
    exitReason,
  };
}

// ---------------------------------------------------------------------------
// 1. Natural-Language Intent Stripping & Economic Concept Expansion (§2B)
// ---------------------------------------------------------------------------

/** Leading natural-language intent wrappers stripped cleanly for theme/activity search. */
const NL_INTENT_PREFIX_PATTERNS: readonly RegExp[] = [
  /^(?:listed\s+)?(?:indian\s+)?(?:companies|stocks|businesses|firms|players|makers|manufacturers|suppliers|producers)\s+(?:that\s+)?(?:are\s+)?(?:manufacturing|making|producing|building|supplying|providing|operating|in|focused\s+on|working\s+on|exposed\s+to|benefiting\s+from|involved\s+in)\s+/i,
  /^(?:who\s+)?(?:manufactures?|makes?|builds?|produces?|supplies?|provides?|operates?)\s+/i,
  /^(?:which\s+)?(?:companies|stocks|businesses)\s+(?:manufacture|make|build|produce|supply|provide|operate|benefit\s+from|are\s+in)\s+/i,
  /^(?:india|indian)\s+(?:listed\s+)?(?=(?:robotics|urbanisation|urbanization|copper|water|interest\s+rates|data\s+cent|railway|semiconductor|defence|defense|pharma|healthcare|banking|energy|solar|wind|ev|electric\s+vehicles))/i,
];

/** Explicit company-oriented query phrasing detector (§13). */
const EXPLICIT_COMPANY_INTENT_RE =
  /^(?:(?:listed\s+)?(?:indian\s+)?(?:companies|stocks|businesses|firms|players|makers|manufacturers|suppliers|producers)\b|(?:who|which\s+(?:companies|stocks|businesses))\s+(?:manufactures?|makes?|builds?|produces?|supplies?|provides?|operates?)\b)/i;

const PRODUCT_INTENT_CONCEPTS = new Set([
  "concept_railway_brakes",
  "concept_copper",
  "concept_data_centres",
]);

interface NaturalConceptExpansion {
  readonly id: string;
  readonly triggers: readonly string[];
  readonly fallbackQuery: string;
  readonly preferredThemeIds: readonly string[];
  readonly preferredSuperthemeIds?: readonly string[];
}

const NATURAL_CONCEPT_EXPANSIONS: readonly NaturalConceptExpansion[] = [
  {
    id: "concept_water_scarcity",
    triggers: [
      "water scarcity",
      "water security",
      "water shortage",
      "water crisis",
      "water stress",
      "water conservation",
      "water management",
      "clean water",
      "drinking water",
      "water recycling",
    ],
    fallbackQuery: "wastewater",
    preferredThemeIds: ["thm_water_wastewater", "thm_plumbing_sanitation"],
    preferredSuperthemeIds: ["sup_urbanisation"],
  },
  {
    id: "concept_interest_rates",
    triggers: [
      "interest rates",
      "interest rate",
      "rbi rates",
      "rbi repo",
      "repo rate",
      "borrowing costs",
      "rate hike",
      "rate cuts",
      "monetary policy",
    ],
    fallbackQuery: "interest rates",
    preferredThemeIds: ["thm_rates_remain_high", "thm_rates_fall", "thm_home_loans"],
    preferredSuperthemeIds: ["sup_banking_credit"],
  },
  {
    id: "concept_data_centres",
    triggers: [
      "data centres",
      "data centers",
      "data centre",
      "data center",
      "ai data centres",
      "ai data centers",
      "hyperscale",
      "server cooling",
    ],
    fallbackQuery: "data centres",
    preferredThemeIds: ["thm_datacentre_cooling_power"],
    preferredSuperthemeIds: ["sup_digital_india"],
  },
  {
    id: "concept_railway_brakes",
    triggers: [
      "railway brakes",
      "train brakes",
      "railway braking",
      "railway braking systems",
      "train braking",
      "rail brake",
    ],
    fallbackQuery: "railway brakes",
    preferredThemeIds: ["thm_railway_braking_systems", "thm_railway_modernisation", "thm_metro_urban_rail"],
    preferredSuperthemeIds: ["sup_mobility_trade"],
  },
  {
    id: "concept_copper",
    triggers: ["copper", "copper mining", "copper smelting", "copper wire", "copper cables"],
    fallbackQuery: "copper",
    preferredThemeIds: ["thm_aluminium_copper_zinc", "thm_wiring_power_distribution"],
    preferredSuperthemeIds: ["sup_industrial_materials"],
  },
  {
    id: "concept_robotics",
    triggers: ["robotics", "industrial robots", "humanoid robots", "robotic arms", "automation robots"],
    fallbackQuery: "robotics",
    preferredThemeIds: ["thm_robotics", "thm_industrial_machinery_automation"],
    preferredSuperthemeIds: ["sup_making_in_india"],
  },
  {
    id: "concept_quick_commerce",
    triggers: [
      "quick commerce",
      "food delivery",
      "q-commerce",
      "qcommerce",
      "10 minute delivery",
      "instant delivery",
      "blinkit",
      "instamart",
    ],
    fallbackQuery: "quick commerce",
    preferredThemeIds: ["thm_quick_commerce_food_delivery"],
    preferredSuperthemeIds: ["sup_indian_consumer"],
  },
];

function stripNaturalLanguageWrapper(rawQuery: string): string {
  let cleaned = rawQuery.trim();
  for (const pattern of NL_INTENT_PREFIX_PATTERNS) {
    const next = cleaned.replace(pattern, "").trim();
    if (next.length >= 3 && next !== cleaned) {
      cleaned = next;
    }
  }
  return cleaned;
}

function findMatchingConcept(normalizedQuery: string): NaturalConceptExpansion | null {
  if (!normalizedQuery) return null;
  for (const exp of NATURAL_CONCEPT_EXPANSIONS) {
    for (const trigger of exp.triggers) {
      const normTrigger = normalizeSearchText(trigger);
      if (
        normalizedQuery === normTrigger ||
        ` ${normalizedQuery} `.includes(` ${normTrigger} `)
      ) {
        return exp;
      }
    }
  }
  return null;
}

function buildSuperthemeEntries(atlas: AtlasSnapshot | null): readonly IndexedSuperthemeEntry[] {
  if (!atlas || !atlas.superthemes || atlas.superthemes.length === 0) return [];
  const themeById = new Map(atlas.themes.map((t) => [t.themeId, t]));

  return atlas.superthemes.map((sup) => {
    const themeIds = new Set<string>();
    const kwSet = new Set<string>();

    const addPhrase = (raw?: string | null) => {
      const norm = normalizeSearchText(raw ?? "");
      if (norm.length >= 2) kwSet.add(norm);
    };

    addPhrase(sup.title);
    addPhrase(sup.slug.replace(/-/g, " "));
    addPhrase(sup.oneLineIntro);
    for (const syn of sup.searchSynonyms ?? []) addPhrase(syn);

    for (const branch of sup.branches) {
      addPhrase(branch.title);
      for (const tid of branch.themeIds) {
        themeIds.add(tid);
        const t = themeById.get(tid);
        if (t) {
          addPhrase(t.name);
          addPhrase(t.shortName);
          for (const syn of (t.searchSynonyms ?? []).slice(0, 6)) {
            addPhrase(syn);
          }
        }
      }
    }

    return {
      supertheme: sup,
      normalizedTitle: normalizeSearchText(sup.title),
      themeIds,
      keywords: Array.from(kwSet),
    };
  });
}

function matchSuperthemes(
  index: LatticeSearchIndex,
  normalizedQuery: string,
  matchedThemeIds: ReadonlySet<string>,
  concept: NaturalConceptExpansion | null
): readonly SearchSuperthemeResult[] {
  const entries = superthemeRegistry.get(index);
  if (!entries || entries.length === 0 || !normalizedQuery) return [];

  const tokens = normalizedQuery.split(" ").filter((t) => t.length >= 3);
  const scored: SearchSuperthemeResult[] = [];

  for (const entry of entries) {
    const { supertheme, normalizedTitle, themeIds, keywords } = entry;
    let score = 0;
    let matchReason = "";

    if (normalizedTitle === normalizedQuery) {
      score = 9800;
      matchReason = "EXACT_SUPERTHEME";
    } else if (normalizedTitle.startsWith(normalizedQuery) || normalizedTitle.includes(normalizedQuery)) {
      score = 8900;
      matchReason = "SUPERTHEME_TITLE";
    } else if (concept?.preferredSuperthemeIds?.includes(supertheme.id)) {
      score = 8400;
      matchReason = "CONCEPT_SUPERTHEME";
    } else {
      const directKeywordHit = keywords.some(
        (kw) => kw === normalizedQuery || ` ${kw} `.includes(` ${normalizedQuery} `)
      );
      if (directKeywordHit) {
        score = 7800;
        matchReason = "SUPERTHEME_TOPIC";
      } else if (tokens.length > 0 && tokens.every((tok) => keywords.some((kw) => kw.includes(tok)))) {
        score = 7200;
        matchReason = "SUPERTHEME_KEYWORDS";
      } else if (matchedThemeIds.size > 0) {
        let overlap = 0;
        for (const tid of matchedThemeIds) {
          if (themeIds.has(tid)) overlap += 1;
        }
        if (overlap > 0) {
          score = 6200 + Math.min(overlap, 5) * 180;
          matchReason = "CONTAINS_MATCHED_THEMES";
        }
      }
    }

    if (score > 0) {
      scored.push({
        id: supertheme.id,
        slug: supertheme.slug,
        title: supertheme.title,
        oneLineIntro: supertheme.oneLineIntro,
        heroIllustration: supertheme.heroIllustration,
        accentTint: supertheme.accentTint,
        branchCount: supertheme.branches.length,
        themeCount: themeIds.size,
        matchReason,
        score,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  return scored.slice(0, 4);
}

/**
 * Re-ranks companies gently when a specific primary theme or commodity keyword
 * matches the company's own canonical name / direct theme membership so users
 * searching "Copper" see Hindustan Copper & Hindalco first and users searching
 * "Companies manufacturing railway brakes" see direct Railway Braking Systems
 * manufacturers (Sona Comstar, Jupiter Wagons) ahead of broad rail EPC firms.
 */
function refineRankedResults(
  result: SearchResult,
  cleanedNormalized: string,
  concept: NaturalConceptExpansion | null
): SearchResult {
  if (result.status !== SEARCH_STATUS.MATCHES) return result;

  const preferredThemeIds = concept?.preferredThemeIds ?? [];
  const leadThemeId = preferredThemeIds[0] ?? result.themes[0]?.themeId ?? null;

  let themes = result.themes;
  if (preferredThemeIds.length > 0 && themes.length > 1) {
    const orderMap = new Map(preferredThemeIds.map((id, i) => [id, i]));
    themes = [...themes].sort((a, b) => {
      const rankA = orderMap.get(a.themeId) ?? 99;
      const rankB = orderMap.get(b.themeId) ?? 99;
      if (rankA !== rankB) return rankA - rankB;
      return b.score - a.score;
    });
  }

  let companies = result.companies;
  if (companies.length > 1 && result.leadResultKind === "THEME") {
    const scored = companies.map((company, idx) => {
      let boost = 0;
      const normDisplay = normalizeSearchText(company.displayName);
      const normSym = normalizeSearchText(company.nseSymbol);
      const normRole = normalizeSearchText(company.matchedRole || company.businessEssence);

      if (cleanedNormalized.length >= 4) {
        if (normDisplay.includes(cleanedNormalized) || normSym.includes(cleanedNormalized)) {
          boost += 450;
        } else if (normRole.includes(cleanedNormalized)) {
          boost += 180;
        }
      }

      if (leadThemeId && company.activeThemeIds.includes(leadThemeId)) {
        boost += 320;
      }

      return { company, effectiveScore: company.score + boost, idx };
    });

    scored.sort((a, b) => b.effectiveScore - a.effectiveScore || a.idx - b.idx);
    companies = scored.map((s) => s.company);
  }

  if (themes === result.themes && companies === result.companies) {
    return result;
  }

  return {
    ...result,
    themes,
    companies,
  };
}

// ---------------------------------------------------------------------------
// 2. Public Browser Search Builder & Enhanced Search Function
// ---------------------------------------------------------------------------

/**
 * Builds the browser production search index from the official NIFTY 500 roster
 * snapshot (decoupled from editorial theme coverage) combined with all themes,
 * superthemes, and enriched company records in `AtlasSnapshot`.
 */
export function buildBrowserSearchIndex(
  atlas: AtlasSnapshot | null,
  roster: Nifty500RosterSnapshot | null
): LatticeSearchIndex {
  const effectiveRoster: Nifty500RosterSnapshot | null =
    roster ??
    (atlas
      ? {
          schemaVersion: "1.0.0",
          indexName: "NIFTY 500",
          sourceUrl: "https://www.niftyindices.com/IndexConstituent/ind_nifty500list.csv",
          sourceLastModified: `${atlas.asOfDate}T00:00:00Z`,
          retrievedAtIso: atlas.generatedAtIso ?? `${atlas.asOfDate}T00:00:00Z`,
          effectiveDate: atlas.asOfDate,
          contentSha256: "",
          freshnessStatus: "SNAPSHOT_DERIVED",
          issuers: atlas.companies.map((c) => ({
            companyId: `co_${c.isin || c.nseSymbol}`,
            nseSymbol: c.nseSymbol,
            isin: c.isin,
            series: "EQ",
            registeredName: c.legalName || c.companyName,
            displayName: c.companyName,
            nseIndustry: c.legacyNseIndustry,
            membershipStatus: "ACTIVE" as const,
            effectiveFrom: atlas.asOfDate,
            aliases: [...(c.aliases ?? []), c.companyName, c.legalName].filter(Boolean),
            historicalNames: [...(c.historicalNames ?? [])],
            historicalSymbols: [],
            historicalIsins: [],
            businessEssence: c.whatItDoes || c.businessEssence,
          })),
        }
      : null);

  const index = createSearchIndex({
    roster: effectiveRoster,
    themes: (atlas?.themes ?? []) as unknown as readonly Record<string, unknown>[],
    companies: (atlas?.companies ?? []) as unknown as readonly Record<string, unknown>[],
    financialCharacteristicsCatalog: (atlas?.financialCharacteristicsCatalog ??
      {}) as unknown as Readonly<Record<string, Record<string, unknown>>>,
  });

  if (atlas) {
    superthemeRegistry.set(index, buildSuperthemeEntries(atlas));
    atlasLookupRegistry.set(index, {
      themeById: new Map(atlas.themes.map((t) => [t.themeId, t])),
      companyBySymbol: new Map(atlas.companies.map((c) => [c.nseSymbol.toUpperCase(), c])),
    });
  }

  return index;
}

/**
 * Executes natural-language Lattice search across all 500 NIFTY 500 issuers,
 * 106 canonical themes/subthemes, and 12 Superthemes.
 */
export function searchLattice(
  index: LatticeSearchIndex | null | undefined,
  rawQuery: string,
  options?: SearchOptions
): EnhancedSearchResult {
  const trimmed = String(rawQuery ?? "").trim();
  const stripped = stripNaturalLanguageWrapper(trimmed);
  const normOriginal = normalizeSearchText(trimmed);
  const normStripped = normalizeSearchText(stripped);
  const concept = findMatchingConcept(normStripped) ?? findMatchingConcept(normOriginal);

  // 1. Run exact production search on stripped phrasing (if a natural-language prefix was removed)
  //    or directly on rawQuery.
  const primaryQuery = stripped && stripped !== trimmed ? stripped : trimmed;
  let result = baseSearchLattice(index, primaryQuery, options);

  // 2. If a curated economic concept matched (e.g. "Water scarcity") and primary query
  //    yielded no matches or weak suggestions, execute the canonical concept fallback.
  if (
    concept &&
    (result.status === SEARCH_STATUS.NO_MATCH ||
      (result.themes.length === 0 && result.companies.length === 0))
  ) {
    const expanded = baseSearchLattice(index, concept.fallbackQuery, options);
    if (expanded.status === SEARCH_STATUS.MATCHES) {
      result = {
        ...expanded,
        query: trimmed,
        normalizedQuery: normOriginal,
      };
    }
  }

  // 3. Preserve original query string when intent-stripping succeeded
  if (primaryQuery !== trimmed && result.query !== trimmed) {
    result = {
      ...result,
      query: trimmed,
      normalizedQuery: normOriginal,
    };
  }

  // 4. Precision re-ranking for lead themes & direct commodity/component matches
  result = refineRankedResults(result, normStripped || normOriginal, concept);

  // 5. Attach matching Superthemes cleanly
  const matchedThemeIds = new Set<string>([
    ...result.themes.map((t) => t.themeId),
    ...result.subthemes.map((t) => t.themeId),
  ]);
  const superthemes =
    index && (normStripped || normOriginal)
      ? matchSuperthemes(index, normStripped || normOriginal, matchedThemeIds, concept)
      : [];

  // 6. Classify Search Intent & 4-Tier Mutually Exclusive Exposure Buckets (V6 #220)
  //    directExposure | emergingExposure | relatedBusinesses | formerExposure
  const lookup = index ? atlasLookupRegistry.get(index) : undefined;
  const hasExplicitCompanyIntent = EXPLICIT_COMPANY_INTENT_RE.test(trimmed);
  const isDirectCompanyMatch =
    result.leadResultKind === "COMPANY" &&
    result.companies.length > 0 &&
    result.companies[0].matchTier <= MATCH_TIER.PREFIX;

  let intent: SearchQueryIntent = "GENERAL";
  if (hasExplicitCompanyIntent || isDirectCompanyMatch) {
    intent = "COMPANY_QUERY";
  } else if (concept && PRODUCT_INTENT_CONCEPTS.has(concept.id)) {
    intent = "PRODUCT_QUERY";
  } else if (
    (superthemes.length > 0 && superthemes[0].score >= 8900) ||
    result.themes.length > 0
  ) {
    intent = "THEME_QUERY";
  }

  // Resolve primary specific theme (e.g. thm_robotics for "robotics", thm_railway_braking_systems for "railway brakes")
  const leadThemeId = concept?.preferredThemeIds[0] ?? result.themes[0]?.themeId ?? null;
  const leadTheme = leadThemeId ? lookup?.themeById.get(leadThemeId) : undefined;
  const normalizedTerm = normStripped || normOriginal;
  const isLeadThemeDirectTopicMatch = Boolean(
    leadTheme &&
      leadTheme.themeKind === "BUSINESS_ACTIVITY" &&
      (concept?.preferredThemeIds[0] === leadTheme.themeId ||
        normalizeSearchText(leadTheme.name) === normalizedTerm ||
        normalizeSearchText(leadTheme.shortName ?? "") === normalizedTerm ||
        normalizeSearchText(leadTheme.name).includes(normalizedTerm) ||
        (result.themes[0]?.themeId === leadTheme.themeId && result.themes[0].score >= 7000))
  );

  // Build active + exited membership maps for the lead specific theme (and matched themes)
  const leadActiveBySym = new Map<string, CompanyThemeMembership>();
  const leadExitedBySym = new Map<string, { member: CompanyThemeMembership; theme: ThemeCard }>();
  if (leadTheme) {
    for (const m of leadTheme.activeMembers) {
      leadActiveBySym.set(m.nseSymbol.toUpperCase(), m);
    }
    for (const ex of leadTheme.exitedOrDivested) {
      leadExitedBySym.set(ex.nseSymbol.toUpperCase(), { member: ex, theme: leadTheme });
    }
  }
  // Also gather exited members on any other directly matched themes (when not active on lead theme)
  for (const tRes of result.themes.slice(0, 3)) {
    const t = lookup?.themeById.get(tRes.themeId);
    if (!t) continue;
    for (const ex of t.exitedOrDivested) {
      const sym = ex.nseSymbol.toUpperCase();
      if (!leadActiveBySym.has(sym) && !leadExitedBySym.has(sym)) {
        leadExitedBySym.set(sym, { member: ex, theme: t });
      }
    }
  }

  const queryTokens = normalizedTerm.split(" ").filter((tok) => tok.length >= 3);

  const decorateCompany = (
    company: SearchCompanyResult,
    tier: SearchExposureTier,
    extra?: { exitDate?: string | null; exitReason?: string | null; overrideRole?: string | null }
  ): EnhancedSearchCompanyResult => {
    const badges = buildOrderedThemeBadges(
      company.activeThemeIds,
      matchedThemeIds,
      leadThemeId,
      lookup
    );
    const hitMatchedIds = badges.filter((b) => b.isMatched).map((b) => b.themeId);
    return {
      ...company,
      matchedRole: extra?.overrideRole ?? company.matchedRole,
      exposureTier: tier,
      matchedThemeIds: hitMatchedIds,
      orderedThemeBadges: badges,
      exitDate: extra?.exitDate ?? null,
      exitReason: extra?.exitReason ?? null,
    };
  };

  const directExposure: EnhancedSearchCompanyResult[] = [];
  const emergingExposure: EnhancedSearchCompanyResult[] = [];
  const relatedBusinesses: EnhancedSearchCompanyResult[] = [];
  const formerExposure: EnhancedSearchCompanyResult[] = [];
  const placedSymbols = new Set<string>();

  // Step A: When querying a specific theme (e.g. "robotics", "Companies manufacturing railway brakes"),
  // guarantee EVERY active member of that lead theme is placed in directExposure or emergingExposure
  // so search counts ALWAYS reconcile 100% with the theme page!
  if (isLeadThemeDirectTopicMatch && leadTheme) {
    const resultBySym = new Map(result.companies.map((c) => [c.nseSymbol.toUpperCase(), c]));
    for (const member of leadTheme.activeMembers) {
      const sym = member.nseSymbol.toUpperCase();
      if (placedSymbols.has(sym)) continue;
      placedSymbols.add(sym);

      const profile = lookup?.companyBySymbol.get(sym);
      const existingHit = resultBySym.get(sym);
      const baseHit: SearchCompanyResult = existingHit ?? {
        companyId: member.companyId ?? profile?.companyId ?? `co_${member.isin || sym}`,
        nseSymbol: sym,
        isin: member.isin || profile?.isin || "",
        series: profile?.series || "EQ",
        displayName: member.companyName || profile?.companyName || sym,
        registeredName: profile?.legalName || member.companyName || sym,
        nseIndustry: profile?.legacyNseIndustry || "NIFTY 500",
        membershipStatus: "ACTIVE",
        researchStatus: "ACTIVE",
        researchStatusLabel: "Active",
        corporateActionNotes: null,
        activeThemeIds: [...(profile?.activeThemeIds ?? [leadTheme.themeId])],
        activeThemes: [],
        exitedThemes: [],
        businessEssence: profile?.whatItDoes || profile?.businessEssence || member.roleSummary,
        matchedRole: member.conciseSummary || member.roleSummary,
        matchReason: "THEME_MEMBER",
        matchTier: MATCH_TIER.ACTIVITY_OR_THEME,
        score: 7600,
      };
      const tier: SearchExposureTier = isEmergingMembership(member) ? "emerging" : "direct";
      const decorated = decorateCompany(baseHit, tier, {
        overrideRole: member.conciseSummary || member.economicRole || baseHit.matchedRole,
      });
      if (tier === "emerging") {
        emergingExposure.push(decorated);
      } else {
        directExposure.push(decorated);
      }
    }

    // Re-order direct/emerging members by keyword relevance (e.g. Copper -> HINDCOPPER/HINDALCO first!)
    const rankBucket = (list: EnhancedSearchCompanyResult[]) => {
      list.sort((a, b) => {
        const boost = (c: EnhancedSearchCompanyResult): number => {
          let sc = c.score;
          const normName = normalizeSearchText(`${c.displayName} ${c.nseSymbol}`);
          const normDesc = normalizeSearchText(`${c.matchedRole || ""} ${c.businessEssence || ""}`);
          if (normalizedTerm.length >= 4) {
            if (normName.includes(normalizedTerm)) sc += 600;
            else if (normDesc.includes(normalizedTerm)) sc += 250;
          }
          return sc;
        };
        return boost(b) - boost(a);
      });
    };
    rankBucket(directExposure);
    rankBucket(emergingExposure);
  }

  // Step B: Classify remaining companies from base search cleanly into mutually exclusive tiers
  for (const company of result.companies) {
    const sym = company.nseSymbol.toUpperCase();
    if (placedSymbols.has(sym)) continue;

    // 1. Former / Exited exposure NEVER mixes into direct or related!
    const exitedInfo = leadExitedBySym.get(sym);
    if (exitedInfo && !company.activeThemeIds.includes(exitedInfo.theme.themeId)) {
      placedSymbols.add(sym);
      const reason = buildFormerExitReason(exitedInfo.theme, exitedInfo.member);
      formerExposure.push(
        decorateCompany(company, "former", {
          exitDate: exitedInfo.member.exitEffectiveDate ?? null,
          exitReason: reason,
          overrideRole: reason,
        })
      );
      continue;
    }

    // 2. Exact / prefix company identity hits (e.g. searching "Cupid", "Sona Comstar", "ABB")
    const isExactOrPrefix = company.matchTier <= MATCH_TIER.PREFIX;
    if (isExactOrPrefix) {
      placedSymbols.add(sym);
      directExposure.push(decorateCompany(company, "direct"));
      continue;
    }

    // 3. When NOT already partitioned by a strict specific theme, promote direct active theme/text matches
    if (!isLeadThemeDirectTopicMatch) {
      const activeMember = leadActiveBySym.get(sym);
      const inLeadTheme = Boolean(leadThemeId && company.activeThemeIds.includes(leadThemeId));
      const normRole = normalizeSearchText(
        `${company.displayName} ${company.nseSymbol} ${company.matchedRole || ""} ${company.businessEssence || ""}`
      );
      const matchesAllQueryTokens =
        queryTokens.length > 0 &&
        queryTokens.every((tok) => {
          const stem = tok.length > 4 && tok.endsWith("s") ? tok.slice(0, -1) : tok;
          return normRole.includes(stem);
        });

      if (activeMember && isEmergingMembership(activeMember)) {
        placedSymbols.add(sym);
        emergingExposure.push(decorateCompany(company, "emerging"));
        continue;
      }
      if (inLeadTheme || matchesAllQueryTokens) {
        placedSymbols.add(sym);
        directExposure.push(decorateCompany(company, "direct"));
        continue;
      }
    }

    // 4. Everything else is an adjacent / related business (e.g. Ramkrishna Forgings on "robotics")
    placedSymbols.add(sym);
    relatedBusinesses.push(decorateCompany(company, "related"));
  }

  // Step C: Pull in any archived/exited companies on the matched theme(s) that weren't in result.companies
  //         (e.g. ABB India exited Robotics in March 2026 -> strictly under formerExposure!)
  if (isLeadThemeDirectTopicMatch || leadExitedBySym.size > 0) {
    for (const [sym, { member, theme }] of leadExitedBySym.entries()) {
      if (placedSymbols.has(sym)) continue;
      // Only include if the theme actually matched the query
      if (theme.themeId !== leadThemeId && !matchedThemeIds.has(theme.themeId)) continue;
      placedSymbols.add(sym);
      formerExposure.push(
        createFormerHitFromExitedMember(member, theme, lookup, matchedThemeIds, leadThemeId)
      );
    }
  }

  // Keep backward-compatible directCompanies & relatedCompanies fields populated
  const finalDirect: readonly EnhancedSearchCompanyResult[] = [...directExposure, ...emergingExposure];
  const finalRelated: readonly EnhancedSearchCompanyResult[] = relatedBusinesses;
  const orderedCompanies: readonly EnhancedSearchCompanyResult[] = [
    ...directExposure,
    ...emergingExposure,
    ...relatedBusinesses,
  ];

  // For explicit company-oriented queries (e.g. "Companies manufacturing railway brakes"),
  // promote leadResultKind to "COMPANY" so direct company matches lead above broader themes!
  if (intent === "COMPANY_QUERY" && finalDirect.length > 0) {
    return {
      ...result,
      leadResultKind: "COMPANY",
      companies: orderedCompanies,
      superthemes,
      intent,
      directExposure,
      emergingExposure,
      relatedBusinesses,
      formerExposure,
      directCompanies: finalDirect,
      relatedCompanies: finalRelated,
    };
  }

  // If user searched a Supertheme name directly (e.g. "Making in India", "Farm to Shelf"),
  // ensure MATCHES status and theme-led presentation!
  if (superthemes.length > 0 && superthemes[0].score >= 9500) {
    return {
      ...result,
      status: SEARCH_STATUS.MATCHES,
      leadResultKind: "THEME",
      companies: orderedCompanies,
      superthemes,
      intent: "THEME_QUERY",
      directExposure,
      emergingExposure,
      relatedBusinesses,
      formerExposure,
      directCompanies: finalDirect,
      relatedCompanies: finalRelated,
    };
  }
  if (
    result.status === SEARCH_STATUS.NO_MATCH &&
    superthemes.length > 0 &&
    superthemes[0].score >= 7800
  ) {
    return {
      ...result,
      status: SEARCH_STATUS.MATCHES,
      leadResultKind: "THEME",
      companies: orderedCompanies,
      superthemes,
      intent: "THEME_QUERY",
      directExposure,
      emergingExposure,
      relatedBusinesses,
      formerExposure,
      directCompanies: finalDirect,
      relatedCompanies: finalRelated,
    };
  }

  return {
    ...result,
    companies: orderedCompanies,
    superthemes,
    intent,
    directExposure,
    emergingExposure,
    relatedBusinesses,
    formerExposure,
    directCompanies: finalDirect,
    relatedCompanies: finalRelated,
  };
}
