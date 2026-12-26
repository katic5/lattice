import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { ArrowRight, Layers, RotateCcw } from "lucide-react";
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
  useLattice,
} from "../data/store";
import { CompanyLogo } from "./CompanyLogo";

interface ResolvedAssemblyCompany {
  readonly symbol: string;
  readonly name: string;
  readonly role?: string | null;
}

const STYLE_ID = "lattice-interactive-assembly-viewer-v5-css";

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

.liav-stage-wrap {
  position: relative;
  width: 100%;
  background-color: var(--surface-canvas);
  border-top: 1px solid var(--border-subtle);
  border-bottom: 1px solid var(--border-subtle);
  padding: 12px 0 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.liav-stage {
  position: relative;
  width: min(100%, 760px);
  margin: 0 auto;
  aspect-ratio: 4 / 3;
  background-color: var(--surface-canvas);
  overflow: hidden;
}

.liav-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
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

.liav-detail-panel {
  padding: 16px 18px;
  border-radius: var(--radius-md);
  background-color: var(--surface-editorial-highlight);
  border: 1px solid var(--border-subtle);
  border-left: 3px solid var(--accent-primary);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.liav-companies-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
}

@media (min-width: 600px) {
  .liav-companies-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 960px) {
  .liav-companies-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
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

.liav-company-role {
  font-size: 0.8125rem;
  color: var(--ink-secondary);
  line-height: 1.4;
  white-space: normal;
  overflow-wrap: break-word;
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
`;

function ensureStylesInjected(): void {
  if (typeof document === "undefined") return;
  if (document.getElementById(STYLE_ID)) return;
  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = COMPONENT_CSS;
  document.head.appendChild(el);
}

/**
 * Interactive Mechanical Cutaway & Exploded Assembly Viewer (§12 & §14).
 * - Renders pixel-locked Blender technical editorial line-art assemblies (`/illustrations/editorial/asm_*.png`
 *   with seamless `mix-blend-mode: multiply` — zero floor shadows, zero floating plinths).
 * - Keeps all controls strictly outside the artwork with zero 3x component name repetition.
 * - Preserves selected component & scroll position across company drill-down and Back navigation.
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
    navigate,
    rememberPartSelection,
    rememberViewContext,
    getRememberedViewContext,
  } = useLattice();

  const partBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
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
  }, [assembly.assemblyId]);

  // Preload state URLs into browser cache without mounting broken DOM <img> nodes
  useEffect(() => {
    if (typeof Image === "undefined") return;
    const urls = new Set<string>();
    if (assembly.overviewImage) urls.add(assembly.overviewImage);
    if (assembly.explodedImage) urls.add(assembly.explodedImage);
    for (const part of assembly.parts) {
      if (part.highlightImage) urls.add(part.highlightImage);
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
    (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (assembly.parts.length === 0) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        const nextIdx = (index + 1) % assembly.parts.length;
        partBtnRefs.current[nextIdx]?.focus();
        selectPart(assembly.parts[nextIdx].id);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        const prevIdx = (index - 1 + assembly.parts.length) % assembly.parts.length;
        partBtnRefs.current[prevIdx]?.focus();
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

  const fallbackSketch = useMemo(() => {
    const sketch = getThemeSketch(primaryTheme ?? assembly.themeId);
    return sketch.fallbackSrc || sketch.src || null;
  }, [getThemeSketch, primaryTheme, assembly.themeId]);

  const stageLayers = useMemo(() => {
    const layers: Array<{ readonly key: string; readonly src: string; readonly alt: string }> = [];
    const seen = new Set<string>();

    const addLayer = (key: string, src?: string | null, alt?: string | null) => {
      if (!src || failedUrls.has(src) || seen.has(src)) return;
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
    if (activePart?.highlightImage && !failedUrls.has(activePart.highlightImage)) {
      return activePart.highlightImage;
    }
    if (
      viewMode === "exploded" &&
      assembly.explodedImage &&
      !failedUrls.has(assembly.explodedImage)
    ) {
      return assembly.explodedImage;
    }
    if (assembly.overviewImage && !failedUrls.has(assembly.overviewImage)) {
      return assembly.overviewImage;
    }
    return stageLayers[0]?.src ?? null;
  }, [activePart, viewMode, assembly.explodedImage, assembly.overviewImage, failedUrls, stageLayers]);

  const linkedPartTheme: ThemeCard | undefined = useMemo(() => {
    if (!activePart?.linkedThemeId) return undefined;
    return getTheme(activePart.linkedThemeId);
  }, [activePart, getTheme]);

  const resolvedCompanies: readonly ResolvedAssemblyCompany[] = useMemo(() => {
    if (!activePart) return [];

    const bySym = new Map<string, ResolvedAssemblyCompany>();
    const contextTheme = linkedPartTheme ?? primaryTheme;

    if (activePart.companySymbols.length > 0) {
      for (const rawSym of activePart.companySymbols) {
        const sym = rawSym.toUpperCase();
        if (bySym.has(sym)) continue;
        const company: CompanyProfile | undefined = getCompany(sym);
        const member =
          contextTheme?.activeMembers.find((m) => m.nseSymbol.toUpperCase() === sym) ??
          primaryTheme?.activeMembers.find((m) => m.nseSymbol.toUpperCase() === sym);
        bySym.set(sym, {
          symbol: company?.nseSymbol ?? sym,
          name: company?.companyName ?? member?.companyName ?? sym,
          role: normalizeIndianCurrencyDisplay(
            member?.conciseSummary?.trim() ||
              member?.economicRole?.trim() ||
              company?.whatItDoes?.trim() ||
              ""
          ) || null,
        });
      }
    } else if (linkedPartTheme && linkedPartTheme.activeMembers.length > 0) {
      for (const member of linkedPartTheme.activeMembers.slice(0, 6)) {
        const sym = member.nseSymbol.toUpperCase();
        if (bySym.has(sym)) continue;
        bySym.set(sym, {
          symbol: member.nseSymbol,
          name: member.companyName,
          role: normalizeIndianCurrencyDisplay(
            member.conciseSummary?.trim() ||
              member.economicRole?.trim() ||
              member.roleSummary?.trim() ||
              ""
          ) || null,
        });
      }
    }

    return Array.from(bySym.values()).slice(0, 6);
  }, [activePart, linkedPartTheme, primaryTheme, getCompany]);

  const handleCompanyClick = useCallback(
    (symbol: string) => {
      const fromScrollY =
        typeof window !== "undefined" ? Math.round(window.scrollY) : undefined;
      const fromPartId = activePart?.id;
      const fromThemeId = assembly.themeId;

      if (fromPartId) {
        rememberPartSelection(routeKey, fromPartId, fromScrollY);
      }
      rememberViewContext(routeKey, {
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
            fromThemeId,
            fromPartId,
            fromScrollY,
          },
          {
            recordTrail: false,
            fromPartId,
            fromScrollY,
            returnContext: {
              selectedCompanySymbol: symbol,
              assemblyPartId: fromPartId ?? null,
              scrollY: fromScrollY,
            },
          }
        );
      }
    },
    [activePart?.id, assembly.themeId, routeKey, rememberPartSelection, rememberViewContext, onNavigateCompany, navigate]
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

  const boundaryNote =
    assembly.disclaimerNote ||
    assembly.caveat ||
    "Activity in a component category does not imply a named supply contract with the depicted machine.";

  // Avoid duplicating shortRole and explanation when explanation already subsumes shortRole
  const partPrimaryCopy = activePart?.shortRole?.trim() || null;
  const partExtendedCopy = (() => {
    const ext = (activePart?.explanation || activePart?.detail || "").trim();
    if (!ext) return null;
    if (partPrimaryCopy && ext.toLowerCase().startsWith(partPrimaryCopy.toLowerCase())) {
      return null;
    }
    return ext;
  })();

  const isAdjacentCapabilityPart =
    Boolean(linkedPartTheme && linkedPartTheme.themeId !== assembly.themeId);

  return (
    <section
      className={className ? `liav-root ${className}` : "liav-root"}
      aria-labelledby={`assembly-title-${assembly.assemblyId}`}
    >
      {/* Header + Overview / Exploded Toggle */}
      <div className="liav-header">
        <div className="liav-header-copy">
          <h2 id={`assembly-title-${assembly.assemblyId}`} className="editorial-h2">
            {assembly.title}
          </h2>
          {assembly.subtitle && (
            <p className="editorial-prose">{assembly.subtitle}</p>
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

      {/* Seamless Editorial Line-Art Stage — ZERO Labels Overlaid on Artwork */}
      <div className="liav-stage-wrap">
        <div
          className="liav-stage"
          role="img"
          aria-label={
            activePart
              ? `${assembly.title}: ${activePart.label}`
              : viewMode === "exploded" && hasExploded
                ? assembly.explodedAlt || `${assembly.title} exploded assembly`
                : assembly.overviewAlt || `${assembly.title} cutaway overview`
          }
        >
          {stageLayers.map((layer) => {
            const isActive = layer.src === activeLayerSrc;
            const useInkMultiply = isEditorialInkAsset(layer.src) || !isBlender3dAsset(layer.src);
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
                onError={() => markUrlFailed(layer.src)}
              />
            );
          })}
        </div>

        {/* Component Selector Controls Strictly Outside Artwork */}
        <div
          className="assembly-viewer__parts"
          role="group"
          aria-label={`Components inside ${assembly.title}`}
        >
          {!hasExploded && (
            <button
              type="button"
              className="assembly-part-btn"
              aria-pressed={!activePartId}
              onClick={() => selectPart(null, "overview")}
            >
              <RotateCcw size={14} strokeWidth={1.8} aria-hidden="true" />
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
                className="assembly-part-btn"
                aria-pressed={isSelected}
                aria-controls={isSelected ? detailId : undefined}
                onClick={() => handleTogglePart(part)}
                onKeyDown={(e) => handlePartKeyDown(e, idx)}
              >
                <span>{part.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Component Detail Folio (No repeated captions or robotic eyebrows) */}
      {activePart && (
        <div
          id={detailId}
          role="region"
          aria-live="polite"
          aria-label={activePart.label}
          className="liav-detail-panel"
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <h3 className="editorial-h3" style={{ fontSize: "1.15rem", fontWeight: 600 }}>
              {activePart.label}
            </h3>
            {partPrimaryCopy && (
              <p
                style={{
                  margin: 0,
                  fontSize: "0.9375rem",
                  color: "var(--ink-primary)",
                  lineHeight: 1.5,
                }}
              >
                {partPrimaryCopy}
              </p>
            )}
            {partExtendedCopy && (
              <p className="editorial-prose" style={{ marginTop: 2 }}>
                {partExtendedCopy}
              </p>
            )}
          </div>

          {resolvedCompanies.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span className="eyebrow">
                {isAdjacentCapabilityPart
                  ? "Listed companies with capability in this subsystem"
                  : "Listed manufacturers & participants"}
              </span>
              <div className="liav-companies-grid">
                {resolvedCompanies.map((company) => (
                  <button
                    key={company.symbol}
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

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 10,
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
                {normalizeIndianCurrencyDisplay(activePart.evidenceNote)}
              </span>
            )}
          </div>
        </div>
      )}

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
                      {pathItem.label}
                    </span>
                    <span className="editorial-meta" style={{ lineHeight: 1.45 }}>
                      {pathItem.description}
                    </span>
                    {target && target.activeMembers.length > 0 && (
                      <span
                        className="editorial-meta tabular-nums"
                        style={{ fontSize: "0.78rem", color: "var(--accent-primary)" }}
                      >
                        {target.activeMembers.length}{" "}
                        {target.activeMembers.length === 1 ? "company" : "companies"}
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
