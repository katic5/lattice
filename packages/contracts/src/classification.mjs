/**
 * Lattice Core 3-Axis Classification, Variable ThemeCard, Max-2 Citation &
 * Replaceable MarketDataProvider Port Contracts (Synced to LCE v3.0 & NSE MCP).
 *
 * Strictly separates:
 *   1. Evidence Certainty (how certain participation is from primary filings)
 *   2. Financial Materiality (how financially significant participation is)
 *   3. Commercial Maturity (how commercially mature participation is)
 * Explicitly forbids collapsing these orthogonal dimensions into one opaque score.
 */

import { lintObjectNeutrality, lintTextNeutrality } from "./lexicon-guard.mjs";

export const EVIDENCE_CERTAINTY = Object.freeze({
  AUDITED_STATUTORY: "AUDITED_STATUTORY",
  FILING_DISCLOSED: "FILING_DISCLOSED",
  EARLY_DISCLOSURE: "EARLY_DISCLOSURE",
  EXITED_DIVESTED: "EXITED_DIVESTED",
  INSUFFICIENT_OR_EXCLUDED: "INSUFFICIENT_OR_EXCLUDED",
});

export const EVIDENCE_CERTAINTY_META = Object.freeze({
  AUDITED_STATUTORY: Object.freeze({
    label: "Audited / Statutory",
    paletteToken: "DIRECT_FILING",
    rank: 1,
  }),
  FILING_DISCLOSED: Object.freeze({
    label: "Filing Disclosed",
    paletteToken: "DOCUMENTED",
    rank: 2,
  }),
  EARLY_DISCLOSURE: Object.freeze({
    label: "Early Disclosure",
    paletteToken: "PROVISIONAL",
    rank: 3,
  }),
  EXITED_DIVESTED: Object.freeze({
    label: "Exited / Divested",
    paletteToken: "DIVESTED_EXITED",
    rank: 99,
  }),
  INSUFFICIENT_OR_EXCLUDED: Object.freeze({
    label: "Insufficient / Excluded",
    paletteToken: "UNVERIFIED",
    rank: 100,
  }),
});

export const FINANCIAL_MATERIALITY = Object.freeze({
  PRIMARY: "PRIMARY",
  MEANINGFUL: "MEANINGFUL",
  MINOR: "MINOR",
  UNDISCLOSED_BELOW_THRESHOLD: "UNDISCLOSED_BELOW_THRESHOLD",
  DISCLOSED_NOT_QUANTIFIED: "DISCLOSED_NOT_QUANTIFIED",
  NONE_OR_EXITED: "NONE_OR_EXITED",
});

export const FINANCIAL_MATERIALITY_META = Object.freeze({
  PRIMARY: Object.freeze({
    label: "Primary (>25%)",
    paletteToken: "CORE",
    rank: 1,
  }),
  MEANINGFUL: Object.freeze({
    label: "Meaningful (5–25%)",
    paletteToken: "MEANINGFUL",
    rank: 2,
  }),
  MINOR: Object.freeze({
    label: "Minor (<5%)",
    paletteToken: "SECONDARY",
    rank: 3,
  }),
  UNDISCLOSED_BELOW_THRESHOLD: Object.freeze({
    label: "Undisclosed (<10% Ind-AS)",
    paletteToken: "UNDISCLOSED",
    rank: 4,
  }),
  DISCLOSED_NOT_QUANTIFIED: Object.freeze({
    label: "Disclosed, Not Quantified",
    paletteToken: "UNDISCLOSED",
    rank: 4,
  }),
  NONE_OR_EXITED: Object.freeze({
    label: "None / Exited",
    paletteToken: "DIVESTED_EXITED",
    rank: 99,
  }),
});

export const COMMERCIAL_MATURITY = Object.freeze({
  AT_SCALE: "AT_SCALE",
  SCALING_ORDER_BOOK: "SCALING_ORDER_BOOK",
  PILOT_MOU_RD: "PILOT_MOU_RD",
  DIVESTED_WINDING_DOWN: "DIVESTED_WINDING_DOWN",
});

export const COMMERCIAL_MATURITY_META = Object.freeze({
  AT_SCALE: Object.freeze({
    label: "At Scale",
    paletteToken: "COMMERCIAL_SCALE",
    rank: 1,
  }),
  SCALING_ORDER_BOOK: Object.freeze({
    label: "Scaling / Order Book",
    paletteToken: "SCALING",
    rank: 2,
  }),
  PILOT_MOU_RD: Object.freeze({
    label: "Pilot / MoU / R&D",
    paletteToken: "PILOT_MOU",
    rank: 3,
  }),
  DIVESTED_WINDING_DOWN: Object.freeze({
    label: "Divested / Winding Down",
    paletteToken: "DIVESTED_EXITED",
    rank: 99,
  }),
});

export const HYPOTHESIS_STATUS = Object.freeze({
  HYPOTHESIS_UNVALIDATED: "HYPOTHESIS_UNVALIDATED",
  EMPIRICALLY_VALIDATED: "EMPIRICALLY_VALIDATED",
  DETERMINISTIC_INVARIANT: "DETERMINISTIC_INVARIANT",
});

export const THEME_POLARITIES = Object.freeze([
  "BENEFICIARY_TAILWIND",
  "DISRUPTION_HEADWIND",
  "INPUT_OR_MACRO_BENEFICIARY",
  "STRUCTURAL_CHARACTERISTIC",
  "DUAL_SENSITIVITY",
]);

export const CANONICAL_ARCHETYPE_IDS = Object.freeze([
  "ARCH_INDUSTRY",
  "ARCH_TECHNOLOGY",
  "ARCH_VALUE_CHAIN",
  "ARCH_MACROECONOMIC",
  "ARCH_DEMOGRAPHIC",
  "ARCH_CONSUMER_BEHAVIOUR",
  "ARCH_GOVERNMENT_POLICY",
  "ARCH_GEOPOLITICAL",
  "ARCH_ENVIRONMENTAL",
  "ARCH_INFRASTRUCTURE",
  "ARCH_COMMODITY_EXPOSURE",
  "ARCH_BUSINESS_MODEL",
  "ARCH_ECONOMIC_DISRUPTION",
  "ARCH_INDUSTRY_BOTTLENECKS",
  "ARCH_CAPEX_CYCLES",
  "ARCH_FINANCIAL_CHARACTERISTICS",
]);

export const V2_VALUE_CHAIN_EDGE_TYPES = Object.freeze([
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
]);

export const VALUE_CHAIN_EDGE_TYPES = Object.freeze([
  ...V2_VALUE_CHAIN_EDGE_TYPES,
  "UPSTREAM_SUPPLIES",
  "DOWNSTREAM_BUYS",
  "ENABLES_TECH",
  "SUBSTITUTES",
  "CO_BENEFICIARY_MACRO",
  "SHARED_CAPABILITY_BRIDGE",
  "COMPETES_WITH",
  "DISRUPTS_LEGACY",
]);

export const CANONICAL_SECTION_TYPES = Object.freeze([
  "AUDITED_SEGMENT_NOTE",
  "AUDITED_FINANCIAL_STATEMENT",
  "REG30_MATERIAL_EVENT",
  "BRSR_SUSTAINABILITY_XBRL",
  "TECH_ABSORPTION_RD_ANNEXURE",
  "RATING_RATIONALE",
  "CONCALL_QA",
  "DRHP_BUSINESS_OVERVIEW",
  "INVESTOR_PPT_SLIDE",
  "MDA",
  "CONCALL_PREPARED_REMARKS",
  "CHAIRMAN_LETTER",
  "RISK_FACTORS",
  "RELATED_PARTY_DISCLOSURE",
  "GOVERNANCE_CSR_BOILERPLATE",
]);

export const AUDITED_STATUTORY_SECTION_TYPES = Object.freeze([
  "AUDITED_SEGMENT_NOTE",
  "AUDITED_FINANCIAL_STATEMENT",
  "BRSR_SUSTAINABILITY_XBRL",
  "TECH_ABSORPTION_RD_ANNEXURE",
]);

export const EXCLUSION_REASON_CODES = Object.freeze([
  "FULL_THEME_EXIT_DIVESTED",
  "FELLOW_SUBSIDIARY_EXCLUDED",
  "PARENT_GLOBAL_BLEED_EXCLUDED",
  "CUSTOMER_USER_ONLY",
  "ONTOLOGY_CONFUSER_RPA",
  "CONGLOMERATE_BELOW_1PCT",
  "WINDING_DOWN",
  "MACRO_BOILERPLATE_ONLY",
  "SIGN_INVERTED_MACRO_EXPOSURE",
  "DISTRESS_PAYABLE_STRETCH_VETO",
]);

export const SOURCE_LINK_KINDS = Object.freeze([
  "DIRECT_PDF",
  "DIRECT_FILING_PAGE",
  "IR_DOCUMENTS_ARCHIVE",
]);

export const CITATION_MODES = Object.freeze({
  VERIFIED_EXCERPT: "VERIFIED_EXCERPT",
  LATTICE_SUMMARY: "LATTICE_SUMMARY",
});

export const THEME_KINDS = Object.freeze({
  BUSINESS_ACTIVITY: "BUSINESS_ACTIVITY",
  FINANCIAL_CHARACTERISTIC: "FINANCIAL_CHARACTERISTIC",
  MACRO_SCENARIO: "MACRO_SCENARIO",
});

export const MAX_CITATIONS_PER_MEMBERSHIP = 2;

// lexicon-ignore-start
export const FORBIDDEN_COLLAPSED_SCORE_KEYS = Object.freeze([
  "confidenceScore",
  "confidence_score",
  "blendedScore",
  "blended_score",
  "overallScore",
  "overall_score",
  "compositeScore",
  "composite_score",
  "singleScore",
  "single_score",
  "convictionScore",
  "conviction_score",
  "convictionLevel",
  "conviction_level",
  "score",
  "rating",
]);
// lexicon-ignore-end

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ISIN_RE = /^IN[A-Z0-9]{10}$/;

function isValidIsoDate(value) {
  if (typeof value !== "string" || !ISO_DATE_RE.test(value)) return false;
  const parsed = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed);
}

function findForbiddenScoreKeys(obj, prefix = "$") {
  const hits = [];
  if (!obj || typeof obj !== "object") return hits;
  for (const key of Object.keys(obj)) {
    if (FORBIDDEN_COLLAPSED_SCORE_KEYS.includes(key)) {
      hits.push(`${prefix}.${key}`);
    }
  }
  return hits;
}

/**
 * Validate HypothesisTag metadata so unvalidated heuristics are explicitly labelled
 * and never masquerade as calibrated production truth.
 */
export function validateHypothesisTag(tag, fieldPath = "hypothesisTag") {
  const errors = [];
  if (!tag || typeof tag !== "object" || Array.isArray(tag)) {
    return { ok: false, errors: [`${fieldPath} must be an object`] };
  }

  if (!Object.values(HYPOTHESIS_STATUS).includes(tag.status)) {
    errors.push(
      `${fieldPath}.status must be one of ${Object.values(HYPOTHESIS_STATUS).join(", ")}`
    );
  }
  if (typeof tag.needsEmpiricalValidation !== "boolean") {
    errors.push(`${fieldPath}.needsEmpiricalValidation must be a boolean`);
  }
  if (
    tag.status === HYPOTHESIS_STATUS.HYPOTHESIS_UNVALIDATED &&
    tag.needsEmpiricalValidation !== true
  ) {
    errors.push(
      `${fieldPath}.needsEmpiricalValidation must be true when status is HYPOTHESIS_UNVALIDATED`
    );
  }
  if (
    tag.status === HYPOTHESIS_STATUS.EMPIRICALLY_VALIDATED &&
    (!tag.validationReference || typeof tag.validationReference !== "string")
  ) {
    errors.push(
      `${fieldPath}.validationReference is required when status is EMPIRICALLY_VALIDATED`
    );
  }
  if (typeof tag.rationale !== "string" || tag.rationale.trim().length < 8) {
    errors.push(`${fieldPath}.rationale must be a descriptive non-empty string`);
  } else {
    const lint = lintTextNeutrality(tag.rationale, `${fieldPath}.rationale`);
    if (!lint.ok) {
      errors.push(...lint.violations.map((v) => `${v.fieldPath}: ${v.matched} [${v.ruleId}]`));
    }
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Validate a single verifiable primary-source Citation.
 */
export function validateCitation(citation, fieldPath = "citation") {
  const errors = [];
  if (!citation || typeof citation !== "object" || Array.isArray(citation)) {
    return { ok: false, errors: [`${fieldPath} must be an object`] };
  }

  if (typeof citation.citationId !== "string" || citation.citationId.trim().length < 3) {
    errors.push(`${fieldPath}.citationId must be a non-empty string`);
  }
  if (!CANONICAL_SECTION_TYPES.includes(citation.sourceType)) {
    errors.push(
      `${fieldPath}.sourceType "${citation.sourceType}" is not a canonical primary-filing section_type`
    );
  }
  if (typeof citation.documentTitle !== "string" || citation.documentTitle.trim().length < 4) {
    errors.push(`${fieldPath}.documentTitle must be a non-empty string`);
  }
  if (!isValidIsoDate(citation.filingDate)) {
    errors.push(`${fieldPath}.filingDate must be an ISO YYYY-MM-DD date`);
  }
  if (
    citation.fiscalPeriodEndDate !== null &&
    citation.fiscalPeriodEndDate !== undefined &&
    !isValidIsoDate(citation.fiscalPeriodEndDate)
  ) {
    errors.push(`${fieldPath}.fiscalPeriodEndDate must be null or an ISO YYYY-MM-DD date`);
  }
  if (typeof citation.verbatimQuote !== "string" || citation.verbatimQuote.trim().length < 10) {
    errors.push(`${fieldPath}.verbatimQuote must contain a verifiable excerpt (>= 10 chars)`);
  }
  if (citation.verifiedInSource !== true) {
    errors.push(`${fieldPath}.verifiedInSource must be strictly true for displayable citations`);
  }
  if (typeof citation.sourceUrl === "string" && citation.sourceUrl.trim().length > 0) {
    if (/\/get-quote\/equity\//i.test(citation.sourceUrl)) {
      errors.push(
        `${fieldPath}.sourceUrl "${citation.sourceUrl}" must point to an exact primary document or issuer filings archive, never a generic NSE quote page`
      );
    }
  }
  if (
    citation.sourceLinkKind !== undefined &&
    citation.sourceLinkKind !== null &&
    !SOURCE_LINK_KINDS.includes(citation.sourceLinkKind)
  ) {
    errors.push(
      `${fieldPath}.sourceLinkKind "${citation.sourceLinkKind}" must be one of ${SOURCE_LINK_KINDS.join(", ")}`
    );
  }
  if (citation.citationMode !== undefined && citation.citationMode !== null) {
    if (!Object.values(CITATION_MODES).includes(citation.citationMode)) {
      errors.push(
        `${fieldPath}.citationMode "${citation.citationMode}" must be VERIFIED_EXCERPT or LATTICE_SUMMARY`
      );
    } else if (citation.citationMode === CITATION_MODES.VERIFIED_EXCERPT) {
      if (citation.verifiedVerbatim !== true) {
        errors.push(
          `${fieldPath}.verifiedVerbatim must be strictly true when citationMode is VERIFIED_EXCERPT`
        );
      }
      if (
        citation.sourceLinkKind === "DIRECT_PDF" &&
        typeof citation.sourceUrl === "string" &&
        !/#page=\d+\b/i.test(citation.sourceUrl)
      ) {
        errors.push(
          `${fieldPath}.sourceUrl must carry a #page=N anchor for DIRECT_PDF VERIFIED_EXCERPT citations`
        );
      }
    } else if (citation.citationMode === CITATION_MODES.LATTICE_SUMMARY) {
      if (citation.verifiedVerbatim !== false) {
        errors.push(
          `${fieldPath}.verifiedVerbatim must be strictly false when citationMode is LATTICE_SUMMARY`
        );
      }
      if (
        typeof citation.verbatimQuote === "string" &&
        /^["“].*["”]$/.test(citation.verbatimQuote.trim())
      ) {
        errors.push(
          `${fieldPath}.verbatimQuote must not wrap LATTICE_SUMMARY text in outer quotation marks`
        );
      }
    }
  }

  const lint = lintObjectNeutrality(
    {
      documentTitle: citation.documentTitle,
      verbatimQuote: citation.verbatimQuote,
      pageRef: citation.pageRef ?? "",
    },
    fieldPath
  );
  if (!lint.ok) {
    errors.push(...lint.violations.map((v) => `${v.fieldPath}: ${v.matched} [${v.ruleId}]`));
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Validate strict 3-Axis Classification (explicitly forbidding collapsed single scores).
 */
export function validateThreeAxisClassification(classification, fieldPath = "classification") {
  const errors = [];
  if (!classification || typeof classification !== "object" || Array.isArray(classification)) {
    return { ok: false, errors: [`${fieldPath} must be an object`] };
  }

  const forbiddenHits = findForbiddenScoreKeys(classification, fieldPath);
  for (const hit of forbiddenHits) {
    errors.push(
      `${hit} is forbidden: Lattice requires 3 separate dimensions and never collapses them into a single opaque score`
    );
  }

  if (!Object.values(EVIDENCE_CERTAINTY).includes(classification.evidenceCertainty)) {
    errors.push(
      `${fieldPath}.evidenceCertainty "${classification.evidenceCertainty}" is invalid`
    );
  }
  if (!Object.values(FINANCIAL_MATERIALITY).includes(classification.financialMateriality)) {
    errors.push(
      `${fieldPath}.financialMateriality "${classification.financialMateriality}" is invalid`
    );
  }
  if (!Object.values(COMMERCIAL_MATURITY).includes(classification.commercialMaturity)) {
    errors.push(
      `${fieldPath}.commercialMaturity "${classification.commercialMaturity}" is invalid`
    );
  }

  // Cross-axis logical consistency for exited / divested entities
  if (classification.evidenceCertainty === EVIDENCE_CERTAINTY.EXITED_DIVESTED) {
    if (classification.financialMateriality !== FINANCIAL_MATERIALITY.NONE_OR_EXITED) {
      errors.push(
        `${fieldPath}.financialMateriality must be NONE_OR_EXITED when evidenceCertainty is EXITED_DIVESTED`
      );
    }
    if (classification.commercialMaturity !== COMMERCIAL_MATURITY.DIVESTED_WINDING_DOWN) {
      errors.push(
        `${fieldPath}.commercialMaturity must be DIVESTED_WINDING_DOWN when evidenceCertainty is EXITED_DIVESTED`
      );
    }
  }

  if (
    classification.commercialMaturity === COMMERCIAL_MATURITY.DIVESTED_WINDING_DOWN &&
    classification.financialMateriality !== FINANCIAL_MATERIALITY.NONE_OR_EXITED
  ) {
    errors.push(
      `${fieldPath}.financialMateriality must be NONE_OR_EXITED when commercialMaturity is DIVESTED_WINDING_DOWN`
    );
  }

  if (classification.hypothesisTag !== undefined) {
    const tagRes = validateHypothesisTag(
      classification.hypothesisTag,
      `${fieldPath}.hypothesisTag`
    );
    errors.push(...tagRes.errors);
  }

  if (typeof classification.materialityScopeNote === "string") {
    const lint = lintTextNeutrality(
      classification.materialityScopeNote,
      `${fieldPath}.materialityScopeNote`
    );
    if (!lint.ok) {
      errors.push(...lint.violations.map((v) => `${v.fieldPath}: ${v.matched} [${v.ruleId}]`));
    }
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Validate a single CompanyThemeMembership entry (active or archived exited).
 */
export function validateCompanyThemeMembership(member, fieldPath = "member") {
  const errors = [];
  if (!member || typeof member !== "object" || Array.isArray(member)) {
    return { ok: false, errors: [`${fieldPath} must be an object`] };
  }

  const forbiddenHits = findForbiddenScoreKeys(member, fieldPath);
  for (const hit of forbiddenHits) {
    errors.push(`${hit} is forbidden on CompanyThemeMembership`);
  }

  if (typeof member.isin !== "string" || !ISIN_RE.test(member.isin)) {
    errors.push(`${fieldPath}.isin must be a valid 12-character Indian ISIN (e.g. INE117A01022)`);
  }
  if (typeof member.nseSymbol !== "string" || !/^[A-Z0-9&-]{1,20}$/.test(member.nseSymbol)) {
    errors.push(`${fieldPath}.nseSymbol must be an uppercase NSE ticker symbol`);
  }
  if (typeof member.companyName !== "string" || member.companyName.trim().length < 2) {
    errors.push(`${fieldPath}.companyName must be a non-empty string`);
  }
  if (typeof member.roleSummary !== "string" || member.roleSummary.trim().length < 4) {
    errors.push(`${fieldPath}.roleSummary must describe the company's concrete economic role`);
  }
  if (
    typeof member.contextThesis !== "string" ||
    member.contextThesis.trim().length < 12 ||
    member.contextThesis.length > 340
  ) {
    errors.push(`${fieldPath}.contextThesis must be 12–340 characters`);
  }

  if (member.status !== "ACTIVE" && member.status !== "EXITED_DIVESTED") {
    errors.push(`${fieldPath}.status must be "ACTIVE" or "EXITED_DIVESTED"`);
  }

  const clsRes = validateThreeAxisClassification(
    member.classification,
    `${fieldPath}.classification`
  );
  errors.push(...clsRes.errors);

  if (member.status === "ACTIVE" && member.classification) {
    if (
      member.classification.evidenceCertainty === EVIDENCE_CERTAINTY.EXITED_DIVESTED ||
      member.classification.evidenceCertainty === EVIDENCE_CERTAINTY.INSUFFICIENT_OR_EXCLUDED
    ) {
      errors.push(`${fieldPath} cannot be ACTIVE with ${member.classification.evidenceCertainty}`);
    }
    if (member.classification.financialMateriality === FINANCIAL_MATERIALITY.NONE_OR_EXITED) {
      errors.push(`${fieldPath} cannot be ACTIVE with NONE_OR_EXITED financialMateriality`);
    }
    if (member.classification.commercialMaturity === COMMERCIAL_MATURITY.DIVESTED_WINDING_DOWN) {
      errors.push(`${fieldPath} cannot be ACTIVE with DIVESTED_WINDING_DOWN commercialMaturity`);
    }
  }

  if (member.status === "EXITED_DIVESTED") {
    if (!isValidIsoDate(member.exitEffectiveDate)) {
      errors.push(
        `${fieldPath}.exitEffectiveDate (YYYY-MM-DD) is required when status is EXITED_DIVESTED`
      );
    }
    if (
      member.classification &&
      member.classification.evidenceCertainty !== EVIDENCE_CERTAINTY.EXITED_DIVESTED
    ) {
      errors.push(
        `${fieldPath}.classification.evidenceCertainty must be EXITED_DIVESTED when status is EXITED_DIVESTED`
      );
    }
  }

  // Max-2 verifiable non-padding citation invariant
  if (!Array.isArray(member.citations)) {
    errors.push(`${fieldPath}.citations must be an array`);
  } else {
    if (member.citations.length < 1 || member.citations.length > MAX_CITATIONS_PER_MEMBERSHIP) {
      errors.push(
        `${fieldPath}.citations must contain 1 to ${MAX_CITATIONS_PER_MEMBERSHIP} verified citations (received ${member.citations.length})`
      );
    }
    const seenIds = new Set();
    for (let i = 0; i < member.citations.length; i += 1) {
      const cit = member.citations[i];
      const citRes = validateCitation(cit, `${fieldPath}.citations[${i}]`);
      errors.push(...citRes.errors);
      if (cit && typeof cit.citationId === "string") {
        if (seenIds.has(cit.citationId)) {
          errors.push(`${fieldPath}.citations[${i}] duplicates citationId "${cit.citationId}"`);
        }
        seenIds.add(cit.citationId);
      }
    }
    if (
      member.status === "ACTIVE" &&
      member.classification?.evidenceCertainty === EVIDENCE_CERTAINTY.AUDITED_STATUTORY &&
      !member.citations.some((c) => AUDITED_STATUTORY_SECTION_TYPES.includes(c?.sourceType))
    ) {
      errors.push(
        `${fieldPath} classified as AUDITED_STATUTORY must include at least one audited/statutory citation (${AUDITED_STATUTORY_SECTION_TYPES.join(", ")})`
      );
    }
  }

  const lint = lintObjectNeutrality(
    {
      companyName: member.companyName,
      roleSummary: member.roleSummary,
      contextThesis: member.contextThesis,
      archiveBadge: member.archiveBadge ?? "",
    },
    fieldPath
  );
  if (!lint.ok) {
    errors.push(...lint.violations.map((v) => `${v.fieldPath}: ${v.matched} [${v.ruleId}]`));
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Validate a variable-length ThemeCard (explicitly supporting 0, 3, 6, 20+ members
 * with zero hardcoded fixed-count caps).
 */
export function validateThemeCard(card, fieldPath = "themeCard") {
  const errors = [];
  if (!card || typeof card !== "object" || Array.isArray(card)) {
    return { ok: false, errors: [`${fieldPath} must be an object`] };
  }

  if (typeof card.themeId !== "string" || !/^thm_[a-z0-9_]+$/.test(card.themeId)) {
    errors.push(`${fieldPath}.themeId must match /^thm_[a-z0-9_]+$/`);
  }
  if (typeof card.name !== "string" || card.name.trim().length < 3) {
    errors.push(`${fieldPath}.name must be a non-empty string`);
  }
  if (!CANONICAL_ARCHETYPE_IDS.includes(card.archetypeId)) {
    errors.push(`${fieldPath}.archetypeId "${card.archetypeId}" is not one of the 16 archetypes`);
  }
  if (!THEME_POLARITIES.includes(card.polarity)) {
    errors.push(`${fieldPath}.polarity "${card.polarity}" is invalid`);
  }
  if (typeof card.oneLineThesis !== "string" || card.oneLineThesis.trim().length < 10) {
    errors.push(`${fieldPath}.oneLineThesis must be a concise descriptive thesis`);
  }
  if (card.membershipModel !== "VARIABLE_EVIDENCE_DRIVEN") {
    errors.push(`${fieldPath}.membershipModel must be "VARIABLE_EVIDENCE_DRIVEN"`);
  }

  // Reject any artificial fixed-count cap fields
  for (const forbiddenCapKey of ["maxMembers", "fixedCount", "fixedMemberLimit"]) {
    if (forbiddenCapKey in card) {
      errors.push(`${fieldPath}.${forbiddenCapKey} is forbidden: theme membership must be evidence-driven`);
    }
  }

  if (!Array.isArray(card.activeMembers)) {
    errors.push(`${fieldPath}.activeMembers must be an array`);
  }
  const exitedList = card.exitedOrDivested ?? [];
  if (!Array.isArray(exitedList)) {
    errors.push(`${fieldPath}.exitedOrDivested must be an array if provided`);
  }

  const activeIsins = new Set();
  if (Array.isArray(card.activeMembers)) {
    for (let i = 0; i < card.activeMembers.length; i += 1) {
      const m = card.activeMembers[i];
      const res = validateCompanyThemeMembership(m, `${fieldPath}.activeMembers[${i}]`);
      errors.push(...res.errors);
      if (m && m.status !== "ACTIVE") {
        errors.push(`${fieldPath}.activeMembers[${i}] must have status "ACTIVE"`);
      }
      if (m && typeof m.isin === "string") {
        if (activeIsins.has(m.isin)) {
          errors.push(`${fieldPath}.activeMembers[${i}] duplicates ISIN "${m.isin}"`);
        }
        activeIsins.add(m.isin);
      }
    }
  }

  const exitedIsins = new Set();
  if (Array.isArray(exitedList)) {
    for (let i = 0; i < exitedList.length; i += 1) {
      const m = exitedList[i];
      const res = validateCompanyThemeMembership(m, `${fieldPath}.exitedOrDivested[${i}]`);
      errors.push(...res.errors);
      if (m && m.status !== "EXITED_DIVESTED") {
        errors.push(`${fieldPath}.exitedOrDivested[${i}] must have status "EXITED_DIVESTED"`);
      }
      if (m && typeof m.isin === "string") {
        if (exitedIsins.has(m.isin)) {
          errors.push(`${fieldPath}.exitedOrDivested[${i}] duplicates ISIN "${m.isin}"`);
        }
        if (activeIsins.has(m.isin)) {
          errors.push(
            `${fieldPath}.exitedOrDivested[${i}] ISIN "${m.isin}" cannot appear in both activeMembers and exitedOrDivested`
          );
        }
        exitedIsins.add(m.isin);
      }
    }
  }

  if (Array.isArray(card.hypothesisTags)) {
    for (let i = 0; i < card.hypothesisTags.length; i += 1) {
      const tagRes = validateHypothesisTag(
        card.hypothesisTags[i],
        `${fieldPath}.hypothesisTags[${i}]`
      );
      errors.push(...tagRes.errors);
    }
  }

  const lint = lintObjectNeutrality(
    {
      name: card.name,
      oneLineThesis: card.oneLineThesis,
    },
    fieldPath
  );
  if (!lint.ok) {
    errors.push(...lint.violations.map((v) => `${v.fieldPath}: ${v.matched} [${v.ruleId}]`));
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Deterministically sort and group active theme members by transparent 3-axis order:
 * (CommercialMaturity, FinancialMateriality, EvidenceCertainty, LatestFilingDate DESC, nseSymbol ASC).
 * Zero opaque blended score!
 */
export function groupActiveMembersByMaturity(activeMembers) {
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

  const groups = {
    [COMMERCIAL_MATURITY.AT_SCALE]: [],
    [COMMERCIAL_MATURITY.SCALING_ORDER_BOOK]: [],
    [COMMERCIAL_MATURITY.PILOT_MOU_RD]: [],
  };

  for (const member of sorted) {
    const bucket = groups[member.classification.commercialMaturity];
    if (bucket) {
      bucket.push(member);
    }
  }

  return groups;
}

/**
 * Validate that a MarketDataProvider implementation conforms to the replaceable port contract
 * synchronized with services/market-data/src/port.d.ts.
 */
export function validateMarketDataProvider(provider) {
  const errors = [];
  if (!provider || typeof provider !== "object") {
    return { ok: false, errors: ["MarketDataProvider must be an object"] };
  }
  if (typeof provider.getProviderMetadata !== "function") {
    errors.push("MarketDataProvider must implement getProviderMetadata()");
  }
  if (typeof provider.fetchEodQuotes !== "function") {
    errors.push("MarketDataProvider must implement fetchEodQuotes(symbolsOrIsins, tradeDate)");
  }
  if (typeof provider.healthCheck !== "function") {
    errors.push("MarketDataProvider must implement healthCheck()");
  }

  const meta =
    typeof provider.getProviderMetadata === "function"
      ? provider.getProviderMetadata()
      : provider.metadata;

  if (!meta || typeof meta !== "object") {
    errors.push("MarketDataProvider must expose provider metadata");
  } else {
    if (typeof meta.id !== "string" || meta.id.length === 0) {
      errors.push("ProviderMetadata.id must be a non-empty string");
    }
    if (typeof meta.commercialPermitted !== "boolean") {
      errors.push("ProviderMetadata.commercialPermitted must be a boolean");
    }
    if (typeof meta.aiTrainingPermitted !== "boolean") {
      errors.push("ProviderMetadata.aiTrainingPermitted must be a boolean");
    }
    if (typeof meta.attributionRequired !== "boolean") {
      errors.push("ProviderMetadata.attributionRequired must be a boolean");
    }
    if (meta.updateCadence !== "EOD_DAILY") {
      errors.push('ProviderMetadata.updateCadence must be "EOD_DAILY" (secondary EOD quotes only)');
    }
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Fail-closed licensing guard for replaceable market-data adapters.
 */
export function assertCommercialDataGuard(providerMetadata, deploymentMode = "personal") {
  if (deploymentMode === "commercial" && providerMetadata?.commercialPermitted !== true) {
    const err = new Error(
      `Provider "${providerMetadata?.id ?? "unknown"}" is restricted to non-commercial personal use and cannot run in commercial deployment mode.`
    );
    err.name = "CommercialLicenseRequiredError";
    err.code = "COMMERCIAL_LICENSE_REQUIRED";
    err.providerId = providerMetadata?.id ?? "unknown";
    err.deploymentMode = deploymentMode;
    throw err;
  }
}
