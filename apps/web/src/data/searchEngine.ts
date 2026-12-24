/**
 * Thin TypeScript bridge connecting `@lattice/web` directly to the single
 * production isomorphic search module (`@lattice/ontology/search`).
 *
 * Guarantees that the browser UI and Node.js automated verification suite execute
 * identical normalization, ranking, concept disambiguation, filter-escape, and
 * outside-index logic across all 500 official NIFTY 500 issuers.
 */

import {
  MATCH_TIER,
  SEARCH_STATUS,
  createSearchIndex,
  normalizeEntityName,
  normalizeSearchText,
  searchLattice,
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
import type { AtlasSnapshot } from "./types";

export {
  MATCH_TIER,
  SEARCH_STATUS,
  createSearchIndex,
  normalizeEntityName,
  normalizeSearchText,
  searchLattice,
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

/**
 * Builds the browser production search index from the official NIFTY 500 roster
 * snapshot (decoupled from editorial theme coverage) combined with whatever
 * themes and enriched company records are currently present in `AtlasSnapshot`.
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
            aliases: [c.companyName, c.legalName].filter(Boolean),
            historicalNames: [],
            historicalSymbols: [],
            historicalIsins: [],
            businessEssence: c.businessEssence,
          })),
        }
      : null);

  return createSearchIndex({
    roster: effectiveRoster,
    themes: (atlas?.themes ?? []) as unknown as readonly Record<string, unknown>[],
    companies: (atlas?.companies ?? []) as unknown as readonly Record<string, unknown>[],
    financialCharacteristicsCatalog: (atlas?.financialCharacteristicsCatalog ??
      {}) as unknown as Readonly<Record<string, Record<string, unknown>>>,
  });
}
