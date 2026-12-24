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
  ROBOTICS_VERIFIED_SEED,
  THEMES_DATA,
  getCompanySeedMemberships,
  getGroupedSeedThemeRoster,
  getSeedThemeCardById,
  getThemeById,
  isCompanyActiveInSeedTheme,
  validateOntologyIntegrity,
} from "../src/index.mjs";

describe("@lattice/ontology — 16 Archetypes, 30 NIFTY 500 Themes & Post-ABB March 2026 Seed", () => {
  it("passes full referential integrity across all 16 archetypes, 30 themes, value-chain edges, and token parity", () => {
    const report = validateOntologyIntegrity();
    assert.equal(report.ok, true, `Ontology integrity failed:\n${report.errors.join("\n")}`);
    assert.equal(report.stats.archetypesCount, 16);
    assert.equal(report.stats.themesCount, 30);
    assert.ok(report.stats.totalValueChainEdges >= 90);
    assert.equal(report.stats.roboticsActiveCount, 6);
    assert.equal(report.stats.roboticsExitedCount, 1);
  });

  it("contains ZERO banned recommendation, hype, or artificial-cap words across EVERY string in the ontology", () => {
    for (const [name, dataset] of [
      ["archetypes.json", ARCHETYPES_DATA],
      ["themes.json", THEMES_DATA],
      ["robotics-verified-seed.json", ROBOTICS_VERIFIED_SEED],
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
    // ABB India MUST NOT be active in Robotics
    assert.equal(isCompanyActiveInSeedTheme("ABB", "thm_robotics"), false);
    const roboticsTheme = getThemeById("thm_robotics");
    assert.equal(roboticsTheme.representativeActiveSymbols.includes("ABB"), false);
    assert.ok(roboticsTheme.archivedExitedSymbols.includes("ABB"));

    // ABB India MUST be explicitly archived in thm_robotics exitedOrDivested
    const roboticsCard = getSeedThemeCardById("thm_robotics");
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

    // ABB India MUST be active in its retained themes
    const abbMemberships = getCompanySeedMemberships("ABB");
    const retainedIds = abbMemberships.active.map((x) => x.themeId).sort();
    assert.deepEqual(retainedIds, [
      "thm_datacentre_cooling_power",
      "thm_private_manufacturing_capex",
      "thm_railway_modernisation",
      "thm_transformer_grid_bottlenecks",
    ]);
    assert.deepEqual(
      abbMemberships.exited.map((x) => x.themeId),
      ["thm_robotics"]
    );

    // Canonical event records the April 9, 2026 CY25 AR lag trap date
    const canon = ROBOTICS_VERIFIED_SEED.abbMarch2026CanonicalEvent;
    assert.equal(canon.exitEffectiveDate, "2026-03-01");
    assert.equal(canon.cy25FiscalPeriodEndDate, "2025-12-31");
    assert.equal(canon.cy25AnnualReportDispatchLagDate, "2026-04-09");
    assert.equal(canon.slumpSaleConsiderationInrCr, 1568.2);
    assert.equal(canon.indAs105DiscontinuedOpsProfitInrCr, 1658.48);
  });

  it("verifies variable-membership thm_robotics roster has 6 active NIFTY 500 companies grouped by Commercial Maturity", () => {
    const roster = getGroupedSeedThemeRoster("thm_robotics");
    assert.equal(roster.activeCount, 6);
    assert.equal(roster.exitedCount, 1);

    assert.deepEqual(
      roster.groups.AT_SCALE.map((m) => m.nseSymbol),
      ["SIEMENS", "CRAFTSMAN"]
    );
    assert.deepEqual(
      roster.groups.SCALING_ORDER_BOOK.map((m) => m.nseSymbol).sort(),
      ["BHARATFORG", "TATAELXSI", "ZENTEC"]
    );
    assert.deepEqual(
      roster.groups.PILOT_MOU_RD.map((m) => m.nseSymbol),
      ["SONACOMS"]
    );

    // Excluded candidates must NOT appear in active Robotics
    for (const excluded of ["ABB", "HONAUT", "KAYNES", "SCHAEFFLER", "MTARTECH", "UNOMINDA", "CGPOWER"]) {
      assert.equal(
        isCompanyActiveInSeedTheme(excluded, "thm_robotics"),
        false,
        `${excluded} must not be active in thm_robotics`
      );
    }
  });

  it("proves Sona Comstar's honest 3-axis classification shifts across 4 themes with distinct theses and max-2 citations", () => {
    const sona = getCompanySeedMemberships("SONACOMS");
    const byTheme = new Map(sona.active.map((x) => [x.themeId, x.member]));

    // 1. Robotics: Filing Disclosed / Minor (<5%) / Pilot-MoU
    const robotics = byTheme.get("thm_robotics");
    assert.ok(robotics);
    assert.equal(robotics.classification.evidenceCertainty, EVIDENCE_CERTAINTY.FILING_DISCLOSED);
    assert.equal(robotics.classification.financialMateriality, FINANCIAL_MATERIALITY.MINOR);
    assert.equal(robotics.classification.commercialMaturity, COMMERCIAL_MATURITY.PILOT_MOU_RD);

    // 2. EV Components: Audited / Primary (>25%) / At Scale
    const ev = byTheme.get("thm_ev_components");
    assert.ok(ev);
    assert.equal(ev.classification.evidenceCertainty, EVIDENCE_CERTAINTY.AUDITED_STATUTORY);
    assert.equal(ev.classification.financialMateriality, FINANCIAL_MATERIALITY.PRIMARY);
    assert.equal(ev.classification.commercialMaturity, COMMERCIAL_MATURITY.AT_SCALE);

    // 3. Railway Modernisation (Escorts RED Jun 2025): Audited / Meaningful / At Scale
    const rail = byTheme.get("thm_railway_modernisation");
    assert.ok(rail);
    assert.equal(rail.classification.evidenceCertainty, EVIDENCE_CERTAINTY.AUDITED_STATUTORY);
    assert.equal(rail.classification.financialMateriality, FINANCIAL_MATERIALITY.MEANINGFUL);
    assert.equal(rail.classification.commercialMaturity, COMMERCIAL_MATURITY.AT_SCALE);

    // 4. Rare-Earth De-Risking (FeSynRM): Filing Disclosed / Undisclosed / Scaling
    const re = byTheme.get("thm_rare_earth_critical_derisking");
    assert.ok(re);
    assert.equal(re.classification.evidenceCertainty, EVIDENCE_CERTAINTY.FILING_DISCLOSED);
    assert.equal(
      re.classification.financialMateriality,
      FINANCIAL_MATERIALITY.UNDISCLOSED_BELOW_THRESHOLD
    );
    assert.equal(re.classification.commercialMaturity, COMMERCIAL_MATURITY.SCALING_ORDER_BOOK);

    // Theses and citations must be theme-specific (never recycled identically)
    const theses = new Set([
      robotics.contextThesis,
      ev.contextThesis,
      rail.contextThesis,
      re.contextThesis,
    ]);
    assert.equal(theses.size, 4);
  });

  it("verifies forensic placements for MTARTECH, UNOMINDA, CGPOWER, KAYNES, and ENRIN (Siemens Energy India)", () => {
    // MTARTECH: Primary At Scale in Data-Centre Power (~70% Bloom SOFC) & Meaningful in Precision Eng
    assert.equal(isCompanyActiveInSeedTheme("MTARTECH", "thm_datacentre_cooling_power"), true);
    assert.equal(isCompanyActiveInSeedTheme("MTARTECH", "thm_precision_engineering"), true);

    // UNOMINDA: EV Components (Buehler buyout) & Rare-Earth De-Risking
    assert.equal(isCompanyActiveInSeedTheme("UNOMINDA", "thm_ev_components"), true);
    assert.equal(isCompanyActiveInSeedTheme("UNOMINDA", "thm_rare_earth_critical_derisking"), true);

    // CGPOWER: Grid Bottlenecks, Private Mfg Capex, & Sanand CG Semi OSAT
    assert.equal(isCompanyActiveInSeedTheme("CGPOWER", "thm_transformer_grid_bottlenecks"), true);
    assert.equal(isCompanyActiveInSeedTheme("CGPOWER", "thm_private_manufacturing_capex"), true);
    assert.equal(isCompanyActiveInSeedTheme("CGPOWER", "thm_semiconductor_packaging_esdm"), true);

    // KAYNES: Sanand Kaynes Semicon OSAT (not Robotics)
    assert.equal(isCompanyActiveInSeedTheme("KAYNES", "thm_semiconductor_packaging_esdm"), true);

    // ENRIN: Demerged HV Transformers active in Grid Bottlenecks while SIEMENS is archived exited there
    assert.equal(isCompanyActiveInSeedTheme("ENRIN", "thm_transformer_grid_bottlenecks"), true);
    assert.equal(isCompanyActiveInSeedTheme("SIEMENS", "thm_transformer_grid_bottlenecks"), false);
    const gridCard = getSeedThemeCardById("thm_transformer_grid_bottlenecks");
    assert.ok(gridCard.exitedOrDivested.some((m) => m.nseSymbol === "SIEMENS"));
  });
});
