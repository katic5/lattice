import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { ArrowRight, X } from "lucide-react";
import type {
  CompanyProfile,
  InteractiveEcosystemDiagramProps as BaseDiagramProps,
  SuperthemeHotspot,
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

export interface InteractiveEcosystemDiagramProps extends BaseDiagramProps {
  readonly fallbackIllustrationSrc?: string;
}

interface ResolvedHotspotCompany {
  readonly symbol: string;
  readonly name: string;
  readonly role?: string | null;
}

const STYLE_ID = "lattice-interactive-ecosystem-diagram-v5-css";

const COMPONENT_CSS = `
.lied4-root {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
  min-width: 0;
}

.lied4-plate {
  position: relative;
  width: 100%;
  background-color: var(--surface-canvas);
  border-top: 1px solid var(--border-subtle);
  border-bottom: 1px solid var(--border-subtle);
  overflow: clip;
}

.lied4-stage {
  position: relative;
  width: 100%;
  padding: 14px 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

@media (min-width: 640px) {
  .lied4-stage {
    padding: 20px 28px;
  }
}

/* Exact natural aspect-ratio box with ZERO conflicting max-height so (x%, y%) anchors never drift */
.lied4-canvas-frame {
  position: relative;
  width: min(100%, 660px);
  margin: 0 auto;
  display: block;
}

.lied4-artwork {
  width: 100%;
  height: 100%;
  object-fit: fill;
  user-select: none;
  pointer-events: none;
  display: block;
}

.lied4-artwork--ink {
  mix-blend-mode: multiply;
  filter: contrast(1.03);
}

.lied4-artwork--3d {
  mix-blend-mode: normal;
  filter: none;
}

.lied4-pin-btn {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 4;
}

.lied4-pin-btn[aria-pressed="true"] {
  z-index: 16;
}

.lied4-pin-btn:hover,
.lied4-pin-btn:focus-visible {
  z-index: 28;
}

/* Clean restrained architectural reticle marker — no arbitrary sequential numbers */
.lied4-reticle {
  position: relative;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.96);
  border: 1.5px solid var(--accent-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 0 4px rgba(30, 68, 102, 0.12), 0 1px 3px rgba(28, 31, 36, 0.14);
  transition: background-color 150ms ease, box-shadow 160ms ease, transform 160ms ease;
}

.lied4-reticle::after {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: var(--accent-primary);
  transition: background-color 150ms ease, transform 150ms ease;
}

.lied4-pin-btn:hover .lied4-reticle {
  background-color: var(--accent-wash);
  box-shadow: 0 0 0 6px rgba(30, 68, 102, 0.18), 0 2px 5px rgba(28, 31, 36, 0.16);
}

.lied4-pin-btn[aria-pressed="true"] .lied4-reticle {
  background-color: var(--accent-primary);
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 6px rgba(30, 68, 102, 0.22), 0 2px 6px rgba(28, 31, 36, 0.2);
}

.lied4-pin-btn[aria-pressed="true"] .lied4-reticle::after {
  background-color: var(--ink-on-accent);
  transform: scale(1.1);
}

.lied4-pin-btn:focus-visible {
  outline: none;
}

.lied4-pin-btn:focus-visible .lied4-reticle {
  outline: 2px solid var(--border-focus);
  outline-offset: 3px;
}

/* Desktop hover/focus/active leader callout — strictly one visible at a time so labels never collide */
.lied4-pin-tag {
  display: none;
}

@media (min-width: 640px) {
  .lied4-pin-tag {
    position: absolute;
    display: inline-flex;
    align-items: center;
    padding: 4px 10px;
    border-radius: var(--radius-xs);
    background-color: rgba(255, 255, 255, 0.98);
    border: 1px solid rgba(28, 31, 36, 0.2);
    color: var(--ink-primary);
    font-size: 0.8125rem;
    font-weight: 500;
    line-height: 1.25;
    white-space: nowrap;
    pointer-events: none;
    opacity: 0;
    visibility: hidden;
    box-shadow: 0 2px 6px rgba(28, 31, 36, 0.12);
    transition: opacity 140ms ease, border-color 150ms ease, background-color 150ms ease, color 150ms ease;
  }

  .lied4-pin-tag--right {
    left: calc(50% + 14px);
    top: 50%;
    transform: translateY(-50%);
  }

  .lied4-pin-tag--left {
    right: calc(50% + 14px);
    top: 50%;
    transform: translateY(-50%);
  }

  .lied4-pin-tag--top {
    bottom: calc(50% + 14px);
    left: 50%;
    transform: translateX(-50%);
  }

  .lied4-pin-tag--bottom {
    top: calc(50% + 14px);
    left: 50%;
    transform: translateX(-50%);
  }

  .lied4-pin-btn:hover .lied4-pin-tag,
  .lied4-pin-btn:focus-visible .lied4-pin-tag,
  .lied4-pin-btn[aria-pressed="true"] .lied4-pin-tag {
    opacity: 1;
    visibility: visible;
  }

  .lied4-canvas-frame:has(.lied4-pin-btn:hover) .lied4-pin-btn[aria-pressed="true"]:not(:hover) .lied4-pin-tag {
    opacity: 0;
    visibility: hidden;
  }

  .lied4-pin-btn:hover .lied4-pin-tag,
  .lied4-pin-btn:focus-visible .lied4-pin-tag {
    border-color: var(--accent-primary);
    color: var(--accent-primary);
  }

  .lied4-pin-btn[aria-pressed="true"] .lied4-pin-tag {
    background-color: var(--accent-primary);
    border-color: var(--accent-primary);
    color: var(--ink-on-accent);
  }
}

/* Unnumbered spatial landmark index strip */
.lied4-legend-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 10px 14px;
  border-top: 1px solid var(--border-subtle);
}

.lied4-legend-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 36px;
  padding: 5px 12px;
  border-radius: var(--radius-pill);
  background-color: var(--surface-secondary);
  border: 1px solid var(--border-subtle);
  color: var(--ink-secondary);
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: 1.3;
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
}

.lied4-legend-chip:hover {
  border-color: var(--border-strong);
  background-color: var(--surface-hover);
  color: var(--ink-primary);
}

.lied4-legend-chip[aria-pressed="true"] {
  background-color: var(--surface-editorial-highlight);
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.lied4-legend-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--border-strong);
  flex-shrink: 0;
}

.lied4-legend-chip[aria-pressed="true"] .lied4-legend-dot {
  background-color: var(--accent-primary);
}

/* Progressive-disclosure inspection folio */
.lied4-detail-card {
  background-color: var(--surface-editorial-highlight);
  border: 1px solid var(--border-subtle);
  border-left: 3px solid var(--accent-primary);
  border-radius: var(--radius-md);
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.lied4-detail-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.lied4-companies-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
}

@media (min-width: 640px) {
  .lied4-companies-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 960px) {
  .lied4-companies-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.lied4-company-btn {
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

.lied4-company-btn:hover {
  background-color: var(--surface-secondary);
  border-color: var(--border-strong);
}

.lied4-company-role {
  font-size: 0.8125rem;
  color: var(--ink-secondary);
  line-height: 1.4;
  white-space: normal;
  overflow-wrap: break-word;
}

.lied4-close-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 50%;
  color: var(--ink-muted);
  transition: background-color 140ms ease, color 140ms ease;
}

.lied4-close-btn:hover {
  background-color: var(--surface-hover);
  color: var(--ink-primary);
}

@media (prefers-reduced-motion: reduce) {
  .lied4-reticle,
  .lied4-reticle::after,
  .lied4-pin-tag,
  .lied4-legend-chip,
  .lied4-company-btn {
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
  if (x >= 60) return "left";
  if (x <= 40) return "right";
  return y > 52 ? "top" : "bottom";
}

/**
 * Interactive Spatial Ecosystem Diagram (§6 & §12).
 * - Locks the marker coordinate frame strictly to the image's natural aspect ratio (default 4:3)
 *   so spatial hotspot coordinates stay precisely anchored on drawn landmarks across all viewports.
 * - Uses clean unnumbered architectural reticle markers + hover/focus callouts (no arbitrary 1, 2, 3 numbers).
 * - Blends pure-white technical editorial pen-and-ink plates seamlessly via `mix-blend-mode: multiply`.
 */
export function InteractiveEcosystemDiagram({
  title,
  illustrationSrc,
  fallbackIllustrationSrc,
  illustrationAlt,
  accentInk,
  hotspots,
  activeHotspotId,
  defaultActiveHotspotId = null,
  onSelectHotspot,
  onClearHotspot,
  onNavigateTheme,
  onNavigateCompany,
  className,
}: InteractiveEcosystemDiagramProps) {
  ensureStylesInjected();

  const detailId = useId();
  const { getTheme, getCompany, getThemeCompanyCountSummary, navigate } = useLattice();
  const pinRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const normalizedIllustrationSrc = useMemo(
    () => resolveAssetUrl(illustrationSrc),
    [illustrationSrc]
  );

  const derivedFallback = useMemo(() => {
    if (fallbackIllustrationSrc) return resolveAssetUrl(fallbackIllustrationSrc);
    const m3d = illustrationSrc.match(/\/illustrations\/3d\/(super_[a-z0-9_]+)\.webp$/i);
    if (m3d) return resolveAssetUrl(`/illustrations/sketch_${m3d[1]}.png`);
    const mEd = illustrationSrc.match(/\/illustrations\/editorial\/(super_[a-z0-9_]+)\.png$/i);
    if (mEd) return resolveAssetUrl(`/illustrations/sketch_${mEd[1]}.png`);
    return undefined;
  }, [illustrationSrc, fallbackIllustrationSrc]);

  const [currentSrc, setCurrentSrc] = useState(normalizedIllustrationSrc);
  const [imgFailed, setImgFailed] = useState(false);
  const [naturalAspectRatio, setNaturalAspectRatio] = useState<number>(4 / 3);

  const isControlled = activeHotspotId !== undefined;
  const [uncontrolledId, setUncontrolledId] = useState<string | null>(defaultActiveHotspotId);

  useEffect(() => {
    setCurrentSrc(normalizedIllustrationSrc);
    setImgFailed(false);
    setNaturalAspectRatio(4 / 3);
  }, [normalizedIllustrationSrc]);

  useEffect(() => {
    if (!isControlled) {
      setUncontrolledId(defaultActiveHotspotId);
    }
  }, [illustrationSrc, defaultActiveHotspotId, isControlled]);

  const currentId = isControlled ? activeHotspotId : uncontrolledId;

  const activeHotspot = useMemo(
    () => hotspots.find((h) => h.id === currentId) ?? null,
    [hotspots, currentId]
  );

  const selectHotspot = useCallback(
    (hotspot: SuperthemeHotspot | null) => {
      if (!isControlled) {
        setUncontrolledId(hotspot ? hotspot.id : null);
      }
      if (hotspot) {
        onSelectHotspot?.(hotspot);
      } else {
        onClearHotspot?.();
      }
    },
    [isControlled, onSelectHotspot, onClearHotspot]
  );

  const handleToggleHotspot = useCallback(
    (hotspot: SuperthemeHotspot) => {
      if (currentId === hotspot.id) {
        selectHotspot(null);
      } else {
        selectHotspot(hotspot);
      }
    },
    [currentId, selectHotspot]
  );

  const handlePinKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (hotspots.length === 0) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        const nextIdx = (index + 1) % hotspots.length;
        pinRefs.current[nextIdx]?.focus();
        selectHotspot(hotspots[nextIdx]);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        const prevIdx = (index - 1 + hotspots.length) % hotspots.length;
        pinRefs.current[prevIdx]?.focus();
        selectHotspot(hotspots[prevIdx]);
      } else if (e.key === "Escape") {
        e.preventDefault();
        selectHotspot(null);
      }
    },
    [hotspots, selectHotspot]
  );

  const linkedTheme: ThemeCard | undefined = useMemo(() => {
    if (!activeHotspot?.targetThemeId) return undefined;
    return getTheme(activeHotspot.targetThemeId);
  }, [activeHotspot, getTheme]);

  const resolvedCompanies: readonly ResolvedHotspotCompany[] = useMemo(() => {
    if (!activeHotspot) return [];

    const bySymbol = new Map<string, ResolvedHotspotCompany>();

    if (activeHotspot.companySymbols && activeHotspot.companySymbols.length > 0) {
      for (const rawSym of activeHotspot.companySymbols) {
        const sym = rawSym.toUpperCase();
        if (bySymbol.has(sym)) continue;
        const company: CompanyProfile | undefined = getCompany(sym);
        const member = linkedTheme?.activeMembers.find(
          (m) => m.nseSymbol.toUpperCase() === sym
        );
        bySymbol.set(sym, {
          symbol: company?.nseSymbol ?? sym,
          name: company?.companyName ?? member?.companyName ?? sym,
          role: formatEditorialDisplay(
            member?.conciseSummary?.trim() ||
              member?.economicRole?.trim() ||
              company?.whatItDoes?.trim() ||
              ""
          ) || null,
        });
      }
    } else if (linkedTheme && linkedTheme.activeMembers.length > 0) {
      for (const member of linkedTheme.activeMembers.slice(0, 6)) {
        const sym = member.nseSymbol.toUpperCase();
        if (bySymbol.has(sym)) continue;
        bySymbol.set(sym, {
          symbol: member.nseSymbol,
          name: member.companyName,
          role: formatEditorialDisplay(
            member.conciseSummary?.trim() ||
              member.economicRole?.trim() ||
              member.roleSummary?.trim() ||
              ""
          ) || null,
        });
      }
    }

    return Array.from(bySymbol.values()).slice(0, 6);
  }, [activeHotspot, linkedTheme, getCompany]);

  const handleOpenTheme = useCallback(
    (themeId: string) => {
      if (onNavigateTheme) {
        onNavigateTheme(themeId);
      } else {
        navigate({ view: "theme", themeId }, { recordTrail: true });
      }
    },
    [onNavigateTheme, navigate]
  );

  const handleOpenCompany = useCallback(
    (symbol: string) => {
      if (onNavigateCompany) {
        onNavigateCompany(symbol);
      } else {
        navigate(
          {
            view: "company",
            symbol,
            fromThemeId: linkedTheme?.themeId,
          },
          { recordTrail: false }
        );
      }
    },
    [onNavigateCompany, navigate, linkedTheme?.themeId]
  );

  // Keep pure #FFFFFF stage ground so pen-and-ink plates sit seamlessly with zero tinted boxes
  const detailAccentBorderStyle: CSSProperties | undefined = accentInk
    ? { borderLeftColor: accentInk }
    : undefined;

  const activeDescription = formatEditorialDisplay(
    activeHotspot?.description?.trim() ||
      linkedTheme?.shortThesis?.trim() ||
      linkedTheme?.oneLineThesis ||
      ""
  ) || null;

  const linkedThemeCountLabel = useMemo(() => {
    if (!linkedTheme) return null;
    const summary = getThemeCompanyCountSummary(linkedTheme.themeId);
    if (summary.directCount === 0 && summary.networkCount === 0) return null;
    return summary.headerLabel;
  }, [linkedTheme, getThemeCompanyCountSummary]);

  const useInkMultiply = isEditorialInkAsset(currentSrc) || !isBlender3dAsset(currentSrc);

  return (
    <section
      className={className ? `lied4-root ${className}` : "lied4-root"}
      aria-label={`${title} interactive illustration`}
    >
      <div className="lied4-plate">
        <div className="lied4-stage">
          <div
            className="lied4-canvas-frame"
            style={{ aspectRatio: String(naturalAspectRatio) }}
          >
            {!imgFailed && currentSrc ? (
              <img
                src={currentSrc}
                alt={illustrationAlt || `Technical illustration of ${title}`}
                className={
                  useInkMultiply
                    ? "lied4-artwork lied4-artwork--ink"
                    : "lied4-artwork lied4-artwork--3d illustration-3d"
                }
                loading="eager"
                onLoad={(e) => {
                  const nw = e.currentTarget.naturalWidth;
                  const nh = e.currentTarget.naturalHeight;
                  if (nw > 0 && nh > 0) {
                    const ratio = nw / nh;
                    if (Math.abs(ratio - naturalAspectRatio) > 0.01) {
                      setNaturalAspectRatio(ratio);
                    }
                  }
                }}
                onError={() => {
                  if (derivedFallback && currentSrc !== derivedFallback) {
                    setCurrentSrc(derivedFallback);
                  } else {
                    setImgFailed(true);
                  }
                }}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 24,
                  textAlign: "center",
                }}
              >
                <span className="editorial-meta">{title}</span>
              </div>
            )}

            {/* Image-locked architectural reticle markers (no arbitrary sequential numbers) */}
            {hotspots.length > 0 && (
              <div
                role="group"
                aria-label={`Parts of ${title}`}
                style={{ position: "absolute", inset: 0 }}
              >
                {hotspots.map((hotspot, idx) => {
                  const isSelected = currentId === hotspot.id;
                  const x = clampCoord(hotspot.x, 4, 96);
                  const y = clampCoord(hotspot.y, 6, 94);
                  const placement = getTagPlacement(x, y);

                  return (
                    <button
                      key={hotspot.id}
                      ref={(node) => {
                        pinRefs.current[idx] = node;
                      }}
                      type="button"
                      className="lied4-pin-btn"
                      style={{ left: `${x}%`, top: `${y}%` }}
                      aria-pressed={isSelected}
                      aria-controls={isSelected ? detailId : undefined}
                      aria-label={
                        hotspot.description
                          ? `${hotspot.label} — ${hotspot.description}`
                          : hotspot.label
                      }
                      onClick={() => handleToggleHotspot(hotspot)}
                      onKeyDown={(e) => handlePinKeyDown(e, idx)}
                    >
                      <span className="lied4-reticle" aria-hidden="true" />
                      <span
                        className={`lied4-pin-tag lied4-pin-tag--${placement}`}
                        aria-hidden="true"
                      >
                        {hotspot.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Unnumbered spatial landmark index bar */}
        {hotspots.length > 0 && (
          <div className="lied4-legend-bar" role="group" aria-label={`Areas inside ${title}`}>
            {hotspots.map((hotspot) => {
              const isSelected = currentId === hotspot.id;
              return (
                <button
                  key={`chip-${hotspot.id}`}
                  type="button"
                  className="lied4-legend-chip"
                  aria-pressed={isSelected}
                  aria-controls={isSelected ? detailId : undefined}
                  onClick={() => handleToggleHotspot(hotspot)}
                >
                  <span className="lied4-legend-dot" aria-hidden="true" />
                  <span>{hotspot.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Progressive-disclosure inspection folio */}
      {activeHotspot && (
        <div
          id={detailId}
          role="region"
          aria-live="polite"
          aria-label={activeHotspot.label}
          className="lied4-detail-card"
          style={detailAccentBorderStyle}
        >
          <div className="lied4-detail-head">
            <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "4px 8px",
                }}
              >
                <span className="eyebrow eyebrow--accent">{title}</span>
                {linkedThemeCountLabel && (
                  <span className="editorial-meta tabular-nums">
                    {linkedThemeCountLabel}
                  </span>
                )}
              </div>

              <h3 className="editorial-h3" style={{ fontSize: "1.18rem", fontWeight: 600 }}>
                {activeHotspot.label}
              </h3>

              {activeDescription && (
                <p className="editorial-prose" style={{ marginTop: 2 }}>
                  {activeDescription}
                </p>
              )}
            </div>

            <button
              type="button"
              className="lied4-close-btn"
              aria-label={`Close ${activeHotspot.label} details`}
              onClick={() => selectHotspot(null)}
            >
              <X size={17} strokeWidth={1.9} aria-hidden="true" />
            </button>
          </div>

          {resolvedCompanies.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span className="eyebrow">Companies</span>
              <div className="lied4-companies-grid">
                {resolvedCompanies.map((company) => (
                  <button
                    key={company.symbol}
                    type="button"
                    className="lied4-company-btn"
                    onClick={() => handleOpenCompany(company.symbol)}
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
                      <span className="lied4-company-role">
                        {company.role || company.symbol}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {linkedTheme && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-start" }}>
              <button
                type="button"
                className="text-link-btn text-link-btn--compact"
                style={{ fontSize: "0.9rem" }}
                onClick={() => handleOpenTheme(linkedTheme.themeId)}
              >
                <span>Explore {linkedTheme.name}</span>
                <ArrowRight size={15} strokeWidth={1.9} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
