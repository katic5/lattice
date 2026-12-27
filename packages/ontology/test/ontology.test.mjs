import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import {
  COMMERCIAL_MATURITY,
  EVIDENCE_CERTAINTY,
  FINANCIAL_MATERIALITY,
  lintObjectNeutrality,
} from "../../contracts/src/index.mjs";
import {
  ARCHETYPES_DATA,
  LAUNCH_DATASET,
  NIFTY500_ATLAS,
  NIFTY500_ROSTER,
  ROBOTICS_VERIFIED_SEED,
  THEMES_DATA,
  THEME_CATALOGUE,
  getAtlasCompanyBySymbol,
  getAtlasThemeCardById,
  getCompanyAtlasMemberships,
  getCompanyLaunchMemberships,
  getCompanySeedMemberships,
  getGroupedLaunchThemeRoster,
  getGroupedSeedThemeRoster,
  getLaunchThemeCardById,
  getSeedThemeCardById,
  getThemeById,
  isCompanyActiveInAtlasTheme,
  isCompanyActiveInLaunchTheme,
  isCompanyActiveInSeedTheme,
  validateAtlasIntegrity,
  validateOntologyIntegrity,
} from "../src/index.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../../..");

describe("@lattice/ontology — 16 Archetypes, 30 NIFTY 500 Themes & Q2 FY27 Launch Dataset", () => {
  it("passes full referential integrity across all 16 archetypes, 30 themes, 12 launch cards, value-chain edges, and token parity", () => {
    const report = validateOntologyIntegrity();
    assert.equal(report.ok, true, `Ontology integrity failed:\n${report.errors.join("\n")}`);
    assert.equal(report.stats.archetypesCount, 16);
    assert.equal(report.stats.themesCount, 30);
    assert.equal(report.stats.launchThemeCardsCount, 12);
    assert.ok(report.stats.launchCompaniesCount >= 45);
    assert.ok(report.stats.totalValueChainEdges >= 90);
    assert.equal(report.stats.roboticsActiveCount, 6);
    assert.equal(report.stats.roboticsExitedCount, 1);
  });

  it("contains ZERO banned recommendation, hype, or artificial-cap words across EVERY string in all 4 ontology JSON files", () => {
    for (const [name, dataset] of [
      ["archetypes.json", ARCHETYPES_DATA],
      ["themes.json", THEMES_DATA],
      ["robotics-verified-seed.json", ROBOTICS_VERIFIED_SEED],
      ["launch-dataset.json", LAUNCH_DATASET],
    ]) {
      const lint = lintObjectNeutrality(dataset, name);
      assert.equal(
        lint.ok,
        true,
        `${name} contained banned lexicon terms: ${JSON.stringify(lint.violations, null, 2)}`
      );
    }
  });

  it("enforces post-March 1, 2026 ABB India Robotics exit while accurately placing ABB in its retained continuing themes", () => {
    assert.equal(isCompanyActiveInSeedTheme("ABB", "thm_robotics"), false);
    assert.equal(isCompanyActiveInLaunchTheme("ABB", "thm_robotics"), false);
    const roboticsTheme = getThemeById("thm_robotics");
    assert.equal(roboticsTheme.representativeActiveSymbols.includes("ABB"), false);
    assert.ok(roboticsTheme.archivedExitedSymbols.includes("ABB"));

    const roboticsCard = getLaunchThemeCardById("thm_robotics");
    const abbArchived = roboticsCard.exitedOrDivested.find((m) => m.nseSymbol === "ABB");
    assert.ok(abbArchived, "Expected ABB in thm_robotics exitedOrDivested archive");
    assert.equal(abbArchived.isin, "INE117A01022");
    assert.equal(abbArchived.exitEffectiveDate, "2026-03-01");
    assert.equal(abbArchived.classification.evidenceCertainty, EVIDENCE_CERTAINTY.EXITED_DIVESTED);
    assert.equal(abbArchived.classification.financialMateriality, FINANCIAL_MATERIALITY.NONE_OR_EXITED);
    assert.equal(
      abbArchived.classification.commercialMaturity,
      COMMERCIAL_MATURITY.DIVESTED_WINDING_DOWN
    );

    const abbSeed = getCompanySeedMemberships("ABB");
    assert.deepEqual(
      abbSeed.active.map((x) => x.themeId).sort(),
      [
        "thm_datacentre_cooling_power",
        "thm_private_manufacturing_capex",
        "thm_railway_modernisation",
        "thm_transformer_grid_bottlenecks",
      ]
    );
    const abbLaunch = getCompanyLaunchMemberships("ABB");
    assert.deepEqual(
      abbLaunch.active.map((x) => x.themeId).sort(),
      [
        "thm_datacentre_cooling_power",
        "thm_railway_modernisation",
        "thm_rare_earth_critical_derisking",
        "thm_transformer_grid_bottlenecks",
      ]
    );
    assert.deepEqual(
      abbLaunch.exited.map((x) => x.themeId),
      ["thm_robotics"]
    );

    const canon = ROBOTICS_VERIFIED_SEED.abbMarch2026CanonicalEvent;
    assert.equal(canon.exitEffectiveDate, "2026-03-01");
    assert.equal(canon.cy25FiscalPeriodEndDate, "2025-12-31");
    assert.equal(canon.cy25AnnualReportDispatchLagDate, "2026-04-09");
    assert.equal(canon.slumpSaleConsiderationInrCr, 1568.2);
    assert.equal(canon.indAs105DiscontinuedOpsProfitInrCr, 1658.48);
  });

  it("verifies variable-membership thm_robotics roster has 6 active NIFTY 500 companies with SONACOMS upgraded to SCALING_ORDER_BOOK (Q2 FY27 ₹9 bn / ₹900 Cr across 5 programs)", () => {
    const seedRoster = getGroupedSeedThemeRoster("thm_robotics");
    const launchRoster = getGroupedLaunchThemeRoster("thm_robotics");
    for (const roster of [seedRoster, launchRoster]) {
      assert.equal(roster.activeCount, 6);
      assert.equal(roster.exitedCount, 1);

      assert.deepEqual(
        roster.groups.AT_SCALE.map((m) => m.nseSymbol),
        ["SIEMENS", "CRAFTSMAN"]
      );
      assert.deepEqual(
        roster.groups.SCALING_ORDER_BOOK.map((m) => m.nseSymbol).sort(),
        ["BHARATFORG", "SONACOMS", "TATAELXSI", "ZENTEC"]
      );
      assert.deepEqual(roster.groups.PILOT_MOU_RD, []);
    }

    const sonaInRobotics = getLaunchThemeCardById("thm_robotics").activeMembers.find(
      (m) => m.nseSymbol === "SONACOMS"
    );
    assert.equal(sonaInRobotics.classification.evidenceCertainty, EVIDENCE_CERTAINTY.FILING_DISCLOSED);
    assert.equal(sonaInRobotics.classification.financialMateriality, FINANCIAL_MATERIALITY.MINOR);
    assert.equal(
      sonaInRobotics.classification.commercialMaturity,
      COMMERCIAL_MATURITY.SCALING_ORDER_BOOK
    );

    for (const excluded of ["ABB", "HONAUT", "KAYNES", "SCHAEFFLER", "MTARTECH", "UNOMINDA", "CGPOWER"]) {
      assert.equal(
        isCompanyActiveInLaunchTheme(excluded, "thm_robotics"),
        false,
        `${excluded} must not be active in thm_robotics`
      );
    }
  });

  it("proves Sona Comstar's honest 3-axis classification shifts across 4+ themes with distinct theses and max-2 citations", () => {
    const sona = getCompanyLaunchMemberships("SONACOMS");
    const byTheme = new Map(sona.active.map((x) => [x.themeId, x.member]));

    const robotics = byTheme.get("thm_robotics");
    assert.equal(robotics.classification.evidenceCertainty, EVIDENCE_CERTAINTY.FILING_DISCLOSED);
    assert.equal(robotics.classification.financialMateriality, FINANCIAL_MATERIALITY.MINOR);
    assert.equal(robotics.classification.commercialMaturity, COMMERCIAL_MATURITY.SCALING_ORDER_BOOK);

    const ev = byTheme.get("thm_ev_components");
    assert.equal(ev.classification.evidenceCertainty, EVIDENCE_CERTAINTY.FILING_DISCLOSED);
    assert.equal(ev.classification.financialMateriality, FINANCIAL_MATERIALITY.PRIMARY);
    assert.equal(ev.classification.commercialMaturity, COMMERCIAL_MATURITY.AT_SCALE);

    const rail = byTheme.get("thm_railway_modernisation");
    assert.equal(rail.classification.evidenceCertainty, EVIDENCE_CERTAINTY.FILING_DISCLOSED);
    assert.equal(rail.classification.financialMateriality, FINANCIAL_MATERIALITY.MEANINGFUL);
    assert.equal(rail.classification.commercialMaturity, COMMERCIAL_MATURITY.AT_SCALE);

    const re = byTheme.get("thm_rare_earth_critical_derisking");
    assert.equal(re.classification.evidenceCertainty, EVIDENCE_CERTAINTY.FILING_DISCLOSED);
    assert.equal(
      re.classification.financialMateriality,
      FINANCIAL_MATERIALITY.UNDISCLOSED_BELOW_THRESHOLD
    );
    assert.equal(re.classification.commercialMaturity, COMMERCIAL_MATURITY.SCALING_ORDER_BOOK);

    const theses = new Set([
      robotics.contextThesis,
      ev.contextThesis,
      rail.contextThesis,
      re.contextThesis,
    ]);
    assert.equal(theses.size, 4);
  });

  it("verifies independent economic-reality fixes across all 12 launch themes (variable counts, entity boundaries, Transition Watch, zero stale tickers)", () => {
    // Variable membership counts across the 12 launch themes (zero fixed 10-stock cap!)
    const activeCounts = new Set(LAUNCH_DATASET.themeCards.map((c) => c.activeMembers.length));
    assert.ok(activeCounts.size >= 3, "Launch themes must reflect genuine variable membership counts");
    for (const c of LAUNCH_DATASET.themeCards) {
      assert.ok(c.activeMembers.length >= 4 && c.activeMembers.length <= 12);
    }

    // MTARTECH: Active in Precision Eng (Clean Energy fuel cells + nuclear/aerospace) and Data-Centre Power (early ₹45 Cr SLB orders)
    assert.equal(isCompanyActiveInLaunchTheme("MTARTECH", "thm_datacentre_cooling_power"), true);
    assert.equal(isCompanyActiveInLaunchTheme("MTARTECH", "thm_precision_engineering"), true);

    // Foreign-parent boundary: CASTROLIND excluded from India Data-Centre Power; SIEMENS Smart Infra included
    assert.equal(isCompanyActiveInLaunchTheme("CASTROLIND", "thm_datacentre_cooling_power"), false);
    assert.equal(isCompanyActiveInLaunchTheme("SIEMENS", "thm_datacentre_cooling_power"), true);

    // Rare-earth scoping: CGPOWER downgraded from Primary to UNDISCLOSED_BELOW_THRESHOLD; ABB IE5 SynRM added
    const cgRare = getLaunchThemeCardById("thm_rare_earth_critical_derisking").activeMembers.find(
      (m) => m.nseSymbol === "CGPOWER"
    );
    assert.equal(cgRare.classification.financialMateriality, FINANCIAL_MATERIALITY.UNDISCLOSED_BELOW_THRESHOLD);
    assert.equal(isCompanyActiveInLaunchTheme("ABB", "thm_rare_earth_critical_derisking"), true);

    // China+1 accuracy: DIXON scoped to MEANINGFUL (~12-16% exports); DIVISLAB added as PRIMARY
    const dixonC1 = getLaunchThemeCardById("thm_china_plus_one").activeMembers.find(
      (m) => m.nseSymbol === "DIXON"
    );
    const divisC1 = getLaunchThemeCardById("thm_china_plus_one").activeMembers.find(
      (m) => m.nseSymbol === "DIVISLAB"
    );
    assert.equal(dixonC1.classification.financialMateriality, FINANCIAL_MATERIALITY.MEANINGFUL);
    assert.equal(divisC1.classification.financialMateriality, FINANCIAL_MATERIALITY.PRIMARY);

    // Negative WC accuracy: TRENT removed (+33d CCC), COLPAL included
    assert.equal(isCompanyActiveInLaunchTheme("TRENT", "thm_negative_wc_pricing_power"), false);
    assert.equal(isCompanyActiveInLaunchTheme("COLPAL", "thm_negative_wc_pricing_power"), true);

    // ENRIN active in Grid Bottlenecks while SIEMENS is archived exited HV
    assert.equal(isCompanyActiveInLaunchTheme("ENRIN", "thm_transformer_grid_bottlenecks"), true);
    assert.equal(isCompanyActiveInLaunchTheme("SIEMENS", "thm_transformer_grid_bottlenecks"), false);
    assert.ok(
      getSeedThemeCardById("thm_transformer_grid_bottlenecks").exitedOrDivested.some(
        (m) => m.nseSymbol === "SIEMENS"
      )
    );

    // Transition Watch balanced dual citations
    const twCard = getLaunchThemeCardById("thm_disruption_ai_ev_digital");
    assert.equal(twCard.activeMembers.length, 5);
    for (const m of twCard.activeMembers) {
      assert.equal(m.citations.length, 2);
      assert.deepEqual(m.citations.map((c) => c.citationRole).sort(), [
        "ADAPTATION_PIVOT",
        "LEGACY_EXPOSURE",
      ]);
    }

    // Zero stale demerged tickers (TATAMOTORS / SKFINDIA) in active/archived ontology datasets
    const rawThemes = JSON.stringify(THEMES_DATA);
    const rawLaunch = JSON.stringify(LAUNCH_DATASET);
    assert.equal(rawThemes.includes('"TATAMOTORS"'), false);
    assert.equal(rawThemes.includes('"SKFINDIA"'), false);
    assert.equal(rawLaunch.includes('"TATAMOTORS"'), false);
    assert.equal(rawLaunch.includes('"SKFINDIA"'), false);
  });

  it("enforces Phase 4 editorial copy standards (concise theses, plain English, sketch paths, Across Industries, zero generic NSE quote URLs)", () => {
    const bannedJargon = [
      /Ind[\s-]AS\s*108/i,
      /Ind[\s-]AS\s*115/i,
      /3-Axis\s+Classification/i,
      /Scope\s+note/i,
      /Reading\s+Desk/i,
      /Featured\s+Folios/i,
      /\bUnexpected\b/i,
      /\bSparkles?\b/i,
    ];

    for (const card of LAUNCH_DATASET.themeCards) {
      assert.ok(
        typeof card.shortThesis === "string" && card.shortThesis.length <= 100,
        `${card.themeId}.shortThesis must be <= 100 chars`
      );
      assert.ok(
        typeof card.sketchImage === "string" && card.sketchImage.startsWith("/illustrations/sketch_"),
        `${card.themeId}.sketchImage must point to /illustrations/sketch_*.png`
      );
      for (const re of bannedJargon) {
        assert.equal(re.test(card.shortThesis), false, `Jargon in ${card.themeId}.shortThesis`);
      }

      for (const m of [...card.activeMembers, ...(card.exitedOrDivested ?? [])]) {
        assert.ok(
          typeof m.economicRole === "string" && m.economicRole.length <= 70,
          `${card.themeId}:${m.nseSymbol}.economicRole must be <= 70 chars`
        );
        assert.ok(
          typeof m.plainShareSummary === "string" && m.plainShareSummary.length > 0,
          `${card.themeId}:${m.nseSymbol}.plainShareSummary is required`
        );
        for (const re of bannedJargon) {
          assert.equal(re.test(m.economicRole), false, `Jargon in ${card.themeId}:${m.nseSymbol}.economicRole`);
          assert.equal(re.test(m.contextThesis), false, `Jargon in ${card.themeId}:${m.nseSymbol}.contextThesis`);
        }
        for (const cit of m.citations) {
          assert.ok(
            typeof cit.sourceUrl === "string" && cit.sourceUrl.startsWith("https://"),
            `Citation ${cit.citationId} must have a verified https:// primary document sourceUrl`
          );
          assert.ok(
            ["DIRECT_PDF", "DIRECT_FILING_PAGE", "IR_DOCUMENTS_ARCHIVE"].includes(
              cit.sourceLinkKind
            ),
            `Citation ${cit.citationId} must have a valid sourceLinkKind`
          );
          assert.equal(
            /\/get-quote\/equity\/|get-quotes|stock-share-price|vertexaisearch|nseindia\.in\//i.test(
              cit.sourceUrl
            ),
            false,
            `Citation ${cit.citationId} must NEVER link to a generic ticker quote page: ${cit.sourceUrl}`
          );
        }
      }
    }

    // Seed dataset citations must also carry verified primary URLs with zero generic quote pages
    for (const card of ROBOTICS_VERIFIED_SEED.themeCards) {
      for (const m of [...card.activeMembers, ...(card.exitedOrDivested ?? [])]) {
        for (const cit of m.citations) {
          assert.ok(
            typeof cit.sourceUrl === "string" && cit.sourceUrl.startsWith("https://"),
            `Seed citation ${cit.citationId} missing verified sourceUrl`
          );
          assert.equal(
            /\/get-quote\/equity\/|get-quotes|stock-share-price|vertexaisearch|nseindia\.in\//i.test(
              cit.sourceUrl
            ),
            false,
            `Seed citation ${cit.citationId} must NEVER link to a generic ticker quote page`
          );
        }
      }
    }

    // Concise 1-line Homepage juxtapositions ("Across Industries" + homeJuxtapositions)
    assert.deepEqual(
      LAUNCH_DATASET.acrossIndustries.map((x) => x.nseSymbol),
      ["MTARTECH", "AMBER", "SONACOMS", "CGPOWER"]
    );
    assert.deepEqual(
      LAUNCH_DATASET.homeJuxtapositions.map((x) => x.nseSymbol),
      ["MTARTECH", "AMBER", "SONACOMS", "CGPOWER"]
    );
    for (const item of LAUNCH_DATASET.acrossIndustries) {
      assert.ok(typeof item.headline === "string" && item.headline.length >= 30);
      for (const re of bannedJargon) {
        assert.equal(re.test(item.headline), false);
      }
    }

    // Hard repo-level sweep inside launch-dataset.json & robotics-verified-seed.json: ZERO generic NSE quote URLs anywhere
    assert.equal(/\/get-quote\/equity\//i.test(JSON.stringify(LAUNCH_DATASET)), false);
    assert.equal(/\/get-quote\/equity\//i.test(JSON.stringify(ROBOTICS_VERIFIED_SEED)), false);
  });
});

describe("@lattice/ontology — Phase 5 Complete 500-Company NIFTY 500 Atlas & Citation Honesty", () => {
  it("passes full 500/500 coverage, 106 LIVE themes, 100% forward & reverse reachability, and zero industrial B-theme financial pollution", () => {
    const report = validateAtlasIntegrity();
    assert.equal(report.ok, true, `Atlas integrity failed:\n${report.errors.slice(0, 20).join("\n")}`);
    assert.equal(report.stats.companiesCount, 500);
    assert.equal(report.stats.liveThemesCount, 106);
    assert.equal(report.stats.forwardReachableSymbolsCount, 500);
    assert.ok(report.stats.totalActiveMemberships >= 1000);
    assert.equal(report.stats.totalExitedMemberships, 2);
    assert.ok(report.stats.verifiedExcerptCount >= 750);

    // Non-EQ securities & post-split BOSCHLTD ISIN strictly aligned to official Dec 23, 2026 roster
    assert.equal(getAtlasCompanyBySymbol("BOSCHLTD")?.isin, "INE323A01034");
    assert.equal(LAUNCH_DATASET.companies.find((c) => c.nseSymbol === "BOSCHLTD")?.isin, "INE323A01034");
    assert.equal(getAtlasCompanyBySymbol("STLTECH")?.series, "BE");
    for (const reit of ["BAGMANE", "BIRET", "EMBASSY"]) {
      const comp = getAtlasCompanyBySymbol(reit);
      assert.equal(comp?.series, "RR");
      assert.equal(isCompanyActiveInAtlasTheme(reit, "thm_rental_offices_retail_space"), true);
    }

    // CUPID active in Sexual & Reproductive Health + Diagnostic Test Kits, strictly NOT in diagnostic labs
    assert.equal(isCompanyActiveInAtlasTheme("CUPID", "thm_sexual_reproductive_health"), true);
    assert.equal(isCompanyActiveInAtlasTheme("CUPID", "thm_diagnostic_test_kits"), true);
    assert.equal(isCompanyActiveInAtlasTheme("CUPID", "thm_diagnostic_labs"), false);

    // Forensic invariants in unified atlas: ABB exited Robotics, SIEMENS exited HV Grid, ONGC excluded from Crude Falls, SWANCORP excluded from Gas
    assert.equal(isCompanyActiveInAtlasTheme("ABB", "thm_robotics"), false);
    assert.ok(
      getAtlasThemeCardById("thm_robotics").exitedOrDivested.some(
        (m) => m.nseSymbol === "ABB" && m.exitEffectiveDate === "2026-03-01"
      )
    );
    assert.equal(isCompanyActiveInAtlasTheme("SIEMENS", "thm_transformer_grid_bottlenecks"), false);
    assert.ok(
      getAtlasThemeCardById("thm_transformer_grid_bottlenecks").exitedOrDivested.some(
        (m) => m.nseSymbol === "SIEMENS" && m.exitEffectiveDate === "2025-03-25"
      )
    );
    assert.equal(isCompanyActiveInAtlasTheme("ONGC", "thm_falling_crude_oil"), false);
    assert.equal(isCompanyActiveInAtlasTheme("ONGC", "thm_oil_gas_exploration_refining"), true);
    assert.equal(isCompanyActiveInAtlasTheme("SWANCORP", "thm_gas_pipelines_city_gas"), false);
    assert.equal(isCompanyActiveInAtlasTheme("SWANCORP", "thm_defence_aerospace_shipbuilding"), true);

    // Second-Review (#192/#193/#194) regression locks:
    // 1. Zero forbidden "Positive Working Capital" / "WC Disciplined" / dna_disciplined_wc alias in catalog, companies, or queries
    assert.equal("dna_disciplined_wc" in NIFTY500_ATLAS.financialCharacteristicsCatalog, false);
    assert.equal("dna_disciplined_wc" in LAUNCH_DATASET.financialCharacteristicsCatalog, false);
    assert.equal(/dna_disciplined_wc|WC Disciplined|Positive Working Capital/i.test(JSON.stringify(LAUNCH_DATASET)), false);

    // 2. Synced acrossIndustries (MTARTECH originates from thm_precision_engineering, not thm_robotics!)
    const mtarBridge = NIFTY500_ATLAS.acrossIndustries.find((x) => x.nseSymbol === "MTARTECH");
    assert.equal(mtarBridge?.originThemeId, "thm_precision_engineering");
    assert.equal(
      mtarBridge?.axisSummary.find((a) => a.themeId === "thm_datacentre_cooling_power")?.classification.financialMateriality,
      FINANCIAL_MATERIALITY.DISCLOSED_NOT_QUANTIFIED
    );
    assert.equal(
      NIFTY500_ATLAS.homeJuxtapositions.find((x) => x.nseSymbol === "CUPID")?.conventionalLabel,
      "Fast Moving Consumer Goods"
    );

    // 3. Zero AttachLive/ URLs, zero truncated plainShareSummary strings, zero unverified PIDILITIND VAM, ABB DC p.4 mentions data centers
    const pidCrude = getAtlasThemeCardById("thm_falling_crude_oil").activeMembers.find((m) => m.nseSymbol === "PIDILITIND");
    assert.equal(/\bVAM\b|vinyl acetate monomer/i.test(`${pidCrude.economicRole} ${pidCrude.contextThesis}`), false);
    const abbDc = getAtlasThemeCardById("thm_datacentre_cooling_power").activeMembers.find((m) => m.nseSymbol === "ABB");
    assert.match(abbDc.citations[0].verbatimQuote, /data centers/i);
    for (const card of NIFTY500_ATLAS.themeCards) {
      for (const m of [...card.activeMembers, ...(card.exitedOrDivested ?? [])]) {
        assert.equal(/…$|\.\.\.$/.test(m.plainShareSummary ?? ""), false, `Truncated plainShareSummary on ${card.themeId}:${m.nseSymbol}`);
        for (const cit of m.citations) {
          assert.equal(/AttachLive\//i.test(cit.sourceUrl ?? ""), false, `AttachLive URL on ${cit.citationId}`);
        }
      }
    }

    // Sona Comstar Slide 13 ₹9 bn / ₹900 Cr across 5 programs reconciled cleanly with table context
    const sonaRob = getAtlasThemeCardById("thm_robotics").activeMembers.find(
      (m) => m.nseSymbol === "SONACOMS"
    );
    assert.ok(sonaRob);
    assert.equal(sonaRob.citations.length, 2);
    assert.ok(sonaRob.citations.every((c) => c.citationMode === "VERIFIED_EXCERPT" && c.verifiedVerbatim === true));
    assert.match(sonaRob.citations[0].contextBefore ?? "", /Net Order Book by Segment/i);
    assert.equal(sonaRob.citations[0].fiscalPeriodEndDate, "2026-09-30");
    assert.equal(getCompanyAtlasMemberships("SONACOMS").active.length >= 4, true);
  });

  it("enforces zero generic quote URLs, zero unverified quotes, zero lexicon violations, and zero forensic misstatements across ALL ontology datasets", () => {
    const datasets = [
      ["archetypes.json", ARCHETYPES_DATA],
      ["themes.json", THEMES_DATA],
      ["robotics-verified-seed.json", ROBOTICS_VERIFIED_SEED],
      ["launch-dataset.json", LAUNCH_DATASET],
      ["theme-catalogue.json", THEME_CATALOGUE],
      ["nifty500-atlas.json", NIFTY500_ATLAS],
    ];

    const forbiddenPatterns = [
      /\/get-quote\/equity/i,
      /stock-share-price/i,
      /vertexaisearch\.cloud\.google\.com/i,
      /1df3bfe9-a8fe-4abb-9630-9792d252dc0c\.pdf/i,
      /~?\s*(?:Rs\.?|₹)\s*1,000\s*(?:Cr|crore)[^"\n]*robotics|robotics[^"\n]*~?\s*(?:Rs\.?|₹)\s*1,000\s*(?:Cr|crore)/i,
      /"roboticsPhysicalAiOrderBookApproxInrCr"\s*:\s*1004/,
      /(?:~?67[\s–-]70%|~?70%)[^"\n]*(?:Bloom Energy|fuel[\s-]cells?)[^"\n]*(?:AI\s+data[\s-]cent)/i,
    ];

    for (const [name, payload] of datasets) {
      const lint = lintObjectNeutrality(payload, name);
      assert.equal(lint.ok, true, `${name} lexicon failure: ${JSON.stringify(lint.violations.slice(0, 5))}`);
      const raw = JSON.stringify(payload, null, 2);
      for (const pat of forbiddenPatterns) {
        assert.equal(pat.test(raw), false, `${name} matched forbidden regression pattern ${pat}`);
      }
    }

    // Every VERIFIED_EXCERPT in NIFTY500_ATLAS has verifiedVerbatim=true + #page=N; every LATTICE_SUMMARY has verifiedVerbatim=false & zero outer quotes
    for (const card of NIFTY500_ATLAS.themeCards) {
      for (const m of [...card.activeMembers, ...(card.exitedOrDivested ?? [])]) {
        for (const cit of m.citations) {
          if (cit.citationMode === "VERIFIED_EXCERPT") {
            assert.equal(cit.verifiedVerbatim, true, `${cit.citationId} must have verifiedVerbatim=true`);
            if (cit.sourceLinkKind === "DIRECT_PDF") {
              assert.match(cit.sourceUrl, /#page=\d+\b/i, `${cit.citationId} missing #page=N anchor`);
            }
          } else {
            assert.equal(cit.citationMode, "LATTICE_SUMMARY");
            assert.equal(cit.verifiedVerbatim, false, `${cit.citationId} summary must have verifiedVerbatim=false`);
            assert.equal(/^["“].*["”]$/.test(cit.verbatimQuote.trim()), false, `${cit.citationId} summary must not use quote marks`);
          }
        }
      }
    }
  });

  it("verifies Part IV §12 machine-readable audit manifests (500/500 company coverage + 129-entry theme catalogue)", () => {
    const companyAudit = JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, "docs/audits/company-coverage-audit.json"), "utf8")
    );
    const themeAudit = JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, "docs/audits/theme-catalogue-audit.json"), "utf8")
    );

    assert.equal(companyAudit.companies.length, 500);
    assert.equal(companyAudit.summary.activeCoverageCount, 500);
    assert.equal(companyAudit.summary.coveragePct, 100);
    assert.equal(companyAudit.companies.every((c) => c.searchable === true && c.coverageStatus === "ACTIVE"), true);
    assert.equal(companyAudit.companies.find((c) => c.nseSymbol === "BOSCHLTD")?.isin, "INE323A01034");

    assert.equal(themeAudit.themes.length, 129);
    assert.equal(themeAudit.summary.liveCount, 106);
    assert.equal(themeAudit.summary.pendingCount, 15);
    assert.equal(themeAudit.summary.rejectedCount, 8);
    assert.equal(themeAudit.summary.emptyLiveThemesCount, 0);
    assert.equal(themeAudit.summary.forwardReachableLiveCount, 106);
    assert.equal(themeAudit.summary.reverseReachableLiveCount, 106);
  });

  it("enforces Lattice v2+v5 Technical Editorial Realism, Financial Accuracy, Scenario Rewrite, Indian Units & Supply-Chain Purity invariants", () => {
    assert.equal(NIFTY500_ATLAS.redesignVersion, "2.0.0");
    assert.equal(NIFTY500_ATLAS.superthemes.length, 12);
    assert.equal(NIFTY500_ATLAS.characteristicGroups.length, 4);
    assert.equal(NIFTY500_ATLAS.visualStories.length, 12);
    assert.equal(NIFTY500_ATLAS.interactiveAssemblies.length, 8);
    assert.equal(NIFTY500_ATLAS.heroIllustration, "/illustrations/editorial/hero_indian_economy.png");

    // Zero superseded /illustrations/3d/ paths anywhere in the atlas
    assert.equal(JSON.stringify(NIFTY500_ATLAS).includes("/illustrations/3d/"), false);

    // Every BUSINESS_ACTIVITY theme maps to exactly 1 primary supertheme; ZERO duplicates & ZERO single-card branches
    const primarySeen = new Set();
    for (const sup of NIFTY500_ATLAS.superthemes) {
      assert.ok(
        sup.heroIllustration.startsWith("/illustrations/editorial/super_") ||
          sup.heroIllustration === "/illustrations/sketch_super_urbanisation.png",
        `${sup.id} must use verified technical editorial hero illustration, got ${sup.heroIllustration}`
      );
      assert.ok(sup.heroFallbackIllustration?.startsWith("/illustrations/sketch_super_"), `${sup.id} missing fallback sketch`);
      assert.ok(
        sup.presentationMode === "spatial_scene" || sup.presentationMode === "independent_collection",
        `${sup.id} missing presentationMode`
      );
      assert.ok(sup.hotspots.length >= 3, `${sup.id} must define >=3 interactive hotspots`);
      assert.ok(sup.branches.length >= 1, `${sup.id} must define >=1 branch`);
      for (const br of sup.branches) {
        assert.ok(br.themeIds.length >= 2, `Single-card redundant branch forbidden: ${sup.id}.${br.id}`);
        for (const tid of br.primaryThemeIds) {
          assert.equal(primarySeen.has(tid), false, `Duplicate primary supertheme assignment for ${tid}`);
          primarySeen.add(tid);
        }
      }
    }
    const businessThemes = NIFTY500_ATLAS.themeCards.filter((t) => t.themeKind === "BUSINESS_ACTIVITY");
    assert.equal(businessThemes.length, 90);
    assert.equal(primarySeen.size, 90);

    // Verified Energy & Power wind-turbine hotspot coordinates (fixing floating hotspot)
    const energySup = NIFTY500_ATLAS.superthemes.find((s) => s.id === "sup_energy_power");
    const windHs = energySup.hotspots.find((h) => h.id === "hs_enp_wind");
    assert.deepEqual({ x: windHs.x, y: windHs.y }, { x: 76, y: 24 });

    // Catalogue hygiene: Quick Commerce belongs to Changing Indian Consumer, NOT Travel & Leisure
    const travelSup = NIFTY500_ATLAS.superthemes.find((s) => s.id === "sup_travel_leisure");
    assert.equal(travelSup.presentationMode, "independent_collection");
    assert.equal(travelSup.branches.length, 1);
    const travelTids = travelSup.branches.flatMap((b) => b.themeIds);
    assert.equal(travelTids.includes("thm_quick_commerce_food_delivery"), false);
    assert.equal(getAtlasThemeCardById("thm_quick_commerce_food_delivery").primarySuperthemeId, "sup_indian_consumer");

    // Multi-parent Home Loans: primary in Urbanisation, secondary in Banking, Credit & Insurance
    const homeLoans = getAtlasThemeCardById("thm_home_loans");
    assert.equal(homeLoans.primarySuperthemeId, "sup_urbanisation");
    assert.ok(homeLoans.secondarySuperthemeIds.includes("sup_banking_credit"));

    // All 6 §8 visual storytelling paradigms represented + Electricity supply chain separates Equipment & inputs
    const storyById = new Map(NIFTY500_ATLAS.visualStories.map((s) => [s.storyId, s]));
    const paradigms = new Set(NIFTY500_ATLAS.visualStories.map((s) => s.paradigm));
    for (const p of [
      "physical_supply_chain",
      "product_decomposition",
      "financial_flow",
      "cause_and_effect",
      "infrastructure_ecosystem",
      "business_lifecycle",
    ]) {
      assert.ok(paradigms.has(p), `Missing visualStories paradigm '${p}'`);
    }
    const powerStory = storyById.get("story_power_grid_chain");
    assert.deepEqual(
      powerStory.nodes.filter((n) => n.group === "primary").map((n) => n.id),
      ["grid_gen", "grid_lines", "grid_dist"]
    );
    assert.deepEqual(
      powerStory.nodes.filter((n) => n.group === "support").map((n) => n.id),
      ["grid_hv", "grid_raw"]
    );
    const powerStageImgs = powerStory.nodes.map((n) => n.illustration);
    assert.equal(new Set(powerStageImgs).size, powerStageImgs.length, "Electricity stages must use distinct illustrations");
    assert.equal(
      storyById.get("story_robotics_decomposition").nodes.find((n) => n.id === "rob_hub")?.group,
      "primary"
    );
    assert.equal(
      storyById.get("story_ev_decomposition").nodes.find((n) => n.id === "ev_hub")?.group,
      "primary"
    );

    // #165 Rates Fall vs Rates Remain High factual separation: distinct stories, zero "Surplus cash earns more" on Rates Fall!
    const ratesHigh = getAtlasThemeCardById("thm_rates_remain_high");
    const ratesFall = getAtlasThemeCardById("thm_rates_fall");
    assert.equal(ratesHigh.visualStoryId, "story_rates_high_cause_effect");
    assert.equal(ratesFall.visualStoryId, "story_rates_fall_cause_effect");
    assert.equal(/surplus cash earns more/i.test(JSON.stringify(storyById.get("story_rates_fall_cause_effect"))), false);

    // #165 Macro scenario stories NEVER attach to business themes (e.g. Airlines has NO Crude Oil story!)
    assert.equal(getAtlasThemeCardById("thm_airlines_airports_travel").visualStoryId, null);
    assert.ok(
      getAtlasThemeCardById("thm_airlines_airports_travel").economicSensitivities.some(
        (s) => s.themeId === "thm_falling_crude_oil"
      )
    );

    // 8 Explore visually Assemblies wired cleanly (4 cad_layers + 4 hotspots with demonstrated/adjacent split)
    const assemblyIds = new Set(NIFTY500_ATLAS.interactiveAssemblies.map((a) => a.assemblyId));
    for (const aid of [
      "assembly_robotics",
      "assembly_metro",
      "assembly_ev",
      "assembly_datacentre",
      "assembly_aircraft",
      "assembly_power_transformers",
      "assembly_semiconductor_fab",
      "assembly_industrial_machinery",
    ]) {
      assert.ok(assemblyIds.has(aid), `Missing interactive assembly '${aid}'`);
    }
    assert.equal(
      NIFTY500_ATLAS.interactiveAssemblies.filter((a) => a.interactionMode === "cad_layers").length,
      4
    );
    assert.equal(
      NIFTY500_ATLAS.interactiveAssemblies.filter((a) => a.interactionMode === "hotspots").length,
      4
    );
    for (const asm of NIFTY500_ATLAS.interactiveAssemblies) {
      if (asm.interactionMode === "cad_layers") {
        assert.ok(asm.overviewImage.startsWith("/illustrations/editorial/asm_"), `${asm.assemblyId} must use editorial CAD overview`);
        for (const part of asm.parts) {
          assert.ok(part.highlightImage.startsWith("/illustrations/editorial/asm_"), `${asm.assemblyId}.${part.id} must use editorial CAD highlight`);
        }
      } else {
        assert.ok(
          asm.overviewImage.startsWith("/illustrations/editorial/") || asm.overviewImage.startsWith("/illustrations/sketch_"),
          `${asm.assemblyId} invalid hotspot overviewImage`
        );
      }
      for (const part of asm.parts) {
        assert.ok(Array.isArray(part.demonstratedCompanySymbols), `${asm.assemblyId}.${part.id} missing demonstratedCompanySymbols`);
        assert.ok(Array.isArray(part.adjacentCompanySymbols), `${asm.assemblyId}.${part.id} missing adjacentCompanySymbols`);
      }
    }
    assert.equal(getAtlasThemeCardById("thm_robotics").assemblyId, "assembly_robotics");
    assert.equal(getAtlasThemeCardById("thm_metro_urban_rail").assemblyId, "assembly_metro");
    assert.equal(getAtlasThemeCardById("thm_ev_components").assemblyId, "assembly_ev");
    assert.equal(getAtlasThemeCardById("thm_datacentre_cooling_power").assemblyId, "assembly_datacentre");
    assert.equal(getAtlasThemeCardById("thm_airlines_airports_travel").assemblyId, "assembly_aircraft");
    assert.equal(getAtlasThemeCardById("thm_transformer_grid_bottlenecks").assemblyId, "assembly_power_transformers");
    assert.equal(getAtlasThemeCardById("thm_semiconductor_packaging_esdm").assemblyId, "assembly_semiconductor_fab");
    assert.equal(getAtlasThemeCardById("thm_industrial_machinery_automation").assemblyId, "assembly_industrial_machinery");

    // V6/V7 P0 500-Company Profile Illustration Accuracy & Crisp 1-Sentence Descriptions (#223, #224, #298)
    assert.equal(getAtlasCompanyBySymbol("IRCTC")?.profileIllustration, "/illustrations/sketch_railway_modernisation.png");
    assert.equal(getAtlasCompanyBySymbol("GMRAIRPORT")?.profileIllustration, "/illustrations/editorial/super_travel_leisure.png");
    assert.equal(getAtlasCompanyBySymbol("INDIGO")?.profileIllustration, "/illustrations/editorial/co_indigo.png");
    assert.equal(getAtlasCompanyBySymbol("PVRINOX")?.profileIllustration, "/illustrations/editorial/ed_cinema_auditorium_section.png");
    assert.equal(getAtlasCompanyBySymbol("CUPID")?.profileIllustration, "/illustrations/editorial/ed_thm_sexual_reproductive_health.png");
    assert.equal(getAtlasCompanyBySymbol("COALINDIA")?.profileIllustration, "/illustrations/editorial/ed_thm_coal_mining_engineering.png");
    assert.equal(getAtlasCompanyBySymbol("MARUTI")?.profileIllustration, "/illustrations/editorial/ed_thm_passenger_commercial_vehicles.png");
    assert.equal(getAtlasCompanyBySymbol("AMBER")?.profileIllustration, "/illustrations/editorial/ed_thm_cooling_heat_resilience.png");
    assert.equal(getAtlasCompanyBySymbol("ASTRAL")?.profileIllustration, "/illustrations/editorial/ed_thm_plumbing_sanitation.png");
    for (const omittedSym of ["BLS", "TBOTEK", "SUNTV", "ZEEL", "PFOCUS", "AFFLE", "REDINGTON", "AVANTIFEED", "MMTC", "GODFRYPHLP"]) {
      assert.equal(getAtlasCompanyBySymbol(omittedSym)?.profileIllustration, null, `${omittedSym} must omit profileIllustration (null)`);
    }
    assert.equal(
      getAtlasCompanyBySymbol("SONACOMS")?.businessOverview,
      "Makes precision gears, EV motors, and railway braking systems, with an emerging robotics business."
    );
    assert.equal(
      getAtlasCompanyBySymbol("TITAN")?.businessOverview,
      "India's largest organised jewellery and watch retailer, operating Tanishq, CaratLane, Titan, and Eye+."
    );
    // V6 P0 Company-level macro purity: IRCTC and CUPID are strictly absent from thm_falling_crude_oil
    assert.equal(isCompanyActiveInAtlasTheme("IRCTC", "thm_falling_crude_oil"), false);
    assert.equal(isCompanyActiveInAtlasTheme("CUPID", "thm_falling_crude_oil"), false);

    // Supply-Chain Purity + 118/118 Strictly Unique Technical Editorial Illustrations (12 superthemes + 106 LIVE themes)
    const illustrationRegistry = JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, "packages/ontology/data/illustration-registry.json"), "utf8")
    );
    const seenAtlasIllustrationPaths = new Map();
    for (const sup of NIFTY500_ATLAS.superthemes) {
      const regSup = illustrationRegistry.superthemes[sup.id];
      assert.ok(regSup, `Supertheme ${sup.id} missing in illustration-registry.json`);
      assert.equal(sup.heroIllustration, regSup.path, `Supertheme ${sup.id} heroIllustration must match registry 1:1`);
      assert.equal(
        seenAtlasIllustrationPaths.has(sup.heroIllustration),
        false,
        `Duplicate illustration path ${sup.heroIllustration}`
      );
      seenAtlasIllustrationPaths.set(sup.heroIllustration, `supertheme:${sup.id}`);
    }

    const umbrellaTrends = new Set([
      "thm_urbanisation",
      "thm_china_plus_one",
      "thm_holding_companies_investment_groups",
    ]);
    const kindByTheme = new Map(NIFTY500_ATLAS.themeCards.map((t) => [t.themeId, t.themeKind]));
    let roleGroupedCount = 0;
    let editorialCount = 0;
    let typographyCount = 0;
    const scDown = new Set();
    const scUp = new Set();

    for (const card of NIFTY500_ATLAS.themeCards) {
      if (card.visualStoryId) {
        const st = storyById.get(card.visualStoryId);
        if (card.themeKind !== "MACRO_SCENARIO") {
          assert.notEqual(
            st?.paradigm,
            "cause_and_effect",
            `Macro cause_and_effect story ${card.visualStoryId} leaked onto ${card.themeId} (${card.themeKind})`
          );
        }
      }

      const regTheme = illustrationRegistry.themes[card.themeId];
      assert.ok(regTheme, `Theme ${card.themeId} missing in illustration-registry.json`);
      editorialCount += 1;
      assert.equal(card.illustrationMode, "editorial", `${card.themeId} must use illustrationMode="editorial"`);
      assert.equal(card.sketchImage, regTheme.path, `${card.themeId} sketchImage must match illustration-registry.json 1:1`);
      assert.ok(
        card.sketchImage?.startsWith("/illustrations/editorial/") ||
          card.sketchImage?.startsWith("/illustrations/sketch_"),
        `${card.themeId} invalid editorial sketchImage: ${card.sketchImage}`
      );
      assert.equal(
        seenAtlasIllustrationPaths.has(card.sketchImage),
        false,
        `Duplicate illustration path ${card.sketchImage} shared with ${seenAtlasIllustrationPaths.get(card.sketchImage)}`
      );
      seenAtlasIllustrationPaths.set(card.sketchImage, `theme:${card.themeId}`);

      if (card.themeKind !== "BUSINESS_ACTIVITY") {
        assert.equal(card.valueChainEdges.length, 0, `${card.themeId} non-business theme must have 0 supply-chain edges`);
      }

      if (card.roleGroups?.length) {
        roleGroupedCount += 1;
        const validRg = new Set(card.roleGroups.map((g) => g.id));
        for (const m of card.activeMembers) {
          assert.ok(validRg.has(m.roleGroupId), `${card.themeId}:${m.nseSymbol} invalid roleGroupId`);
        }
      }

      for (const sens of card.economicSensitivities ?? []) {
        assert.equal(/supplies no component/i.test(sens.explanation ?? ""), false, `Leaked copy in ${card.themeId} sensitivity`);
      }
      for (const adj of card.adjacentThemes ?? []) {
        assert.ok((adj.label ?? "").split(/\s+/).length <= 3, `Sentence-length pill label on ${card.themeId} -> ${adj.targetThemeId}: ${adj.label}`);
      }

      for (const edge of card.valueChainEdges) {
        assert.equal(
          /connects operationally/i.test(`${edge.relationshipVerb} ${edge.description ?? ""}`),
          false,
          `Generic boilerplate edge detected on ${card.themeId} -> ${edge.targetThemeId}`
        );
        assert.equal(card.themeKind, "BUSINESS_ACTIVITY");
        assert.equal(kindByTheme.get(edge.targetThemeId), "BUSINESS_ACTIVITY");
        assert.equal(umbrellaTrends.has(card.themeId), false, `Umbrella source ${card.themeId} in valueChainEdges`);
        assert.equal(umbrellaTrends.has(edge.targetThemeId), false, `Umbrella target ${edge.targetThemeId} in valueChainEdges`);
        assert.ok(
          edge.edgeType === "INDUSTRY_DEPENDENCY" || edge.edgeType === "ENABLES_DOWNSTREAM",
          `Non-supply edgeType ${edge.edgeType} leaked into ${card.themeId}.valueChainEdges`
        );
        assert.ok(typeof edge.reverseVerb === "string" && edge.reverseVerb.length > 0);
        if (edge.edgeType === "ENABLES_DOWNSTREAM") {
          scDown.add(`${card.themeId}->${edge.targetThemeId}`);
        } else {
          scUp.add(`${edge.targetThemeId}->${card.themeId}`);
        }
      }
    }
    assert.equal(editorialCount, 106);
    assert.equal(typographyCount, 0);
    assert.equal(seenAtlasIllustrationPaths.size, 118);
    assert.equal(scDown.size, scUp.size);
    for (const pair of scDown) {
      assert.ok(scUp.has(pair), `Asymmetric supply-chain pair: ${pair}`);
    }
    assert.ok(roleGroupedCount >= 69, `Expected >=69 role-grouped themes, got ${roleGroupedCount}`);

    // Robotics purity check: Defence/Aerospace is NOT an upstream/downstream supply-chain edge of Robotics!
    const robEdges = getAtlasThemeCardById("thm_robotics").valueChainEdges.map((e) => e.targetThemeId);
    assert.equal(robEdges.includes("thm_defence_aerospace_shipbuilding"), false);
    assert.equal(robEdges.includes("thm_china_plus_one"), false);

    // Primary-PDF financial accuracy & Indian currency unit spot checks (§8 & #165)
    const bhelMach = getAtlasThemeCardById("thm_industrial_machinery_automation").activeMembers.find((m) => m.nseSymbol === "BHEL");
    assert.equal(/100% of/i.test(bhelMach.materialityBasis ?? ""), false);
    const amberCool = getAtlasThemeCardById("thm_cooling_heat_resilience").activeMembers.find((m) => m.nseSymbol === "AMBER");
    assert.match(amberCool.materialityBasis ?? "", /8,562\.86/);
    const sonaC1 = getAtlasThemeCardById("thm_china_plus_one").activeMembers.find((m) => m.nseSymbol === "SONACOMS");
    assert.match(sonaC1.materialityBasis ?? "", /49%/);
    const hdfcHl = getAtlasThemeCardById("thm_home_loans").activeMembers.find((m) => m.nseSymbol === "HDFCBANK");
    assert.match(hdfcHl.plainShareSummary ?? "", /9\.21 lakh crore/);

    // All 8 macro scenarios carry bespoke ed_scen_*.png plates, roleGroups, concise directorySummary, and zero "Scenario lens"
    const scenarios = NIFTY500_ATLAS.themeCards.filter((t) => t.themeKind === "MACRO_SCENARIO");
    assert.equal(scenarios.length, 8);
    for (const sc of scenarios) {
      assert.ok(sc.sketchImage?.startsWith("/illustrations/editorial/ed_scen_"), `${sc.themeId} missing bespoke scenario plate`);
      assert.ok(sc.roleGroups?.length >= 2, `${sc.themeId} must define business-role groups`);
      assert.equal(/scenario lens/i.test(`${sc.oneLineThesis} ${sc.shortThesis ?? ""}`), false, `${sc.themeId} leaked "Scenario lens"`);
      assert.ok(sc.macroDetails?.directorySummary?.length >= 20, `${sc.themeId} missing directorySummary`);
      assert.ok(sc.macroDetails?.mechanisms?.length >= 2, `${sc.themeId} missing structured mechanisms`);
      assert.ok(sc.macroDetails?.counteractingFactors?.length >= 2, `${sc.themeId} missing counteractingFactors`);
      assert.ok(sc.macroDetails?.dominanceConditions?.length >= 2, `${sc.themeId} missing dominanceConditions`);
    }

    // Gold Prices Change (#165): Gold-backed lenders (6) + Jewellery retailers (3) + RBI tiered LTV (85%/80%/75%) + interactiveComparison
    const goldScen = getAtlasThemeCardById("thm_gold_prices_change");
    assert.deepEqual(goldScen.roleGroups.map((g) => g.label), ["Gold-backed lenders", "Jewellery retailers"]);
    assert.equal(goldScen.activeMembers.filter((m) => m.roleGroupId === "gold_lenders").length, 6);
    assert.equal(goldScen.activeMembers.filter((m) => m.roleGroupId === "gold_jewellers").length, 3);
    assert.equal(goldScen.macroDetails.interactiveComparison.states.length, 2);
    assert.match(JSON.stringify(goldScen.macroDetails), /85%.*80%.*75%/);
    assert.equal(/regulatory 75% ltv caps/i.test(JSON.stringify(goldScen.macroDetails)), false);
  });
});
