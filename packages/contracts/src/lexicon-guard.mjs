/**
 * Lattice Recommendation & Hype Lexicon Guard
 *
 * Executable neutrality linter enforcing SEBI RA non-advisory editorial standards.
 * Rejects any UI copy, theme thesis, stock note, or tag containing promotional,
 * recommendation-implied, or forced fixed-count wording.
 */

// lexicon-ignore-start
export const BANNED_LEXICON_RULES = Object.freeze([
  Object.freeze({
    id: "banned-conviction",
    label: "conviction",
    category: "advisory-framing",
    pattern: /\bconviction\b/gi,
    suggestion: "Use transparent Evidence Certainty, Financial Materiality, and Commercial Maturity axes.",
  }),
  Object.freeze({
    id: "banned-hidden-gem",
    label: "hidden gem",
    category: "promotional-hype",
    pattern: /\bhidden\s+gems?\b/gi,
    suggestion: "Use neutral discovery phrasing such as 'adjacent capability link' or 'value-chain relationship'.",
  }),
  Object.freeze({
    id: "banned-my-gems",
    label: "my gems",
    category: "promotional-hype",
    pattern: /\bmy\s+gems?\b/gi,
    suggestion: "Use neutral navigation labels such as 'Saved' or 'Trails'.",
  }),
  Object.freeze({
    id: "banned-save-gem",
    label: "save gem",
    category: "promotional-hype",
    pattern: /\bsave\s+gems?\b/gi,
    suggestion: "Use 'Save' or 'Bookmark'.",
  }),
  Object.freeze({
    id: "banned-strong-buy",
    label: "strong buy",
    category: "trade-recommendation",
    pattern: /\bstrong\s+buy\b/gi,
    suggestion: "Remove directional trade calls; cite verifiable primary filings only.",
  }),
  Object.freeze({
    id: "banned-strong-sell",
    label: "strong sell",
    category: "trade-recommendation",
    pattern: /\bstrong\s+sell\b/gi,
    suggestion: "Remove directional trade calls; use calm Transition Watch framing for structural shifts.",
  }),
  Object.freeze({
    id: "banned-buy",
    label: "buy",
    category: "trade-recommendation",
    pattern: /(?<![a-zA-Z-])\bbuy\b(?![a-zA-Z-])/gi,
    suggestion: "Avoid 'buy' imperatives or trade phrasing in editorial copy.",
  }),
  Object.freeze({
    id: "banned-sell",
    label: "sell",
    category: "trade-recommendation",
    pattern: /(?<![a-zA-Z-])\bsell\b(?![a-zA-Z-])/gi,
    suggestion: "Avoid 'sell' imperatives; use factual words such as 'divested', 'transferred', or 'disposed'.",
  }),
  Object.freeze({
    id: "banned-hold",
    label: "hold",
    category: "trade-recommendation",
    pattern: /(?<![a-zA-Z-])\bhold\b(?![a-zA-Z-])/gi,
    suggestion: "Avoid 'hold' ratings; use factual words such as 'retains' or 'maintains'.",
  }),
  Object.freeze({
    id: "banned-short",
    label: "short",
    category: "trade-recommendation",
    pattern: /(?<![a-zA-Z-])\bshort\b(?![a-zA-Z-])/gi,
    suggestion: "Avoid 'short' trade phrasing; use factual words such as 'constrained' or 'brief'.",
  }),
  Object.freeze({
    id: "banned-target-price",
    label: "target price",
    category: "valuation-advisory",
    pattern: /\btarget\s+prices?\b/gi,
    suggestion: "Lattice never publishes price targets or valuation recommendations.",
  }),
  Object.freeze({
    id: "banned-multibagger",
    label: "multibagger",
    category: "promotional-hype",
    pattern: /\bmultibaggers?\b/gi,
    suggestion: "Remove speculative return hype.",
  }),
  Object.freeze({
    id: "banned-top-pick",
    label: "top pick",
    category: "stock-picking",
    pattern: /\btop\s+picks?\b/gi,
    suggestion: "Avoid stock-picking labels; group companies neutrally by Commercial Maturity.",
  }),
  Object.freeze({
    id: "banned-undervalued",
    label: "undervalued",
    category: "valuation-advisory",
    pattern: /\bundervalued\b/gi,
    suggestion: "Avoid valuation judgments; present verifiable business exposure and filings only.",
  }),
  Object.freeze({
    id: "banned-overvalued",
    label: "overvalued",
    category: "valuation-advisory",
    pattern: /\bovervalued\b/gi,
    suggestion: "Avoid valuation judgments; present verifiable business exposure and filings only.",
  }),
  Object.freeze({
    id: "banned-must-own",
    label: "must-own",
    category: "promotional-hype",
    pattern: /\bmust[\s-]+own\b/gi,
    suggestion: "Remove imperative ownership language.",
  }),
  Object.freeze({
    id: "banned-forced-top-10",
    label: "forced fixed-count ranking",
    category: "artificial-ranking-cap",
    pattern: /\btop[\s-]?10\b/gi,
    suggestion: "Theme membership is variable and evidence-driven — never imply a fixed 10-stock quota.",
  }),
]);
// lexicon-ignore-end

/**
 * Scan a single text string for banned recommendation, hype, or artificial-cap phrases.
 * @param {string} text
 * @param {string} [fieldPath="text"]
 */
export function lintTextNeutrality(text, fieldPath = "text") {
  if (typeof text !== "string") {
    throw new TypeError(`Expected string for "${fieldPath}", received ${typeof text}`);
  }

  const violations = [];
  for (const rule of BANNED_LEXICON_RULES) {
    rule.pattern.lastIndex = 0;
    let match;
    while ((match = rule.pattern.exec(text)) !== null) {
      violations.push({
        fieldPath,
        ruleId: rule.id,
        category: rule.category,
        matched: match[0],
        index: match.index,
        suggestion: rule.suggestion,
      });
    }
  }

  return {
    ok: violations.length === 0,
    violations,
  };
}

/**
 * Recursively scan every string value inside an arbitrary JSON-compatible data structure
 * (e.g., ThemeCard, ontology JSON, UI copy bundle) for banned phrases.
 * @param {unknown} payload
 * @param {string} [rootPath="$"]
 */
export function lintObjectNeutrality(payload, rootPath = "$") {
  const violations = [];

  function walk(node, currentPath) {
    if (typeof node === "string") {
      const res = lintTextNeutrality(node, currentPath);
      if (!res.ok) {
        violations.push(...res.violations);
      }
      return;
    }
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        walk(node[i], `${currentPath}[${i}]`);
      }
      return;
    }
    if (node && typeof node === "object") {
      for (const [key, value] of Object.entries(node)) {
        walk(value, `${currentPath}.${key}`);
      }
    }
  }

  walk(payload, rootPath);

  return {
    ok: violations.length === 0,
    violations,
  };
}

/**
 * Throw a LexiconViolationError if a string or nested object contains any banned term.
 * @param {unknown} payload
 * @param {string} [rootPath="$"]
 */
export function assertNeutralEditorialCopy(payload, rootPath = "$") {
  const result =
    typeof payload === "string"
      ? lintTextNeutrality(payload, rootPath)
      : lintObjectNeutrality(payload, rootPath);

  if (!result.ok) {
    const summary = result.violations
      .map((v) => `${v.fieldPath}: matched "${v.matched}" [${v.ruleId}]`)
      .join("; ");
    const error = new Error(`Neutral editorial lexicon violation(s): ${summary}`);
    error.name = "LexiconViolationError";
    error.violations = result.violations;
    throw error;
  }
  return result;
}
