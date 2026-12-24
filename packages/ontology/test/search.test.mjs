import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { lintObjectNeutrality } from "../../contracts/src/index.mjs";
import {
  LAUNCH_DATASET,
  NIFTY500_ATLAS,
  NIFTY500_ROSTER,
  createDefaultSearchIndex,
  getRosterIssuerById,
  getRosterIssuerByIsin,
  getRosterIssuerBySymbol,
} from "../src/index.mjs";
import {
  MATCH_TIER,
  SEARCH_STATUS,
  applyRosterChangeEvent,
  createSearchIndex,
  evaluateStaleFilingAgainstSale,
  searchLattice,
} from "../src/search.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../data");
const RAW_CSV_PATH = path.join(DATA_DIR, "nifty500-2026-12-23.csv");
const THEME_CATALOGUE_PATH = path.join(DATA_DIR, "theme-catalogue.json");

/**
 * Representative business-theme fixture covering Part II §1 and Part III worked
 * examples (Urbanisation + 12 subthemes, Financial Themes A, Cupid Sexual &
 * Reproductive Health + Diagnostic Test Kits, Robotics/EV/Railways) so activity
 * routing and concept disambiguation are tested end-to-end against the real
 * production search module regardless of whether theme-catalogue.json is present yet.
 */
function buildRichThemeFixtures() {
  const baseLaunchCards = LAUNCH_DATASET.themeCards.map((card) => ({
    ...card,
    themeKind:
      card.themeId === "thm_falling_crude_oil" || card.themeId === "thm_disruption_ai_ev_digital"
        ? "MACRO_SCENARIO"
        : card.themeId === "thm_negative_wc_pricing_power"
          ? "FINANCIAL_CHARACTERISTIC"
          : "BUSINESS_ACTIVITY",
    status: "LIVE",
  }));

  const extraThemes = [
    {
      themeId: "thm_urbanisation",
      slug: "urbanisation",
      name: "Urbanisation",
      shortName: "Urbanisation",
      familyId: "fam_growing_cities",
      themeKind: "BUSINESS_ACTIVITY",
      status: "LIVE",
      question: "What has to be built, financed and maintained when a city grows?",
      oneLineThesis:
        "Follow a new neighbourhood from its first home loan to the water, power and transport it needs.",
      searchSynonyms: ["urbanization", "growing cities", "city infrastructure", "urban development"],
      subthemeIds: [
        "thm_home_loans",
        "thm_housing_development",
        "thm_water_wastewater",
        "thm_metro_urban_rail",
        "thm_rental_offices_retail",
      ],
      activeMembers: [
        {
          nseSymbol: "DLF",
          isin: "INE271C01023",
          companyName: "DLF Ltd.",
          economicRole: "Residential housing developer and commercial office landlord",
          roleSummary: "Residential developer and leased commercial offices",
          contextThesis: "Develops urban residential projects and operates leased office parks.",
          citations: [],
        },
        {
          nseSymbol: "ASTRAL",
          isin: "INE006I01046",
          companyName: "Astral Ltd.",
          economicRole: "Plumbing pipes and drainage fittings for urban apartments",
          roleSummary: "Urban plumbing pipes and fittings",
          contextThesis: "Supplies CPVC and PVC plumbing systems used in urban residential towers.",
          citations: [],
        },
      ],
      exitedOrDivested: [],
    },
    {
      themeId: "thm_home_loans",
      slug: "home-loans",
      name: "Home Loans",
      shortName: "Home Loans",
      familyId: "fam_growing_cities",
      parentThemeId: "thm_urbanisation",
      themeKind: "BUSINESS_ACTIVITY",
      status: "LIVE",
      oneLineThesis: "Long-term individual mortgages financing urban and semi-urban home purchases.",
      searchSynonyms: ["housing finance", "mortgages", "mortgage"],
      activeMembers: [
        {
          nseSymbol: "LICHSGFIN",
          isin: "INE115A01026",
          companyName: "LIC Housing Finance Ltd.",
          economicRole: "Retail individual housing finance lender",
          roleSummary: "Individual residential mortgages",
          contextThesis: "Provides long-tenor individual home loans funded via market borrowings.",
          citations: [],
        },
        {
          nseSymbol: "HDFCBANK",
          isin: "INE040A01034",
          companyName: "HDFC Bank Ltd.",
          economicRole: "Deposit-funded private universal bank and retail mortgage lender",
          roleSummary: "Deposits, everyday banking and retail mortgages",
          contextThesis: "India's largest private retail bank with an individual home loan portfolio.",
          citations: [],
        },
      ],
      exitedOrDivested: [],
    },
    {
      themeId: "thm_housing_development",
      slug: "housing-development",
      name: "Housing Development",
      shortName: "Housing Development",
      familyId: "fam_growing_cities",
      parentThemeId: "thm_urbanisation",
      themeKind: "BUSINESS_ACTIVITY",
      status: "LIVE",
      oneLineThesis: "Urban residential developers constructing and handing over apartments.",
      activeMembers: [
        {
          nseSymbol: "GODREJPROP",
          isin: "INE484J01027",
          companyName: "Godrej Properties Ltd.",
          economicRole: "Urban residential real estate developer",
          roleSummary: "Residential housing development",
          contextThesis: "Develops residential apartments across major Indian metro regions.",
          citations: [],
        },
      ],
      exitedOrDivested: [],
    },
    {
      themeId: "thm_water_wastewater",
      slug: "water-and-wastewater",
      name: "Water & Wastewater",
      shortName: "Water & Wastewater",
      familyId: "fam_growing_cities",
      parentThemeId: "thm_urbanisation",
      themeKind: "BUSINESS_ACTIVITY",
      status: "LIVE",
      oneLineThesis: "Municipal and industrial water treatment, sewage reuse, and desalination systems.",
      searchSynonyms: ["wastewater", "sewage treatment", "water reuse", "desalination"],
      activeMembers: [
        {
          nseSymbol: "THERMAX",
          isin: "INE152A01029",
          companyName: "Thermax Ltd.",
          economicRole: "Water, wastewater recycling and industrial zero-liquid-discharge plants",
          roleSummary: "Water and wastewater treatment systems",
          contextThesis: "Engineers industrial and utility water recycling and effluent treatment plants.",
          citations: [],
        },
      ],
      exitedOrDivested: [],
    },
    {
      themeId: "thm_metro_urban_rail",
      slug: "metro-and-urban-rail",
      name: "Metro & Urban Rail",
      shortName: "Metro & Urban Rail",
      familyId: "fam_growing_cities",
      parentThemeId: "thm_urbanisation",
      themeKind: "BUSINESS_ACTIVITY",
      status: "LIVE",
      oneLineThesis: "Urban metro civil engineering, signalling, coaches, and braking systems.",
      searchSynonyms: ["metro rail", "urban rail", "railway brakes", "train brakes"],
      activeMembers: [
        {
          nseSymbol: "LT",
          isin: "INE018A01030",
          companyName: "Larsen & Toubro Ltd.",
          economicRole: "Metro rail EPC, viaducts, stations, and urban infrastructure engineering",
          roleSummary: "Metro rail EPC and urban infrastructure",
          contextThesis: "Executes urban metro rail corridors and municipal engineering contracts.",
          citations: [],
        },
        {
          nseSymbol: "TITAGARH",
          isin: "INE615H01020",
          companyName: "Titagarh Rail Systems Ltd.",
          economicRole: "Metro coaches, propulsion, and freight wagons",
          roleSummary: "Metro rolling stock and wagons",
          contextThesis: "Manufactures aluminium and stainless-steel metro trainsets for Indian cities.",
          citations: [],
        },
      ],
      exitedOrDivested: [],
    },
    {
      themeId: "thm_rental_offices_retail",
      slug: "rental-offices-and-retail-space",
      name: "Rental Offices & Retail Space",
      shortName: "Rental Offices & Retail",
      familyId: "fam_growing_cities",
      parentThemeId: "thm_urbanisation",
      themeKind: "BUSINESS_ACTIVITY",
      status: "LIVE",
      oneLineThesis: "Office REITs and urban retail mall landlords earning recurring lease rentals.",
      searchSynonyms: ["office reit", "commercial offices", "reit"],
      activeMembers: [
        {
          nseSymbol: "EMBASSY",
          isin: "INE041025011",
          companyName: "EMBASSY OFFICE PARKS REIT",
          economicRole: "Grade-A commercial office park REIT earning recurring lease rentals",
          roleSummary: "Commercial office park REIT",
          contextThesis: "Operates leased Grade-A business parks across Bengaluru, Mumbai, Pune and NCR.",
          citations: [],
        },
      ],
      exitedOrDivested: [],
    },
    {
      themeId: "thm_sexual_reproductive_health",
      slug: "sexual-and-reproductive-health",
      name: "Sexual & Reproductive Health",
      shortName: "Sexual & Reproductive Health",
      familyId: "fam_reproductive_health",
      themeKind: "BUSINESS_ACTIVITY",
      status: "LIVE",
      oneLineThesis: "Manufacturers of male and female contraceptives and personal lubricants.",
      searchSynonyms: ["contraception", "contraceptives", "condoms", "sexual wellness"],
      activeMembers: [
        {
          nseSymbol: "CUPID",
          isin: "INE509F01029",
          companyName: "Cupid Ltd.",
          economicRole: "Makes male and female contraceptives, lubricants, and diagnostic test kits",
          roleSummary: "Contraceptives and lubricants manufacturer",
          contextThesis:
            "Manufactures male and female condoms and water-based lubricants for institutional tenders and retail.",
          citations: [],
        },
      ],
      exitedOrDivested: [],
    },
    {
      themeId: "thm_diagnostic_test_kits",
      slug: "diagnostic-test-kits",
      name: "Diagnostic Test Kits",
      shortName: "Diagnostic Test Kits",
      familyId: "fam_ageing_health",
      themeKind: "BUSINESS_ACTIVITY",
      status: "LIVE",
      oneLineThesis: "Manufacturers of in vitro diagnostic (IVD) rapid test kits and reagents.",
      searchSynonyms: ["ivd", "in vitro diagnostics", "diagnostic kits", "rapid test kits"],
      activeMembers: [
        {
          nseSymbol: "CUPID",
          isin: "INE509F01029",
          companyName: "Cupid Ltd.",
          economicRole: "Manufactures IVD rapid diagnostic test kits (not a pathology lab chain)",
          roleSummary: "In vitro diagnostic (IVD) test kit manufacturer",
          contextThesis: "Produces IVD rapid test kits under medical device compliance.",
          citations: [],
        },
      ],
      exitedOrDivested: [],
    },
    {
      themeId: "thm_diagnostic_labs",
      slug: "diagnostic-labs",
      name: "Diagnostic Laboratories",
      shortName: "Diagnostic Labs",
      familyId: "fam_ageing_health",
      themeKind: "BUSINESS_ACTIVITY",
      status: "LIVE",
      oneLineThesis: "Pathology and radiology laboratory networks performing patient tests.",
      searchSynonyms: ["pathology", "diagnostics", "diagnostic lab"],
      activeMembers: [
        {
          nseSymbol: "LALPATHLAB",
          isin: "INE600L01024",
          companyName: "Dr. Lal Path Labs Ltd.",
          economicRole: "Diagnostic pathology laboratory and sample collection network",
          roleSummary: "Pathology laboratory operator",
          contextThesis: "Operates patient pathology labs and collection centres across India.",
          citations: [],
        },
      ],
      exitedOrDivested: [],
    },
    {
      themeId: "thm_sip_economy",
      slug: "the-sip-economy",
      name: "The SIP Economy",
      shortName: "The SIP Economy",
      familyId: "fam_financial_system",
      themeKind: "BUSINESS_ACTIVITY",
      status: "LIVE",
      oneLineThesis: "Asset managers earning management fees on recurring household mutual fund flows.",
      searchSynonyms: ["sip", "mutual funds", "asset management", "amc"],
      activeMembers: [
        {
          nseSymbol: "HDFCAMC",
          isin: "INE127D01025",
          companyName: "HDFC Asset Management Company Ltd.",
          economicRole: "Mutual fund asset manager earning recurring AUM fee yield",
          roleSummary: "Mutual fund asset management",
          contextThesis: "Manages equity, debt and liquid mutual fund schemes across India.",
          citations: [],
        },
        {
          nseSymbol: "NAM-INDIA",
          isin: "INE298J01013",
          companyName: "Nippon Life India Asset Management Ltd.",
          economicRole: "Mutual fund and ETF asset manager serving retail SIP investors",
          roleSummary: "Mutual fund and ETF asset manager",
          contextThesis: "Earns management fees on equity, debt and passive ETF AUM.",
          citations: [],
        },
      ],
      exitedOrDivested: [],
    },
    {
      themeId: "thm_fund_recordkeeping",
      slug: "fund-recordkeeping",
      name: "Fund Recordkeeping",
      shortName: "Fund Recordkeeping",
      familyId: "fam_financial_system",
      themeKind: "BUSINESS_ACTIVITY",
      status: "LIVE",
      oneLineThesis: "Registrar and transfer agents processing mutual fund SIPs, folios, and redemptions.",
      searchSynonyms: ["rta", "mutual fund registrar", "sip processing", "mutual funds"],
      activeMembers: [
        {
          nseSymbol: "CAMS",
          isin: "INE596I01020",
          companyName: "Computer Age Management Services Ltd.",
          economicRole: "Mutual fund registrar and transfer agent servicing AMC assets",
          roleSummary: "Mutual fund RTA infrastructure",
          contextThesis: "Processes purchases, SIPs, redemptions and investor statements for AMCs.",
          citations: [],
        },
      ],
      exitedOrDivested: [],
    },
    {
      themeId: "thm_demat_securities_records",
      slug: "demat-and-securities-records",
      name: "Demat & Securities Records",
      shortName: "Demat & Securities Records",
      familyId: "fam_financial_system",
      themeKind: "BUSINESS_ACTIVITY",
      status: "LIVE",
      oneLineThesis: "Central securities depositories recording share ownership and corporate actions.",
      searchSynonyms: ["demat", "depository", "demat account"],
      activeMembers: [
        {
          nseSymbol: "CDSL",
          isin: "INE736A01011",
          companyName: "Central Depository Services (India) Ltd.",
          economicRole: "Securities depository earning annual issuer fees and transaction charges",
          roleSummary: "Central securities depository",
          contextThesis: "Records dematerialised equity ownership and settles depository transfers.",
          citations: [],
        },
      ],
      exitedOrDivested: [],
    },
    {
      themeId: "thm_gold_backed_lending",
      slug: "gold-backed-lending",
      name: "Gold-Backed Lending",
      shortName: "Gold-Backed Lending",
      familyId: "fam_financial_system",
      themeKind: "BUSINESS_ACTIVITY",
      status: "LIVE",
      oneLineThesis: "Lenders extending household loans collateralised against gold jewellery.",
      searchSynonyms: ["gold loans", "gold loan", "jewellery loan"],
      activeMembers: [
        {
          nseSymbol: "MUTHOOTFIN",
          isin: "INE414G01012",
          companyName: "Muthoot Finance Ltd.",
          economicRole: "Specialist gold-collateralised NBFC lender",
          roleSummary: "Gold-backed household lending",
          contextThesis: "Extends short-duration retail loans secured by pledged gold ornaments.",
          citations: [],
        },
      ],
      exitedOrDivested: [],
    },
    {
      themeId: "thm_roads_highways",
      slug: "toll-roads",
      name: "Highways & Toll Roads",
      shortName: "Highways & Toll Roads",
      familyId: "fam_logistics_trade",
      themeKind: "BUSINESS_ACTIVITY",
      status: "LIVE",
      oneLineThesis: "Toll-road concessionaires and highway EPC builders operating intercity corridors.",
      searchSynonyms: ["toll roads", "highways", "expressways", "bot roads"],
      activeMembers: [
        {
          nseSymbol: "IRB",
          isin: "INE821I01022",
          companyName: "IRB Infrastructure Developers Ltd.",
          economicRole: "BOT/TOT highway toll concessionaire and road EPC builder",
          roleSummary: "Toll-road operator and highway builder",
          contextThesis: "Operates tolled highway concessions and builds NHAI road projects.",
          citations: [],
        },
      ],
      exitedOrDivested: [],
    },
  ];

  // If catalogue-architect has already produced theme-catalogue.json, include any extra themes too
  if (fs.existsSync(THEME_CATALOGUE_PATH)) {
    try {
      const cat = JSON.parse(fs.readFileSync(THEME_CATALOGUE_PATH, "utf8"));
      const existingIds = new Set([
        ...baseLaunchCards.map((c) => c.themeId),
        ...extraThemes.map((t) => t.themeId),
      ]);
      for (const th of cat.themes || []) {
        if (!existingIds.has(th.themeId)) {
          extraThemes.push({ ...th, activeMembers: th.activeMembers || [], exitedOrDivested: [] });
        }
      }
    } catch {
      // Ignore if file is mid-write
    }
  }

  return [...baseLaunchCards, ...extraThemes];
}

const RICH_INDEX = createSearchIndex({
  roster: NIFTY500_ROSTER,
  themes: buildRichThemeFixtures(),
  companies: LAUNCH_DATASET.companies,
  financialCharacteristicsCatalog: LAUNCH_DATASET.financialCharacteristicsCatalog,
});

const ROSTER_ONLY_INDEX = createSearchIndex({
  roster: NIFTY500_ROSTER,
  themes: [],
  companies: [],
});

describe("1. Immutable Official NIFTY 500 Roster Snapshot Verification", () => {
  it("matches the verbatim NSE CSV SHA-256 and contains exactly 500 unique active issuers (496 EQ, 3 RR, 1 BE)", () => {
    assert.equal(fs.existsSync(RAW_CSV_PATH), true, "Raw CSV snapshot must exist");
    const rawHash = crypto.createHash("sha256").update(fs.readFileSync(RAW_CSV_PATH)).digest("hex");
    assert.equal(
      rawHash,
      "6fe41733699da03e8d3eed44206d7376516b00b22001788fedd30fb2a350e9b1"
    );
    assert.equal(NIFTY500_ROSTER.contentSha256, rawHash);
    assert.equal(NIFTY500_ROSTER.effectiveDate, "2026-12-23");
    assert.equal(NIFTY500_ROSTER.issuers.length, 500);
    assert.equal(NIFTY500_ROSTER.counts.uniqueSymbols, 500);
    assert.equal(NIFTY500_ROSTER.counts.uniqueIsins, 500);
    assert.equal(NIFTY500_ROSTER.counts.bySeries.EQ, 496);
    assert.equal(NIFTY500_ROSTER.counts.bySeries.RR, 3);
    assert.equal(NIFTY500_ROSTER.counts.bySeries.BE, 1);

    // Zero duplicate companyIds, symbols, or ISINs
    const ids = new Set(NIFTY500_ROSTER.issuers.map((i) => i.companyId));
    const syms = new Set(NIFTY500_ROSTER.issuers.map((i) => i.nseSymbol));
    const isins = new Set(NIFTY500_ROSTER.issuers.map((i) => i.isin));
    assert.equal(ids.size, 500);
    assert.equal(syms.size, 500);
    assert.equal(isins.size, 500);

    // Verify BOSCHLTD updated ISIN + historical pre-split ISIN
    const bosch = getRosterIssuerBySymbol("BOSCHLTD");
    assert.equal(bosch.isin, "INE323A01034");
    assert.ok(bosch.historicalIsins.includes("INE323A01026"));

    // Verify CUPID, 3 RR REITs, and 1 BE security
    assert.equal(getRosterIssuerBySymbol("CUPID").isin, "INE509F01029");
    for (const reit of ["BAGMANE", "BIRET", "EMBASSY"]) {
      assert.equal(getRosterIssuerBySymbol(reit).series, "RR");
    }
    assert.equal(getRosterIssuerBySymbol("STLTECH").series, "BE");

    // Verify neutrality lexicon guard passes with 0 violations across all 500 issuers
    const lint = lintObjectNeutrality(NIFTY500_ROSTER, "nifty500-roster.json");
    assert.equal(lint.ok, true, `Lexicon violations: ${JSON.stringify(lint.violations)}`);
  });
});

describe("2. Exhaustive 1,500-Query Identity Matrix (ALL 500 Symbols + ALL 500 Names + ALL 500 ISINs)", () => {
  it("resolves ALL 500 exact symbols as #1 with exact stable companyId round-trip and zero duplicates", () => {
    let checked = 0;
    for (const issuer of NIFTY500_ROSTER.issuers) {
      const res = searchLattice(RICH_INDEX, issuer.nseSymbol);
      assert.ok(
        res.status === SEARCH_STATUS.MATCHES || res.status === SEARCH_STATUS.PENDING_RESEARCH,
        `Symbol ${issuer.nseSymbol} returned unexpected status ${res.status}`
      );
      assert.ok(res.companies.length >= 1, `Symbol ${issuer.nseSymbol} returned zero companies`);
      assert.equal(
        res.companies[0].companyId,
        issuer.companyId,
        `Symbol ${issuer.nseSymbol} ranked ${res.companies[0].nseSymbol} ahead of ${issuer.nseSymbol}`
      );
      assert.equal(res.companies[0].nseSymbol, issuer.nseSymbol);
      assert.equal(res.companies[0].isin, issuer.isin);
      assert.equal(res.companies[0].matchTier, MATCH_TIER.EXACT_IDENTITY);

      // Stable-ID round trip
      assert.equal(getRosterIssuerById(res.companies[0].companyId).isin, issuer.isin);

      // Zero duplicate issuers in results
      const resultIds = new Set(res.companies.map((c) => c.companyId));
      assert.equal(resultIds.size, res.companies.length, `Duplicate issuer returned for ${issuer.nseSymbol}`);
      checked += 1;
    }
    assert.equal(checked, 500);
  });

  it("resolves ALL 500 exact registered company names as #1 with stable companyId round-trip", () => {
    let checked = 0;
    for (const issuer of NIFTY500_ROSTER.issuers) {
      const res = searchLattice(RICH_INDEX, issuer.registeredName);
      assert.ok(
        res.status === SEARCH_STATUS.MATCHES || res.status === SEARCH_STATUS.PENDING_RESEARCH,
        `Registered name "${issuer.registeredName}" returned unexpected status ${res.status}`
      );
      assert.ok(
        res.companies.length >= 1,
        `Registered name "${issuer.registeredName}" returned zero companies`
      );
      assert.equal(
        res.companies[0].companyId,
        issuer.companyId,
        `Registered name "${issuer.registeredName}" ranked ${res.companies[0].nseSymbol} instead of ${issuer.nseSymbol}`
      );
      assert.equal(getRosterIssuerById(res.companies[0].companyId).nseSymbol, issuer.nseSymbol);
      checked += 1;
    }
    assert.equal(checked, 500);
  });

  it("resolves ALL 500 exact ISINs as #1 with exact identity round-trip", () => {
    let checked = 0;
    for (const issuer of NIFTY500_ROSTER.issuers) {
      const res = searchLattice(RICH_INDEX, issuer.isin);
      assert.ok(
        res.status === SEARCH_STATUS.MATCHES || res.status === SEARCH_STATUS.PENDING_RESEARCH,
        `ISIN ${issuer.isin} returned unexpected status ${res.status}`
      );
      assert.ok(res.companies.length >= 1, `ISIN ${issuer.isin} returned zero companies`);
      assert.equal(res.companies[0].companyId, issuer.companyId);
      assert.equal(res.companies[0].isin, issuer.isin);
      assert.equal(res.companies[0].matchTier, MATCH_TIER.EXACT_IDENTITY);
      assert.equal(getRosterIssuerByIsin(issuer.isin).companyId, issuer.companyId);
      checked += 1;
    }
    assert.equal(checked, 500);
  });

  it("decouples company search completely from editorial themes (500/500 searchable even when themes=[] -> PENDING_RESEARCH)", () => {
    for (const sym of ["CUPID", "HDFCBANK", "RELIANCE", "SONACOMS", "M&M", "EMBASSY", "STLTECH", "BOSCHLTD"]) {
      const res = searchLattice(ROSTER_ONLY_INDEX, sym);
      assert.equal(res.status, SEARCH_STATUS.PENDING_RESEARCH);
      assert.equal(res.companies[0].nseSymbol, sym);
      assert.equal(res.companies[0].researchStatus, "PENDING_RESEARCH");
      assert.equal(res.companies[0].researchStatusLabel, "Research in progress");
    }
    // Verify ALL 500 resolve with ZERO themes loaded
    for (const issuer of NIFTY500_ROSTER.issuers) {
      const res = searchLattice(ROSTER_ONLY_INDEX, issuer.nseSymbol);
      assert.equal(res.companies[0].companyId, issuer.companyId);
    }
  });
});

describe("3. Part II §1 Required Query Matrix, Punctuation, Aliases & Strict Disambiguation", () => {
  it("resolves Cupid, CUPID, Cupid Ltd., Cupid Limited, cupi, and NSE:CUPID to canonical CUPID #1 with both themes", () => {
    for (const q of ["Cupid", "CUPID", "Cupid Ltd.", "Cupid Limited", "cupi", "NSE:CUPID", "bse:cupid"]) {
      const res = searchLattice(RICH_INDEX, q);
      assert.equal(res.status, SEARCH_STATUS.MATCHES, `Query "${q}" failed`);
      assert.equal(res.leadResultKind, "COMPANY");
      assert.equal(res.companies[0].nseSymbol, "CUPID", `Query "${q}" did not rank CUPID #1`);
      assert.equal(res.companies[0].companyId, "co_INE509F01029");
      assert.ok(res.companies[0].activeThemeIds.includes("thm_sexual_reproductive_health"));
      assert.ok(res.companies[0].activeThemeIds.includes("thm_diagnostic_test_kits"));
    }
  });

  it("ranks HDFCBANK #1 for HDFCBANK, HDFC Bank, hdfc bank ltd while keeping HDFCLIFE and HDFCAMC distinct", () => {
    for (const q of ["HDFCBANK", "HDFC Bank", "hdfc bank ltd", "NSE:HDFCBANK"]) {
      const res = searchLattice(RICH_INDEX, q);
      assert.equal(res.companies[0].nseSymbol, "HDFCBANK", `Query "${q}" must rank HDFCBANK #1`);
      assert.notEqual(res.companies[0].nseSymbol, "HDFCLIFE");
      assert.notEqual(res.companies[0].nseSymbol, "HDFCAMC");
    }
    assert.equal(searchLattice(RICH_INDEX, "HDFC Life").companies[0].nseSymbol, "HDFCLIFE");
    assert.equal(searchLattice(RICH_INDEX, "HDFC AMC").companies[0].nseSymbol, "HDFCAMC");
    // Broad prefix "HDFC" returns all 3 as distinct listed entities
    const hdfcAll = searchLattice(RICH_INDEX, "HDFC").companies.map((c) => c.nseSymbol);
    assert.ok(hdfcAll.includes("HDFCBANK"));
    assert.ok(hdfcAll.includes("HDFCLIFE"));
    assert.ok(hdfcAll.includes("HDFCAMC"));
  });

  it("ranks RELIANCE #1 for RELIANCE, Reliance Industries, RIL without collapsing RPOWER into one issuer", () => {
    for (const q of ["RELIANCE", "Reliance Industries", "RIL", "NSE:RELIANCE"]) {
      const res = searchLattice(RICH_INDEX, q);
      assert.equal(res.companies[0].nseSymbol, "RELIANCE", `Query "${q}" must rank RELIANCE #1`);
    }
    assert.equal(searchLattice(RICH_INDEX, "Reliance Power").companies[0].nseSymbol, "RPOWER");
    assert.notEqual(
      searchLattice(RICH_INDEX, "RELIANCE").companies[0].companyId,
      searchLattice(RICH_INDEX, "RPOWER").companies[0].companyId
    );
  });

  it("resolves SONACOMS, Sona BLW Precision Forgings, Sona Comstar to one entity with distinct multi-theme roles", () => {
    const ids = new Set();
    for (const q of ["SONACOMS", "Sona BLW Precision Forgings", "Sona Comstar", "NSE:SONACOMS"]) {
      const res = searchLattice(RICH_INDEX, q);
      assert.equal(res.status, SEARCH_STATUS.MATCHES);
      assert.equal(res.leadResultKind, "COMPANY");
      assert.equal(res.companies[0].nseSymbol, "SONACOMS");
      ids.add(res.companies[0].companyId);
      assert.ok(res.companies[0].activeThemes.length >= 4);
      const distinctRoles = new Set(res.companies[0].activeThemes.map((t) => t.economicRole));
      assert.ok(distinctRoles.size >= 4, "Sona Comstar must show distinct roles across themes");
    }
    assert.equal(ids.size, 1);
  });

  it("handles meaningful punctuation for M&M, M and M, Mahindra & Mahindra while keeping M&MFIN distinct", () => {
    for (const q of ["M&M", "M and M", "Mahindra & Mahindra", "Mahindra and Mahindra", "NSE:M&M"]) {
      const res = searchLattice(RICH_INDEX, q);
      assert.equal(res.companies[0].nseSymbol, "M&M", `Query "${q}" must rank M&M #1`);
    }
    for (const q of ["M&MFIN", "Mahindra Finance", "Mahindra & Mahindra Financial Services"]) {
      const res = searchLattice(RICH_INDEX, q);
      assert.equal(res.companies[0].nseSymbol, "M&MFIN", `Query "${q}" must rank M&MFIN #1`);
    }
    // Other punctuation / historical symbols / CSV spelling fixes
    assert.equal(searchLattice(RICH_INDEX, "GVT&D").companies[0].nseSymbol, "GVT&D");
    assert.equal(searchLattice(RICH_INDEX, "GE Vernova T and D India").companies[0].nseSymbol, "GVT&D");
    assert.equal(searchLattice(RICH_INDEX, "J and K Bank").companies[0].nseSymbol, "J&KBANK");
    assert.equal(searchLattice(RICH_INDEX, "L&T").companies[0].nseSymbol, "LT");
    assert.equal(searchLattice(RICH_INDEX, "L and T").companies[0].nseSymbol, "LT");
    assert.equal(searchLattice(RICH_INDEX, "INE323A01026").companies[0].nseSymbol, "BOSCHLTD"); // historical ISIN!
    assert.equal(searchLattice(RICH_INDEX, "ZOMATO").companies[0].nseSymbol, "ETERNAL"); // renamed!
    assert.equal(searchLattice(RICH_INDEX, "LTIMindtree").companies[0].nseSymbol, "LTM");
    assert.equal(searchLattice(RICH_INDEX, "Paytm").companies[0].nseSymbol, "PAYTM");
    assert.equal(searchLattice(RICH_INDEX, "Policybazaar").companies[0].nseSymbol, "POLICYBZR");
    assert.equal(searchLattice(RICH_INDEX, "Mazagon Dock").companies[0].nseSymbol, "MAZDOCK");
    assert.equal(searchLattice(RICH_INDEX, "Zensar Technologies").companies[0].nseSymbol, "ZENSARTECH");

    // Demerged Tata Motors historical symbol surfaces BOTH distinct listed entities
    const tmRes = searchLattice(RICH_INDEX, "TATAMOTORS");
    const tmSyms = tmRes.companies.map((c) => c.nseSymbol);
    assert.ok(tmSyms.includes("TMCV"));
    assert.ok(tmSyms.includes("TMPV"));
  });

  it("routes urbanisation, urbanization, growing cities, city infrastructure to Urbanisation + subthemes + companies", () => {
    for (const q of ["urbanisation", "urbanization", "growing cities", "city infrastructure"]) {
      const res = searchLattice(RICH_INDEX, q);
      assert.equal(res.status, SEARCH_STATUS.MATCHES, `Query "${q}" must match`);
      assert.equal(res.leadResultKind, "THEME", `Query "${q}" must lead with Theme`);
      assert.equal(res.themes[0].themeId, "thm_urbanisation", `Query "${q}" must lead with Urbanisation`);
      assert.ok(res.subthemes.length >= 4, `Query "${q}" must surface navigable subthemes`);
      assert.ok(res.companies.length >= 2, `Query "${q}" must surface companies below Urbanisation`);
    }
  });

  it("strictly separates IVD (diagnostic test kits) from IVF (fertility clinics) — ZERO cross-contamination!", () => {
    const ivd = searchLattice(RICH_INDEX, "IVD");
    assert.equal(ivd.status, SEARCH_STATUS.MATCHES);
    assert.ok(ivd.themes.some((t) => t.themeId === "thm_diagnostic_test_kits"));
    assert.ok(ivd.companies.some((c) => c.nseSymbol === "CUPID"));
    assert.ok(ivd.disambiguationNote && ivd.disambiguationNote.includes("IVF"));

    const ivf = searchLattice(RICH_INDEX, "IVF");
    // IVF MUST NEVER return CUPID, Diagnostic Test Kits, or suggest IVD via edit-distance 1!
    assert.equal(
      ivf.companies.some((c) => c.nseSymbol === "CUPID"),
      false,
      "CRITICAL: IVF query must NEVER return CUPID (IVD test-kit maker)"
    );
    assert.equal(
      ivf.themes.some((t) => t.themeId === "thm_diagnostic_test_kits"),
      false,
      "CRITICAL: IVF query must NEVER return IVD Diagnostic Test Kits theme"
    );
    assert.equal(
      ivf.suggestions.some((s) => s.nseSymbol === "CUPID" || s.themeId === "thm_diagnostic_test_kits"),
      false,
      "CRITICAL: IVF query must NEVER suggest IVD via edit distance"
    );
    assert.ok(ivf.disambiguationNote && ivf.disambiguationNote.includes("IVD"));

    // Diagnostics & contraception route cleanly
    const diag = searchLattice(RICH_INDEX, "diagnostics");
    assert.equal(diag.status, SEARCH_STATUS.MATCHES);
    assert.ok(diag.themes.some((t) => t.themeId === "thm_diagnostic_labs" || t.themeId === "thm_diagnostic_test_kits"));

    const contra = searchLattice(RICH_INDEX, "contraception");
    assert.equal(contra.status, SEARCH_STATUS.MATCHES);
    assert.ok(contra.themes.some((t) => t.themeId === "thm_sexual_reproductive_health"));
    assert.ok(contra.companies.some((c) => c.nseSymbol === "CUPID"));
  });

  it("routes plain-English activity phrases (SIP, mutual funds, demat, gold loans, toll roads, wastewater, railway brakes)", () => {
    const expectations = [
      { query: "SIP", themeId: "thm_sip_economy", symbol: "HDFCAMC" },
      { query: "mutual funds", themeId: "thm_sip_economy", symbol: "CAMS" },
      { query: "demat", themeId: "thm_demat_securities_records", symbol: "CDSL" },
      { query: "gold loans", themeId: "thm_gold_backed_lending", symbol: "MUTHOOTFIN" },
      { query: "toll roads", themeId: "thm_roads_highways", symbol: "IRB" },
      { query: "wastewater", themeId: "thm_water_wastewater", symbol: "THERMAX" },
      { query: "railway brakes", themeId: "thm_railway_modernisation", symbol: "SONACOMS" },
    ];
    for (const exp of expectations) {
      const res = searchLattice(RICH_INDEX, exp.query);
      assert.equal(res.status, SEARCH_STATUS.MATCHES, `Activity query "${exp.query}" failed`);
      assert.ok(
        res.themes.some((t) => t.themeId === exp.themeId),
        `Activity query "${exp.query}" missing expected theme ${exp.themeId}`
      );
      assert.ok(
        res.companies.some((c) => c.nseSymbol === exp.symbol),
        `Activity query "${exp.query}" missing expected company ${exp.symbol}`
      );
    }
  });

  it("integrates cleanly with live theme-catalogue.json (106 LIVE themes, 12 Urbanisation subthemes, ZERO REJECTED leaks)", () => {
    assert.equal(fs.existsSync(THEME_CATALOGUE_PATH), true, "Expected theme-catalogue.json");
    const catalogue = JSON.parse(fs.readFileSync(THEME_CATALOGUE_PATH, "utf8"));
    const catalogueIndex = createSearchIndex({
      roster: NIFTY500_ROSTER,
      themes: catalogue.themes,
      companies: LAUNCH_DATASET.companies,
    });

    // Strictly indexes LIVE themes only (zero REJECTED or PENDING leaks)
    assert.equal(catalogueIndex.themes.length, 106);
    assert.equal(
      catalogueIndex.themes.some((t) => t.status !== "LIVE"),
      false,
      "Non-LIVE themes must never enter default search index"
    );

    // Urbanisation expands all 12 official navigable subthemes
    const urb = searchLattice(catalogueIndex, "urbanisation");
    assert.equal(urb.themes[0].themeId, "thm_urbanisation");
    assert.equal(urb.subthemes.length, 12);

    // Exact 1:1 routing to canonical theme-catalogue.json themeIds
    assert.equal(searchLattice(catalogueIndex, "toll roads").themes[0].themeId, "thm_heavy_civil_epc_roads");
    assert.equal(searchLattice(catalogueIndex, "railway brakes").themes[0].themeId, "thm_railway_braking_systems");
    assert.equal(searchLattice(catalogueIndex, "SIP").themes[0].themeId, "thm_sip_economy");
    assert.equal(searchLattice(catalogueIndex, "demat").themes[0].themeId, "thm_demat_securities_records");
    assert.equal(searchLattice(catalogueIndex, "gold loans").themes[0].themeId, "thm_gold_backed_lending");
    assert.equal(searchLattice(catalogueIndex, "wastewater").themes[0].themeId, "thm_water_wastewater");
    assert.equal(searchLattice(catalogueIndex, "contraception").themes[0].themeId, "thm_sexual_reproductive_health");
    assert.equal(searchLattice(catalogueIndex, "IVD").themes[0].themeId, "thm_diagnostic_test_kits");
    assert.equal(searchLattice(catalogueIndex, "industrial gases").themes[0].themeId, "thm_industrial_gases_cryogenics");
    assert.equal(searchLattice(catalogueIndex, "office reit").themes[0].themeId, "thm_rental_offices_retail_space");
    assert.equal(searchLattice(catalogueIndex, "reinsurance").themes[0].themeId, "thm_reinsurance");

    // ZERO REJECTED anti-patterns leak for IVF, UPI, or robotics
    for (const q of ["IVF", "UPI", "robotics", "working capital"]) {
      const res = searchLattice(catalogueIndex, q);
      assert.equal(
        res.themes.some((t) => t.status === "REJECTED" || t.themeId.startsWith("thm_rej_")),
        false,
        `REJECTED theme leaked for query "${q}"`
      );
    }
    const ivfCat = searchLattice(catalogueIndex, "IVF");
    assert.equal(ivfCat.themes.some((t) => t.themeId === "thm_diagnostic_test_kits"), false);
  });

  it("verifies live 500-company NIFTY500_ATLAS via createDefaultSearchIndex() (500/500 ACTIVE, 0 PENDING, exact activity ranking)", () => {
    assert.equal(NIFTY500_ATLAS.companies.length, 500);
    const liveIndex = createDefaultSearchIndex();
    assert.equal(liveIndex.rosterCount, 500);
    assert.equal(liveIndex.themes.length, 106);

    // Every single one of the 500 NIFTY 500 issuers must resolve #1 as ACTIVE on symbol, name, and ISIN
    for (const issuer of NIFTY500_ROSTER.issuers) {
      const bySym = searchLattice(liveIndex, issuer.nseSymbol);
      assert.equal(bySym.status, SEARCH_STATUS.MATCHES);
      assert.equal(bySym.companies[0].companyId, issuer.companyId);
      assert.equal(bySym.companies[0].researchStatus, "ACTIVE");
      assert.ok(bySym.companies[0].activeThemeIds.length >= 1);
    }

    // Crisp live-atlas precision assertions (zero stopword/disclaimer/substring pollution)
    const mm = searchLattice(liveIndex, "M&M");
    assert.equal(mm.companies[0].nseSymbol, "M&M");
    assert.equal(mm.themes.length, 0, "M&M must not match unrelated themes via stopword 'and'");

    const cupi = searchLattice(liveIndex, "cupi");
    assert.equal(cupi.companies[0].nseSymbol, "CUPID");
    assert.equal(cupi.themes.length, 0, "cupi must not match mid-word substring 'occupied'");

    const rel = searchLattice(liveIndex, "RELIANCE");
    assert.equal(rel.companies[0].nseSymbol, "RELIANCE");
    assert.equal(rel.themes.length, 0, "Exact symbol RELIANCE must not pull unrelated 'reliance on China' themes");

    const ivd = searchLattice(liveIndex, "IVD");
    assert.equal(ivd.themes[0].themeId, "thm_diagnostic_test_kits");
    assert.equal(ivd.companies[0].nseSymbol, "CUPID");

    const ivf = searchLattice(liveIndex, "IVF");
    assert.equal(ivf.companies.some((c) => c.nseSymbol === "CUPID"), false);
    assert.equal(ivf.companies.some((c) => c.nseSymbol === "LALPATHLAB"), false);
    assert.equal(ivf.companies.some((c) => c.nseSymbol === "VIJAYA"), false);

    const contra = searchLattice(liveIndex, "contraception");
    assert.equal(contra.themes[0].themeId, "thm_sexual_reproductive_health");
    assert.equal(contra.companies[0].nseSymbol, "CUPID");

    const rb = searchLattice(liveIndex, "railway brakes");
    assert.equal(rb.themes[0].themeId, "thm_railway_braking_systems");
    assert.ok(["JWL", "SONACOMS"].includes(rb.companies[0].nseSymbol), `Expected JWL or SONACOMS #1, got ${rb.companies[0].nseSymbol}`);
  });
});

describe("4. Explicit Status Outcomes: FILTERED_OUT, OUTSIDE_INDEX, NO_MATCH, Typo Safety & INDEX_UNAVAILABLE", () => {
  it("returns FILTERED_OUT with a 1-click escape action when active filters hide an exact company match", () => {
    const res = searchLattice(RICH_INDEX, "RELIANCE", {
      filters: { themeIds: ["thm_robotics"] },
    });
    assert.equal(res.status, SEARCH_STATUS.FILTERED_OUT);
    assert.equal(res.companies.length, 0);
    assert.ok(res.filteredOutCompanies.length >= 1);
    assert.equal(res.filteredOutCompanies[0].nseSymbol, "RELIANCE");
    assert.equal(res.filteredOutCompanies[0].matchTier, MATCH_TIER.EXACT_IDENTITY);
    assert.ok(res.escapeAction);
    assert.equal(res.escapeAction.clearFilters, true);
    assert.ok(res.escapeAction.matchedCompanyIds.includes("co_INE002A01018"));

    // Verify HDFCBANK from an unrelated theme also surfaces escape action
    const hdfcRes = searchLattice(RICH_INDEX, "HDFCBANK", {
      filters: { themeIds: ["thm_robotics"] },
    });
    assert.equal(hdfcRes.status, SEARCH_STATUS.FILTERED_OUT);
    assert.equal(hdfcRes.filteredOutCompanies[0].nseSymbol, "HDFCBANK");
    assert.equal(hdfcRes.filteredOutCompanies[0].matchTier, MATCH_TIER.EXACT_IDENTITY);
  });

  it("identifies verified non-NIFTY-500 companies honestly as OUTSIDE_INDEX with snapshot date", () => {
    for (const q of ["WABAG", "VA Tech Wabag", "ICRA", "NSDL", "TEXRAIL", "SKFINDIA", "Metropolis"]) {
      const res = searchLattice(RICH_INDEX, q);
      assert.equal(res.status, SEARCH_STATUS.OUTSIDE_INDEX, `"${q}" must be OUTSIDE_INDEX`);
      assert.equal(res.companies.length, 0);
      assert.ok(res.outsideIndexMatches.length >= 1);
      assert.ok(res.message.includes("outside the current NIFTY 500"));
      assert.ok(res.message.includes("23 Dec 2026"));
    }
  });

  it("returns NO_MATCH for unknown strings and NEVER guesses membership", () => {
    const res = searchLattice(RICH_INDEX, "Xylophone Quantum Holdings");
    assert.equal(res.status, SEARCH_STATUS.NO_MATCH);
    assert.equal(res.companies.length, 0);
    assert.equal(res.outsideIndexMatches.length, 0);
    assert.ok(res.message.includes("No match in this index"));
  });

  it("offers conservative typo suggestions WITHOUT silently substituting another company", () => {
    const res = searchLattice(RICH_INDEX, "Cupdi");
    assert.equal(res.status, SEARCH_STATUS.NO_MATCH);
    assert.equal(res.companies.length, 0, "Must NEVER silently substitute another company for a typo");
    assert.ok(
      res.suggestions.some((s) => s.nseSymbol === "CUPID" && s.matchTier === MATCH_TIER.TYPO_SUGGESTION),
      "Expected CUPID in conservative typo suggestions"
    );

    const res2 = searchLattice(RICH_INDEX, "Infossy");
    assert.equal(res2.companies.length, 0);
    assert.ok(res2.suggestions.some((s) => s.nseSymbol === "INFY"));
  });

  it("returns INDEX_UNAVAILABLE cleanly when index is null or uninitialized", () => {
    assert.equal(searchLattice(null, "CUPID").status, SEARCH_STATUS.INDEX_UNAVAILABLE);
    const emptyIndex = createSearchIndex({ roster: null });
    assert.equal(searchLattice(emptyIndex, "CUPID").status, SEARCH_STATUS.INDEX_UNAVAILABLE);
  });
});

describe("5. Change-Handling Simulation Suite (Entry, Exit, Rename, Demerger, Stale Filing & Unavailable Quote Feed)", () => {
  it("handles ENTRY: newly added constituent is immediately searchable as PENDING_RESEARCH", () => {
    const updatedRoster = applyRosterChangeEvent(NIFTY500_ROSTER, {
      type: "ENTRY",
      effectiveDate: "2027-03-31",
      nseSymbol: "WABAG",
      isin: "INE956G01038",
      registeredName: "VA Tech Wabag Ltd.",
      displayName: "VA Tech Wabag",
      nseIndustry: "Services",
      aliases: ["Wabag", "VA Tech Wabag"],
    });
    const idx = createSearchIndex({ roster: updatedRoster, themes: buildRichThemeFixtures() });
    const res = searchLattice(idx, "WABAG");
    assert.equal(res.status, SEARCH_STATUS.PENDING_RESEARCH);
    assert.equal(res.companies[0].companyId, "co_INE956G01038");
    assert.equal(res.companies[0].researchStatus, "PENDING_RESEARCH");
  });

  it("handles EXIT: departed constituent transitions cleanly to FORMER / OUTSIDE_INDEX distinct from business sale", () => {
    const updatedRoster = applyRosterChangeEvent(NIFTY500_ROSTER, {
      type: "EXIT",
      effectiveDate: "2027-03-31",
      nseSymbol: "CUPID",
      exitReason: "LEFT_INDEX",
    });
    const idx = createSearchIndex({ roster: updatedRoster, themes: buildRichThemeFixtures() });
    const res = searchLattice(idx, "CUPID");
    assert.equal(res.status, SEARCH_STATUS.OUTSIDE_INDEX);
    assert.equal(res.outsideIndexMatches[0].reason, "FORMER_CONSTITUENT");
    assert.equal(res.outsideIndexMatches[0].exitReason, "LEFT_INDEX");
    assert.equal(res.outsideIndexMatches[0].exitEffectiveDate, "2027-03-31");
  });

  it("handles RENAME: preserves stable companyId and resolves BOTH old and new name/symbol to the same entity", () => {
    const updatedRoster = applyRosterChangeEvent(NIFTY500_ROSTER, {
      type: "RENAME",
      effectiveDate: "2027-04-15",
      oldSymbol: "CUPID",
      newSymbol: "CUPIDHEALTH",
      newRegisteredName: "Cupid Healthcare Ltd.",
      newDisplayName: "Cupid Healthcare",
    });
    const idx = createSearchIndex({ roster: updatedRoster, themes: buildRichThemeFixtures() });
    const byNew = searchLattice(idx, "CUPIDHEALTH");
    const byOld = searchLattice(idx, "CUPID");
    const byOldName = searchLattice(idx, "Cupid Ltd.");
    assert.equal(byNew.companies[0].companyId, "co_INE509F01029");
    assert.equal(byOld.companies[0].companyId, "co_INE509F01029");
    assert.equal(byOldName.companies[0].companyId, "co_INE509F01029");
    assert.equal(byOld.companies[0].matchReason, "EXACT_HISTORICAL_SYMBOL");
  });

  it("handles DEMERGER: parent retains companyId, child gets distinct companyId, and historic ticker surfaces both", () => {
    const updatedRoster = applyRosterChangeEvent(NIFTY500_ROSTER, {
      type: "DEMERGER",
      effectiveDate: "2027-05-01",
      parentSymbol: "CUPID",
      newParentSymbol: "CUPIDWELL",
      newParentDisplayName: "Cupid Wellness",
      childSymbol: "CUPIDIVD",
      childIsin: "INE509F01099",
      childRegisteredName: "Cupid Diagnostics Ltd.",
      childDisplayName: "Cupid Diagnostics",
      childIndustry: "Healthcare",
    });
    const idx = createSearchIndex({ roster: updatedRoster, themes: buildRichThemeFixtures() });
    const preDemerger = searchLattice(idx, "CUPID");
    const syms = preDemerger.companies.map((c) => c.nseSymbol);
    assert.ok(syms.includes("CUPIDWELL"));
    assert.ok(syms.includes("CUPIDIVD"));
    assert.notEqual(
      searchLattice(idx, "CUPIDWELL").companies[0].companyId,
      searchLattice(idx, "CUPIDIVD").companies[0].companyId
    );
  });

  it("blocks stale pre-divestiture historical filings published after a sale from reversing the sale (ABB CY25 AR lag test)", () => {
    const abbSoldRobotics = {
      status: "EXITED_DIVESTED",
      exitEffectiveDate: "2026-03-01",
    };
    const cy25AnnualReportPublishedApril2026 = {
      fiscalPeriodEndDate: "2025-12-31",
      publishDate: "2026-04-09",
      confirmsNewBusinessReEntry: false,
    };
    const decision = evaluateStaleFilingAgainstSale(
      abbSoldRobotics,
      cy25AnnualReportPublishedApril2026
    );
    assert.equal(decision.reinstateActive, false);
    assert.equal(decision.blockedAsStaleHistorical, true);
    assert.ok(decision.reason.includes("2025-12-31"));
    assert.ok(decision.reason.includes("2026-03-01"));

    // Verify ABB Robotics stays archived in search archival notices too
    const abbRob = searchLattice(RICH_INDEX, "ABB Robotics");
    assert.ok(
      abbRob.archivalNotices.some(
        (n) => n.nseSymbol === "ABB" && n.themeId === "thm_robotics" && n.exitEffectiveDate === "2026-03-01"
      )
    );
  });

  it("guarantees discovery and search work identically with zero quote feed attached", () => {
    // Search index has zero dependency on quotes-latest.json
    const noQuoteIndex = createSearchIndex({
      roster: NIFTY500_ROSTER,
      themes: buildRichThemeFixtures(),
      companies: LAUNCH_DATASET.companies,
    });
    for (const sym of ["CUPID", "HDFCBANK", "RELIANCE", "SONACOMS", "M&M", "EMBASSY", "STLTECH"]) {
      const res = searchLattice(noQuoteIndex, sym);
      assert.equal(res.companies[0].nseSymbol, sym);
    }
  });
});
