import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  COMMERCIAL_MATURITY,
  EVIDENCE_CERTAINTY,
  FINANCIAL_MATERIALITY,
  lintObjectNeutrality,
} from "../../contracts/src/index.mjs";
import {
  ARCHETYPES_DATA,
  LAUNCH_DATASET,
  ROBOTICS_VERIFIED_SEED,
  THEMES_DATA,
  getCompanyLaunchMemberships,
  getCompanySeedMemberships,
  getGroupedLaunchThemeRoster,
  getGroupedSeedThemeRoster,
  getLaunchThemeCardById,
  getSeedThemeCardById,
  getThemeById,
  isCompanyActiveInLaunchTheme,
  isCompanyActiveInSeedTheme,
  validateOntologyIntegrity,
} from "../src/index.mjs";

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

  it("verifies variable-membership thm_robotics roster has 6 active NIFTY 500 companies with SONACOMS upgraded to SCALING_ORDER_BOOK (Q2 FY27 ~4% / ~Rs 1,000 Cr OB)", () => {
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
    assert.equal(ev.classification.evidenceCertainty, EVIDENCE_CERTAINTY.AUDITED_STATUTORY);
    assert.equal(ev.classification.financialMateriality, FINANCIAL_MATERIALITY.PRIMARY);
    assert.equal(ev.classification.commercialMaturity, COMMERCIAL_MATURITY.AT_SCALE);

    const rail = byTheme.get("thm_railway_modernisation");
    assert.equal(rail.classification.evidenceCertainty, EVIDENCE_CERTAINTY.AUDITED_STATUTORY);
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

    // MTARTECH: Primary At Scale in Data-Centre Power (~67-70% Bloom SOFC) & Meaningful in Precision Eng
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
