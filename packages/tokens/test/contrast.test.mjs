import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import {
  LATTICE_TOKENS,
  PASTEL_FAMILY_IDS,
  THEME_ARCHETYPE_IDS,
  blendOverlayOverHex,
  computeWcagContrastRatio,
  getArchetypePastel,
} from "../src/tokens.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const COLORS_CSS_PATH = path.resolve(__dirname, "../src/colors.css");

function parseCssCustomProperties(cssText) {
  const vars = new Map();
  for (const match of cssText.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    vars.set(match[1], match[2].trim());
  }
  return vars;
}

function collectAllHexTokens(node, out = []) {
  if (typeof node === "string") {
    if (/^#[0-9a-fA-F]{6}$/.test(node)) {
      out.push(node.toUpperCase());
    }
    return out;
  }
  if (node && typeof node === "object") {
    for (const value of Object.values(node)) {
      collectAllHexTokens(value, out);
    }
  }
  return out;
}

describe("@lattice/tokens — Light-First Editorial Palette & WCAG 2.1 Contrast Audit", () => {
  const solidSurfaces = {
    canvas: LATTICE_TOKENS.surfaces.canvas,
    card: LATTICE_TOKENS.surfaces.card,
    inset: LATTICE_TOKENS.surfaces.inset,
    hover: LATTICE_TOKENS.surfaces.hover,
    modal: LATTICE_TOKENS.surfaces.modal,
    pillNeutral: LATTICE_TOKENS.surfaces.pillNeutral,
    quoteHighlight: LATTICE_TOKENS.surfaces.quoteHighlight,
  };

  it("enforces light-first editorial restraint with zero pure #FFFFFF glare or pure #000000 halation", () => {
    assert.equal(LATTICE_TOKENS.meta.polarity, "light-first");
    const allHex = collectAllHexTokens(LATTICE_TOKENS);
    assert.ok(allHex.length > 40, "Expected full color token catalog");
    assert.equal(allHex.includes("#FFFFFF"), false, "Must not use stark #FFFFFF glare");
    assert.equal(allHex.includes("#000000"), false, "Must not use pure #000000 halation");

    const cssText = fs.readFileSync(COLORS_CSS_PATH, "utf8");
    const cssVars = parseCssCustomProperties(cssText);
    for (const [varName, value] of cssVars.entries()) {
      assert.notEqual(value.toUpperCase(), "#FFFFFF", `${varName} must not be #FFFFFF`);
      assert.notEqual(value.toUpperCase(), "#000000", `${varName} must not be #000000`);
    }
  });

  it("keeps colors.css custom properties 100% synchronized with tokens.mjs", () => {
    const cssText = fs.readFileSync(COLORS_CSS_PATH, "utf8");
    const cssVars = parseCssCustomProperties(cssText);

    const expectedPairs = [
      ["--surface-canvas", LATTICE_TOKENS.surfaces.canvas],
      ["--surface-card", LATTICE_TOKENS.surfaces.card],
      ["--surface-inset", LATTICE_TOKENS.surfaces.inset],
      ["--surface-hover", LATTICE_TOKENS.surfaces.hover],
      ["--surface-modal", LATTICE_TOKENS.surfaces.modal],
      ["--surface-pill-neutral", LATTICE_TOKENS.surfaces.pillNeutral],
      ["--surface-quote-highlight", LATTICE_TOKENS.surfaces.quoteHighlight],
      ["--border-subtle", LATTICE_TOKENS.borders.subtle],
      ["--border-strong", LATTICE_TOKENS.borders.strong],
      ["--border-focus", LATTICE_TOKENS.borders.focus],
      ["--ink-primary", LATTICE_TOKENS.ink.primary],
      ["--ink-secondary", LATTICE_TOKENS.ink.secondary],
      ["--ink-muted", LATTICE_TOKENS.ink.muted],
      ["--ink-tertiary", LATTICE_TOKENS.ink.tertiary],
      ["--ink-on-accent", LATTICE_TOKENS.ink.onAccent],
      ["--delta-positive", LATTICE_TOKENS.marketSecondary.deltaPositive],
      ["--delta-positive-wash", LATTICE_TOKENS.marketSecondary.deltaPositiveWash],
      ["--delta-negative", LATTICE_TOKENS.marketSecondary.deltaNegative],
      ["--delta-negative-wash", LATTICE_TOKENS.marketSecondary.deltaNegativeWash],
      ["--delta-monochrome", LATTICE_TOKENS.marketSecondary.deltaMonochrome],
      ["--accent-primary", LATTICE_TOKENS.accent.primary],
      ["--accent-hover", LATTICE_TOKENS.accent.hover],
      ["--accent-wash", LATTICE_TOKENS.accent.wash],
      ["--accent-border", LATTICE_TOKENS.accent.border],
    ];

    for (const [cssVar, tokenHex] of expectedPairs) {
      assert.equal(
        cssVars.get(cssVar)?.toUpperCase(),
        tokenHex.toUpperCase(),
        `CSS variable ${cssVar} drifted from tokens.mjs`
      );
    }

    for (const familyId of PASTEL_FAMILY_IDS) {
      const fam = LATTICE_TOKENS.pastelFamilies[familyId];
      assert.equal(cssVars.get(`--pastel-${familyId}-bg`)?.toUpperCase(), fam.bg.toUpperCase());
      assert.equal(
        cssVars.get(`--pastel-${familyId}-subtle`)?.toUpperCase(),
        fam.bgSubtle.toUpperCase()
      );
      assert.equal(
        cssVars.get(`--pastel-${familyId}-border`)?.toUpperCase(),
        fam.border.toUpperCase()
      );
      assert.equal(cssVars.get(`--pastel-${familyId}-ink`)?.toUpperCase(), fam.ink.toUpperCase());
      assert.equal(
        cssVars.get(`--pastel-${familyId}-accent`)?.toUpperCase(),
        fam.accent.toUpperCase()
      );
    }
  });

  it("proves every primary and secondary reading ink pair achieves >= 7.0:1 WCAG AAA across all solid surfaces", () => {
    for (const [surfaceName, bgHex] of Object.entries(solidSurfaces)) {
      const primaryRatio = computeWcagContrastRatio(LATTICE_TOKENS.ink.primary, bgHex);
      assert.ok(
        primaryRatio >= 7.0,
        `Primary ink on ${surfaceName} (${bgHex}) failed AAA: ${primaryRatio.toFixed(2)}:1`
      );

      const secondaryRatio = computeWcagContrastRatio(LATTICE_TOKENS.ink.secondary, bgHex);
      assert.ok(
        secondaryRatio >= 7.0,
        `Secondary ink on ${surfaceName} (${bgHex}) failed AAA: ${secondaryRatio.toFixed(2)}:1`
      );
    }

    // Card and Canvas hero reading floors
    assert.ok(
      computeWcagContrastRatio(LATTICE_TOKENS.ink.primary, LATTICE_TOKENS.surfaces.card) >= 16.0
    );
    assert.ok(
      computeWcagContrastRatio(LATTICE_TOKENS.ink.primary, LATTICE_TOKENS.surfaces.canvas) >= 15.0
    );
  });

  it("proves quiet secondary prices and metadata achieve >= 4.5:1 WCAG AA while receding visually behind primary ink", () => {
    for (const [surfaceName, bgHex] of Object.entries(solidSurfaces)) {
      const mutedRatio = computeWcagContrastRatio(LATTICE_TOKENS.ink.muted, bgHex);
      const tertiaryRatio = computeWcagContrastRatio(LATTICE_TOKENS.ink.tertiary, bgHex);
      const primaryRatio = computeWcagContrastRatio(LATTICE_TOKENS.ink.primary, bgHex);

      assert.ok(
        mutedRatio >= 4.5,
        `Muted/price ink on ${surfaceName} (${bgHex}) failed AA: ${mutedRatio.toFixed(2)}:1`
      );
      assert.ok(
        tertiaryRatio >= 4.5,
        `Tertiary ink on ${surfaceName} (${bgHex}) failed AA: ${tertiaryRatio.toFixed(2)}:1`
      );
      assert.ok(
        mutedRatio < primaryRatio,
        `Secondary price ink on ${surfaceName} should remain calmer than primary ink`
      );
    }

    const posCard = computeWcagContrastRatio(
      LATTICE_TOKENS.marketSecondary.deltaPositive,
      LATTICE_TOKENS.surfaces.card
    );
    const posWash = computeWcagContrastRatio(
      LATTICE_TOKENS.marketSecondary.deltaPositive,
      LATTICE_TOKENS.marketSecondary.deltaPositiveWash
    );
    const negCard = computeWcagContrastRatio(
      LATTICE_TOKENS.marketSecondary.deltaNegative,
      LATTICE_TOKENS.surfaces.card
    );
    const negWash = computeWcagContrastRatio(
      LATTICE_TOKENS.marketSecondary.deltaNegative,
      LATTICE_TOKENS.marketSecondary.deltaNegativeWash
    );

    assert.ok(posCard >= 7.0, `Positive delta on card failed AAA: ${posCard.toFixed(2)}:1`);
    assert.ok(posWash >= 7.0, `Positive delta on wash failed AAA: ${posWash.toFixed(2)}:1`);
    assert.ok(negCard >= 7.0, `Negative delta on card failed AAA: ${negCard.toFixed(2)}:1`);
    assert.ok(negWash >= 4.5, `Negative delta on wash failed AA: ${negWash.toFixed(2)}:1`);
  });

  it("proves signature Prussian Indigo editorial accent achieves >= 7.0:1 WCAG AAA across interactive surfaces", () => {
    for (const bgHex of [
      LATTICE_TOKENS.surfaces.card,
      LATTICE_TOKENS.surfaces.canvas,
      LATTICE_TOKENS.surfaces.inset,
      LATTICE_TOKENS.accent.wash,
    ]) {
      const ratio = computeWcagContrastRatio(LATTICE_TOKENS.accent.primary, bgHex);
      assert.ok(ratio >= 7.0, `Accent primary on ${bgHex} failed AAA: ${ratio.toFixed(2)}:1`);
    }

    const onAccentRatio = computeWcagContrastRatio(
      LATTICE_TOKENS.ink.onAccent,
      LATTICE_TOKENS.accent.primary
    );
    const onHoverRatio = computeWcagContrastRatio(
      LATTICE_TOKENS.ink.onAccent,
      LATTICE_TOKENS.accent.hover
    );
    assert.ok(onAccentRatio >= 7.0, `Ink on accent failed AAA: ${onAccentRatio.toFixed(2)}:1`);
    assert.ok(onHoverRatio >= 7.0, `Ink on accent hover failed AAA: ${onHoverRatio.toFixed(2)}:1`);
  });

  it("covers all 16 Theme Archetypes with subtle pastel families achieving >= 7.0:1 WCAG AAA and dedicates Warm Stone-Amber to Transition Watch", () => {
    assert.equal(THEME_ARCHETYPE_IDS.length, 16);
    assert.equal(Object.keys(LATTICE_TOKENS.archetypeToPastel).length, 16);

    const transitionArchetypes = [];
    for (const archetypeId of THEME_ARCHETYPE_IDS) {
      const pastel = getArchetypePastel(archetypeId);
      assert.ok(PASTEL_FAMILY_IDS.includes(pastel.id));
      if (pastel.id === "transition") {
        transitionArchetypes.push(archetypeId);
      }
    }

    assert.deepEqual(transitionArchetypes, ["ARCH_ECONOMIC_DISRUPTION"]);

    for (const familyId of PASTEL_FAMILY_IDS) {
      const fam = LATTICE_TOKENS.pastelFamilies[familyId];
      const pillRatio = computeWcagContrastRatio(fam.ink, fam.bg);
      const subtleRatio = computeWcagContrastRatio(fam.ink, fam.bgSubtle);
      const accentOnSubtle = computeWcagContrastRatio(fam.accent, fam.bgSubtle);

      assert.ok(
        pillRatio >= 7.0,
        `Pastel family ${familyId} pill contrast failed AAA: ${pillRatio.toFixed(2)}:1`
      );
      assert.ok(
        subtleRatio >= 7.0,
        `Pastel family ${familyId} subtle wash failed AAA: ${subtleRatio.toFixed(2)}:1`
      );
      assert.ok(
        accentOnSubtle >= 4.5,
        `Pastel family ${familyId} accent on subtle failed AA: ${accentOnSubtle.toFixed(2)}:1`
      );
    }

    // Explicit Transition Watch check (#13)
    const tw = getArchetypePastel("ARCH_ECONOMIC_DISRUPTION");
    assert.ok(computeWcagContrastRatio(tw.ink, tw.bg) >= 8.0);
  });

  it("proves every 3-Axis Classification pill (all 13 levels across 3 separate axes) achieves >= 4.5:1 WCAG AA (with >= 6.0:1 actual floor)", () => {
    const axes = LATTICE_TOKENS.classificationAxes;
    assert.deepEqual(Object.keys(axes).sort(), [
      "commercialMaturity",
      "evidenceCertainty",
      "financialMateriality",
    ]);

    for (const [axisName, levels] of Object.entries(axes)) {
      for (const [levelName, pill] of Object.entries(levels)) {
        const ratio = computeWcagContrastRatio(pill.ink, pill.bg);
        assert.ok(
          ratio >= 4.5,
          `3-Axis pill ${axisName}.${levelName} failed AA: ${ratio.toFixed(2)}:1`
        );
        assert.ok(
          ratio >= 6.0,
          `3-Axis pill ${axisName}.${levelName} fell below Lattice 6.0:1 floor: ${ratio.toFixed(2)}:1`
        );
      }
    }
  });

  it("proves the optional Soft Paper-Fade Scrim remains WCAG AAA/AA readable even over dark image pixels", () => {
    const worstCaseCompositedBg = blendOverlayOverHex(
      LATTICE_TOKENS.surfaces.canvas,
      0.9,
      LATTICE_TOKENS.ink.primary
    );
    const primaryRatio = computeWcagContrastRatio(LATTICE_TOKENS.ink.primary, worstCaseCompositedBg);
    const secondaryRatio = computeWcagContrastRatio(
      LATTICE_TOKENS.ink.secondary,
      worstCaseCompositedBg
    );
    const mutedRatio = computeWcagContrastRatio(LATTICE_TOKENS.ink.muted, worstCaseCompositedBg);

    assert.ok(primaryRatio >= 7.0, `Primary ink on scrim failed AAA: ${primaryRatio.toFixed(2)}:1`);
    assert.ok(
      secondaryRatio >= 7.0,
      `Secondary ink on scrim failed AAA: ${secondaryRatio.toFixed(2)}:1`
    );
    assert.ok(mutedRatio >= 4.5, `Muted ink on scrim failed AA: ${mutedRatio.toFixed(2)}:1`);
  });
});
