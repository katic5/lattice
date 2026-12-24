/**
 * Lattice Versioned NSE 500 16-Archetype Ontology, Post-ABB March 2026 Seed &
 * 12-Theme Live PWA Launch Dataset Loader
 *
 * Loads archetypes.json, themes.json, robotics-verified-seed.json, and launch-dataset.json,
 * providing deterministic referential integrity, WCAG token parity, neutrality lexicon
 * linting, and Q2 FY27 forensic corporate-action verification.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  COMMERCIAL_MATURITY,
  EVIDENCE_CERTAINTY,
  FINANCIAL_MATERIALITY,
  THEME_POLARITIES,
  VALUE_CHAIN_EDGE_TYPES,
  groupActiveMembersByMaturity,
  lintObjectNeutrality,
  validateThemeCard,
} from "../../contracts/src/index.mjs";
import {
  LATTICE_TOKENS,
  THEME_ARCHETYPE_IDS,
  getArchetypePastel,
} from "../../tokens/src/tokens.mjs";
import {
  ACTIVITY_ROUTING_RULES,
  CONCEPT_DISAMBIGUATION_RULES,
  DISJOINT_CONCEPT_PAIRS,
  MATCH_TIER,
  SEARCH_STATUS,
  applyRosterChangeEvent,
  compactKey,
  createSearchIndex,
  damerauLevenshtein,
  evaluateStaleFilingAgainstSale,
  normalizeEntityName,
  normalizeSearchText,
  normalizeSymbolToken,
  searchLattice,
  stripCorporateSuffixes,
  stripExchangePrefix,
} from "./search.mjs";

export {
  ACTIVITY_ROUTING_RULES,
  CONCEPT_DISAMBIGUATION_RULES,
  DISJOINT_CONCEPT_PAIRS,
  MATCH_TIER,
  SEARCH_STATUS,
  applyRosterChangeEvent,
  compactKey,
  createSearchIndex,
  damerauLevenshtein,
  evaluateStaleFilingAgainstSale,
  normalizeEntityName,
  normalizeSearchText,
  normalizeSymbolToken,
  searchLattice,
  stripCorporateSuffixes,
  stripExchangePrefix,
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../data");

function deepFreeze(obj) {
  if (obj && typeof obj === "object" && !Object.isFrozen(obj)) {
    Object.freeze(obj);
    for (const value of Object.values(obj)) {
      deepFreeze(value);
    }
  }
  return obj;
}

function loadJson(filename) {
  const fullPath = path.join(DATA_DIR, filename);
  return deepFreeze(JSON.parse(fs.readFileSync(fullPath, "utf8")));
}

export const ARCHETYPES_DATA = loadJson("archetypes.json");
export const THEMES_DATA = loadJson("themes.json");
export const ROBOTICS_VERIFIED_SEED = loadJson("robotics-verified-seed.json");
export const LAUNCH_DATASET = loadJson("launch-dataset.json");
export const NIFTY500_ROSTER = loadJson("nifty500-roster.json");
export const THEME_CATALOGUE = loadJson("theme-catalogue.json");
export const NIFTY500_ATLAS = loadJson("nifty500-atlas.json");

const archetypeMap = new Map(ARCHETYPES_DATA.archetypes.map((a) => [a.archetypeId, a]));
const themeMap = new Map(THEMES_DATA.themes.map((t) => [t.themeId, t]));
const seedThemeCardMap = new Map(ROBOTICS_VERIFIED_SEED.themeCards.map((c) => [c.themeId, c]));
const seedCompanyMap = new Map(ROBOTICS_VERIFIED_SEED.companies.map((c) => [c.nseSymbol, c]));
const launchThemeCardMap = new Map(LAUNCH_DATASET.themeCards.map((c) => [c.themeId, c]));
const launchCompanyMap = new Map(LAUNCH_DATASET.companies.map((c) => [c.nseSymbol, c]));
const atlasThemeCardMap = new Map(NIFTY500_ATLAS.themeCards.map((c) => [c.themeId, c]));
const atlasCompanyMap = new Map(NIFTY500_ATLAS.companies.map((c) => [c.nseSymbol, c]));
const rosterByIdMap = new Map(NIFTY500_ROSTER.issuers.map((i) => [i.companyId, i]));
const rosterBySymbolMap = new Map(NIFTY500_ROSTER.issuers.map((i) => [i.nseSymbol, i]));
const rosterByIsinMap = new Map(NIFTY500_ROSTER.issuers.map((i) => [i.isin, i]));

export function loadOntology() {
  return {
    archetypes: ARCHETYPES_DATA.archetypes,
    themes: THEMES_DATA.themes,
    seed: ROBOTICS_VERIFIED_SEED,
    launchDataset: LAUNCH_DATASET,
    nifty500Roster: NIFTY500_ROSTER,
    themeCatalogue: THEME_CATALOGUE,
    nifty500Atlas: NIFTY500_ATLAS,
  };
}

export function getRosterIssuerById(companyId) {
  return rosterByIdMap.get(String(companyId)) ?? null;
}

export function getRosterIssuerBySymbol(nseSymbol) {
  return rosterBySymbolMap.get(String(nseSymbol).trim().toUpperCase()) ?? null;
}

export function getRosterIssuerByIsin(isin) {
  return rosterByIsinMap.get(String(isin).trim().toUpperCase()) ?? null;
}

export function createDefaultSearchIndex(overrides = {}) {
  return createSearchIndex({
    roster: overrides.roster ?? NIFTY500_ROSTER,
    themes: overrides.themes ?? NIFTY500_ATLAS.themeCards,
    companies: overrides.companies ?? NIFTY500_ATLAS.companies,
    financialCharacteristicsCatalog:
      overrides.financialCharacteristicsCatalog ?? NIFTY500_ATLAS.financialCharacteristicsCatalog,
    outsideUniverse: overrides.outsideUniverse ?? NIFTY500_ATLAS.knownOutsideUniverse,
  });
}

export function getAtlasThemeCardById(themeId) {
  return atlasThemeCardMap.get(themeId) ?? null;
}

export function getAtlasCompanyBySymbol(nseSymbol) {
  return atlasCompanyMap.get(String(nseSymbol).toUpperCase()) ?? null;
}

export function getCompanyAtlasMemberships(nseSymbol) {
  const sym = String(nseSymbol).toUpperCase();
  const active = [];
  const exited = [];

  for (const card of NIFTY500_ATLAS.themeCards) {
    for (const member of card.activeMembers) {
      if (member.nseSymbol === sym) {
        active.push({ themeId: card.themeId, themeName: card.name, member });
      }
    }
    for (const member of card.exitedOrDivested ?? []) {
      if (member.nseSymbol === sym) {
        exited.push({ themeId: card.themeId, themeName: card.name, member });
      }
    }
  }

  return { active, exited };
}

export function isCompanyActiveInAtlasTheme(nseSymbol, themeId) {
  const card = getAtlasThemeCardById(themeId);
  if (!card) return false;
  const sym = String(nseSymbol).toUpperCase();
  return card.activeMembers.some((m) => m.nseSymbol === sym);
}

export function getGroupedAtlasThemeRoster(themeId) {
  const card = getAtlasThemeCardById(themeId);
  if (!card) return null;
  return {
    themeId: card.themeId,
    name: card.name,
    activeCount: card.activeMembers.length,
    exitedCount: (card.exitedOrDivested ?? []).length,
    groups: groupActiveMembersByMaturity(card.activeMembers),
    exitedOrDivested: card.exitedOrDivested ?? [],
  };
}

export function getArchetypeById(archetypeId) {
  return archetypeMap.get(archetypeId) ?? null;
}

export function getThemeById(themeId) {
  return themeMap.get(themeId) ?? null;
}

export function getSeedThemeCardById(themeId) {
  return seedThemeCardMap.get(themeId) ?? null;
}

export function getSeedCompanyBySymbol(nseSymbol) {
  return seedCompanyMap.get(String(nseSymbol).toUpperCase()) ?? null;
}

export function getLaunchThemeCardById(themeId) {
  return launchThemeCardMap.get(themeId) ?? null;
}

export function getLaunchCompanyBySymbol(nseSymbol) {
  return launchCompanyMap.get(String(nseSymbol).toUpperCase()) ?? null;
}

export function getLaunchUniqueSymbols() {
  return LAUNCH_DATASET.companies.map((c) => c.nseSymbol);
}

/**
 * Return all active and exited theme memberships for an NSE symbol across the verified seed.
 * @param {string} nseSymbol
 */
export function getCompanySeedMemberships(nseSymbol) {
  const sym = String(nseSymbol).toUpperCase();
  const active = [];
  const exited = [];

  for (const card of ROBOTICS_VERIFIED_SEED.themeCards) {
    for (const member of card.activeMembers) {
      if (member.nseSymbol === sym) {
        active.push({ themeId: card.themeId, themeName: card.name, member });
      }
    }
    for (const member of card.exitedOrDivested ?? []) {
      if (member.nseSymbol === sym) {
        exited.push({ themeId: card.themeId, themeName: card.name, member });
      }
    }
  }

  return { active, exited };
}

/**
 * Return all active and exited theme memberships for an NSE symbol across the 12-theme launch dataset.
 * @param {string} nseSymbol
 */
export function getCompanyLaunchMemberships(nseSymbol) {
  const sym = String(nseSymbol).toUpperCase();
  const active = [];
  const exited = [];

  for (const card of LAUNCH_DATASET.themeCards) {
    for (const member of card.activeMembers) {
      if (member.nseSymbol === sym) {
        active.push({ themeId: card.themeId, themeName: card.name, member });
      }
    }
    for (const member of card.exitedOrDivested ?? []) {
      if (member.nseSymbol === sym) {
        exited.push({ themeId: card.themeId, themeName: card.name, member });
      }
    }
  }

  return { active, exited };
}

/**
 * Check whether an NSE symbol is currently an active member of a seeded theme card.
 * @param {string} nseSymbol
 * @param {string} themeId
 */
export function isCompanyActiveInSeedTheme(nseSymbol, themeId) {
  const card = getSeedThemeCardById(themeId);
  if (!card) return false;
  const sym = String(nseSymbol).toUpperCase();
  return card.activeMembers.some((m) => m.nseSymbol === sym);
}

/**
 * Check whether an NSE symbol is currently an active member of a 12-theme launch card.
 * @param {string} nseSymbol
 * @param {string} themeId
 */
export function isCompanyActiveInLaunchTheme(nseSymbol, themeId) {
  const card = getLaunchThemeCardById(themeId);
  if (!card) return false;
  const sym = String(nseSymbol).toUpperCase();
  return card.activeMembers.some((m) => m.nseSymbol === sym);
}

/**
 * Group a seeded theme card's active members deterministically by Commercial Maturity.
 * @param {string} themeId
 */
export function getGroupedSeedThemeRoster(themeId) {
  const card = getSeedThemeCardById(themeId);
  if (!card) return null;
  return {
    themeId: card.themeId,
    name: card.name,
    activeCount: card.activeMembers.length,
    exitedCount: (card.exitedOrDivested ?? []).length,
    groups: groupActiveMembersByMaturity(card.activeMembers),
    exitedOrDivested: card.exitedOrDivested ?? [],
  };
}

/**
 * Group a 12-theme launch card's active members deterministically by Commercial Maturity.
 * @param {string} themeId
 */
export function getGroupedLaunchThemeRoster(themeId) {
  const card = getLaunchThemeCardById(themeId);
  if (!card) return null;
  return {
    themeId: card.themeId,
    name: card.name,
    activeCount: card.activeMembers.length,
    exitedCount: (card.exitedOrDivested ?? []).length,
    groups: groupActiveMembersByMaturity(card.activeMembers),
    exitedOrDivested: card.exitedOrDivested ?? [],
  };
}

/**
 * Run complete ontology referential integrity, token parity, contract validation,
 * neutrality lexicon lint, and ABB March 2026 + Sona Comstar Q2 FY27 forensic checks.
 */
export function validateOntologyIntegrity() {
  const errors = [];

  // 1. Validate all 16 archetypes & exact parity with @lattice/tokens
  if (ARCHETYPES_DATA.archetypes.length !== 16) {
    errors.push(`Expected 16 archetypes, found ${ARCHETYPES_DATA.archetypes.length}`);
  }
  const seenArchetypes = new Set();
  for (const arch of ARCHETYPES_DATA.archetypes) {
    if (seenArchetypes.has(arch.archetypeId)) {
      errors.push(`Duplicate archetypeId: ${arch.archetypeId}`);
    }
    seenArchetypes.add(arch.archetypeId);

    if (!THEME_ARCHETYPE_IDS.includes(arch.archetypeId)) {
      errors.push(`Archetype "${arch.archetypeId}" missing from @lattice/tokens`);
    } else {
      const tokenPastel = getArchetypePastel(arch.archetypeId);
      if (arch.pastelFamilyId !== tokenPastel.id) {
        errors.push(
          `Archetype "${arch.archetypeId}" pastelFamilyId "${arch.pastelFamilyId}" != token "${tokenPastel.id}"`
        );
      }
      for (const prop of ["bg", "bgSubtle", "border", "ink", "accent"]) {
        if (arch.palette?.[prop]?.toUpperCase() !== tokenPastel[prop].toUpperCase()) {
          errors.push(
            `Archetype "${arch.archetypeId}" palette.${prop} drifted from @lattice/tokens`
          );
        }
      }
    }
    if (!THEME_POLARITIES.includes(arch.defaultPolarity)) {
      errors.push(`Archetype "${arch.archetypeId}" has invalid defaultPolarity "${arch.defaultPolarity}"`);
    }
  }
  for (const requiredArch of THEME_ARCHETYPE_IDS) {
    if (!seenArchetypes.has(requiredArch)) {
      errors.push(`Missing required archetype "${requiredArch}"`);
    }
  }

  // 2. Validate all 30 launch themes, archetype references & value-chain graph edges
  if (THEMES_DATA.themes.length !== 30) {
    errors.push(`Expected 30 launch themes, found ${THEMES_DATA.themes.length}`);
  }
  const seenThemeIds = new Set();
  const seenSlugs = new Set();
  const coveredArchetypes = new Set();

  for (const theme of THEMES_DATA.themes) {
    if (seenThemeIds.has(theme.themeId)) {
      errors.push(`Duplicate themeId: ${theme.themeId}`);
    }
    seenThemeIds.add(theme.themeId);

    if (seenSlugs.has(theme.slug)) {
      errors.push(`Duplicate theme slug: ${theme.slug}`);
    }
    seenSlugs.add(theme.slug);

    const arch = archetypeMap.get(theme.archetypeId);
    if (!arch) {
      errors.push(`Theme "${theme.themeId}" references unknown archetypeId "${theme.archetypeId}"`);
    } else {
      coveredArchetypes.add(theme.archetypeId);
      if (theme.pastelFamilyId !== arch.pastelFamilyId) {
        errors.push(
          `Theme "${theme.themeId}" pastelFamilyId "${theme.pastelFamilyId}" != archetype "${arch.pastelFamilyId}"`
        );
      }
    }

    if (!THEME_POLARITIES.includes(theme.polarity)) {
      errors.push(`Theme "${theme.themeId}" has invalid polarity "${theme.polarity}"`);
    }
    if (theme.membershipModel !== "VARIABLE_EVIDENCE_DRIVEN") {
      errors.push(`Theme "${theme.themeId}" must use membershipModel "VARIABLE_EVIDENCE_DRIVEN"`);
    }
    if (
      !theme.disambiguationLexicon ||
      !Array.isArray(theme.disambiguationLexicon.positiveAnchors) ||
      theme.disambiguationLexicon.positiveAnchors.length === 0 ||
      !Array.isArray(theme.disambiguationLexicon.negativeDisambiguators) ||
      theme.disambiguationLexicon.negativeDisambiguators.length === 0
    ) {
      errors.push(`Theme "${theme.themeId}" is missing disambiguationLexicon anchors/negatives`);
    }
  }

  for (const archId of THEME_ARCHETYPE_IDS) {
    if (!coveredArchetypes.has(archId)) {
      errors.push(`Archetype "${archId}" has zero launch themes in themes.json`);
    }
  }

  for (const theme of THEMES_DATA.themes) {
    if (!Array.isArray(theme.valueChainEdges) || theme.valueChainEdges.length === 0) {
      errors.push(`Theme "${theme.themeId}" must define at least one valueChainEdge`);
      continue;
    }
    for (const edge of theme.valueChainEdges) {
      if (!seenThemeIds.has(edge.targetThemeId)) {
        errors.push(
          `Theme "${theme.themeId}" edge targets unknown themeId "${edge.targetThemeId}"`
        );
      }
      if (edge.targetThemeId === theme.themeId) {
        errors.push(`Theme "${theme.themeId}" contains self-loop valueChainEdge`);
      }
      if (!VALUE_CHAIN_EDGE_TYPES.includes(edge.edgeType)) {
        errors.push(
          `Theme "${theme.themeId}" edge uses unknown edgeType "${edge.edgeType}"`
        );
      }
    }
  }

  // 3. Validate robotics-verified-seed.json against @lattice/contracts & cross-refs
  for (const card of ROBOTICS_VERIFIED_SEED.themeCards) {
    if (!seenThemeIds.has(card.themeId)) {
      errors.push(`Seed ThemeCard "${card.themeId}" does not exist in themes.json`);
    }
    const cardValidation = validateThemeCard(card, `seed.themeCards[${card.themeId}]`);
    errors.push(...cardValidation.errors);
  }

  // 4. Validate 12-theme launch-dataset.json against @lattice/contracts & company registry
  if (LAUNCH_DATASET.themeCards.length !== 12) {
    errors.push(`Expected 12 launch themeCards, found ${LAUNCH_DATASET.themeCards.length}`);
  }
  const seenLaunchIsins = new Set();
  for (const comp of LAUNCH_DATASET.companies) {
    if (seenLaunchIsins.has(comp.isin)) {
      errors.push(`Duplicate ISIN in launch-dataset.json companies: ${comp.isin}`);
    }
    seenLaunchIsins.add(comp.isin);
  }
  for (const card of LAUNCH_DATASET.themeCards) {
    if (!seenThemeIds.has(card.themeId)) {
      errors.push(`Launch ThemeCard "${card.themeId}" does not exist in themes.json`);
    }
    const cardValidation = validateThemeCard(card, `launch.themeCards[${card.themeId}]`);
    errors.push(...cardValidation.errors);

    for (const m of [...card.activeMembers, ...(card.exitedOrDivested ?? [])]) {
      const comp = launchCompanyMap.get(m.nseSymbol);
      if (!comp) {
        errors.push(`Launch ThemeCard "${card.themeId}" member "${m.nseSymbol}" missing from launch companies`);
      } else if (comp.isin !== m.isin) {
        errors.push(`Launch ThemeCard "${card.themeId}" member "${m.nseSymbol}" ISIN mismatch`);
      }
    }
  }

  // Validate Transition Watch mandatory dual-citation balance (LEGACY_EXPOSURE + ADAPTATION_PIVOT)
  const twCard = launchThemeCardMap.get("thm_disruption_ai_ev_digital");
  if (!twCard) {
    errors.push("Launch dataset is missing Transition Watch (thm_disruption_ai_ev_digital)");
  } else {
    for (const m of twCard.activeMembers) {
      if (m.citations.length !== 2) {
        errors.push(`Transition Watch member "${m.nseSymbol}" must carry exactly 2 balanced citations`);
      } else {
        const roles = new Set(m.citations.map((c) => c.citationRole));
        if (!roles.has("LEGACY_EXPOSURE") || !roles.has("ADAPTATION_PIVOT")) {
          errors.push(
            `Transition Watch member "${m.nseSymbol}" must pair LEGACY_EXPOSURE and ADAPTATION_PIVOT citations`
          );
        }
      }
    }
  }

  // Validate 3-hop discovery trail edges & discovered symbols
  const trail = LAUNCH_DATASET.threeHopDiscoveryTrail;
  if (!seenThemeIds.has(trail.originThemeId)) {
    errors.push(`Trail originThemeId "${trail.originThemeId}" not in themes.json`);
  }
  for (const hop of trail.hops) {
    if (!seenThemeIds.has(hop.fromThemeId) || !seenThemeIds.has(hop.toThemeId)) {
      errors.push(`Trail hop ${hop.hop} references unknown themeId`);
    }
    if (!VALUE_CHAIN_EDGE_TYPES.includes(hop.edgeType)) {
      errors.push(`Trail hop ${hop.hop} uses unknown edgeType "${hop.edgeType}"`);
    }
    for (const sym of hop.discoveredSymbols) {
      if (!launchCompanyMap.has(sym)) {
        errors.push(`Trail hop ${hop.hop} references unknown launch symbol "${sym}"`);
      }
    }
  }

  // 5. Hard forensic invariants: ABB India Robotics exit & Sona Comstar Q2 FY27 upgrade
  const roboticsTheme = themeMap.get("thm_robotics");
  if (roboticsTheme?.representativeActiveSymbols?.includes("ABB")) {
    errors.push("FORENSIC VIOLATION: ABB must NOT appear in themes.json thm_robotics active symbols");
  }
  if (isCompanyActiveInSeedTheme("ABB", "thm_robotics") || isCompanyActiveInLaunchTheme("ABB", "thm_robotics")) {
    errors.push("FORENSIC VIOLATION: ABB must NOT be an active member of thm_robotics");
  }
  const roboticsLaunchCard = launchThemeCardMap.get("thm_robotics");
  const abbExitRecord = (roboticsLaunchCard?.exitedOrDivested ?? []).find(
    (m) => m.nseSymbol === "ABB"
  );
  if (!abbExitRecord) {
    errors.push("FORENSIC VIOLATION: ABB must be recorded in thm_robotics exitedOrDivested archive");
  } else {
    if (abbExitRecord.exitEffectiveDate !== "2026-03-01") {
      errors.push("FORENSIC VIOLATION: ABB exitEffectiveDate must be 2026-03-01");
    }
    if (
      abbExitRecord.classification.evidenceCertainty !== EVIDENCE_CERTAINTY.EXITED_DIVESTED ||
      abbExitRecord.classification.financialMateriality !== FINANCIAL_MATERIALITY.NONE_OR_EXITED ||
      abbExitRecord.classification.commercialMaturity !== COMMERCIAL_MATURITY.DIVESTED_WINDING_DOWN
    ) {
      errors.push("FORENSIC VIOLATION: ABB robotics exit classification must be EXITED_DIVESTED / NONE_OR_EXITED / DIVESTED_WINDING_DOWN");
    }
  }

  const sonaLaunch = roboticsLaunchCard?.activeMembers?.find((m) => m.nseSymbol === "SONACOMS");
  if (!sonaLaunch || sonaLaunch.classification.commercialMaturity !== COMMERCIAL_MATURITY.SCALING_ORDER_BOOK) {
    errors.push("FORENSIC VIOLATION: SONACOMS in thm_robotics must be SCALING_ORDER_BOOK per Q2 FY27 (~4% order book)");
  }

  // 6. Run lexicon-guard across EVERY string in all 4 ontology JSON files
  for (const [label, payload] of [
    ["archetypes.json", ARCHETYPES_DATA],
    ["themes.json", THEMES_DATA],
    ["robotics-verified-seed.json", ROBOTICS_VERIFIED_SEED],
    ["launch-dataset.json", LAUNCH_DATASET],
  ]) {
    const lint = lintObjectNeutrality(payload, label);
    if (!lint.ok) {
      for (const v of lint.violations) {
        errors.push(`LEXICON VIOLATION ${v.fieldPath}: matched "${v.matched}" [${v.ruleId}]`);
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    stats: {
      archetypesCount: ARCHETYPES_DATA.archetypes.length,
      themesCount: THEMES_DATA.themes.length,
      totalValueChainEdges: THEMES_DATA.themes.reduce(
        (acc, t) => acc + (t.valueChainEdges?.length ?? 0),
        0
      ),
      seedCompaniesCount: ROBOTICS_VERIFIED_SEED.companies.length,
      seedThemeCardsCount: ROBOTICS_VERIFIED_SEED.themeCards.length,
      launchCompaniesCount: LAUNCH_DATASET.companies.length,
      launchThemeCardsCount: LAUNCH_DATASET.themeCards.length,
      launchActiveMembershipsCount: LAUNCH_DATASET.themeCards.reduce(
        (acc, c) => acc + c.activeMembers.length,
        0
      ),
      roboticsActiveCount: roboticsLaunchCard?.activeMembers?.length ?? 0,
      roboticsExitedCount: roboticsLaunchCard?.exitedOrDivested?.length ?? 0,
      tokensPaletteVersion: LATTICE_TOKENS.meta.version,
    },
  };
}

/**
 * Validate the Phase 5 complete 500-company NIFTY 500 Atlas (`nifty500-atlas.json`):
 * - 100% (500/500) exact ISIN/symbol/series parity with nifty500-roster.json
 * - 100% (106/106) non-empty LIVE theme cards passing @lattice/contracts validateThemeCard
 * - 100% forward & reverse reachability across all 500 companies and 106 LIVE themes
 * - Strict citation honesty (VERIFIED_EXCERPT vs LATTICE_SUMMARY, zero generic quote URLs)
 * - Zero financial institutions in industrial B-themes (B01, B03, B09)
 * - Zero lexicon violations across the entire atlas
 */
export function validateAtlasIntegrity() {
  const errors = [];
  const industrialBThemes = new Set([
    "thm_customers_pay_first",
    "thm_negative_operating_wc",
    "thm_net_cash_businesses",
  ]);

  if (NIFTY500_ATLAS.companies.length !== NIFTY500_ROSTER.issuers.length) {
    errors.push(
      `Expected ${NIFTY500_ROSTER.issuers.length} atlas companies, found ${NIFTY500_ATLAS.companies.length}`
    );
  }

  for (const issuer of NIFTY500_ROSTER.issuers) {
    const comp = atlasCompanyMap.get(issuer.nseSymbol);
    if (!comp) {
      errors.push(`Missing official NIFTY 500 issuer in atlas: ${issuer.nseSymbol}`);
      continue;
    }
    if (comp.isin !== issuer.isin) {
      errors.push(
        `ISIN mismatch for ${issuer.nseSymbol}: atlas="${comp.isin}" vs roster="${issuer.isin}"`
      );
    }
    if (comp.series !== issuer.series) {
      errors.push(
        `Series mismatch for ${issuer.nseSymbol}: atlas="${comp.series}" vs roster="${issuer.series}"`
      );
    }
    const activeBusiness = (comp.activeThemeIds ?? []).filter(
      (tid) => atlasThemeCardMap.get(tid)?.themeKind === "BUSINESS_ACTIVITY"
    );
    if (activeBusiness.length === 0) {
      errors.push(`Company ${issuer.nseSymbol} has zero active LIVE BUSINESS_ACTIVITY themes`);
    }
  }

  let totalActiveMemberships = 0;
  let totalExitedMemberships = 0;
  let verifiedExcerptCount = 0;
  let latticeSummaryCount = 0;
  const forwardReachableSymbols = new Set();

  for (const card of NIFTY500_ATLAS.themeCards) {
    const res = validateThemeCard(card, `atlas.themeCards[${card.themeId}]`);
    errors.push(...res.errors);
    if (card.activeMembers.length === 0) {
      errors.push(`LIVE theme "${card.themeId}" has 0 active members`);
    }
    totalActiveMemberships += card.activeMembers.length;
    totalExitedMemberships += (card.exitedOrDivested ?? []).length;

    for (const m of card.activeMembers) {
      forwardReachableSymbols.add(m.nseSymbol);
      const comp = atlasCompanyMap.get(m.nseSymbol);
      if (!comp || !comp.activeThemeIds.includes(card.themeId)) {
        errors.push(
          `Reverse reachability failure: ${m.nseSymbol} active in ${card.themeId} but missing from company.activeThemeIds`
        );
      }
      if (industrialBThemes.has(card.themeId) && comp?.legacyNseIndustry === "Financial Services") {
        errors.push(
          `Financial institution ${m.nseSymbol} must NOT appear in industrial B-theme ${card.themeId}`
        );
      }
      for (const cit of m.citations) {
        if (cit.citationMode === "VERIFIED_EXCERPT") verifiedExcerptCount += 1;
        else if (cit.citationMode === "LATTICE_SUMMARY") latticeSummaryCount += 1;
        else errors.push(`Citation ${cit.citationId} missing valid citationMode`);
      }
    }
    for (const m of card.exitedOrDivested ?? []) {
      for (const cit of m.citations) {
        if (cit.citationMode === "VERIFIED_EXCERPT") verifiedExcerptCount += 1;
        else if (cit.citationMode === "LATTICE_SUMMARY") latticeSummaryCount += 1;
      }
    }
  }

  if (forwardReachableSymbols.size !== NIFTY500_ROSTER.issuers.length) {
    errors.push(
      `Forward reachability incomplete: ${forwardReachableSymbols.size} / ${NIFTY500_ROSTER.issuers.length}`
    );
  }

  // Transition Watch dual-citation check
  const tw = atlasThemeCardMap.get("thm_disruption_ai_ev_digital");
  if (!tw) {
    errors.push("Missing Transition Watch (thm_disruption_ai_ev_digital) in atlas");
  } else {
    for (const m of tw.activeMembers) {
      const roles = new Set(m.citations.map((c) => c.citationRole));
      if (!roles.has("LEGACY_EXPOSURE") || !roles.has("ADAPTATION_PIVOT")) {
        errors.push(`Atlas Transition Watch member ${m.nseSymbol} missing paired LEGACY_EXPOSURE/ADAPTATION_PIVOT`);
      }
    }
  }

  const lint = lintObjectNeutrality(NIFTY500_ATLAS, "nifty500-atlas.json");
  if (!lint.ok) {
    for (const v of lint.violations) {
      errors.push(`ATLAS LEXICON VIOLATION ${v.fieldPath}: matched "${v.matched}" [${v.ruleId}]`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    stats: {
      companiesCount: NIFTY500_ATLAS.companies.length,
      liveThemesCount: NIFTY500_ATLAS.themeCards.length,
      totalActiveMemberships,
      totalExitedMemberships,
      verifiedExcerptCount,
      latticeSummaryCount,
      forwardReachableSymbolsCount: forwardReachableSymbols.size,
    },
  };
}
