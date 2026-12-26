/**
 * Lattice Decoupled Production Search Engine (Isomorphic ESM — Node.js & Browser)
 *
 * Zero Node built-in dependencies so BOTH Node.js automated test suites and the
 * Vite browser bundle (`apps/web`) execute the exact same production search code.
 *
 * Core invariants (Part II §1–§2 & Part IV §11):
 * 1. Completely decoupled from editorial theme coverage: every official NIFTY 500
 *    issuer is searchable immediately with stable canonical ID (`co_<isin>`), even
 *    when `researchStatus === "PENDING_RESEARCH"` or when quotes/illustrations are absent.
 * 2. Strict ranking order:
 *      Tier 1: Exact Symbol / ISIN (current > historical)
 *      Tier 2: Exact Canonical Name / Verified Alias / Historical Name
 *      Tier 3: Prefix Match (Symbol / Canonical Name / Verified Alias)
 *      Tier 4: Business Activity / Plain-English Role / Theme / Filing Match
 *      Tier 5: Conservative Typo Suggestions (edit distance <= 1-2, NEVER silently substituting)
 * 3. Strict concept disambiguation (e.g., IVD test-kit manufacturing != IVF fertility clinics).
 * 4. Explicit honest status outcomes:
 *      MATCHES | PENDING_RESEARCH | FILTERED_OUT | OUTSIDE_INDEX | NO_MATCH | INDEX_UNAVAILABLE
 * 5. Conflicting-filter escape hatch: exact company matches hidden by active filters
 *    are returned in `filteredOutCompanies` with a 1-click escape action.
 */

export const SEARCH_STATUS = Object.freeze({
  MATCHES: "MATCHES",
  PENDING_RESEARCH: "PENDING_RESEARCH",
  FILTERED_OUT: "FILTERED_OUT",
  OUTSIDE_INDEX: "OUTSIDE_INDEX",
  NO_MATCH: "NO_MATCH",
  INDEX_UNAVAILABLE: "INDEX_UNAVAILABLE",
});

export const MATCH_TIER = Object.freeze({
  EXACT_IDENTITY: 1,
  EXACT_NAME_OR_ALIAS: 2,
  PREFIX: 3,
  ACTIVITY_OR_THEME: 4,
  TYPO_SUGGESTION: 5,
});

const EXCHANGE_PREFIX_RE = /^(?:nse|bse)\s*[:\-/]\s*/i;
const EXCHANGE_WORD_PREFIX_RE = /^(?:nse|bse)\s+(?=[a-z0-9&])/i;
const ISIN_RE = /^IN[A-Z0-9]{10}$/i;

const LEGAL_SUFFIX_PATTERNS = [
  /\s*\(\s*india\s*\)\s+(?:private\s+limited|pvt\.?\s*ltd\.?|public\s+limited|limited|ltd\.?)$/i,
  /\s+(?:private\s+limited|pvt\.?\s*ltd\.?|public\s+limited)$/i,
  /\s+(?:co\.?\s*ltd\.?|corp\.?\s*ltd\.?|company\s+limited|company\s+ltd\.?)$/i,
  /\s+(?:limited|ltd\.?)$/i,
];

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in", "is",
  "of", "on", "or", "the", "to", "with",
]);

/**
 * Strips negative scope disclaimers (e.g. "not an IVF fertility clinic",
 * "never operating diagnostic labs", "not a test kit manufacturer") from the
 * searchable activity blob so explicit disambiguation notes NEVER cause false
 * positive keyword hits or false negative blocked-term rejections.
 */
function stripNegativeDisclaimers(text) {
  return String(text ?? "").replace(
    /\b(?:not|never|distinct\s+from|separate\s+from|unlike|rather\s+than|excluded\s+from)\s+(?:an?\s+|operating\s+|being\s+|running\s+)?(?:ivf|ivd|in\s+vitro\s+(?:fertilis\w*|fertiliz\w*|diagnostic\w*)|fertility(?:\s+clinics?)?|diagnostic\s+lab(?:orator(?:y|ies)|s)?|pathology\s+lab(?:orator(?:y|ies)|s)?|diagnostics?\s+laboratory\s+operators?|test[\s-]?kit\s+manufacturers?|kit\s+makers?)(?:\s+(?:clinics?|labs?|operators?|makers?|manufacturers?|chains?))*/gi,
    " "
  );
}

function tokenMatchesWordStart(haystack, token) {
  if (!haystack || !token) return false;
  const words = haystack.split(" ");
  if (token.length <= 3) {
    return words.includes(token);
  }
  return words.some((w) => w.startsWith(token));
}

function phraseMatchesBoundary(haystack, phrase) {
  if (!haystack || !phrase) return false;
  if (!phrase.includes(" ")) {
    return tokenMatchesWordStart(haystack, phrase);
  }
  return ` ${haystack} `.includes(` ${phrase} `) || haystack.includes(phrase);
}

/**
 * Disjoint concept pairs that MUST NEVER cross-contaminate via substring or typo distance.
 * Example: editDistance("ivf", "ivd") === 1, so naive fuzzy matching would falsely connect them.
 */
export const DISJOINT_CONCEPT_PAIRS = Object.freeze([
  Object.freeze(["ivd", "ivf"]),
]);

/**
 * Concept disambiguation definitions & activity-phrase routing rules.
 * Maps plain-English user queries and regional spellings (e.g. UK/US) to normalized
 * expansion terms, theme slug/title matchers, and optional concept disclaimers.
 * Does NOT hardcode company-theme facts: all companies and themes are resolved dynamically
 * from the active index data!
 */
export const CONCEPT_DISAMBIGUATION_RULES = Object.freeze([
  Object.freeze({
    id: "concept_ivd",
    label: "In Vitro Diagnostics (IVD)",
    triggers: [
      "ivd",
      "in vitro diagnostics",
      "in vitro diagnostic",
      "diagnostic kits",
      "diagnostic test kits",
      "rapid test kits",
      "ivd kits",
      "test kits",
    ],
    blockedTerms: ["ivf", "in vitro fertilisation", "in vitro fertilization", "fertility clinic"],
    themeKeywords: [
      "diagnostic test kits",
      "in vitro diagnostics",
      "ivd",
      "rapid test kits",
    ],
    companyKeywords: [
      "diagnostic test kits",
      "diagnostic kits",
      "in vitro diagnostic",
      "ivd",
      "rapid test",
      "elisa",
    ],
    preferredThemeSlugs: ["diagnostic-test-kits"],
    preferredThemeIds: ["thm_diagnostic_test_kits"],
    disambiguationNote:
      "IVD (In Vitro Diagnostics) covers physical diagnostic test kits and reagents — kept strictly separate from IVF (fertility clinics) and diagnostic lab chains.",
  }),
  Object.freeze({
    id: "concept_ivf",
    label: "In Vitro Fertilisation (IVF) & Fertility Services",
    triggers: [
      "ivf",
      "in vitro fertilisation",
      "in vitro fertilization",
      "fertility",
      "fertility clinic",
      "fertility clinics",
      "assisted reproduction",
    ],
    blockedTerms: [
      "ivd",
      "in vitro diagnostics",
      "diagnostic test kits",
      "condoms",
      "contraceptives",
      "cupid",
    ],
    themeKeywords: ["fertility", "ivf", "maternal care", "assisted reproduction"],
    companyKeywords: ["ivf", "fertility clinic", "in vitro fertilisation", "assisted reproduction"],
    preferredThemeSlugs: ["fertility-services"],
    preferredThemeIds: ["thm_fertility_services"],
    disambiguationNote:
      "IVF (In Vitro Fertilisation / fertility treatment) is kept strictly separate from IVD (in vitro diagnostic test-kit manufacturing).",
  }),
]);

export const ACTIVITY_ROUTING_RULES = Object.freeze([
  Object.freeze({
    id: "act_urbanisation",
    leadKind: "THEME",
    triggers: [
      "urbanisation",
      "urbanization",
      "growing cities",
      "city infrastructure",
      "urban development",
      "urban infrastructure",
      "smart cities",
      "new neighbourhood",
      "new neighborhood",
    ],
    themeKeywords: [
      "urbanisation",
      "urbanization",
      "growing cities",
      "home loans",
      "housing development",
      "building materials",
      "plumbing",
      "sanitation",
      "water",
      "wastewater",
      "metro",
      "urban rail",
      "cooling",
      "waste collection",
      "urban connectivity",
      "rental offices",
      "housing aftercare",
    ],
    companyKeywords: [
      "urbanisation",
      "urbanization",
      "housing",
      "home loan",
      "mortgage",
      "metro rail",
      "plumbing",
      "building wires",
      "cement",
      "office reit",
      "wastewater",
    ],
    preferredThemeIds: ["thm_urbanisation"],
    preferredThemeSlugs: ["urbanisation", "urbanization", "growing-cities"],
  }),
  Object.freeze({
    id: "act_sip_mutual_funds",
    leadKind: "THEME",
    triggers: [
      "sip",
      "sips",
      "systematic investment plan",
      "mutual funds",
      "mutual fund",
      "asset management",
      "fund management",
      "amc",
      "fund registrar",
      "rta",
    ],
    themeKeywords: [
      "sip",
      "the sip economy",
      "fund recordkeeping",
      "mutual fund",
      "asset management",
      "wealth management",
      "registrar",
    ],
    companyKeywords: [
      "mutual fund",
      "asset management",
      "sip",
      "amc",
      "registrar",
      "transfer agent",
      "fund recordkeeping",
      "aum",
    ],
    preferredThemeIds: ["thm_sip_economy", "thm_fund_recordkeeping"],
    preferredThemeSlugs: ["the-sip-economy", "sip-economy", "fund-recordkeeping"],
  }),
  Object.freeze({
    id: "act_demat",
    leadKind: "THEME",
    triggers: [
      "demat",
      "demat account",
      "depository",
      "securities records",
      "securities custody",
      "share depository",
    ],
    themeKeywords: ["demat", "depository", "securities records", "exchanges", "clearing"],
    companyKeywords: ["depository", "demat", "bo accounts", "issuer fees", "securities records"],
    preferredThemeIds: ["thm_demat_securities_records", "thm_exchanges_clearing"],
    preferredThemeSlugs: ["demat-and-securities-records", "demat-securities-records"],
  }),
  Object.freeze({
    id: "act_gold_loans",
    leadKind: "THEME",
    triggers: [
      "gold loans",
      "gold loan",
      "gold backed lending",
      "gold-backed lending",
      "jewellery loan",
      "jewelry loan",
      "gold finance",
      "gold collateral",
    ],
    blockedTerms: ["jewellery retail", "tanishq", "watch"],
    themeKeywords: ["gold-backed lending", "gold backed lending", "gold loan", "gold prices change"],
    companyKeywords: ["gold loan", "gold-backed", "gold collateral", "gold lending", "muthoot", "manappuram"],
    preferredThemeIds: ["thm_gold_backed_lending", "thm_gold_lending"],
    preferredThemeSlugs: ["gold-backed-lending", "gold-loans"],
  }),
  Object.freeze({
    id: "act_toll_roads",
    leadKind: "THEME",
    triggers: [
      "toll roads",
      "toll road",
      "highways",
      "highway",
      "expressways",
      "road concessions",
      "road epc",
      "bot roads",
      "ham roads",
    ],
    themeKeywords: ["toll roads", "highways", "roads", "road infrastructure", "epc", "civil construction"],
    companyKeywords: ["toll road", "toll collection", "highway", "expressway", "bot", "nhai", "road concession"],
    preferredThemeIds: ["thm_heavy_civil_epc_roads", "thm_roads_highways", "thm_toll_roads"],
    preferredThemeSlugs: [
      "heavy-civil-engineering-roads",
      "toll-roads",
      "roads-and-highways",
      "highways-and-toll-roads",
    ],
  }),
  Object.freeze({
    id: "act_wastewater",
    leadKind: "THEME",
    triggers: [
      "wastewater",
      "waste water",
      "water scarcity",
      "water shortage",
      "water security",
      "sewage",
      "sewage treatment",
      "water treatment",
      "water reuse",
      "desalination",
      "effluent treatment",
      "municipal water",
    ],
    themeKeywords: ["water and wastewater", "water & wastewater", "wastewater", "water treatment", "sewage", "water scarcity"],
    companyKeywords: ["wastewater", "water treatment", "sewage", "desalination", "effluent", "municipal water", "water mains"],
    preferredThemeIds: ["thm_water_wastewater"],
    preferredThemeSlugs: ["water-and-wastewater", "water-wastewater"],
  }),
  Object.freeze({
    id: "act_copper_metals",
    leadKind: "THEME",
    triggers: ["copper", "copper mining", "copper smelting", "aluminium", "aluminum", "zinc"],
    themeKeywords: ["aluminium, copper & zinc", "copper", "aluminium", "zinc"],
    companyKeywords: ["copper", "copper ore", "copper anodes", "aluminium", "zinc"],
    preferredThemeIds: ["thm_aluminium_copper_zinc"],
    preferredThemeSlugs: ["aluminium-copper-zinc"],
  }),
  Object.freeze({
    id: "act_interest_rates",
    leadKind: "THEME",
    triggers: ["interest rates", "interest rate", "rbi rates", "rate hike", "rate cuts", "rates rise", "rates fall"],
    themeKeywords: ["rates remain high", "rates fall", "interest rates"],
    companyKeywords: ["repo-linked", "wholesale-funded", "casa", "mortgage", "fixed-rate"],
    preferredThemeIds: ["thm_rates_remain_high", "thm_rates_fall"],
    preferredThemeSlugs: ["rates-remain-high", "rates-fall"],
  }),
  Object.freeze({
    id: "act_data_centres",
    leadKind: "THEME",
    triggers: ["data centres", "data centers", "data centre", "data center", "hyperscale", "colocation"],
    themeKeywords: ["data-centre power & cooling", "data centres", "data centers"],
    companyKeywords: ["data centre", "data center", "hyperscale", "colocation", "ai servers"],
    preferredThemeIds: ["thm_datacentre_cooling_power"],
    preferredThemeSlugs: ["datacentre-cooling-power"],
  }),
  Object.freeze({
    id: "act_railway_brakes",
    leadKind: "THEME",
    triggers: [
      "railway brakes",
      "train brakes",
      "railway braking",
      "railway braking systems",
      "train braking",
      "rolling stock",
      "metro rail",
      "urban rail",
      "railway wagons",
    ],
    themeKeywords: [
      "railway braking",
      "railways",
      "metro",
      "urban rail",
      "railway modernisation",
      "railways & metros",
      "rolling stock",
    ],
    companyKeywords: [
      "railway braking",
      "braking systems",
      "train brakes",
      "metro coaches",
      "wagons",
      "railways",
      "kavach",
      "signalling",
      "escorts railway",
      "sona railway",
    ],
    preferredThemeIds: [
      "thm_railway_braking_systems",
      "thm_railway_modernisation",
      "thm_metro_urban_rail",
    ],
    preferredThemeSlugs: [
      "railway-braking-systems",
      "railways-metros",
      "metro-urban-rail",
      "railways-and-metros",
      "railway-modernisation",
      "metro-and-urban-rail",
    ],
  }),
  Object.freeze({
    id: "act_contraception",
    leadKind: "THEME",
    triggers: [
      "contraception",
      "contraceptives",
      "contraceptive",
      "condoms",
      "condom",
      "sexual health",
      "sexual wellness",
      "reproductive health",
      "lubricants",
    ],
    blockedTerms: ["ivf", "fertility clinic", "motor oil", "engine lubricant"],
    themeKeywords: [
      "sexual & reproductive health",
      "sexual and reproductive health",
      "reproductive health",
      "contraception",
      "sexual wellness",
    ],
    companyKeywords: [
      "contraceptive",
      "condom",
      "sexual wellness",
      "reproductive health",
      "personal lubricant",
      "unfpa",
    ],
    preferredThemeIds: ["thm_sexual_reproductive_health", "thm_reproductive_health"],
    preferredThemeSlugs: ["sexual-and-reproductive-health", "reproductive-health"],
  }),
  Object.freeze({
    id: "act_diagnostics_general",
    leadKind: "THEME",
    triggers: ["diagnostics", "diagnostic", "pathology", "diagnostic labs", "diagnostic lab"],
    blockedTerms: ["ivf", "fertility"],
    themeKeywords: ["diagnostic", "pathology", "diagnostic test kits", "diagnostic labs", "healthcare"],
    companyKeywords: ["diagnostic", "pathology", "ivd", "test kits", "laboratory"],
    preferredThemeIds: ["thm_diagnostic_test_kits", "thm_diagnostic_labs"],
    preferredThemeSlugs: ["diagnostic-test-kits", "diagnostic-labs", "diagnostics"],
  }),
  Object.freeze({
    id: "act_home_loans",
    leadKind: "THEME",
    triggers: ["home loans", "home loan", "mortgage", "mortgages", "housing finance"],
    themeKeywords: ["home loans", "housing finance", "mortgage"],
    companyKeywords: ["home loan", "housing finance", "mortgage", "hfc"],
    preferredThemeIds: ["thm_home_loans"],
    preferredThemeSlugs: ["home-loans", "housing-finance"],
  }),
  Object.freeze({
    id: "act_reinsurance",
    leadKind: "THEME",
    triggers: ["reinsurance", "reinsurer", "insures the insurer"],
    themeKeywords: ["reinsurance"],
    companyKeywords: ["reinsurance", "reinsurer", "gic re"],
    preferredThemeIds: ["thm_reinsurance"],
    preferredThemeSlugs: ["reinsurance"],
  }),
  Object.freeze({
    id: "act_robotics",
    leadKind: "THEME",
    triggers: ["robotics", "robots", "robot", "humanoid", "autonomous systems", "physical ai"],
    themeKeywords: ["robotics", "autonomous"],
    companyKeywords: ["robotics", "robot", "physical ai", "actuator", "cnc", "asrs"],
    preferredThemeIds: ["thm_robotics"],
    preferredThemeSlugs: ["robotics", "robotics-autonomous-systems"],
  }),
  Object.freeze({
    id: "act_merchant_payments",
    leadKind: "THEME",
    triggers: ["upi", "merchant payments", "qr payments", "soundbox", "payment gateway", "pos terminals"],
    themeKeywords: ["merchant payments", "payments", "cards"],
    companyKeywords: ["merchant payment", "soundbox", "pos terminal", "payment gateway", "upi"],
    preferredThemeIds: ["thm_merchant_payments"],
    preferredThemeSlugs: ["merchant-payments"],
  }),
  Object.freeze({
    id: "act_industrial_gases",
    leadKind: "THEME",
    triggers: ["industrial gases", "medical oxygen", "cryogenic", "argon", "nitrogen plant"],
    themeKeywords: ["industrial gases", "cryogenic"],
    companyKeywords: ["industrial gas", "cryogenic", "oxygen", "nitrogen", "linde"],
    preferredThemeIds: ["thm_industrial_gases_cryogenics", "thm_industrial_gases"],
    preferredThemeSlugs: ["industrial-gases-cryogenics", "industrial-gases"],
  }),
  Object.freeze({
    id: "act_reits",
    leadKind: "THEME",
    triggers: ["reit", "reits", "office reit", "rental offices", "commercial office space"],
    themeKeywords: ["rental offices", "retail space", "office reit", "commercial real estate"],
    companyKeywords: ["reit", "office parks", "leased office", "rental income"],
    preferredThemeIds: ["thm_rental_offices_retail_space", "thm_rental_offices_retail"],
    preferredThemeSlugs: [
      "rental-offices-retail-space",
      "rental-offices-and-retail-space",
      "rental-offices-retail",
    ],
  }),
]);

// ---------------------------------------------------------------------------
// 1. Normalization & Edit-Distance Utilities
// ---------------------------------------------------------------------------

export function stripExchangePrefix(raw) {
  let s = String(raw ?? "").trim();
  if (EXCHANGE_PREFIX_RE.test(s)) {
    s = s.replace(EXCHANGE_PREFIX_RE, "").trim();
  } else if (EXCHANGE_WORD_PREFIX_RE.test(s)) {
    s = s.replace(EXCHANGE_WORD_PREFIX_RE, "").trim();
  }
  return s;
}

/**
 * Normalizes text for deterministic matching:
 * - Strips diacritics
 * - Lowercases
 * - Normalizes '&' to ' and ' (while separate compact keys also preserve exact symbols like M&M)
 * - Normalizes punctuation and collapses whitespace
 */
export function normalizeSearchText(raw) {
  const withoutDiacritics = String(raw ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");
  return withoutDiacritics
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/&/g, " and ")
    .replace(/[./\\,;:+_()[\]{}"“”–—-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Strips corporate legal form suffixes ONLY (Ltd., Limited, Pvt. Ltd., Co. Ltd., etc.)
 * without stripping business-distinguishing words like Bank, Life, AMC, Finance, Power.
 */
export function stripCorporateSuffixes(raw) {
  let s = String(raw ?? "").trim();
  for (const re of LEGAL_SUFFIX_PATTERNS) {
    s = s.replace(re, "").trim();
  }
  return s;
}

/**
 * Produces a normalized symbol token preserving '&' and '-' for exact symbol lookup
 * (e.g. "NSE:M&M" -> "M&M", "bajaj-auto" -> "BAJAJ-AUTO", "nse:cupid" -> "CUPID").
 */
export function normalizeSymbolToken(raw) {
  const cleaned = stripExchangePrefix(raw).trim().toUpperCase();
  return cleaned.replace(/\s+/g, "");
}

/**
 * Produces an alphanumeric compact key for punctuation-tolerant matching
 * (e.g. "M&M" -> "mm", "J.K. Cement" -> "jkcement", "GVT&D" -> "gvtd", "Dr. Lal PathLabs" -> "drlalpathlabs").
 */
export function compactKey(raw) {
  return String(raw ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/**
 * Normalized legal-stripped form for exact canonical name / alias matching.
 * Example: "Cupid Ltd." -> "cupid", "hdfc bank ltd" -> "hdfc bank",
 *          "Mahindra & Mahindra Ltd." -> "mahindra and mahindra",
 *          "M and M" -> "m and m".
 */
export function normalizeEntityName(raw) {
  const stripped = stripCorporateSuffixes(stripExchangePrefix(raw));
  return normalizeSearchText(stripped);
}

/**
 * Optimal string alignment (restricted Damerau-Levenshtein) distance for
 * conservative typo suggestions.
 */
export function damerauLevenshtein(a, b) {
  const s = String(a);
  const t = String(b);
  const m = s.length;
  const n = t.length;
  if (m === 0) return n;
  if (n === 0) return m;
  if (Math.abs(m - n) > 3) return Math.abs(m - n);

  const dp = Array.from({ length: m + 1 }, () => new Int16Array(n + 1));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        s[i - 1] === t[j - 2] &&
        s[i - 2] === t[j - 1]
      ) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

function isDisjointConceptCollision(queryNorm, candidateNorm) {
  for (const [a, b] of DISJOINT_CONCEPT_PAIRS) {
    const qIsA = queryNorm === a || queryNorm.split(" ").includes(a);
    const qIsB = queryNorm === b || queryNorm.split(" ").includes(b);
    const cIsA = candidateNorm === a || candidateNorm.split(" ").includes(a);
    const cIsB = candidateNorm === b || candidateNorm.split(" ").includes(b);
    if ((qIsA && cIsB) || (qIsB && cIsA)) return true;
  }
  return false;
}

function formatReadableDate(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || "latest snapshot";
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const [y, m, d] = isoDate.split("-");
  return `${Number(d)} ${months[Number(m) - 1] || m} ${y}`;
}

// ---------------------------------------------------------------------------
// 2. Search Index Construction (Decoupled Roster + Optional Themes/Atlas)
// ---------------------------------------------------------------------------

/**
 * Builds an immutable in-memory search index from:
 *   - `roster`: official NIFTY 500 roster (`nifty500-roster.json` shape)
 *   - `themes`: optional array of themes (`theme-catalogue.json` themes or `atlas-snapshot.json` themes)
 *   - `companies`: optional array of enriched company records (`atlas-snapshot.json` / `launch-dataset.json`)
 *   - `financialCharacteristicsCatalog`: optional map of financial DNA definitions
 *   - `outsideUniverse`: optional extra verified non-NIFTY-500 entries (merged with `roster.knownOutsideUniverse`)
 */
export function createSearchIndex(input = {}) {
  const roster = input?.roster ?? null;
  const rawIssuers = Array.isArray(roster?.issuers)
    ? roster.issuers
    : Array.isArray(input?.issuers)
      ? input.issuers
      : [];

  if (rawIssuers.length === 0) {
    return Object.freeze({
      status: "UNAVAILABLE",
      effectiveDate: roster?.effectiveDate ?? null,
      rosterCount: 0,
      companies: Object.freeze([]),
      themes: Object.freeze([]),
      byCompanyId: new Map(),
      bySymbol: new Map(),
      byIsin: new Map(),
      byHistoricalSymbol: new Map(),
      byHistoricalIsin: new Map(),
      byCanonicalName: new Map(),
      byAlias: new Map(),
      byHistoricalName: new Map(),
      byCompactAlias: new Map(),
      outsideBySymbol: new Map(),
      outsideByIsin: new Map(),
      outsideByName: new Map(),
      themeById: new Map(),
      financialCharacteristicsCatalog: Object.freeze({}),
    });
  }

  const effectiveDate = roster?.effectiveDate || "2026-12-23";
  const includePendingThemes = Boolean(input.includePendingThemes);
  const rawThemes = (Array.isArray(input.themes) ? input.themes : []).filter((t) => {
    const st = String(t?.status ?? "LIVE").toUpperCase();
    if (st === "REJECTED") return false;
    if (st === "PENDING" && !includePendingThemes) return false;
    return true;
  });
  const rawCompanies = Array.isArray(input.companies) ? input.companies : [];
  const dnaCatalog = input.financialCharacteristicsCatalog || {};

  // Index enriched company profiles from atlas/dataset by symbol & ISIN
  const enrichedBySym = new Map();
  const enrichedByIsin = new Map();
  for (const c of rawCompanies) {
    const sym = String(c?.nseSymbol ?? c?.symbol ?? "").trim().toUpperCase();
    const isin = String(c?.isin ?? "").trim().toUpperCase();
    if (sym) enrichedBySym.set(sym, c);
    if (isin) enrichedByIsin.set(isin, c);
  }

  // Build membership lookup from themes (active + exited)
  const activeThemesBySym = new Map();
  const exitedThemesBySym = new Map();
  const themeById = new Map();

  const normalizedThemes = rawThemes.map((t) => {
    const themeId = String(t.themeId ?? t.theme_id ?? "");
    const name = String(t.name ?? themeId);
    const shortName = String(t.shortName ?? t.short_name ?? name);
    const slug = String(t.slug ?? themeId);
    const familyId = t.familyId ?? t.family_id ?? null;
    const themeKind = t.themeKind ?? t.theme_kind ?? "BUSINESS_ACTIVITY";
    const status = t.status ?? "LIVE";
    const oneLineThesis = String(t.oneLineThesis ?? t.one_line_thesis ?? "");
    const shortThesis = String(t.shortThesis ?? t.short_thesis ?? oneLineThesis);
    const question = String(t.question ?? "");
    const parentThemeId = t.parentThemeId ?? t.parent_theme_id ?? null;
    const subthemeIds = Array.isArray(t.subthemeIds ?? t.subtheme_ids)
      ? [...(t.subthemeIds ?? t.subtheme_ids)]
      : [];
    const relatedThemeIds = Array.isArray(t.relatedThemeIds ?? t.related_theme_ids)
      ? [...(t.relatedThemeIds ?? t.related_theme_ids)]
      : [];
    const searchSynonyms = Array.isArray(t.searchSynonyms ?? t.search_synonyms)
      ? [...(t.searchSynonyms ?? t.search_synonyms)]
      : [];
    const activeMembers = Array.isArray(t.activeMembers ?? t.active_members)
      ? t.activeMembers ?? t.active_members
      : [];
    const exitedOrDivested = Array.isArray(t.exitedOrDivested ?? t.exited_or_divested)
      ? t.exitedOrDivested ?? t.exited_or_divested
      : [];

    for (const m of activeMembers) {
      const sym = String(m?.nseSymbol ?? m?.nse_symbol ?? m?.symbol ?? "").trim().toUpperCase();
      if (!sym) continue;
      if (!activeThemesBySym.has(sym)) activeThemesBySym.set(sym, []);
      activeThemesBySym.get(sym).push({
        themeId,
        themeName: name,
        shortName,
        slug,
        themeKind,
        economicRole: String(m.economicRole ?? m.economic_role ?? m.roleSummary ?? m.role_summary ?? ""),
        roleSummary: String(m.roleSummary ?? m.role_summary ?? m.economicRole ?? ""),
        contextThesis: String(m.contextualThesis ?? m.contextThesis ?? m.context_thesis ?? ""),
        citations: Array.isArray(m.citations) ? m.citations : [],
        classification: m.classification ?? null,
      });
    }

    for (const m of exitedOrDivested) {
      const sym = String(m?.nseSymbol ?? m?.nse_symbol ?? m?.symbol ?? "").trim().toUpperCase();
      if (!sym) continue;
      if (!exitedThemesBySym.has(sym)) exitedThemesBySym.set(sym, []);
      exitedThemesBySym.get(sym).push({
        themeId,
        themeName: name,
        shortName,
        slug,
        exitEffectiveDate: m.exitEffectiveDate ?? m.exit_effective_date ?? null,
        archiveBadge: m.archiveBadge ?? m.archive_badge ?? null,
        roleSummary: String(m.economicRole ?? m.roleSummary ?? ""),
        contextThesis: String(m.contextualThesis ?? m.contextThesis ?? ""),
        citations: Array.isArray(m.citations) ? m.citations : [],
      });
    }

    const searchBlob = normalizeSearchText(
      stripNegativeDisclaimers(
        [
          name,
          shortName,
          slug.replace(/-/g, " "),
          question,
          oneLineThesis,
          shortThesis,
          ...searchSynonyms,
          ...(t.disambiguationLexicon?.positiveAnchors || []),
          ...(t.disambiguationLexicon?.technicalSubterms || []),
        ].join(" ")
      )
    );

    const record = {
      themeId,
      slug,
      name,
      shortName,
      familyId,
      themeKind,
      status,
      archetypeId: t.archetypeId ?? t.archetype_id ?? null,
      pastelFamilyId: t.pastelFamilyId ?? t.pastel_family_id ?? "sand",
      question,
      oneLineThesis,
      shortThesis,
      parentThemeId,
      subthemeIds,
      relatedThemeIds,
      searchSynonyms,
      activeMemberSymbols: activeMembers
        .map((m) => String(m?.nseSymbol ?? m?.symbol ?? "").trim().toUpperCase())
        .filter(Boolean),
      activeCount: activeMembers.length,
      exitedCount: exitedOrDivested.length,
      normName: normalizeSearchText(name),
      normShortName: normalizeSearchText(shortName),
      normSlug: normalizeSearchText(slug.replace(/-/g, " ")),
      normSynonyms: searchSynonyms.map((s) => normalizeSearchText(s)).filter(Boolean),
      searchBlob,
    };
    themeById.set(themeId, record);
    return record;
  });

  // Index all official roster issuers (deduplicated strictly by stable companyId / ISIN / Symbol)
  const byCompanyId = new Map();
  const bySymbol = new Map();
  const byIsin = new Map();
  const byHistoricalSymbol = new Map();
  const byHistoricalIsin = new Map();
  const byCanonicalName = new Map();
  const byAlias = new Map();
  const byHistoricalName = new Map();
  const byCompactAlias = new Map();

  const addToMultiMap = (map, key, company) => {
    if (!key) return;
    let bucket = map.get(key);
    if (!bucket) {
      bucket = [];
      map.set(key, bucket);
    }
    if (!bucket.some((item) => item.companyId === company.companyId)) {
      bucket.push(company);
    }
  };

  const companies = [];
  for (const raw of rawIssuers) {
    const nseSymbol = String(raw.nseSymbol ?? raw.symbol ?? "").trim().toUpperCase();
    const isin = String(raw.isin ?? "").trim().toUpperCase();
    const companyId = String(raw.companyId || `co_${isin || nseSymbol}`);
    if (!nseSymbol || !isin || byCompanyId.has(companyId)) continue;

    const membershipStatus = String(raw.membershipStatus || "ACTIVE").toUpperCase();
    const enriched = enrichedByIsin.get(isin) || enrichedBySym.get(nseSymbol) || null;
    const activeMemberships = activeThemesBySym.get(nseSymbol) || [];
    const exitedMemberships = exitedThemesBySym.get(nseSymbol) || [];

    // Also include activeThemeIds declared directly on enriched company records
    const activeThemeIdsSet = new Set(activeMemberships.map((m) => m.themeId));
    for (const tid of enriched?.activeThemeIds || []) {
      activeThemeIdsSet.add(tid);
    }

    const activeBusinessThemeIds = [...activeThemeIdsSet].filter((tid) => {
      const th = themeById.get(tid);
      return !th || th.themeKind === "BUSINESS_ACTIVITY";
    });

    const researchStatus =
      membershipStatus !== "ACTIVE"
        ? "FORMER_CONSTITUENT"
        : activeBusinessThemeIds.length > 0 || activeThemeIdsSet.size > 0
          ? "ACTIVE"
          : "PENDING_RESEARCH";

    const registeredName = String(raw.registeredName || enriched?.legalName || nseSymbol).trim();
    const displayName = String(
      raw.displayName || enriched?.companyName || stripCorporateSuffixes(registeredName)
    ).trim();

    const aliases = Array.from(
      new Set(
        [
          ...(Array.isArray(raw.aliases) ? raw.aliases : []),
          ...(Array.isArray(enriched?.aliases) ? enriched.aliases : []),
          ...(enriched?.companyName ? [enriched.companyName] : []),
          ...(enriched?.legalName ? [enriched.legalName] : []),
        ]
          .map((x) => String(x || "").trim())
          .filter(Boolean)
      )
    );

    const historicalNames = Array.from(
      new Set((Array.isArray(raw.historicalNames) ? raw.historicalNames : []).map((x) => String(x).trim()).filter(Boolean))
    );
    const historicalSymbols = Array.from(
      new Set((Array.isArray(raw.historicalSymbols) ? raw.historicalSymbols : []).map((x) => String(x).trim().toUpperCase()).filter(Boolean))
    );
    const historicalIsins = Array.from(
      new Set((Array.isArray(raw.historicalIsins) ? raw.historicalIsins : []).map((x) => String(x).trim().toUpperCase()).filter(Boolean))
    );

    const businessEssence = String(
      raw.businessEssence || enriched?.businessEssence || ""
    ).trim();
    const activityKeywords = Array.isArray(raw.activityKeywords)
      ? raw.activityKeywords
      : Array.isArray(enriched?.activityKeywords)
        ? enriched.activityKeywords
        : [];
    const financialCharacteristics = Array.isArray(enriched?.financialCharacteristics)
      ? [...enriched.financialCharacteristics]
      : [];
    const capTier = enriched?.capTier || null;
    const niftySubindex = enriched?.niftySubindex || "NIFTY_500";

    const normRegistered = normalizeEntityName(registeredName);
    const normRegisteredFull = normalizeSearchText(registeredName);
    const normDisplay = normalizeEntityName(displayName);
    const normDisplayFull = normalizeSearchText(displayName);
    const normAliases = aliases.map((a) => normalizeEntityName(a)).filter(Boolean);
    const normHistoricalNames = historicalNames.map((h) => normalizeEntityName(h)).filter(Boolean);

    const memberTextParts = activeMemberships.map(
      (m) =>
        `${m.themeName} ${m.economicRole} ${m.roleSummary} ${m.contextThesis} ${m.citations
          .map((c) => `${c.documentTitle || ""} ${c.verbatimQuote || ""}`)
          .join(" ")}`
    );
    const dnaTextParts = financialCharacteristics.map((did) => {
      const def = dnaCatalog[did];
      return def ? `${def.label} ${def.shortLabel || ""} ${(def.searchAliases || []).join(" ")}` : did;
    });

    const activityBlob = normalizeSearchText(
      stripNegativeDisclaimers(
        [
          businessEssence,
          raw.corporateActionNotes || "",
          raw.nseIndustry || "",
          ...activityKeywords,
          ...memberTextParts,
          ...dnaTextParts,
        ].join(" ")
      )
    );

    const companyRecord = {
      companyId,
      nseSymbol,
      isin,
      series: String(raw.series || "EQ").toUpperCase(),
      registeredName,
      displayName,
      nseIndustry: String(raw.nseIndustry || enriched?.legacyNseIndustry || ""),
      membershipStatus,
      effectiveFrom: raw.effectiveFrom || effectiveDate,
      exitEffectiveDate: raw.exitEffectiveDate || null,
      exitReason: raw.exitReason || null,
      researchStatus,
      businessEssence,
      corporateActionNotes: raw.corporateActionNotes || null,
      aliases,
      historicalNames,
      historicalSymbols,
      historicalIsins,
      activeThemeIds: [...activeThemeIdsSet],
      activeMemberships,
      exitedMemberships,
      financialCharacteristics,
      capTier,
      niftySubindex,
      // Internal search keys
      _normSymbol: nseSymbol.toLowerCase(),
      _compactSymbol: compactKey(nseSymbol),
      _normRegistered: normRegistered,
      _normRegisteredFull: normRegisteredFull,
      _normDisplay: normDisplay,
      _normDisplayFull: normDisplayFull,
      _normAliases: normAliases,
      _normHistoricalNames: normHistoricalNames,
      _activityBlob: activityBlob,
      _prefixKeys: Array.from(
        new Set([
          nseSymbol.toLowerCase(),
          compactKey(nseSymbol),
          normRegistered,
          normDisplay,
          ...normAliases,
        ].filter(Boolean))
      ),
    };

    companies.push(companyRecord);
    byCompanyId.set(companyId, companyRecord);

    if (membershipStatus === "ACTIVE") {
      bySymbol.set(nseSymbol, companyRecord);
      byIsin.set(isin, companyRecord);

      for (const hSym of historicalSymbols) {
        addToMultiMap(byHistoricalSymbol, hSym, companyRecord);
      }
      for (const hIsin of historicalIsins) {
        addToMultiMap(byHistoricalIsin, hIsin, companyRecord);
      }

      addToMultiMap(byCanonicalName, normRegistered, companyRecord);
      addToMultiMap(byCanonicalName, normRegisteredFull, companyRecord);
      addToMultiMap(byCanonicalName, normDisplay, companyRecord);
      addToMultiMap(byCanonicalName, normDisplayFull, companyRecord);

      // Punctuation-aware symbol alias: e.g. "M&M" -> "m and m", "GVT&D" -> "gvt and d"
      if (nseSymbol.includes("&") || nseSymbol.includes("-")) {
        addToMultiMap(byAlias, normalizeSearchText(nseSymbol), companyRecord);
        addToMultiMap(byCompactAlias, compactKey(nseSymbol), companyRecord);
      }

      for (const normAlias of normAliases) {
        addToMultiMap(byAlias, normAlias, companyRecord);
        const ck = compactKey(normAlias);
        if (ck.length >= 3) addToMultiMap(byCompactAlias, ck, companyRecord);
      }
      for (const normHist of normHistoricalNames) {
        addToMultiMap(byHistoricalName, normHist, companyRecord);
      }
    }
  }

  // Build verified outside-universe lookup (knownOutsideUniverse + FORMER constituents)
  const outsideBySymbol = new Map();
  const outsideByIsin = new Map();
  const outsideByName = new Map();

  const allOutside = [
    ...(Array.isArray(roster?.knownOutsideUniverse) ? roster.knownOutsideUniverse : []),
    ...(Array.isArray(input.outsideUniverse) ? input.outsideUniverse : []),
  ];

  for (const ext of allOutside) {
    const sym = String(ext?.nseSymbol ?? "").trim().toUpperCase();
    const isin = String(ext?.isin ?? "").trim().toUpperCase();
    // Never treat an active NIFTY 500 issuer as outside the universe
    if ((sym && bySymbol.has(sym)) || (isin && byIsin.has(isin))) continue;
    const entry = {
      nseSymbol: sym,
      isin: isin || null,
      registeredName: String(ext.registeredName || ext.displayName || sym),
      displayName: String(ext.displayName || ext.registeredName || sym),
      aliases: Array.isArray(ext.aliases) ? [...ext.aliases] : [],
      checkedAgainstSnapshotDate: ext.checkedAgainstSnapshotDate || effectiveDate,
      note: ext.note || `Outside the current NIFTY 500 as of ${formatReadableDate(effectiveDate)}.`,
      reason: ext.reason || "NOT_IN_CURRENT_INDEX",
    };
    if (sym) outsideBySymbol.set(sym, entry);
    if (isin) outsideByIsin.set(isin, entry);
    for (const nm of [entry.registeredName, entry.displayName, ...entry.aliases]) {
      const key = normalizeEntityName(nm);
      if (key) outsideByName.set(key, entry);
    }
  }

  // Former constituents in roster also register as verified outside-current-index with exit dates
  for (const comp of companies) {
    if (comp.membershipStatus === "ACTIVE") continue;
    const entry = {
      companyId: comp.companyId,
      nseSymbol: comp.nseSymbol,
      isin: comp.isin,
      registeredName: comp.registeredName,
      displayName: comp.displayName,
      aliases: comp.aliases,
      checkedAgainstSnapshotDate: effectiveDate,
      exitEffectiveDate: comp.exitEffectiveDate,
      exitReason: comp.exitReason || "LEFT_INDEX",
      note: `Former NIFTY 500 constituent (exited ${comp.exitEffectiveDate || effectiveDate}); outside the current NIFTY 500 as of ${formatReadableDate(effectiveDate)}.`,
      reason: "FORMER_CONSTITUENT",
    };
    if (!outsideBySymbol.has(comp.nseSymbol)) outsideBySymbol.set(comp.nseSymbol, entry);
    if (!outsideByIsin.has(comp.isin)) outsideByIsin.set(comp.isin, entry);
    for (const nm of [comp.registeredName, comp.displayName, ...comp.aliases]) {
      const key = normalizeEntityName(nm);
      if (key && !outsideByName.has(key)) outsideByName.set(key, entry);
    }
  }

  return Object.freeze({
    status: "READY",
    effectiveDate,
    rosterCount: companies.filter((c) => c.membershipStatus === "ACTIVE").length,
    companies: Object.freeze(companies),
    themes: Object.freeze(normalizedThemes),
    byCompanyId,
    bySymbol,
    byIsin,
    byHistoricalSymbol,
    byHistoricalIsin,
    byCanonicalName,
    byAlias,
    byHistoricalName,
    byCompactAlias,
    outsideBySymbol,
    outsideByIsin,
    outsideByName,
    themeById,
    financialCharacteristicsCatalog: dnaCatalog,
  });
}

// ---------------------------------------------------------------------------
// 3. Filter Predicate & Helper Matchers
// ---------------------------------------------------------------------------

function hasActiveFilters(filters) {
  if (!filters) return false;
  return Boolean(
    (filters.themeIds && filters.themeIds.length > 0) ||
      (filters.dnaIds && filters.dnaIds.length > 0) ||
      (filters.series && filters.series !== "ALL") ||
      (filters.capTier && filters.capTier !== "ALL") ||
      (filters.familyId && filters.familyId !== "ALL") ||
      (filters.researchStatus && filters.researchStatus !== "ALL")
  );
}

function companyMatchesFilters(company, filters, index) {
  if (!hasActiveFilters(filters)) return true;

  if (filters.themeIds && filters.themeIds.length > 0) {
    const activeSet = new Set(company.activeThemeIds);
    if (!filters.themeIds.every((tid) => activeSet.has(tid))) {
      return false;
    }
  }

  if (filters.dnaIds && filters.dnaIds.length > 0) {
    const dnaSet = new Set(company.financialCharacteristics);
    if (!filters.dnaIds.every((did) => dnaSet.has(did))) {
      return false;
    }
  }

  if (filters.series && filters.series !== "ALL") {
    if (company.series !== String(filters.series).toUpperCase()) return false;
  }

  if (filters.capTier && filters.capTier !== "ALL") {
    if (company.capTier !== String(filters.capTier).toUpperCase()) return false;
  }

  if (filters.familyId && filters.familyId !== "ALL") {
    const inFamily = company.activeThemeIds.some((tid) => {
      const th = index.themeById.get(tid);
      return th && th.familyId === filters.familyId;
    });
    if (!inFamily) return false;
  }

  if (filters.researchStatus && filters.researchStatus !== "ALL") {
    if (company.researchStatus !== filters.researchStatus) return false;
  }

  return true;
}

function serializeCompanyHit(company, matchTier, matchReason, score, matchedRole = null) {
  return {
    companyId: company.companyId,
    nseSymbol: company.nseSymbol,
    isin: company.isin,
    series: company.series,
    registeredName: company.registeredName,
    displayName: company.displayName,
    nseIndustry: company.nseIndustry,
    membershipStatus: company.membershipStatus,
    researchStatus: company.researchStatus,
    researchStatusLabel:
      company.researchStatus === "PENDING_RESEARCH"
        ? "Research in progress"
        : company.researchStatus === "FORMER_CONSTITUENT"
          ? "Former NIFTY 500 constituent"
          : "Active",
    businessEssence: company.businessEssence,
    corporateActionNotes: company.corporateActionNotes,
    activeThemeIds: company.activeThemeIds,
    activeThemes: company.activeMemberships.map((m) => ({
      themeId: m.themeId,
      themeName: m.themeName,
      shortName: m.shortName,
      slug: m.slug,
      themeKind: m.themeKind,
      economicRole: m.economicRole,
      roleSummary: m.roleSummary,
      classification: m.classification,
    })),
    exitedThemes: company.exitedMemberships.map((m) => ({
      themeId: m.themeId,
      themeName: m.themeName,
      exitEffectiveDate: m.exitEffectiveDate,
      archiveBadge: m.archiveBadge,
    })),
    matchedRole:
      matchedRole ||
      company.activeMemberships[0]?.economicRole ||
      company.businessEssence ||
      (company.researchStatus === "PENDING_RESEARCH"
        ? `Research in progress · ${company.nseIndustry}`
        : company.nseIndustry),
    matchTier,
    matchReason,
    score,
  };
}

function serializeThemeHit(theme, matchReason, score, isSubtheme = false) {
  return {
    themeId: theme.themeId,
    slug: theme.slug,
    name: theme.name,
    shortName: theme.shortName,
    familyId: theme.familyId,
    themeKind: theme.themeKind,
    status: theme.status,
    question: theme.question,
    oneLineThesis: theme.oneLineThesis,
    shortThesis: theme.shortThesis,
    parentThemeId: theme.parentThemeId,
    subthemeIds: theme.subthemeIds,
    activeCount: theme.activeCount,
    exitedCount: theme.exitedCount,
    isSubtheme,
    matchReason,
    score,
  };
}

function findMatchingConceptRule(normQuery) {
  for (const rule of CONCEPT_DISAMBIGUATION_RULES) {
    if (
      rule.triggers.some(
        (t) => normQuery === normalizeSearchText(t) || normQuery.split(" ").includes(normalizeSearchText(t))
      )
    ) {
      return rule;
    }
  }
  return null;
}

function findMatchingActivityRules(normQuery) {
  const hits = [];
  for (const rule of ACTIVITY_ROUTING_RULES) {
    const exactTrigger = rule.triggers.some((t) => normQuery === normalizeSearchText(t));
    const phraseTrigger = rule.triggers.some((t) => {
      const nt = normalizeSearchText(t);
      return nt.length >= 4 && (normQuery.includes(nt) || nt.includes(normQuery));
    });
    if (exactTrigger || (normQuery.length >= 4 && phraseTrigger)) {
      hits.push({ rule, exactTrigger });
    }
  }
  hits.sort((a, b) => Number(b.exactTrigger) - Number(a.exactTrigger));
  return hits;
}

function containsAnyBlockedTerm(haystack, blockedTerms) {
  if (!blockedTerms || blockedTerms.length === 0) return false;
  for (const term of blockedTerms) {
    const nt = normalizeSearchText(term);
    if (!nt) continue;
    // Word-boundary check for short acronyms (e.g. "ivd", "ivf")
    if (nt.length <= 4) {
      const tokens = haystack.split(" ");
      if (tokens.includes(nt)) return true;
    } else if (haystack.includes(nt)) {
      return true;
    }
  }
  return false;
}

// ---------------------------------------------------------------------------
// 4. Production Search Execution
// ---------------------------------------------------------------------------

/**
 * Executes a decoupled, deterministic search across all NIFTY 500 issuers and themes.
 *
 * @param {ReturnType<typeof createSearchIndex> | null | undefined} index
 * @param {string} rawQuery
 * @param {{
 *   filters?: {
 *     themeIds?: readonly string[],
 *     dnaIds?: readonly string[],
 *     series?: string,
 *     capTier?: string,
 *     familyId?: string,
 *     researchStatus?: string,
 *   },
 *   maxCompanies?: number,
 *   maxThemes?: number,
 *   maxSuggestions?: number,
 * }} [options]
 */
export function searchLattice(index, rawQuery, options = {}) {
  const filters = options.filters || {};
  const maxCompanies = options.maxCompanies ?? 25;
  const maxThemes = options.maxThemes ?? 12;
  const maxSuggestions = options.maxSuggestions ?? 5;

  if (!index || index.status !== "READY" || index.rosterCount === 0) {
    return {
      status: SEARCH_STATUS.INDEX_UNAVAILABLE,
      query: String(rawQuery ?? ""),
      normalizedQuery: "",
      leadResultKind: "NONE",
      companies: [],
      themes: [],
      subthemes: [],
      filteredOutCompanies: [],
      outsideIndexMatches: [],
      archivalNotices: [],
      suggestions: [],
      disambiguationNote: null,
      escapeAction: null,
      effectiveDate: index?.effectiveDate ?? null,
      message: "Search index unavailable. Company roster has not loaded yet.",
    };
  }

  const trimmed = String(rawQuery ?? "").trim();
  const strippedExchange = stripExchangePrefix(trimmed);
  const symbolToken = normalizeSymbolToken(trimmed);
  const normEntity = normalizeEntityName(trimmed);
  const normFull = normalizeSearchText(strippedExchange);
  const queryCompact = compactKey(strippedExchange);
  const queryTokens = normFull
    .split(" ")
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  const filtersActive = hasActiveFilters(filters);

  if (!trimmed && !filtersActive) {
    return {
      status: SEARCH_STATUS.MATCHES,
      query: "",
      normalizedQuery: "",
      leadResultKind: "NONE",
      companies: [],
      themes: [],
      subthemes: [],
      filteredOutCompanies: [],
      outsideIndexMatches: [],
      archivalNotices: [],
      suggestions: [],
      disambiguationNote: null,
      escapeAction: null,
      effectiveDate: index.effectiveDate,
      message: `Search all ${index.rosterCount} NIFTY 500 issuers (as of ${formatReadableDate(index.effectiveDate)}) or any economic theme.`,
    };
  }

  // Filter-only browsing (empty query string with active theme/DNA filters)
  if (!trimmed && filtersActive) {
    const matched = index.companies
      .filter((c) => c.membershipStatus === "ACTIVE" && companyMatchesFilters(c, filters, index))
      .slice(0, maxCompanies)
      .map((c) => serializeCompanyHit(c, MATCH_TIER.ACTIVITY_OR_THEME, "FILTER_MATCH", 100));

    return {
      status: matched.length > 0 ? SEARCH_STATUS.MATCHES : SEARCH_STATUS.NO_MATCH,
      query: "",
      normalizedQuery: "",
      leadResultKind: "COMPANY",
      companies: matched,
      themes: (filters.themeIds || [])
        .map((tid) => index.themeById.get(tid))
        .filter(Boolean)
        .map((t) => serializeThemeHit(t, "ACTIVE_FILTER", 1000)),
      subthemes: [],
      filteredOutCompanies: [],
      outsideIndexMatches: [],
      archivalNotices: [],
      suggestions: [],
      disambiguationNote: null,
      escapeAction: null,
      effectiveDate: index.effectiveDate,
      message:
        matched.length > 0
          ? `Showing ${matched.length} matching NIFTY 500 companies.`
          : "No companies match the active filters.",
    };
  }

  // Check active concept disambiguation (e.g. IVD vs IVF) and activity routing rules
  const conceptRule = findMatchingConceptRule(normFull);
  const activityRuleHits = findMatchingActivityRules(normFull);
  const blockedTerms = [
    ...(conceptRule?.blockedTerms || []),
    ...activityRuleHits.flatMap((h) => h.rule.blockedTerms || []),
  ];

  const preferredThemeIdSet = new Set([
    ...(conceptRule?.preferredThemeIds || []),
    ...activityRuleHits.flatMap((h) => h.rule.preferredThemeIds || []),
  ]);

  // Collect company candidates with best tier & score per unique companyId
  const companyBest = new Map();
  const recordCompanyCandidate = (company, tier, reason, score, matchedRole = null) => {
    if (!company || company.membershipStatus !== "ACTIVE") return;
    // Enforce concept isolation (e.g., IVF must never match IVD / Cupid),
    // while never blocking an explicit active member of the rule's own preferred theme.
    const isExplicitPreferredMember = company.activeThemeIds.some((tid) =>
      preferredThemeIdSet.has(tid)
    );
    if (blockedTerms.length > 0 && tier >= MATCH_TIER.ACTIVITY_OR_THEME && !isExplicitPreferredMember) {
      const compHay = `${company._normDisplay} ${company._normRegistered} ${company._activityBlob}`;
      if (containsAnyBlockedTerm(compHay, blockedTerms)) return;
    }
    const existing = companyBest.get(company.companyId);
    if (!existing || tier < existing.tier || (tier === existing.tier && score > existing.score)) {
      companyBest.set(company.companyId, { company, tier, reason, score, matchedRole });
    }
  };

  // --- TIER 1: Exact Symbol & Exact ISIN ---
  if (index.bySymbol.has(symbolToken)) {
    recordCompanyCandidate(index.bySymbol.get(symbolToken), MATCH_TIER.EXACT_IDENTITY, "EXACT_SYMBOL", 10000);
  }
  if (ISIN_RE.test(symbolToken) && index.byIsin.has(symbolToken)) {
    recordCompanyCandidate(index.byIsin.get(symbolToken), MATCH_TIER.EXACT_IDENTITY, "EXACT_ISIN", 10000);
  }
  if (index.byHistoricalSymbol.has(symbolToken)) {
    for (const comp of index.byHistoricalSymbol.get(symbolToken)) {
      recordCompanyCandidate(comp, MATCH_TIER.EXACT_IDENTITY, "EXACT_HISTORICAL_SYMBOL", 9500);
    }
  }
  if (ISIN_RE.test(symbolToken) && index.byHistoricalIsin.has(symbolToken)) {
    for (const comp of index.byHistoricalIsin.get(symbolToken)) {
      recordCompanyCandidate(comp, MATCH_TIER.EXACT_IDENTITY, "EXACT_HISTORICAL_ISIN", 9600);
    }
  }

  // --- TIER 2: Exact Canonical Name, Verified Alias, Historical Name ---
  for (const key of [normEntity, normFull]) {
    if (!key) continue;
    if (index.byCanonicalName.has(key)) {
      for (const comp of index.byCanonicalName.get(key)) {
        const isExactReg = comp._normRegistered === key || comp._normRegisteredFull === key;
        recordCompanyCandidate(
          comp,
          MATCH_TIER.EXACT_NAME_OR_ALIAS,
          isExactReg ? "EXACT_REGISTERED_NAME" : "EXACT_DISPLAY_NAME",
          isExactReg ? 8900 : 8800
        );
      }
    }
    if (index.byAlias.has(key)) {
      for (const comp of index.byAlias.get(key)) {
        recordCompanyCandidate(comp, MATCH_TIER.EXACT_NAME_OR_ALIAS, "EXACT_ALIAS", 8600);
      }
    }
    if (index.byHistoricalName.has(key)) {
      for (const comp of index.byHistoricalName.get(key)) {
        recordCompanyCandidate(comp, MATCH_TIER.EXACT_NAME_OR_ALIAS, "EXACT_HISTORICAL_NAME", 8400);
      }
    }
  }
  // Compact punctuation-tolerant exact match (e.g. "M&M" <-> "MM", "360 ONE" <-> "360ONE")
  if (queryCompact.length >= 2 && index.byCompactAlias.has(queryCompact)) {
    for (const comp of index.byCompactAlias.get(queryCompact)) {
      recordCompanyCandidate(comp, MATCH_TIER.EXACT_NAME_OR_ALIAS, "EXACT_PUNCTUATION_ALIAS", 8500);
    }
  }

  // --- TIER 3: Prefix Match (Symbol / Canonical Name / Verified Alias) ---
  // Require at least 2 chars to prevent noisy single-letter dumps; skip if query is an exact concept acronym (IVF/IVD/SIP)
  const isPureConceptAcronym = Boolean(
    conceptRule &&
      conceptRule.triggers.some((t) => normalizeSearchText(t) === normFull)
  );
  if (!isPureConceptAcronym && normFull.length >= 2) {
    for (const comp of index.companies) {
      if (comp.membershipStatus !== "ACTIVE") continue;
      if (companyBest.has(comp.companyId)) continue;

      if (comp._normSymbol.startsWith(symbolToken.toLowerCase()) && symbolToken.length >= 2) {
        const closeness = Math.round((symbolToken.length / comp._normSymbol.length) * 300);
        recordCompanyCandidate(comp, MATCH_TIER.PREFIX, "SYMBOL_PREFIX", 6500 + closeness);
        continue;
      }

      if (
        normEntity.length >= 2 &&
        (comp._normRegistered.startsWith(normEntity) || comp._normDisplay.startsWith(normEntity))
      ) {
        const baseLen = Math.min(comp._normRegistered.length, comp._normDisplay.length) || 1;
        const closeness = Math.round((normEntity.length / Math.max(baseLen, normEntity.length)) * 250);
        recordCompanyCandidate(comp, MATCH_TIER.PREFIX, "NAME_PREFIX", 6200 + closeness);
        continue;
      }

      const aliasPrefix = comp._normAliases.find((a) => normEntity.length >= 2 && a.startsWith(normEntity));
      if (aliasPrefix) {
        const closeness = Math.round((normEntity.length / aliasPrefix.length) * 220);
        recordCompanyCandidate(comp, MATCH_TIER.PREFIX, "ALIAS_PREFIX", 6000 + closeness);
        continue;
      }

      // Multi-word all-token prefix match on company identity (e.g. "hdfc bank" or "sona precision")
      if (queryTokens.length >= 2) {
        const identityWords = `${comp._normRegistered} ${comp._normDisplay} ${comp._normAliases.join(" ")}`
          .split(" ")
          .filter(Boolean);
        const allTokensStartWord = queryTokens.every((tok) =>
          identityWords.some((w) => w.startsWith(tok))
        );
        if (allTokensStartWord) {
          recordCompanyCandidate(comp, MATCH_TIER.PREFIX, "TOKEN_PREFIX", 5800);
        }
      }
    }
  }

  // --- TIER 4: Themes, Subthemes & Business Activity / Plain-English Role Match ---
  const themeScores = new Map();
  const recordThemeScore = (theme, reason, score) => {
    if (!theme) return;
    if (blockedTerms.length > 0 && containsAnyBlockedTerm(`${theme.normName} ${theme.searchBlob}`, blockedTerms)) {
      return;
    }
    const existing = themeScores.get(theme.themeId);
    if (!existing || score > existing.score) {
      themeScores.set(theme.themeId, { theme, reason, score });
    }
  };

  // Match themes via concept rules + activity routing rules
  const activeRouteRules = [
    ...(conceptRule ? [{ rule: conceptRule, exactTrigger: true }] : []),
    ...activityRuleHits,
  ];

  for (const { rule, exactTrigger } of activeRouteRules) {
    for (const theme of index.themes) {
      const idIdx = rule.preferredThemeIds ? rule.preferredThemeIds.indexOf(theme.themeId) : -1;
      const slugIdx = rule.preferredThemeSlugs ? rule.preferredThemeSlugs.indexOf(theme.slug) : -1;
      if (idIdx >= 0 || slugIdx >= 0) {
        const rankOffset = idIdx >= 0 ? idIdx * 50 : slugIdx * 50;
        const base = exactTrigger ? 9200 : 8000;
        recordThemeScore(theme, "EXACT_ACTIVITY_ROUTE", base - rankOffset);
        continue;
      }
      const kwHit = (rule.themeKeywords || []).some((kw) => {
        const nkw = normalizeSearchText(kw);
        if (!nkw) return false;
        if (nkw.length <= 3) {
          return theme.normName.split(" ").includes(nkw) || theme.normSynonyms.includes(nkw);
        }
        return (
          theme.normName.includes(nkw) ||
          theme.normSlug.includes(nkw) ||
          theme.normSynonyms.some((s) => s.includes(nkw) || nkw.includes(s)) ||
          theme.searchBlob.includes(nkw)
        );
      });
      if (kwHit) {
        recordThemeScore(theme, "ACTIVITY_SYNONYM_THEME", exactTrigger ? 7400 : 6600);
      }
    }
  }

  // Direct lexical theme matching
  const hasTier1ExactCompany = [...companyBest.values()].some(
    (entry) => entry.tier === MATCH_TIER.EXACT_IDENTITY
  );
  const hasExplicitActivityRule = activeRouteRules.length > 0;

  for (const theme of index.themes) {
    if (theme.normName === normFull || theme.normShortName === normFull || theme.normSlug === normFull) {
      recordThemeScore(theme, "EXACT_THEME_NAME", 9100);
      continue;
    }
    if (theme.normSynonyms.includes(normFull)) {
      recordThemeScore(theme, "EXACT_THEME_SYNONYM", 8900);
      continue;
    }
    if (
      normFull.length >= 4 &&
      (theme.normName.startsWith(normFull) || theme.normShortName.startsWith(normFull))
    ) {
      recordThemeScore(theme, "THEME_PREFIX", 7600);
      continue;
    }
    // Avoid incidental English-word theme body hits (e.g. "reducing reliance on...")
    // polluting an exact Tier-1 company symbol search unless an activity rule fired.
    if (queryTokens.length > 0 && (!hasTier1ExactCompany || hasExplicitActivityRule)) {
      const allInBlob = queryTokens.every((tok) => tokenMatchesWordStart(theme.searchBlob, tok));
      if (allInBlob) {
        recordThemeScore(theme, "THEME_KEYWORD_MATCH", 6200);
      }
    }
  }

  // Expand subthemes for matched parent themes (e.g., Urbanisation -> 12 navigable subthemes)
  const subthemeHits = [];
  const topMatchedThemeIds = [...themeScores.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.theme.themeId);

  for (const parentId of topMatchedThemeIds) {
    const parent = index.themeById.get(parentId);
    if (!parent) continue;
    for (const subId of parent.subthemeIds) {
      const sub = index.themeById.get(subId);
      if (sub && !subthemeHits.some((s) => s.themeId === sub.themeId)) {
        subthemeHits.push(serializeThemeHit(sub, "PARENT_SUBTHEME", 7000, true));
      }
    }
    // Also check children declaring parentThemeId === parentId
    for (const th of index.themes) {
      if (th.parentThemeId === parentId && !subthemeHits.some((s) => s.themeId === th.themeId)) {
        subthemeHits.push(serializeThemeHit(th, "PARENT_SUBTHEME", 7000, true));
      }
    }
  }

  // Link companies belonging to matched themes + subthemes OR matching activity keywords
  const matchedThemeIdSet = new Set([
    ...themeScores.keys(),
    ...subthemeHits.map((s) => s.themeId),
  ]);

  for (const comp of index.companies) {
    if (comp.membershipStatus !== "ACTIVE") continue;

    // 4a. Member of a matched theme — pick the HIGHEST-scoring matched theme
    // (plus small materiality preference so pure-play primary operators rank ahead of minor links)
    let bestMemberEntry = null;
    let bestMemberScore = -1;
    for (const m of comp.activeMemberships) {
      if (!matchedThemeIdSet.has(m.themeId)) continue;
      const tScore = themeScores.get(m.themeId)?.score ?? 6500;
      const mat = m.classification?.financialMateriality;
      const matBonus =
        mat === "PRIMARY" ? 40 : mat === "MEANINGFUL" ? 20 : mat === "MINOR" ? 5 : 0;
      const candidateScore = 3500 + Math.round(tScore / 2) + matBonus;
      if (candidateScore > bestMemberScore) {
        bestMemberScore = candidateScore;
        bestMemberEntry = m;
      }
    }
    if (bestMemberEntry) {
      recordCompanyCandidate(
        comp,
        MATCH_TIER.ACTIVITY_OR_THEME,
        "THEME_MEMBER_MATCH",
        bestMemberScore,
        bestMemberEntry.economicRole || bestMemberEntry.roleSummary
      );
    }

    // 4b. Activity rule company keyword match (e.g. businessEssence / filings / roles)
    if (activeRouteRules.length > 0 && !companyBest.has(comp.companyId)) {
      for (const { rule } of activeRouteRules) {
        const hitKw = (rule.companyKeywords || []).find((kw) => {
          const nkw = normalizeSearchText(kw);
          if (!nkw) return false;
          return phraseMatchesBoundary(comp._activityBlob, nkw);
        });
        if (hitKw) {
          recordCompanyCandidate(comp, MATCH_TIER.ACTIVITY_OR_THEME, "ACTIVITY_PHRASE_MATCH", 3200);
          break;
        }
      }
    }

    // 4c. Direct lexical token match on business essence / roles / filings
    if (queryTokens.length > 0 && !companyBest.has(comp.companyId) && !hasTier1ExactCompany) {
      const allInActivity = queryTokens.every((tok) =>
        tokenMatchesWordStart(comp._activityBlob, tok)
      );
      if (allInActivity) {
        recordCompanyCandidate(comp, MATCH_TIER.ACTIVITY_OR_THEME, "BUSINESS_ACTIVITY_MATCH", 2800);
      }
    }
  }

  // Collect archival exit notices (e.g. ABB + Robotics)
  const archivalNotices = [];
  for (const comp of index.companies) {
    if (comp.exitedMemberships.length === 0) continue;
    const mentionsCompany =
      comp._normSymbol === symbolToken.toLowerCase() ||
      normFull.includes(comp._normSymbol) ||
      (comp._normDisplay.length >= 3 && normFull.includes(comp._normDisplay.split(" ")[0]));
    if (!mentionsCompany) continue;

    for (const ex of comp.exitedMemberships) {
      const mentionsTheme =
        matchedThemeIdSet.has(ex.themeId) ||
        (filters.themeIds || []).includes(ex.themeId) ||
        normFull.includes(normalizeSearchText(ex.shortName)) ||
        normFull.includes("exit") ||
        normFull.includes("divest") ||
        normFull.includes("demerg");
      if (mentionsTheme) {
        archivalNotices.push({
          companyId: comp.companyId,
          nseSymbol: comp.nseSymbol,
          displayName: comp.displayName,
          themeId: ex.themeId,
          themeName: ex.themeName,
          exitEffectiveDate: ex.exitEffectiveDate,
          archiveBadge: ex.archiveBadge,
          contextThesis: ex.contextThesis,
        });
      }
    }
  }

  // Sort company candidates deterministically: Tier ASC -> Score DESC -> Active Research first -> Symbol ASC
  const sortedRawCompanies = [...companyBest.values()].sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    if (a.score !== b.score) return b.score - a.score;
    const aActive = a.company.researchStatus === "ACTIVE" ? 0 : 1;
    const bActive = b.company.researchStatus === "ACTIVE" ? 0 : 1;
    if (aActive !== bActive) return aActive - bActive;
    return a.company.nseSymbol.localeCompare(b.company.nseSymbol);
  });

  // Apply active filters & capture FILTERED_OUT escape matches
  const visibleCompanies = [];
  const filteredOutCompanies = [];

  for (const entry of sortedRawCompanies) {
    const serialized = serializeCompanyHit(
      entry.company,
      entry.tier,
      entry.reason,
      entry.score,
      entry.matchedRole
    );
    if (companyMatchesFilters(entry.company, filters, index)) {
      if (visibleCompanies.length < maxCompanies) {
        visibleCompanies.push(serialized);
      }
    } else if (entry.tier <= MATCH_TIER.PREFIX) {
      // Only surface strong identity/prefix matches as FILTERED_OUT escape candidates
      filteredOutCompanies.push(serialized);
    }
  }

  // Sort theme results
  const sortedThemes = [...themeScores.values()]
    .sort((a, b) => b.score - a.score || a.theme.name.localeCompare(b.theme.name))
    .slice(0, maxThemes)
    .map((x) => serializeThemeHit(x.theme, x.reason, x.score, false));

  // If a single strong company matched at Tier 1-2, also attach its active themes cleanly
  const topCompany = visibleCompanies[0] || null;
  const topTheme = sortedThemes[0] || null;

  // Determine whether results should lead with COMPANY or THEME
  let leadResultKind = "NONE";
  if (topCompany && topCompany.matchTier <= MATCH_TIER.PREFIX) {
    leadResultKind = "COMPANY";
  } else if (
    (activeRouteRules.length > 0 && activeRouteRules[0].rule.leadKind === "THEME") ||
    (topTheme && (!topCompany || topTheme.score >= 6200))
  ) {
    leadResultKind = "THEME";
  } else if (topCompany) {
    leadResultKind = "COMPANY";
  } else if (topTheme) {
    leadResultKind = "THEME";
  }

  // --- Check FILTERED_OUT outcome (exact/prefix company matched, hidden by filters) ---
  if (visibleCompanies.length === 0 && filteredOutCompanies.length > 0) {
    const primaryHidden = filteredOutCompanies[0];
    return {
      status: SEARCH_STATUS.FILTERED_OUT,
      query: trimmed,
      normalizedQuery: normFull,
      leadResultKind: "COMPANY",
      companies: [],
      themes: sortedThemes,
      subthemes: subthemeHits,
      filteredOutCompanies: filteredOutCompanies.slice(0, 5),
      outsideIndexMatches: [],
      archivalNotices,
      suggestions: [],
      disambiguationNote: conceptRule?.disambiguationNote ?? null,
      escapeAction: {
        label: `Show ${primaryHidden.displayName} (${primaryHidden.nseSymbol}) outside active filters`,
        clearFilters: true,
        matchedCompanyIds: filteredOutCompanies.slice(0, 5).map((c) => c.companyId),
      },
      effectiveDate: index.effectiveDate,
      message: `${primaryHidden.displayName} (${primaryHidden.nseSymbol}) is in the NIFTY 500, but hidden by your active filters.`,
    };
  }

  // --- Check active MATCHES or PENDING_RESEARCH outcome ---
  if (visibleCompanies.length > 0 || sortedThemes.length > 0) {
    const isPendingSingleCompany =
      leadResultKind === "COMPANY" &&
      topCompany &&
      topCompany.matchTier <= MATCH_TIER.PREFIX &&
      topCompany.researchStatus === "PENDING_RESEARCH" &&
      sortedThemes.length === 0;

    return {
      status: isPendingSingleCompany ? SEARCH_STATUS.PENDING_RESEARCH : SEARCH_STATUS.MATCHES,
      query: trimmed,
      normalizedQuery: normFull,
      leadResultKind,
      companies: visibleCompanies,
      themes: sortedThemes,
      subthemes: subthemeHits,
      filteredOutCompanies: filteredOutCompanies.slice(0, 5),
      outsideIndexMatches: [],
      archivalNotices,
      suggestions: [],
      disambiguationNote: conceptRule?.disambiguationNote ?? null,
      escapeAction:
        filteredOutCompanies.length > 0
          ? {
              label: `Also show ${filteredOutCompanies[0].displayName} outside active filters`,
              clearFilters: true,
              matchedCompanyIds: filteredOutCompanies.slice(0, 5).map((c) => c.companyId),
            }
          : null,
      effectiveDate: index.effectiveDate,
      message: isPendingSingleCompany
        ? `${topCompany.displayName} (${topCompany.nseSymbol}) is an active NIFTY 500 constituent (research in progress).`
        : null,
    };
  }

  // --- Check OUTSIDE_INDEX (independently verified non-NIFTY-500 companies & former constituents) ---
  const outsideMatches = [];
  const addOutside = (entry) => {
    if (!entry) return;
    if (!outsideMatches.some((x) => x.nseSymbol === entry.nseSymbol)) {
      outsideMatches.push(entry);
    }
  };
  if (index.outsideBySymbol.has(symbolToken)) {
    addOutside(index.outsideBySymbol.get(symbolToken));
  }
  if (ISIN_RE.test(symbolToken) && index.outsideByIsin.has(symbolToken)) {
    addOutside(index.outsideByIsin.get(symbolToken));
  }
  if (index.outsideByName.has(normEntity)) {
    addOutside(index.outsideByName.get(normEntity));
  }
  if (index.outsideByName.has(normFull)) {
    addOutside(index.outsideByName.get(normFull));
  }

  if (outsideMatches.length > 0) {
    const first = outsideMatches[0];
    return {
      status: SEARCH_STATUS.OUTSIDE_INDEX,
      query: trimmed,
      normalizedQuery: normFull,
      leadResultKind: "NONE",
      companies: [],
      themes: [],
      subthemes: [],
      filteredOutCompanies: [],
      outsideIndexMatches: outsideMatches,
      archivalNotices,
      suggestions: [],
      disambiguationNote: conceptRule?.disambiguationNote ?? null,
      escapeAction: null,
      effectiveDate: index.effectiveDate,
      message: `${first.displayName} (${first.nseSymbol}) is outside the current NIFTY 500 as of ${formatReadableDate(index.effectiveDate)}.`,
    };
  }

  // --- TIER 5: Conservative Typo Suggestions (NEVER silently substitute another company!) ---
  const suggestions = [];
  if (!conceptRule && normEntity.length >= 4) {
    const maxDist = normEntity.length >= 7 ? 2 : 1;
    const scoredSuggestions = [];

    for (const comp of index.companies) {
      if (comp.membershipStatus !== "ACTIVE") continue;
      const candidates = [
        { label: comp.nseSymbol, norm: comp._normSymbol },
        { label: comp.displayName, norm: comp._normDisplay },
        ...comp._normAliases.map((a) => ({ label: comp.displayName, norm: a })),
      ];

      let bestDist = Infinity;
      for (const cand of candidates) {
        if (!cand.norm || cand.norm.length < 4) continue;
        if (isDisjointConceptCollision(normEntity, cand.norm)) continue;
        // Require matching first character for 4-5 char strings to stay conservative
        if (normEntity.length <= 5 && cand.norm[0] !== normEntity[0]) continue;
        const dist = damerauLevenshtein(normEntity, cand.norm);
        if (dist > 0 && dist <= maxDist && dist < bestDist) {
          bestDist = dist;
        }
      }

      if (bestDist <= maxDist) {
        scoredSuggestions.push({
          kind: "COMPANY",
          companyId: comp.companyId,
          nseSymbol: comp.nseSymbol,
          displayName: comp.displayName,
          distance: bestDist,
          matchTier: MATCH_TIER.TYPO_SUGGESTION,
        });
      }
    }

    for (const theme of index.themes) {
      if (isDisjointConceptCollision(normEntity, theme.normName)) continue;
      if (theme.normName.length < 4) continue;
      const dist = damerauLevenshtein(normEntity, theme.normName);
      if (dist > 0 && dist <= maxDist) {
        scoredSuggestions.push({
          kind: "THEME",
          themeId: theme.themeId,
          displayName: theme.name,
          distance: dist,
          matchTier: MATCH_TIER.TYPO_SUGGESTION,
        });
      }
    }

    scoredSuggestions.sort(
      (a, b) => a.distance - b.distance || a.displayName.localeCompare(b.displayName)
    );
    suggestions.push(...scoredSuggestions.slice(0, maxSuggestions));
  }

  return {
    status: SEARCH_STATUS.NO_MATCH,
    query: trimmed,
    normalizedQuery: normFull,
    leadResultKind: "NONE",
    companies: [],
    themes: [],
    subthemes: [],
    filteredOutCompanies: [],
    outsideIndexMatches: [],
    archivalNotices,
    suggestions,
    disambiguationNote: conceptRule?.disambiguationNote ?? null,
    escapeAction: null,
    effectiveDate: index.effectiveDate,
    message:
      conceptRule
        ? `No current NIFTY 500 issuer or theme matches "${trimmed}". ${conceptRule.disambiguationNote}`
        : `No match in this index (NIFTY 500 as of ${formatReadableDate(index.effectiveDate)}).`,
  };
}

// ---------------------------------------------------------------------------
// 5. Roster Lifecycle & Corporate-Action Change Handlers (Part II §2.6 / §11)
// ---------------------------------------------------------------------------

/**
 * Pure deterministic roster transition engine for simulating & processing:
 * - ENTRY: adds new constituent immediately as searchable (`ACTIVE`, `PENDING_RESEARCH` until themed)
 * - EXIT: retains dated history as `FORMER` (`exitReason: "LEFT_INDEX"`, distinct from business sale)
 * - RENAME: preserves stable `companyId`, rotates old name/symbol into historical identifiers
 * - DEMERGER: preserves parent `companyId`, adds demerged child with distinct `companyId` and shared pre-demerger historical symbol
 */
export function applyRosterChangeEvent(roster, event) {
  if (!roster || !Array.isArray(roster.issuers)) {
    throw new Error("Invalid roster passed to applyRosterChangeEvent");
  }
  const nextIssuers = roster.issuers.map((i) => ({
    ...i,
    aliases: [...(i.aliases || [])],
    historicalNames: [...(i.historicalNames || [])],
    historicalSymbols: [...(i.historicalSymbols || [])],
    historicalIsins: [...(i.historicalIsins || [])],
  }));

  const effectiveDate = event.effectiveDate || roster.effectiveDate;

  if (event.type === "ENTRY") {
    const isin = String(event.isin).toUpperCase();
    const nseSymbol = String(event.nseSymbol).toUpperCase();
    const companyId = event.companyId || `co_${isin}`;
    if (!nextIssuers.some((i) => i.companyId === companyId || i.nseSymbol === nseSymbol)) {
      nextIssuers.push({
        companyId,
        nseSymbol,
        isin,
        series: event.series || "EQ",
        registeredName: event.registeredName,
        displayName: event.displayName || stripCorporateSuffixes(event.registeredName),
        nseIndustry: event.nseIndustry || "Unclassified",
        membershipStatus: "ACTIVE",
        effectiveFrom: effectiveDate,
        snapshotDate: effectiveDate,
        aliases: [...(event.aliases || [])],
        historicalNames: [],
        historicalSymbols: [],
        historicalIsins: [],
        corporateActionNotes: event.note || `Added to NIFTY 500 effective ${effectiveDate}.`,
      });
    }
  } else if (event.type === "EXIT") {
    const target = nextIssuers.find(
      (i) => i.companyId === event.companyId || i.nseSymbol === String(event.nseSymbol || "").toUpperCase()
    );
    if (target) {
      target.membershipStatus = "FORMER";
      target.exitEffectiveDate = effectiveDate;
      target.exitReason = event.exitReason || "LEFT_INDEX";
      target.corporateActionNotes =
        event.note || `Removed from NIFTY 500 effective ${effectiveDate} (index exit, distinct from business divestiture).`;
    }
  } else if (event.type === "RENAME") {
    const target = nextIssuers.find(
      (i) => i.companyId === event.companyId || i.nseSymbol === String(event.oldSymbol || "").toUpperCase()
    );
    if (target) {
      if (event.newSymbol && event.newSymbol.toUpperCase() !== target.nseSymbol) {
        target.historicalSymbols = Array.from(new Set([...target.historicalSymbols, target.nseSymbol]));
        target.nseSymbol = event.newSymbol.toUpperCase();
      }
      if (event.newRegisteredName && event.newRegisteredName !== target.registeredName) {
        target.historicalNames = Array.from(new Set([...target.historicalNames, target.registeredName]));
        target.registeredName = event.newRegisteredName;
      }
      if (event.newDisplayName) {
        target.displayName = event.newDisplayName;
      }
      target.corporateActionNotes =
        event.note || `Renamed effective ${effectiveDate}; stable companyId ${target.companyId} preserved.`;
    }
  } else if (event.type === "DEMERGER") {
    const parent = nextIssuers.find(
      (i) => i.companyId === event.parentCompanyId || i.nseSymbol === String(event.parentSymbol || "").toUpperCase()
    );
    const childIsin = String(event.childIsin).toUpperCase();
    const childSymbol = String(event.childSymbol).toUpperCase();
    const childCompanyId = event.childCompanyId || `co_${childIsin}`;
    const preDemergerSymbol = parent?.nseSymbol || String(event.parentSymbol || "").toUpperCase();

    if (parent && event.newParentSymbol && event.newParentSymbol.toUpperCase() !== parent.nseSymbol) {
      parent.historicalSymbols = Array.from(new Set([...parent.historicalSymbols, parent.nseSymbol]));
      parent.nseSymbol = event.newParentSymbol.toUpperCase();
    }
    if (parent && event.newParentDisplayName) {
      parent.historicalNames = Array.from(new Set([...parent.historicalNames, parent.registeredName]));
      parent.displayName = event.newParentDisplayName;
    }

    if (!nextIssuers.some((i) => i.companyId === childCompanyId)) {
      nextIssuers.push({
        companyId: childCompanyId,
        nseSymbol: childSymbol,
        isin: childIsin,
        series: event.childSeries || "EQ",
        registeredName: event.childRegisteredName,
        displayName: event.childDisplayName || stripCorporateSuffixes(event.childRegisteredName),
        nseIndustry: event.childIndustry || parent?.nseIndustry || "Unclassified",
        membershipStatus: "ACTIVE",
        effectiveFrom: effectiveDate,
        snapshotDate: effectiveDate,
        aliases: [...(event.childAliases || [])],
        historicalNames: parent ? [`${parent.displayName} (Pre-Demerger)`] : [],
        historicalSymbols: preDemergerSymbol ? [preDemergerSymbol] : [],
        historicalIsins: [],
        corporateActionNotes:
          event.note || `Demerged from ${preDemergerSymbol} effective ${effectiveDate}.`,
      });
    }
  } else {
    throw new Error(`Unsupported roster change event type: ${event?.type}`);
  }

  return {
    ...roster,
    effectiveDate,
    issuers: nextIssuers,
  };
}

/**
 * Publication-lag guard (Part II §2.6):
 * An older-period annual report published AFTER a business divestiture effective date
 * MUST NOT reinstate a sold business line, and index departure ("LEFT_INDEX") is kept
 * strictly distinct from business sale ("SOLD_BUSINESS").
 */
export function evaluateStaleFilingAgainstSale(businessLink, incomingFiling) {
  if (!businessLink || !incomingFiling) {
    return { reinstateActive: false, reason: "MISSING_INPUT" };
  }
  if (businessLink.status !== "EXITED_DIVESTED") {
    return { reinstateActive: true, reason: "NO_PRIOR_SALE" };
  }
  const saleDate = String(businessLink.exitEffectiveDate || "");
  const periodEnd = String(incomingFiling.fiscalPeriodEndDate || "");
  const publishDate = String(incomingFiling.publishDate || "");

  if (saleDate && periodEnd && periodEnd < saleDate) {
    return {
      reinstateActive: false,
      blockedAsStaleHistorical: true,
      reason: `Blocked stale pre-divestiture filing (fiscal period ended ${periodEnd} before sale effective date ${saleDate}, even though published ${publishDate}).`,
    };
  }
  if (saleDate && periodEnd && periodEnd >= saleDate && incomingFiling.confirmsNewBusinessReEntry === true) {
    return {
      reinstateActive: true,
      blockedAsStaleHistorical: false,
      reason: `Post-divestiture filing (period ended ${periodEnd} >= ${saleDate}) explicitly confirms re-entry.`,
    };
  }
  return {
    reinstateActive: false,
    blockedAsStaleHistorical: false,
    reason: "Sale remains effective unless a post-sale filing explicitly confirms re-entry.",
  };
}
