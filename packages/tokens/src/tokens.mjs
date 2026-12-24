/**
 * Lattice Light-First Editorial Design Tokens — "Alabaster & Mineral Atelier"
 * Programmatically verified against WCAG 2.1 AAA/AA contrast requirements.
 */

/**
 * Recursively freeze an object graph so tokens remain immutable at runtime.
 * @template T
 * @param {T} obj
 * @returns {Readonly<T>}
 */
function deepFreeze(obj) {
  if (obj && typeof obj === "object" && !Object.isFrozen(obj)) {
    Object.freeze(obj);
    for (const value of Object.values(obj)) {
      deepFreeze(value);
    }
  }
  return obj;
}

export const PASTEL_FAMILY_IDS = Object.freeze([
  "periwinkle",
  "sand",
  "sage",
  "clay",
  "lavender",
  "transition",
]);

export const THEME_ARCHETYPE_IDS = Object.freeze([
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

export const LATTICE_TOKENS = deepFreeze({
  meta: {
    paletteName: "Alabaster & Mineral Atelier",
    polarity: "light-first",
    version: "1.0.0",
  },

  surfaces: {
    canvas: "#F7F4EE",
    card: "#FDFCF9",
    inset: "#F0EBE1",
    hover: "#EAE3D6",
    modal: "#FAF7F2",
    pillNeutral: "#EFECE5",
    quoteHighlight: "#F5ECD6",
    dock: "rgba(250, 248, 243, 0.90)",
  },

  borders: {
    subtle: "#E6E0D5",
    strong: "#CFC7B8",
    focus: "#1E4466",
  },

  ink: {
    primary: "#1C1F24",
    secondary: "#3D434D",
    muted: "#5A606A",
    tertiary: "#5F646D",
    onAccent: "#FDFCF9",
  },

  marketSecondary: {
    priceInk: "#5A606A",
    deltaPositive: "#245940",
    deltaPositiveWash: "#E9F2ED",
    deltaNegative: "#8C362F",
    deltaNegativeWash: "#F6EBE9",
    deltaMonochrome: "#5A606A",
  },

  accent: {
    primary: "#1E4466",
    hover: "#16344F",
    wash: "#E8F0F6",
    border: "#C1D4E4",
  },

  classificationAxes: {
    evidenceCertainty: {
      DIRECT_FILING: { bg: "#E6EFF6", ink: "#1A3D5C", border: "#BFD2E3" },
      DOCUMENTED: { bg: "#EBEEF2", ink: "#2E3F50", border: "#CBD4DE" },
      PROVISIONAL: { bg: "#F1EDE5", ink: "#474B52", border: "#D8D1C4" },
      UNVERIFIED: { bg: "#FDFCF9", ink: "#555A63", border: "#C8C0B4", dashed: true },
    },
    financialMateriality: {
      CORE: { bg: "#F4EAD8", ink: "#523814", border: "#DFC9A4" },
      MEANINGFUL: { bg: "#F7F0E2", ink: "#5C431E", border: "#E3D4B8" },
      SECONDARY: { bg: "#F2EEE6", ink: "#4E473D", border: "#D9D2C5" },
      UNDISCLOSED: { bg: "#F4F1EB", ink: "#555A63", border: "#CFC8BC", dashed: true },
    },
    commercialMaturity: {
      COMMERCIAL_SCALE: { bg: "#E7F0EB", ink: "#1E4A38", border: "#C0D7C9" },
      SCALING: { bg: "#ECF3EE", ink: "#285342", border: "#CADED2" },
      PILOT_MOU: { bg: "#EFEBF6", ink: "#443463", border: "#D4CAE6" },
      RD_EXPLORATORY: { bg: "#F5EBE7", ink: "#663428", border: "#E2CAC2" },
      DIVESTED_EXITED: { bg: "#EDECE8", ink: "#454950", border: "#CDC8BE" },
    },
  },

  pastelFamilies: {
    periwinkle: {
      id: "periwinkle",
      label: "Dusty Periwinkle",
      bg: "#E8EFF6",
      bgSubtle: "#F2F6FA",
      border: "#C3D4E6",
      ink: "#203D5B",
      accent: "#2B5178",
    },
    sand: {
      id: "sand",
      label: "Olive-Sand Linen",
      bg: "#F1EFE0",
      bgSubtle: "#F8F7EE",
      border: "#D9D5B9",
      ink: "#464323",
      accent: "#625D2E",
    },
    sage: {
      id: "sage",
      label: "Botanical Sage",
      bg: "#E7F0EA",
      bgSubtle: "#F2F7F4",
      border: "#C2D8CA",
      ink: "#1F4938",
      accent: "#2B624C",
    },
    clay: {
      id: "clay",
      label: "Pale Clay",
      bg: "#F5EBE6",
      bgSubtle: "#FAF4F1",
      border: "#E2C9BF",
      ink: "#683529",
      accent: "#8A4535",
    },
    lavender: {
      id: "lavender",
      label: "Muted Lavender-Mist",
      bg: "#EFEBF6",
      bgSubtle: "#F7F4FA",
      border: "#D5CBE6",
      ink: "#453463",
      accent: "#5D4685",
    },
    transition: {
      id: "transition",
      label: "Warm Stone-Amber (Transition Watch)",
      bg: "#F7E8D0",
      bgSubtle: "#FBF3E5",
      border: "#DFBE8E",
      ink: "#623B0C",
      accent: "#8A5412",
    },
  },

  archetypeToPastel: {
    ARCH_INDUSTRY: "sand",
    ARCH_TECHNOLOGY: "periwinkle",
    ARCH_VALUE_CHAIN: "sand",
    ARCH_MACROECONOMIC: "clay",
    ARCH_DEMOGRAPHIC: "lavender",
    ARCH_CONSUMER_BEHAVIOUR: "lavender",
    ARCH_GOVERNMENT_POLICY: "sage",
    ARCH_GEOPOLITICAL: "sage",
    ARCH_ENVIRONMENTAL: "sage",
    ARCH_INFRASTRUCTURE: "clay",
    ARCH_COMMODITY_EXPOSURE: "clay",
    ARCH_BUSINESS_MODEL: "periwinkle",
    ARCH_ECONOMIC_DISRUPTION: "transition",
    ARCH_INDUSTRY_BOTTLENECKS: "periwinkle",
    ARCH_CAPEX_CYCLES: "sand",
    ARCH_FINANCIAL_CHARACTERISTICS: "lavender",
  },

  typography: {
    editorialDisplay: '"Newsreader", Georgia, "Times New Roman", serif',
    uiSans: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    minBodySizePx: 13,
    minEyebrowSizePx: 11.5,
  },

  cardFraming: {
    homePattern: "EDITORIAL_SPLIT_FRAME",
    expandedThemeHeaderPattern: "INSET_EDITORIAL_PLATE",
    optionalStudioDissolveScrim:
      "linear-gradient(to bottom, rgba(247,244,238,0) 0%, rgba(247,244,238,0) 48%, rgba(247,244,238,0.45) 62%, rgba(247,244,238,0.90) 76%, rgba(247,244,238,0.98) 88%, #F7F4EE 100%)",
  },
});

/**
 * Resolve the mineral/botanical pastel family token for a Theme Archetype.
 * @param {string} archetype
 */
export function getArchetypePastel(archetype) {
  const familyId = LATTICE_TOKENS.archetypeToPastel[archetype];
  if (!familyId) {
    throw new RangeError(`Unknown theme archetype: "${archetype}"`);
  }
  return LATTICE_TOKENS.pastelFamilies[familyId];
}

/**
 * Parse a 6-digit hex color string into normalized [r, g, b] channels in [0, 255].
 * @param {string} hex
 * @returns {[number, number, number]}
 */
export function parseHexColor(hex) {
  if (typeof hex !== "string" || !/^#[0-9a-fA-F]{6}$/.test(hex)) {
    throw new TypeError(`Expected 6-digit hex color (e.g. #F7F4EE), received "${hex}"`);
  }
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

/**
 * Compute W3C WCAG 2.1 relative luminance for a 6-digit sRGB hex color.
 * @param {string} hex
 * @returns {number}
 */
export function computeRelativeLuminance(hex) {
  const [r8, g8, b8] = parseHexColor(hex);
  const linearize = (channel8) => {
    const c = channel8 / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linearize(r8) + 0.7152 * linearize(g8) + 0.0722 * linearize(b8);
}

/**
 * Compute W3C WCAG 2.1 contrast ratio between two opaque 6-digit hex colors.
 * @param {string} fgHex
 * @param {string} bgHex
 * @returns {number}
 */
export function computeWcagContrastRatio(fgHex, bgHex) {
  const l1 = computeRelativeLuminance(fgHex);
  const l2 = computeRelativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Alpha-composite a translucent sRGB foreground color over an opaque hex backdrop.
 * Useful for auditing translucent scrims (such as the soft paper-fade dissolve).
 * @param {string} overlayHex
 * @param {number} alpha - Value in [0, 1]
 * @param {string} backdropHex
 * @returns {string}
 */
export function blendOverlayOverHex(overlayHex, alpha, backdropHex) {
  if (typeof alpha !== "number" || alpha < 0 || alpha > 1) {
    throw new RangeError(`Alpha must be between 0 and 1, received ${alpha}`);
  }
  const [or, og, ob] = parseHexColor(overlayHex);
  const [br, bg, bb] = parseHexColor(backdropHex);
  const mix = (o, b) => Math.round(o * alpha + b * (1 - alpha));
  const toHex = (n) => n.toString(16).padStart(2, "0").toUpperCase();
  return `#${toHex(mix(or, br))}${toHex(mix(og, bg))}${toHex(mix(ob, bb))}`;
}
