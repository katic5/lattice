import { useEffect, useState, useSyncExternalStore } from "react";
import { resolveAssetUrl } from "../data/store";

// ---------------------------------------------------------------------------
// Public Types & Size Tokens
// ---------------------------------------------------------------------------

export type CompanyLogoSize = "xs" | "sm" | "md" | "lg" | "xl";

export const COMPANY_LOGO_SIZES: Readonly<Record<CompanyLogoSize, number>> = {
  xs: 24,
  sm: 30,
  md: 38,
  lg: 48,
  xl: 60,
};

export interface LogoManifestEntry {
  readonly path: string;
  readonly bytes: number;
}

export interface LogoManifest {
  readonly schemaVersion?: string;
  readonly generatedAtIso?: string;
  readonly rosterEffectiveDate?: string | null;
  readonly totalUniverse: number;
  readonly matchedCount: number;
  readonly missingCount: number;
  readonly missingSymbols: readonly string[];
  readonly logos: Readonly<Record<string, LogoManifestEntry>>;
}

export interface CompanyLogoProps {
  readonly symbol: string;
  readonly name: string;
  readonly size?: CompanyLogoSize;
  readonly logoPath?: string | null;
  readonly className?: string;
}

// ---------------------------------------------------------------------------
// Module-Level Singleton Manifest Cache (Zero Redundant Fetches, Zero 404s)
// ---------------------------------------------------------------------------

type ManifestStatus = "idle" | "loading" | "loaded" | "error";

interface ManifestStoreState {
  readonly status: ManifestStatus;
  readonly manifest: LogoManifest | null;
}

let storeState: ManifestStoreState = {
  status: "idle",
  manifest: null,
};

let inflightManifestPromise: Promise<LogoManifest | null> | null = null;
const subscribers = new Set<() => void>();

function emitManifestChange(): void {
  for (const listener of subscribers) {
    listener();
  }
}

function subscribeManifest(listener: () => void): () => void {
  subscribers.add(listener);
  return () => {
    subscribers.delete(listener);
  };
}

function getManifestSnapshot(): ManifestStoreState {
  return storeState;
}

function resolvePublicAssetPath(assetPath: string): string {
  return resolveAssetUrl(assetPath);
}

function normalizeSymbol(symbol: string): string {
  return symbol.trim().toUpperCase();
}

function lookupLogoPath(manifest: LogoManifest | null, symbol: string): string | null {
  if (!manifest || !manifest.logos) return null;
  const clean = normalizeSymbol(symbol);
  if (!clean) return null;

  const direct = manifest.logos[clean];
  if (direct && typeof direct.path === "string" && direct.path.length > 0) {
    return direct.path;
  }

  // Tolerate underscore variant lookup if a caller passes a sanitized stem (e.g. M_M -> M&M)
  if (clean.includes("_")) {
    const withAmpersand = manifest.logos[clean.replace(/_/g, "&")];
    if (withAmpersand && typeof withAmpersand.path === "string" && withAmpersand.path.length > 0) {
      return withAmpersand.path;
    }
  }

  return null;
}

/**
 * Allows an external store (e.g. store.ts) to hydrate the shared logo manifest
 * cache once loaded, avoiding duplicate network requests.
 */
export function primeLogoManifest(manifest: LogoManifest): void {
  if (!manifest || typeof manifest !== "object" || !manifest.logos) return;
  storeState = {
    status: "loaded",
    manifest,
  };
  emitManifestChange();
}

/**
 * Synchronously reads a cached logo path if /logos/manifest.json has loaded.
 */
export function getCachedLogoPath(symbol: string): string | null {
  return lookupLogoPath(storeState.manifest, symbol);
}

/**
 * Fetches and caches /logos/manifest.json exactly once per session.
 * Never throws; resolves to null if offline or unavailable.
 */
export function loadLogoManifest(): Promise<LogoManifest | null> {
  if (storeState.status === "loaded") {
    return Promise.resolve(storeState.manifest);
  }
  if (inflightManifestPromise) {
    return inflightManifestPromise;
  }
  if (typeof fetch !== "function") {
    storeState = { status: "error", manifest: null };
    emitManifestChange();
    return Promise.resolve(null);
  }

  storeState = { status: "loading", manifest: null };
  emitManifestChange();

  const url = resolvePublicAssetPath("/logos/manifest.json");
  inflightManifestPromise = fetch(url, {
    headers: { Accept: "application/json" },
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const parsed = (await response.json()) as Partial<LogoManifest>;
      if (!parsed || typeof parsed !== "object" || !parsed.logos) {
        throw new Error("Invalid logo manifest payload");
      }
      const manifest: LogoManifest = {
        schemaVersion: parsed.schemaVersion,
        generatedAtIso: parsed.generatedAtIso,
        rosterEffectiveDate: parsed.rosterEffectiveDate,
        totalUniverse: parsed.totalUniverse ?? Object.keys(parsed.logos).length,
        matchedCount: parsed.matchedCount ?? Object.keys(parsed.logos).length,
        missingCount: parsed.missingCount ?? 0,
        missingSymbols: Array.isArray(parsed.missingSymbols) ? parsed.missingSymbols : [],
        logos: parsed.logos,
      };
      storeState = { status: "loaded", manifest };
      emitManifestChange();
      return manifest;
    })
    .catch(() => {
      storeState = { status: "error", manifest: null };
      emitManifestChange();
      return null;
    })
    .finally(() => {
      inflightManifestPromise = null;
    });

  return inflightManifestPromise;
}

// ---------------------------------------------------------------------------
// Visual Geometry & Mineral Monogram Fallback
// ---------------------------------------------------------------------------

interface SizeSpec {
  readonly box: number;
  readonly padding: number;
  readonly outerRadius: number;
  readonly innerRadius: number;
  readonly fontSize: number;
}

const SIZE_SPECS: Readonly<Record<CompanyLogoSize, SizeSpec>> = {
  xs: { box: 24, padding: 2, outerRadius: 6, innerRadius: 4, fontSize: 9.5 },
  sm: { box: 30, padding: 2, outerRadius: 7, innerRadius: 5, fontSize: 11 },
  md: { box: 38, padding: 3, outerRadius: 9, innerRadius: 6, fontSize: 13 },
  lg: { box: 48, padding: 4, outerRadius: 11, innerRadius: 7, fontSize: 16 },
  xl: { box: 60, padding: 5, outerRadius: 13, innerRadius: 8, fontSize: 20 },
};

interface MineralTone {
  readonly bg: string;
  readonly ink: string;
  readonly border: string;
}

/**
 * Refined mineral-toned swatches harmonizing with Lattice's Alabaster & Mineral
 * Atelier tokens (all >= 7:1 AAA text contrast). Used ONLY as fallback when no
 * genuine logo exists in manifest.json or an image fails to load.
 */
const MINERAL_FALLBACK_TONES: readonly MineralTone[] = [
  { bg: "#E8EFF6", ink: "#1E4466", border: "#C3D4E6" }, // Prussian indigo
  { bg: "#E7F0EA", ink: "#1F4938", border: "#C2D8CA" }, // Botanical sage
  { bg: "#F1EFE0", ink: "#464323", border: "#D9D5B9" }, // Olive sand
  { bg: "#F5EBE6", ink: "#683529", border: "#E2C9BF" }, // Pale clay
  { bg: "#EFEBF6", ink: "#453463", border: "#D5CBE6" }, // Muted lavender
];

const IGNORED_NAME_WORDS = new Set([
  "LTD",
  "LTD.",
  "LIMITED",
  "INDIA",
  "THE",
  "OF",
  "AND",
  "&",
  "CO",
  "CO.",
  "COMPANY",
  "CORPORATION",
  "CORP",
  "CORP.",
  "ENTERPRISES",
  "HOLDINGS",
  "INDUSTRIES",
]);

function pickMineralTone(seed: string): MineralTone {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return MINERAL_FALLBACK_TONES[hash % MINERAL_FALLBACK_TONES.length];
}

function buildMonogram(name: string, symbol: string): string {
  const words = name
    .trim()
    .split(/[\s\-_/]+/)
    .map((part) => part.replace(/[^A-Za-z0-9]/g, ""))
    .filter((part) => part.length > 0);

  const meaningful = words.filter((w) => !IGNORED_NAME_WORDS.has(w.toUpperCase()));
  const sourceWords = meaningful.length > 0 ? meaningful : words;

  if (sourceWords.length >= 2) {
    return `${sourceWords[0][0]}${sourceWords[1][0]}`.toUpperCase();
  }
  if (sourceWords.length === 1 && sourceWords[0].length >= 2) {
    return sourceWords[0].slice(0, 2).toUpperCase();
  }

  const cleanSymbol = symbol.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  if (cleanSymbol.length >= 2) {
    return cleanSymbol.slice(0, 2);
  }
  return cleanSymbol || "?";
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * Clean, zero-glitch, accessible company logo badge (§11).
 *
 * - Never fires speculative 404 requests for missing symbols: checks explicit
 *   `logoPath` first, then the singleton-cached `/logos/manifest.json`.
 * - Frames diverse aspect ratios and brand backgrounds in a crisp white/ivory
 *   hairline container (`object-fit: contain`, zero clipping or distortion).
 * - Falls back to a refined mineral-toned monogram only when no verified logo
 *   is available or an image load error occurs.
 */
export function CompanyLogo({
  symbol,
  name,
  size = "md",
  logoPath,
  className,
}: CompanyLogoProps) {
  const spec = SIZE_SPECS[size] ?? SIZE_SPECS.md;
  const normalizedSymbol = normalizeSymbol(symbol);
  const displayLabel = name.trim() || normalizedSymbol;

  const explicitPath =
    typeof logoPath === "string" && logoPath.trim().length > 0
      ? logoPath.trim()
      : null;

  const manifestSnapshot = useSyncExternalStore(
    subscribeManifest,
    getManifestSnapshot,
    getManifestSnapshot
  );

  // Trigger one-time manifest fetch only when no explicit logoPath is provided
  useEffect(() => {
    if (!explicitPath && manifestSnapshot.status === "idle") {
      void loadLogoManifest();
    }
  }, [explicitPath, manifestSnapshot.status]);

  const rawResolvedPath =
    explicitPath ?? lookupLogoPath(manifestSnapshot.manifest, normalizedSymbol);
  const resolvedSrc = rawResolvedPath ? resolvePublicAssetPath(rawResolvedPath) : null;

  // Key failure state by URL so navigating to another symbol resets automatically
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const hasFailed = resolvedSrc !== null && failedSrc === resolvedSrc;

  const isManifestPending =
    !explicitPath &&
    (manifestSnapshot.status === "idle" || manifestSnapshot.status === "loading");

  const baseClass = `company-logo company-logo--${size}`;
  const fullClass = className ? `${baseClass} ${className}` : baseClass;

  // State 1: Genuine verified logo image available
  if (resolvedSrc && !hasFailed) {
    const innerPx = spec.box - spec.padding * 2;
    return (
      <span
        className={fullClass}
        data-logo-symbol={normalizedSymbol}
        data-logo-state="image"
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          width: spec.box,
          height: spec.box,
          padding: spec.padding,
          borderRadius: spec.outerRadius,
          backgroundColor: "#FFFFFF",
          border: "1px solid rgba(28, 31, 36, 0.09)",
          boxSizing: "border-box",
          overflow: "hidden",
          verticalAlign: "middle",
        }}
      >
        <img
          src={resolvedSrc}
          alt={`${displayLabel} logo`}
          width={innerPx}
          height={innerPx}
          loading={size === "lg" || size === "xl" ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          onError={() => setFailedSrc(resolvedSrc)}
          style={{
            display: "block",
            width: "100%",
            height: "100%",
            objectFit: "contain",
            objectPosition: "center",
            borderRadius: spec.innerRadius,
          }}
        />
      </span>
    );
  }

  // State 2: Manifest fetch in flight (first few ms on cold start) — quiet frame, zero monogram flash
  if (isManifestPending) {
    return (
      <span
        className={`${fullClass} company-logo--pending`}
        role="img"
        aria-label={`${displayLabel} logo`}
        data-logo-symbol={normalizedSymbol}
        data-logo-state="pending"
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          width: spec.box,
          height: spec.box,
          borderRadius: spec.outerRadius,
          backgroundColor: "var(--surface-card, #FDFCF9)",
          border: "1px solid rgba(28, 31, 36, 0.09)",
          boxSizing: "border-box",
          verticalAlign: "middle",
        }}
      />
    );
  }

  // State 3: Refined mineral-toned monogram fallback (only when absent or onError)
  const tone = pickMineralTone(normalizedSymbol || displayLabel);
  const monogram = buildMonogram(displayLabel, normalizedSymbol);

  return (
    <span
      className={`${fullClass} company-logo--fallback`}
      role="img"
      aria-label={`${displayLabel} monogram`}
      data-logo-symbol={normalizedSymbol}
      data-logo-state="fallback"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        width: spec.box,
        height: spec.box,
        borderRadius: spec.outerRadius,
        backgroundColor: tone.bg,
        color: tone.ink,
        border: `1px solid ${tone.border}`,
        boxSizing: "border-box",
        fontFamily: 'var(--font-ui-sans, "Inter", -apple-system, BlinkMacSystemFont, sans-serif)',
        fontSize: spec.fontSize,
        fontWeight: 600,
        letterSpacing: "0.02em",
        lineHeight: 1,
        userSelect: "none",
        verticalAlign: "middle",
      }}
    >
      <span aria-hidden="true">{monogram}</span>
    </span>
  );
}

export default CompanyLogo;
