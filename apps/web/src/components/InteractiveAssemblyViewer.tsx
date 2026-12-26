import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, MutableRefObject } from "react";
import { ArrowRight, ChevronRight, Layers, RotateCcw } from "lucide-react";
import type {
  CompanyProfile,
  InteractiveAssemblyPart,
  InteractiveAssemblyViewerProps,
  ThemeCard,
} from "../data/types";
import {
  isBlender3dAsset,
  isEditorialInkAsset,
  normalizeIndianCurrencyDisplay,
  resolveAssetUrl,
  useLattice,
} from "../data/store";
import { CompanyLogo } from "./CompanyLogo";

interface ResolvedAssemblyCompany {
  readonly symbol: string;
  readonly name: string;
  readonly role?: string | null;
}

interface ResolvedAssemblyCompanyGroups {
  readonly demonstrated: readonly ResolvedAssemblyCompany[];
  readonly adjacent: readonly ResolvedAssemblyCompany[];
}

const STYLE_ID = "lattice-interactive-assembly-viewer-v6-css";

const COMPONENT_CSS = `
.liav-root {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  min-width: 0;
}

.liav-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.liav-header-copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  flex: 1 1 260px;
}

/* Host augments editorial.css .explore-visually__stage with exact aspect-ratio centering
   so (x%, y%) hotspots never drift under mobile/tablet max-height constraints */
.liav-stage-host {
  --liav-stage-max-h: 260px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
}

@media (min-width: 640px) {
  .liav-stage-host {
    --liav-stage-max-h: 440px;
    padding: 10px;
  }
}

@media (min-width: 960px) {
  .liav-stage-host {
    --liav-stage-max-h: 9999px;
    padding: 12px;
  }
}

.liav-stage-frame {
  position: relative;
  width: min(100%, calc((var(--liav-stage-max-h) - 16px) * var(--liav-aspect, 1.333333)));
  aspect-ratio: var(--liav-aspect, 1.333333);
  flex-shrink: 0;
}

.liav-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: fill;
  opacity: 0;
  pointer-events: none;
  user-select: none;
}

.liav-layer[data-active="true"] {
  opacity: 1;
}

.liav-layer--ink {
  mix-blend-mode: multiply !important;
  filter: contrast(1.03);
}

.liav-layer--3d {
  mix-blend-mode: normal !important;
  filter: none !important;
}

@media (prefers-reduced-motion: no-preference) {
  .liav-layer {
    transition: opacity 200ms ease;
  }
}

/* Subtle architectural spotlight halo on single-plate hotspot assemblies */
.liav-hotspot-spotlight {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 78px;
  height: 78px;
  border-radius: 50%;
  border: 1.5px dashed rgba(30, 68, 102, 0.36);
  background: radial-gradient(
    circle,
    rgba(30, 68, 102, 0.11) 0%,
    rgba(30, 68, 102, 0.03) 56%,
    transparent 74%
  );
  pointer-events: none;
  z-index: 2;
  transition: left 200ms ease, top 200ms ease, opacity 160ms ease;
}

.liav-hotspot-pin {
  cursor: pointer;
}

.liav-hotspot-pin[aria-pressed="true"] {
  z-index: 14;
}

.liav-hotspot-pin:hover,
.liav-hotspot-pin:focus-visible {
  z-index: 24;
}

.liav-hotspot-pin:focus-visible {
  outline: 2px solid var(--border-focus);
  outline-offset: 3px;
}

@media (max-width: 639px) {
  .liav-hotspot-pin {
    width: 24px;
    height: 24px;
  }

  .liav-hotspot-pin::after {
    width: 7px;
    height: 7px;
  }
}

/* Hover/focus/active floating callout pill — strictly one visible at a time so labels never collide */
.liav-hotspot-tag {
  display: none;
}

@media (min-width: 640px) {
  .liav-hotspot-tag {
    position: absolute;
    display: inline-flex;
    align-items: center;
    padding: 4px 10px;
    border-radius: var(--radius-xs);
    background-color: rgba(255, 255, 255, 0.98);
    border: 1px solid rgba(28, 31, 36, 0.2);
    color: var(--ink-primary);
    font-size: 0.78rem;
    font-weight: 500;
    line-height: 1.25;
    width: max-content;
    max-width: 210px;
    white-space: normal;
    text-align: left;
    pointer-events: none;
    opacity: 0;
    visibility: hidden;
    box-shadow: 0 2px 6px rgba(28, 31, 36, 0.12);
    transition: opacity 140ms ease, border-color 140ms ease, background-color 140ms ease, color 140ms ease;
  }

  .liav-hotspot-tag--right {
    left: calc(100% + 9px);
    top: 50%;
    transform: translateY(-50%);
  }

  .liav-hotspot-tag--left {
    right: calc(100% + 9px);
    top: 50%;
    transform: translateY(-50%);
  }

  .liav-hotspot-tag--top {
    bottom: calc(100% + 9px);
    left: 50%;
    transform: translateX(-50%);
  }

  .liav-hotspot-tag--bottom {
    top: calc(100% + 9px);
    left: 50%;
    transform: translateX(-50%);
  }

  .liav-hotspot-pin:hover .liav-hotspot-tag,
  .liav-hotspot-pin:focus-visible .liav-hotspot-tag,
  .liav-hotspot-pin[aria-pressed="true"] .liav-hotspot-tag {
    opacity: 1;
    visibility: visible;
  }

  .liav-stage-frame:has(.liav-hotspot-pin:hover)
    .liav-hotspot-pin[aria-pressed="true"]:not(:hover)
    .liav-hotspot-tag {
    opacity: 0;
    visibility: hidden;
  }

  .liav-hotspot-pin:hover .liav-hotspot-tag,
  .liav-hotspot-pin:focus-visible .liav-hotspot-tag {
    border-color: var(--accent-primary);
    color: var(--accent-primary);
  }

  .liav-hotspot-pin[aria-pressed="true"] .liav-hotspot-tag {
    background-color: var(--accent-primary);
    border-color: var(--accent-primary);
    color: var(--ink-on-accent);
  }
}

/* Right-column component selector strip */
.liav-parts-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.liav-part-chip {
  min-height: 38px;
  padding: 6px 12px;
  font-size: 0.84rem;
}

/* Overview subsystem index inside right column when no single part is isolated */
.liav-overview-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.liav-overview-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background-color: var(--surface-secondary);
  border: 1px solid var(--border-subtle);
  text-align: left;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.liav-overview-row:hover {
  background-color: var(--surface-editorial-highlight);
  border-color: var(--border-strong);
}

.liav-overview-row__title {
  font-size: 0.90625rem;
  font-weight: 600;
  color: var(--ink-primary);
  line-height: 1.3;
}

.liav-overview-row__role {
  font-size: 0.8125rem;
  color: var(--ink-secondary);
  line-height: 1.45;
}

.liav-overview-row__meta {
  font-size: 0.76rem;
  font-weight: 500;
  color: var(--accent-primary);
  font-variant-numeric: tabular-nums;
}

/* Selected Component Detail Folio inside the right column */
.liav-detail-panel {
  padding: 16px 16px;
  border-radius: var(--radius-md);
  background-color: var(--surface-editorial-highlight);
  border: 1px solid var(--border-subtle);
  border-left: 3px solid var(--accent-primary);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.liav-companies-list {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
}

@media (min-width: 640px) and (max-width: 959px) {
  .liav-companies-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.liav-company-btn {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  min-height: 52px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background-color: var(--surface-card);
  border: 1px solid var(--border-subtle);
  text-align: left;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.liav-company-btn:hover {
  background-color: var(--surface-secondary);
  border-color: var(--border-strong);
}

.liav-company-btn--adjacent {
  background-color: var(--surface-secondary);
  border-style: dashed;
}

.liav-company-btn--adjacent:hover {
  background-color: var(--surface-card);
  border-style: solid;
  border-color: var(--border-strong);
}

.liav-company-role {
  font-size: 0.8125rem;
  color: var(--ink-secondary);
  line-height: 1.42;
  white-space: normal;
  overflow-wrap: break-word;
}

.liav-group-note {
  margin: 0;
  font-size: 0.76rem;
  line-height: 1.42;
  color: var(--ink-muted);
}

.liav-path-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  min-height: 56px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background-color: var(--surface-secondary);
  border: 1px solid var(--border-subtle);
  text-align: left;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.liav-path-card:hover {
  background-color: var(--surface-editorial-highlight);
  border-color: var(--border-strong);
}

.liav-boundary-note {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--ink-muted);
  line-height: 1.45;
}

@media (prefers-reduced-motion: reduce) {
  .liav-hotspot-spotlight,
  .liav-hotspot-tag,
  .liav-overview-row,
  .liav-company-btn,
  .liav-path-card {
    transition: none;
  }
}
`;

function ensureStylesInjected(): void {
  if (typeof document === "undefined") return;
  if (document.getElementById(STYLE_ID)) return;
  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = COMPONENT_CSS;
  document.head.appendChild(el);
}

function expandProminentJargon(text: string): string {
  if (!text) return text;
  return text
    .replace(/\bwholesale\s+HFCs\b/g, "wholesale housing lenders")
    .replace(/\bHFCs\b/g, "housing finance companies")
    .replace(/\bHFC\b/g, "housing finance company")
    .replace(/\bEBLR\s+loan\s+benchmarks?\b/g, "external-benchmark lending rates")
    .replace(/\bEBLR\s+loans?\b/g, "benchmark-linked loans")
    .replace(/\bEBLR\b/g, "external-benchmark")
    .replace(/\bQAAUM\b/g, "quarterly average assets under management")
    .replace(/\bMTM\b/g, "mark-to-market")
    .replace(/\bEOP\b/g, "period-end")
    .replace(/\bOB\b/g, "order book");
}

function formatEditorialDisplay(text?: string | null): string {
  if (!text) return "";
  return expandProminentJargon(normalizeIndianCurrencyDisplay(text));
}

function clampCoord(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return 50;
  return Math.max(min, Math.min(max, val));
}

function getTagPlacement(x: number, y: number): "left" | "right" | "top" | "bottom" {
  if (x <= 32) return "right";
  if (x >= 68) return "left";
  if (y <= 34) return "bottom";
  if (y >= 72) return "top";
  if (x >= 56) return "left";
  return "right";
}

/**
 * Interactive Split-Pane `Explore visually` Assembly & Hotspot Viewer (V6 §9).
 * - Desktop (>=960px): Sticky ~58% technical illustration stage on the left + synchronized ~42%
 *   component selector and live demonstrated/adjacent company list on the right.
 * - Mobile (<960px): Compact illustration stage on top, pill selector & company groups directly below.
 * - Supports BOTH pixel-locked CAD highlight layers (`interactionMode: "cad_layers"`) and
 *   single-plate clickable editorial hotspots (`interactionMode: "hotspots"`), keeping hotspot
 *   reticles sub-pixel locked to the image's natural aspect ratio at every viewport width.
 * - Explicitly separates `Demonstrated participation` from `Adjacent manufacturing capabilities`.
 */
export function InteractiveAssemblyViewer({
  assembly,
  initialPartId = null,
  onSelectPart,
  onNavigateTheme,
  onNavigateCompany,
  className,
}: InteractiveAssemblyViewerProps) {
  ensureStylesInjected();

  const detailId = useId();
  const {
    getTheme,
    getCompany,
    getThemeSketch,
    getThemeCompanyCountSummary,
    navigate,
    rememberPartSelection,
    rememberViewContext,
    getRememberedViewContext,
  } = useLattice();

  const partBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pinBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hasExploded = Boolean(assembly.explodedImage);

  const routeKey = `theme:${assembly.themeId}`;
  const rememberedPartId =
    initialPartId ?? getRememberedViewContext(routeKey)?.assemblyPartId ?? null;

  // Guard initialization strictly on assembly + restored part identity so manual clicks never snap back
  const initKey = `${assembly.assemblyId}::${rememberedPartId ?? ""}`;
  const lastInitKeyRef = useRef<string | null>(null);

  const [activePartId, setActivePartId] = useState<string | null>(() => {
    if (rememberedPartId && assembly.parts.some((p) => p.id === rememberedPartId)) {
      return rememberedPartId;
    }
    return null;
  });

  const [viewMode, setViewMode] = useState<"overview" | "exploded">(() => {
    if (hasExploded && rememberedPartId && assembly.parts.some((p) => p.id === rememberedPartId)) {
      return "exploded";
    }
    return "overview";
  });

  const [failedUrls, setFailedUrls] = useState<ReadonlySet<string>>(() => new Set());
  const [naturalAspectRatio, setNaturalAspectRatio] = useState<number>(4 / 3);

  useEffect(() => {
    if (lastInitKeyRef.current === initKey) return;
    lastInitKeyRef.current = initKey;

    const validInitial =
      rememberedPartId && assembly.parts.some((p) => p.id === rememberedPartId)
        ? rememberedPartId
        : null;
    setActivePartId(validInitial);
    setViewMode(hasExploded && validInitial ? "exploded" : "overview");
  }, [initKey, rememberedPartId, assembly.parts, hasExploded]);

  useEffect(() => {
    setFailedUrls(new Set());
    setNaturalAspectRatio(4 / 3);
  }, [assembly.assemblyId]);

  // Preload state URLs into browser cache without mounting broken DOM <img> nodes
  useEffect(() => {
    if (typeof Image === "undefined") return;
    const urls = new Set<string>();
    if (assembly.overviewImage) urls.add(resolveAssetUrl(assembly.overviewImage));
    if (assembly.explodedImage) urls.add(resolveAssetUrl(assembly.explodedImage));
    for (const part of assembly.parts) {
      if (part.highlightImage) urls.add(resolveAssetUrl(part.highlightImage));
    }

    const loaders: HTMLImageElement[] = [];
    for (const url of urls) {
      const img = new Image();
      img.decoding = "async";
      img.onerror = () => {
        setFailedUrls((prev) => {
          if (prev.has(url)) return prev;
          const next = new Set(prev);
          next.add(url);
          return next;
        });
      };
      img.src = url;
      loaders.push(img);
    }

    return () => {
      for (const img of loaders) {
        img.onerror = null;
      }
    };
  }, [assembly]);

  const markUrlFailed = useCallback((url: string) => {
    setFailedUrls((prev) => {
      if (prev.has(url)) return prev;
      const next = new Set(prev);
      next.add(url);
      return next;
    });
  }, []);

  const activePart: InteractiveAssemblyPart | null = useMemo(
    () => assembly.parts.find((p) => p.id === activePartId) ?? null,
    [assembly.parts, activePartId]
  );

  const selectPart = useCallback(
    (partId: string | null, nextMode?: "overview" | "exploded") => {
      setActivePartId(partId);
      if (nextMode) {
        setViewMode(nextMode);
      } else if (partId && hasExploded) {
        setViewMode("exploded");
      }
      const scrollY = typeof window !== "undefined" ? Math.round(window.scrollY) : undefined;
      rememberPartSelection(routeKey, partId, scrollY);
      rememberViewContext(routeKey, { assemblyPartId: partId, scrollY });
      onSelectPart?.(partId);
    },
    [routeKey, hasExploded, rememberPartSelection, rememberViewContext, onSelectPart]
  );

  const handleTogglePart = useCallback(
    (part: InteractiveAssemblyPart) => {
      if (activePartId === part.id) {
        selectPart(null, hasExploded ? "exploded" : "overview");
      } else {
        selectPart(part.id, hasExploded ? "exploded" : "overview");
      }
    },
    [activePartId, hasExploded, selectPart]
  );

  const handlePartKeyDown = useCallback(
    (
      e: KeyboardEvent<HTMLButtonElement>,
      index: number,
      refList: MutableRefObject<Array<HTMLButtonElement | null>>
    ) => {
      if (assembly.parts.length === 0) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        const nextIdx = (index + 1) % assembly.parts.length;
        refList.current[nextIdx]?.focus();
        selectPart(assembly.parts[nextIdx].id);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        const prevIdx = (index - 1 + assembly.parts.length) % assembly.parts.length;
        refList.current[prevIdx]?.focus();
        selectPart(assembly.parts[prevIdx].id);
      } else if (e.key === "Escape") {
        e.preventDefault();
        selectPart(null, "overview");
      }
    },
    [assembly.parts, selectPart]
  );

  const primaryTheme = useMemo(
    () => getTheme(assembly.themeId),
    [assembly.themeId, getTheme]
  );

  const primaryMemberSymbols = useMemo(() => {
    const set = new Set<string>();
    for (const member of primaryTheme?.activeMembers ?? []) {
      set.add(member.nseSymbol.toUpperCase());
    }
    return set;
  }, [primaryTheme]);

  const fallbackSketch = useMemo(() => {
    const sketch = getThemeSketch(primaryTheme ?? assembly.themeId);
    const raw = sketch.fallbackSrc || sketch.src || null;
    return raw ? resolveAssetUrl(raw) : null;
  }, [getThemeSketch, primaryTheme, assembly.themeId]);

  const resolvedOverviewUrl = useMemo(
    () => (assembly.overviewImage ? resolveAssetUrl(assembly.overviewImage) : null),
    [assembly.overviewImage]
  );

  const resolvedExplodedUrl = useMemo(
    () => (assembly.explodedImage ? resolveAssetUrl(assembly.explodedImage) : null),
    [assembly.explodedImage]
  );

  const stageLayers = useMemo(() => {
    const layers: Array<{ readonly key: string; readonly src: string; readonly alt: string }> = [];
    const seen = new Set<string>();

    const addLayer = (key: string, rawSrc?: string | null, alt?: string | null) => {
      if (!rawSrc) return;
      const src = resolveAssetUrl(rawSrc);
      if (failedUrls.has(src) || seen.has(src)) return;
      seen.add(src);
      layers.push({ key, src, alt: alt || assembly.title });
    };

    addLayer("overview", assembly.overviewImage, assembly.overviewAlt || `${assembly.title} overview`);
    if (assembly.explodedImage) {
      addLayer(
        "exploded",
        assembly.explodedImage,
        assembly.explodedAlt || `${assembly.title} exploded view`
      );
    }
    for (const part of assembly.parts) {
      addLayer(
        `part:${part.id}`,
        part.highlightImage,
        part.highlightAlt || `${assembly.title} — ${part.label}`
      );
    }

    if (layers.length === 0 && fallbackSketch && !failedUrls.has(fallbackSketch)) {
      addLayer("fallback", fallbackSketch, assembly.overviewAlt || assembly.title);
    }

    return layers;
  }, [assembly, failedUrls, fallbackSketch]);

  const activeLayerSrc: string | null = useMemo(() => {
    if (activePart?.highlightImage) {
      const partSrc = resolveAssetUrl(activePart.highlightImage);
      if (!failedUrls.has(partSrc)) return partSrc;
    }
    if (viewMode === "exploded" && resolvedExplodedUrl && !failedUrls.has(resolvedExplodedUrl)) {
      return resolvedExplodedUrl;
    }
    if (resolvedOverviewUrl && !failedUrls.has(resolvedOverviewUrl)) {
      return resolvedOverviewUrl;
    }
    return stageLayers[0]?.src ?? null;
  }, [
    activePart,
    viewMode,
    resolvedExplodedUrl,
    resolvedOverviewUrl,
    failedUrls,
    stageLayers,
  ]);

  const hasDistinctPartLayer = useMemo(() => {
    if (!activePart?.highlightImage) return false;
    const partSrc = resolveAssetUrl(activePart.highlightImage);
    return (
      !failedUrls.has(partSrc) &&
      partSrc !== resolvedOverviewUrl &&
      partSrc !== resolvedExplodedUrl
    );
  }, [activePart, failedUrls, resolvedOverviewUrl, resolvedExplodedUrl]);

  const anchoredParts = useMemo(
    () =>
      assembly.parts
        .map((part, partIndex) => ({ part, partIndex }))
        .filter(
          ({ part }) =>
            part.anchor != null &&
            typeof part.anchor.x === "number" &&
            typeof part.anchor.y === "number"
        ),
    [assembly.parts]
  );

  const showHotspotSpotlight = Boolean(
    activePart?.anchor &&
      (assembly.interactionMode === "hotspots" || !hasDistinctPartLayer)
  );

  const linkedPartTheme: ThemeCard | undefined = useMemo(() => {
    if (!activePart?.linkedThemeId) return undefined;
    return getTheme(activePart.linkedThemeId);
  }, [activePart, getTheme]);

  const resolveCompanyEntry = useCallback(
    (rawSym: string, contextTheme?: ThemeCard): ResolvedAssemblyCompany => {
      const sym = rawSym.toUpperCase();
      const company: CompanyProfile | undefined = getCompany(sym);
      const member =
        primaryTheme?.activeMembers.find((m) => m.nseSymbol.toUpperCase() === sym) ??
        contextTheme?.activeMembers.find((m) => m.nseSymbol.toUpperCase() === sym);
      const rawRole =
        member?.conciseSummary?.trim() ||
        member?.economicRole?.trim() ||
        company?.whatItDoes?.trim() ||
        "";
      return {
        symbol: company?.nseSymbol ?? sym,
        name: company?.companyName ?? member?.companyName ?? sym,
        role: formatEditorialDisplay(rawRole) || null,
      };
    },
    [getCompany, primaryTheme]
  );

  const companyGroups: ResolvedAssemblyCompanyGroups = useMemo(() => {
    if (!activePart) return { demonstrated: [], adjacent: [] };

    const contextTheme = linkedPartTheme ?? primaryTheme;
    const hasExplicitSplit =
      activePart.demonstratedCompanySymbols !== undefined ||
      activePart.adjacentCompanySymbols !== undefined;

    const demoMap = new Map<string, ResolvedAssemblyCompany>();
    const adjMap = new Map<string, ResolvedAssemblyCompany>();

    if (hasExplicitSplit) {
      for (const rawSym of activePart.demonstratedCompanySymbols ?? []) {
        const sym = rawSym.toUpperCase();
        if (demoMap.has(sym)) continue;
        demoMap.set(sym, resolveCompanyEntry(sym, contextTheme));
      }
      for (const rawSym of activePart.adjacentCompanySymbols ?? []) {
        const sym = rawSym.toUpperCase();
        if (demoMap.has(sym) || adjMap.has(sym)) continue;
        adjMap.set(sym, resolveCompanyEntry(sym, contextTheme));
      }
    }

    if (demoMap.size === 0 && adjMap.size === 0) {
      if (activePart.companySymbols.length > 0) {
        for (const rawSym of activePart.companySymbols) {
          const sym = rawSym.toUpperCase();
          if (demoMap.has(sym) || adjMap.has(sym)) continue;
          const entry = resolveCompanyEntry(sym, contextTheme);
          if (primaryMemberSymbols.has(sym)) {
            demoMap.set(sym, entry);
          } else {
            adjMap.set(sym, entry);
          }
        }
      } else if (linkedPartTheme && linkedPartTheme.activeMembers.length > 0) {
        const targetMap =
          linkedPartTheme.themeId === assembly.themeId ? demoMap : adjMap;
        for (const member of linkedPartTheme.activeMembers.slice(0, 6)) {
          const sym = member.nseSymbol.toUpperCase();
          if (targetMap.has(sym)) continue;
          targetMap.set(sym, {
            symbol: member.nseSymbol,
            name: member.companyName,
            role:
              formatEditorialDisplay(
                member.conciseSummary?.trim() ||
                  member.economicRole?.trim() ||
                  member.roleSummary?.trim() ||
                  ""
              ) || null,
          });
        }
      }
    }

    return {
      demonstrated: Array.from(demoMap.values()).slice(0, 6),
      adjacent: Array.from(adjMap.values()).slice(0, 6),
    };
  }, [
    activePart,
    linkedPartTheme,
    primaryTheme,
    primaryMemberSymbols,
    assembly.themeId,
    resolveCompanyEntry,
  ]);

  const getPartTotalCompanyCount = useCallback((part: InteractiveAssemblyPart): number => {
    const syms = new Set<string>();
    for (const s of part.demonstratedCompanySymbols ?? []) syms.add(s.toUpperCase());
    for (const s of part.adjacentCompanySymbols ?? []) syms.add(s.toUpperCase());
    if (syms.size === 0) {
      for (const s of part.companySymbols) syms.add(s.toUpperCase());
    }
    return syms.size;
  }, []);

  const handleCompanyClick = useCallback(
    (symbol: string) => {
      const fromScrollY =
        typeof window !== "undefined" ? Math.round(window.scrollY) : undefined;
      const fromPartId = activePart?.id;
      const fromThemeId = assembly.themeId;
      const fromLabel = primaryTheme?.name;

      if (fromPartId) {
        rememberPartSelection(routeKey, fromPartId, fromScrollY);
      }
      rememberViewContext(routeKey, {
        fromOrigin: "theme",
        fromLabel,
        selectedCompanySymbol: symbol,
        assemblyPartId: fromPartId ?? null,
        scrollY: fromScrollY,
      });

      if (onNavigateCompany) {
        onNavigateCompany(symbol, { fromThemeId, fromPartId, fromScrollY });
      } else {
        navigate(
          {
            view: "company",
            symbol,
            fromOrigin: "theme",
            fromLabel,
            fromThemeId,
            fromPartId,
            fromScrollY,
          },
          {
            recordTrail: false,
            fromOrigin: "theme",
            fromLabel,
            fromPartId,
            fromScrollY,
            returnContext: {
              fromOrigin: "theme",
              fromLabel,
              selectedCompanySymbol: symbol,
              assemblyPartId: fromPartId ?? null,
              scrollY: fromScrollY,
            },
          }
        );
      }
    },
    [
      activePart?.id,
      assembly.themeId,
      primaryTheme?.name,
      routeKey,
      rememberPartSelection,
      rememberViewContext,
      onNavigateCompany,
      navigate,
    ]
  );

  const handleThemeClick = useCallback(
    (targetThemeId: string) => {
      if (onNavigateTheme) {
        onNavigateTheme(targetThemeId);
      } else {
        navigate(
          {
            view: "theme",
            themeId: targetThemeId,
            fromThemeId: assembly.themeId,
          },
          { recordTrail: true }
        );
      }
    },
    [onNavigateTheme, navigate, assembly.themeId]
  );

  const boundaryNote = formatEditorialDisplay(
    assembly.disclaimerNote ||
      assembly.caveat ||
      "Activity in a component category does not imply a named supply contract with the depicted machine."
  );

  // Avoid duplicating shortRole and explanation when explanation already subsumes shortRole
  const partPrimaryCopy = formatEditorialDisplay(activePart?.shortRole?.trim()) || null;
  const partExtendedCopy = (() => {
    const ext = formatEditorialDisplay(activePart?.explanation || activePart?.detail || "").trim();
    if (!ext) return null;
    if (partPrimaryCopy && ext.toLowerCase().startsWith(partPrimaryCopy.toLowerCase())) {
      return null;
    }
    return ext;
  })();

  const stageFrameStyle = useMemo(
    () =>
      ({
        "--liav-aspect": String(naturalAspectRatio),
      }) as CSSProperties,
    [naturalAspectRatio]
  );

  const hasAnyCompanies =
    companyGroups.demonstrated.length > 0 || companyGroups.adjacent.length > 0;

  return (
    <section
      className={className ? `liav-root ${className}` : "liav-root"}
      aria-labelledby={`assembly-title-${assembly.assemblyId}`}
    >
      {/* Header + Optional Overview / Exploded Toggle */}
      <div className="liav-header">
        <div className="liav-header-copy">
          <h2 id={`assembly-title-${assembly.assemblyId}`} className="editorial-h2">
            {formatEditorialDisplay(assembly.title)}
          </h2>
          {assembly.subtitle && (
            <p className="editorial-prose">{formatEditorialDisplay(assembly.subtitle)}</p>
          )}
        </div>

        {hasExploded && (
          <div
            className="segmented-control"
            role="group"
            aria-label={`${assembly.title} view`}
          >
            <button
              type="button"
              className="segmented-control__btn"
              aria-pressed={viewMode === "overview" && !activePartId}
              onClick={() => selectPart(null, "overview")}
            >
              Overview
            </button>
            <button
              type="button"
              className="segmented-control__btn"
              aria-pressed={viewMode === "exploded" || Boolean(activePartId)}
              onClick={() => selectPart(null, "exploded")}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <Layers size={14} strokeWidth={1.8} aria-hidden="true" />
                <span>Exploded joint</span>
              </span>
            </button>
          </div>
        )}
      </div>

      {/* V6 Desktop Split-Pane (58% Sticky Illustration Left | 42% Controls & Companies Right) */}
      <div className="explore-visually">
        {/* Left Sticky Stage with Pixel-Locked Editorial Layers + Clickable Hotspots */}
        <div
          className="explore-visually__stage liav-stage-host"
          aria-label={
            activePart
              ? `${assembly.title}: ${activePart.label}`
              : viewMode === "exploded" && hasExploded
                ? assembly.explodedAlt || `${assembly.title} exploded assembly`
                : assembly.overviewAlt || `${assembly.title} cutaway overview`
          }
        >
          <div className="liav-stage-frame" style={stageFrameStyle}>
            {stageLayers.map((layer) => {
              const isActive = layer.src === activeLayerSrc;
              const useInkMultiply =
                isEditorialInkAsset(layer.src) || !isBlender3dAsset(layer.src);
              return (
                <img
                  key={layer.key}
                  src={layer.src}
                  alt={isActive ? layer.alt : ""}
                  aria-hidden={!isActive}
                  className={
                    useInkMultiply
                      ? "liav-layer liav-layer--ink"
                      : "liav-layer liav-layer--3d illustration-3d"
                  }
                  data-active={isActive ? "true" : "false"}
                  loading={layer.key === "overview" || isActive ? "eager" : "lazy"}
                  onLoad={(e) => {
                    if (layer.key !== "overview") return;
                    const nw = e.currentTarget.naturalWidth;
                    const nh = e.currentTarget.naturalHeight;
                    if (nw > 0 && nh > 0) {
                      const ratio = nw / nh;
                      if (Math.abs(ratio - naturalAspectRatio) > 0.01) {
                        setNaturalAspectRatio(ratio);
                      }
                    }
                  }}
                  onError={() => markUrlFailed(layer.src)}
                />
              );
            })}

            {showHotspotSpotlight && activePart?.anchor && (
              <span
                className="liav-hotspot-spotlight"
                aria-hidden="true"
                style={{
                  left: `${clampCoord(activePart.anchor.x, 4, 96)}%`,
                  top: `${clampCoord(activePart.anchor.y, 6, 94)}%`,
                }}
              />
            )}

            {anchoredParts.length > 0 && (
              <div
                role="group"
                aria-label={`Interactive hotspots on ${assembly.title}`}
                style={{ position: "absolute", inset: 0 }}
              >
                {anchoredParts.map(({ part, partIndex }) => {
                  const anchor = part.anchor!;
                  const x = clampCoord(anchor.x, 4, 96);
                  const y = clampCoord(anchor.y, 6, 94);
                  const isSelected = activePartId === part.id;
                  const placement = getTagPlacement(x, y);

                  return (
                    <button
                      key={`pin-${part.id}`}
                      ref={(el) => {
                        pinBtnRefs.current[partIndex] = el;
                      }}
                      type="button"
                      className="explore-visually__hotspot liav-hotspot-pin"
                      style={{ left: `${x}%`, top: `${y}%` }}
                      aria-pressed={isSelected}
                      aria-controls={isSelected ? detailId : undefined}
                      aria-label={
                        part.shortRole
                          ? `${part.label} — ${formatEditorialDisplay(part.shortRole)}`
                          : part.label
                      }
                      onClick={() => handleTogglePart(part)}
                      onKeyDown={(e) => handlePartKeyDown(e, partIndex, pinBtnRefs)}
                    >
                      <span
                        className={`liav-hotspot-tag liav-hotspot-tag--${placement}`}
                        aria-hidden="true"
                      >
                        {part.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Synchronized Component Selector + Live Demonstrated/Adjacent Companies */}
        <div className="explore-visually__panel">
          <div
            className="liav-parts-bar"
            role="group"
            aria-label={`Components inside ${assembly.title}`}
          >
            {!hasExploded && (
              <button
                type="button"
                className="assembly-part-btn liav-part-chip"
                aria-pressed={!activePartId}
                onClick={() => selectPart(null, "overview")}
              >
                <RotateCcw size={13} strokeWidth={1.8} aria-hidden="true" />
                <span>Overview</span>
              </button>
            )}

            {assembly.parts.map((part, idx) => {
              const isSelected = activePartId === part.id;
              return (
                <button
                  key={part.id}
                  ref={(el) => {
                    partBtnRefs.current[idx] = el;
                  }}
                  type="button"
                  className="assembly-part-btn liav-part-chip"
                  aria-pressed={isSelected}
                  aria-controls={isSelected ? detailId : undefined}
                  onClick={() => handleTogglePart(part)}
                  onKeyDown={(e) => handlePartKeyDown(e, idx, partBtnRefs)}
                >
                  <span>{part.label}</span>
                </button>
              );
            })}
          </div>

          {activePart ? (
            <div
              id={detailId}
              role="region"
              aria-live="polite"
              aria-label={activePart.label}
              className="liav-detail-panel"
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <h3 className="editorial-h3" style={{ fontSize: "1.12rem", fontWeight: 600 }}>
                  {activePart.label}
                </h3>
                {partPrimaryCopy && (
                  <p
                    style={{
                      margin: 0,
                      fontSize: "0.90625rem",
                      color: "var(--ink-primary)",
                      lineHeight: 1.5,
                    }}
                  >
                    {partPrimaryCopy}
                  </p>
                )}
                {partExtendedCopy && (
                  <p className="editorial-prose" style={{ marginTop: 2, fontSize: "0.875rem" }}>
                    {partExtendedCopy}
                  </p>
                )}
              </div>

              {companyGroups.demonstrated.length > 0 && (
                <div className="explore-visually__company-group explore-visually__company-group--demonstrated">
                  <h4 className="explore-visually__group-label">Demonstrated participation</h4>
                  <div className="liav-companies-list">
                    {companyGroups.demonstrated.map((company) => (
                      <button
                        key={`demo-${company.symbol}`}
                        type="button"
                        className="liav-company-btn"
                        onClick={() => handleCompanyClick(company.symbol)}
                      >
                        <CompanyLogo symbol={company.symbol} name={company.name} size="sm" />
                        <span
                          style={{
                            minWidth: 0,
                            flex: 1,
                            display: "flex",
                            flexDirection: "column",
                            gap: 2,
                          }}
                        >
                          <span
                            style={{
                              fontSize: "0.875rem",
                              fontWeight: 600,
                              color: "var(--ink-primary)",
                              lineHeight: 1.28,
                            }}
                          >
                            {company.name}
                          </span>
                          <span className="liav-company-role">
                            {company.role || company.symbol}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {companyGroups.adjacent.length > 0 && (
                <div className="explore-visually__company-group">
                  <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    <h4 className="explore-visually__group-label">
                      Adjacent manufacturing capabilities
                    </h4>
                    <p className="liav-group-note">
                      Related subsystem capability; does not establish a named supply contract.
                    </p>
                  </div>
                  <div className="liav-companies-list">
                    {companyGroups.adjacent.map((company) => (
                      <button
                        key={`adj-${company.symbol}`}
                        type="button"
                        className="liav-company-btn liav-company-btn--adjacent"
                        onClick={() => handleCompanyClick(company.symbol)}
                      >
                        <CompanyLogo symbol={company.symbol} name={company.name} size="sm" />
                        <span
                          style={{
                            minWidth: 0,
                            flex: 1,
                            display: "flex",
                            flexDirection: "column",
                            gap: 2,
                          }}
                        >
                          <span
                            style={{
                              fontSize: "0.875rem",
                              fontWeight: 600,
                              color: "var(--ink-primary)",
                              lineHeight: 1.28,
                            }}
                          >
                            {company.name}
                          </span>
                          <span className="liav-company-role">
                            {company.role || company.symbol}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!hasAnyCompanies && (
                <p className="editorial-meta" style={{ margin: 0 }}>
                  No listed Indian companies mapped directly to this subsystem in the current snapshot.
                </p>
              )}

              {(linkedPartTheme && linkedPartTheme.themeId !== assembly.themeId) ||
              activePart.evidenceNote ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 10,
                    paddingTop: 2,
                  }}
                >
                  {linkedPartTheme && linkedPartTheme.themeId !== assembly.themeId ? (
                    <button
                      type="button"
                      className="text-link-btn text-link-btn--compact"
                      style={{ fontSize: "0.875rem" }}
                      onClick={() => handleThemeClick(linkedPartTheme.themeId)}
                    >
                      <span>Explore {linkedPartTheme.name}</span>
                      <ArrowRight size={15} strokeWidth={1.9} aria-hidden="true" />
                    </button>
                  ) : (
                    <span />
                  )}

                  {activePart.evidenceNote && (
                    <span className="editorial-meta" style={{ fontSize: "0.8125rem" }}>
                      {formatEditorialDisplay(activePart.evidenceNote)}
                    </span>
                  )}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="liav-overview-list" aria-label={`Subsystems inside ${assembly.title}`}>
              {assembly.parts.map((part) => {
                const count = getPartTotalCompanyCount(part);
                return (
                  <button
                    key={`ov-${part.id}`}
                    type="button"
                    className="liav-overview-row"
                    onClick={() => selectPart(part.id, hasExploded ? "exploded" : "overview")}
                  >
                    <span
                      style={{
                        minWidth: 0,
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        gap: 3,
                      }}
                    >
                      <span className="liav-overview-row__title">{part.label}</span>
                      {part.shortRole && (
                        <span className="liav-overview-row__role">
                          {formatEditorialDisplay(part.shortRole)}
                        </span>
                      )}
                      {count > 0 && (
                        <span className="liav-overview-row__meta">
                          {count} {count === 1 ? "company" : "companies"}
                        </span>
                      )}
                    </span>
                    <ChevronRight
                      size={16}
                      strokeWidth={1.8}
                      color="var(--accent-primary)"
                      style={{ flexShrink: 0, marginTop: 2, opacity: 0.78 }}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Other Applications Kept Strictly Outside the Cutaway (§14) */}
      {assembly.separatePaths && assembly.separatePaths.length > 0 && (
        <div className="assembly-separate-paths">
          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <h3 className="editorial-h3" style={{ fontSize: "1rem", fontWeight: 600 }}>
              Other applications
            </h3>
            <p className="liav-boundary-note">{boundaryNote}</p>
          </div>

          <div className="assembly-separate-paths__grid">
            {assembly.separatePaths.map((pathItem) => {
              const target = getTheme(pathItem.targetThemeId);
              const countSummary = target ? getThemeCompanyCountSummary(target.themeId) : null;
              const countLabel =
                countSummary && (countSummary.directCount > 0 || countSummary.networkCount > 0)
                  ? countSummary.headerLabel
                  : null;
              return (
                <button
                  key={pathItem.id || pathItem.targetThemeId}
                  type="button"
                  className="liav-path-card"
                  onClick={() => handleThemeClick(pathItem.targetThemeId)}
                >
                  <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
                    <span
                      style={{
                        fontSize: "0.9375rem",
                        fontWeight: 600,
                        color: "var(--ink-primary)",
                        lineHeight: 1.3,
                      }}
                    >
                      {formatEditorialDisplay(pathItem.label)}
                    </span>
                    <span className="editorial-meta" style={{ lineHeight: 1.45 }}>
                      {formatEditorialDisplay(pathItem.description)}
                    </span>
                    {countLabel && (
                      <span
                        className="editorial-meta tabular-nums"
                        style={{ fontSize: "0.78rem", color: "var(--accent-primary)" }}
                      >
                        {countLabel}
                      </span>
                    )}
                  </span>
                  <ArrowRight
                    size={16}
                    strokeWidth={1.8}
                    color="var(--accent-primary)"
                    style={{ flexShrink: 0, marginTop: 3 }}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {(!assembly.separatePaths || assembly.separatePaths.length === 0) && boundaryNote && (
        <p className="liav-boundary-note">{boundaryNote}</p>
      )}
    </section>
  );
}
