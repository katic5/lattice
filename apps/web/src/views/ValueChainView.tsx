import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Bookmark, Check } from "lucide-react";
import { type TrailStep, type ValueChainViewProps } from "../data/types";
import {
  getFallbackSketchForFamily,
  isBlender3dAsset,
  normalizeIndianCurrencyDisplay,
  useLattice,
} from "../data/store";
import { BreadcrumbTrail } from "../components/BreadcrumbTrail";
import { InteractiveAssemblyViewer } from "../components/InteractiveAssemblyViewer";
import { ThemeConnectionsGraph } from "../components/ThemeConnectionsGraph";
import { VisualStoryEngine } from "../components/VisualStoryEngine";

function shortThemeTitle(name: string): string {
  const trimmed = name.trim();
  if (trimmed.length <= 30) return trimmed;
  const primary = trimmed.split(/\s*[–—:]\s*/)[0]?.trim();
  return primary && primary.length >= 6 ? primary : trimmed;
}

function getAdaptiveSubthemeGridClass(count: number): string {
  if (count <= 1) return "adaptive-grid adaptive-grid--1";
  if (count === 2) return "adaptive-grid adaptive-grid--2";
  if (count === 3) return "adaptive-grid adaptive-grid--3";
  return "adaptive-grid adaptive-grid--4";
}

function formatPlainDisplayText(raw: string): string {
  return normalizeIndianCurrencyDisplay(raw)
    .replace(/\bHFC\s+housing\b/g, "housing finance")
    .replace(/\bHFCs\b/g, "housing finance companies")
    .replace(/\bHFC\b/g, "housing finance company")
    .replace(/\bQAAUM\b/g, "quarterly average AUM")
    .replace(/\bEBLR\b/g, "repo-linked lending rate")
    .replace(/\bMTM\b/g, "mark-to-market")
    .replace(/\bEOP\b/g, "period-end")
    .replace(/\bOB\b/g, "order book");
}

/**
 * Lattice V6 — Purified Supply Chain, Economic Sensitivities & Flow View (#/chain/:themeId).
 * Strictly separates Upstream -> Current Theme -> Downstream from Economic Sensitivities
 * and related themes, with technical editorial ink artwork and full ReturnContext preservation.
 */
export function ValueChainView({ themeId }: ValueChainViewProps) {
  const {
    atlas,
    trail,
    rememberPartSelection,
    rememberStageSelection,
    rememberViewContext,
    resolveThemeId,
    getTheme,
    getSubthemes,
    getThemeCompanyCountSummary,
    getSupertheme,
    getSuperthemesForTheme,
    getSupplyChainGraph,
    getAssemblyForTheme,
    getScenarioIllustration,
    getThemeSketch,
    getStoriesForTheme,
    getJourneyForTheme,
    navigate,
    rewindTrailTo,
    saveCurrentTrail,
  } = useLattice();

  const [savedFeedback, setSavedFeedback] = useState(false);

  const resolvedId = resolveThemeId(themeId);
  const centerTheme = getTheme(resolvedId) ?? atlas?.themes[0];

  const supplyChain = useMemo(
    () => (centerTheme ? getSupplyChainGraph(centerTheme.themeId) : null),
    [centerTheme, getSupplyChainGraph]
  );
  const assembly = useMemo(
    () => (centerTheme ? getAssemblyForTheme(centerTheme.themeId) : undefined),
    [centerTheme, getAssemblyForTheme]
  );
  const visualStories = useMemo(
    () => (centerTheme ? getStoriesForTheme(centerTheme.themeId) : []),
    [centerTheme, getStoriesForTheme]
  );
  const legacyJourney = useMemo(
    () => (centerTheme ? getJourneyForTheme(centerTheme.themeId) : undefined),
    [centerTheme, getJourneyForTheme]
  );
  const subthemes = useMemo(
    () => (centerTheme ? getSubthemes(centerTheme.themeId) : []),
    [centerTheme, getSubthemes]
  );
  const primarySupertheme = useMemo(() => {
    if (!centerTheme) return undefined;
    if (centerTheme.primarySuperthemeId) {
      return getSupertheme(centerTheme.primarySuperthemeId);
    }
    return getSuperthemesForTheme(centerTheme.themeId)[0];
  }, [centerTheme, getSupertheme, getSuperthemesForTheme]);

  const resolvedSketch = useMemo(() => {
    if (!centerTheme) return null;
    if (centerTheme.themeKind === "MACRO_SCENARIO") {
      const scen = getScenarioIllustration(centerTheme.themeId);
      return { ...scen, mode: "editorial" as const };
    }
    return getThemeSketch(centerTheme);
  }, [centerTheme, getScenarioIllustration, getThemeSketch]);

  const isTypographyMode = Boolean(
    centerTheme &&
      centerTheme.themeKind !== "MACRO_SCENARIO" &&
      (resolvedSketch?.mode === "typography" ||
        centerTheme.illustrationMode === "typography" ||
        !resolvedSketch?.src)
  );
  const fallbackSketch = getFallbackSketchForFamily(
    centerTheme?.familyId,
    centerTheme?.themeKind
  );
  const [sketchSrc, setSketchSrc] = useState<string | null>(
    isTypographyMode ? null : resolvedSketch?.src || fallbackSketch
  );
  const [sketchFailed, setSketchFailed] = useState(false);

  useEffect(() => {
    setSketchSrc(isTypographyMode ? null : resolvedSketch?.src || fallbackSketch);
    setSketchFailed(false);
  }, [resolvedId, isTypographyMode, resolvedSketch?.src, fallbackSketch]);

  const displaySteps: readonly TrailStep[] = useMemo(() => {
    if (!centerTheme) return trail;
    if (trail.some((s) => s.themeId === centerTheme.themeId)) {
      return trail;
    }
    return [
      ...trail,
      {
        themeId: centerTheme.themeId,
        themeName: centerTheme.name,
        visitedAtIso: new Date().toISOString(),
      },
    ];
  }, [trail, centerTheme]);

  if (!atlas || !centerTheme) {
    return (
      <div className="reading-column">
        <section className="editorial-loading-card">
          <h1 className="editorial-h2">Theme not found</h1>
          <button
            type="button"
            className="btn-primary"
            onClick={() => navigate({ view: "home", archetypeFilter: "ALL" }, { recordTrail: false })}
          >
            Back to Atlas
          </button>
        </section>
      </div>
    );
  }

  const curatedStories = [...visualStories]
    .filter((s) => {
      if (s.storyId.startsWith("story_journey_")) return false;
      if (
        assembly &&
        (s.themeId === centerTheme.themeId || centerTheme.visualStoryId === s.storyId) &&
        (s.paradigm === "product_decomposition" || s.paradigm === "infrastructure_ecosystem")
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      const rank = (s: typeof a) =>
        centerTheme.visualStoryId && s.storyId === centerTheme.visualStoryId
          ? 0
          : s.themeId === centerTheme.themeId
            ? 1
            : 2;
      return rank(a) - rank(b);
    });
  const primaryStory =
    curatedStories[0] ?? (!assembly && !legacyJourney ? visualStories[0] ?? null : null);
  const fallbackLegacyJourney = !assembly && !primaryStory ? legacyJourney ?? null : null;

  const singleExplanation = formatPlainDisplayText(
    centerTheme.shortThesis?.trim() || centerTheme.oneLineThesis?.trim() || ""
  );
  const centerCountSummary = getThemeCompanyCountSummary(centerTheme.themeId);
  const centerBackLabel = centerTheme.shortName?.trim() || centerTheme.name;

  const hasSupplyGraphContent = Boolean(
    supplyChain &&
      (supplyChain.upstream.length > 0 ||
        supplyChain.downstream.length > 0 ||
        supplyChain.economicSensitivities.length > 0 ||
        supplyChain.adjacentThemes.length > 0)
  );
  const isHeaderLegacy3d = isBlender3dAsset(sketchSrc);
  const showHeaderArtwork = !isTypographyMode && Boolean(sketchSrc) && !sketchFailed;
  const headerEyebrow =
    centerTheme.themeKind === "BUSINESS_ACTIVITY"
      ? "Supply chain & sensitivities"
      : "Economic sensitivities & context";

  const handleSaveTrail = () => {
    const saved = saveCurrentTrail();
    if (saved) {
      setSavedFeedback(true);
      window.setTimeout(() => setSavedFeedback(false), 2400);
    }
  };

  const handleBreadcrumbSelect = (selectedThemeId: string) => {
    if (selectedThemeId === centerTheme.themeId) {
      navigate({ view: "theme", themeId: selectedThemeId }, { recordTrail: false });
      return;
    }
    rewindTrailTo(selectedThemeId);
  };

  const handleStepToTheme = (targetThemeId: string, viaEdgeVerb?: string) => {
    navigate(
      { view: "value-chain", themeId: targetThemeId },
      { recordTrail: true, viaEdgeVerb }
    );
  };

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 980,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: 24,
      }}
    >
      {/* Top Action Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          marginTop: -6,
          marginBottom: -12,
        }}
      >
        <button
          type="button"
          className="btn-ghost"
          onClick={() =>
            navigate({ view: "theme", themeId: centerTheme.themeId }, { recordTrail: false })
          }
          style={{ paddingInline: "0 10px" }}
        >
          <ArrowLeft size={16} strokeWidth={1.9} aria-hidden="true" />
          <span>{shortThemeTitle(centerTheme.name)}</span>
        </button>

        <button
          type="button"
          className="btn-ghost"
          onClick={handleSaveTrail}
          style={{
            color: savedFeedback ? "var(--accent-primary)" : "var(--ink-secondary)",
          }}
        >
          {savedFeedback ? (
            <Check size={16} strokeWidth={2} aria-hidden="true" />
          ) : (
            <Bookmark size={16} strokeWidth={1.8} aria-hidden="true" />
          )}
          <span>{savedFeedback ? "Trail saved" : "Save trail"}</span>
        </button>
      </div>

      {/* Quiet Breadcrumb Trail (Shown once user has hopped >= 2 stops) */}
      {displaySteps.length > 1 && (
        <BreadcrumbTrail
          steps={displaySteps}
          activeThemeId={centerTheme.themeId}
          onSelectStep={handleBreadcrumbSelect}
        />
      )}

      {/* Compact White-First Theme Context Header */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 18,
          paddingBottom: 18,
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            flex: "1 1 320px",
            minWidth: 0,
          }}
        >
          {showHeaderArtwork && sketchSrc && (
            <img
              src={sketchSrc}
              alt={resolvedSketch?.alt || centerTheme.sketchAlt || ""}
              className={
                isHeaderLegacy3d
                  ? "theme-hero-sketch illustration-3d"
                  : "ink-sketch theme-hero-sketch illustration-editorial"
              }
              style={{
                width: 96,
                height: 72,
                flexShrink: 0,
              }}
              onError={() => {
                if (resolvedSketch?.fallbackSrc && sketchSrc !== resolvedSketch.fallbackSrc) {
                  setSketchSrc(resolvedSketch.fallbackSrc);
                } else if (sketchSrc !== fallbackSketch) {
                  setSketchSrc(fallbackSketch);
                } else {
                  setSketchFailed(true);
                }
              }}
            />
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
            <span className="eyebrow eyebrow--accent">{headerEyebrow}</span>
            <h1 className="editorial-h1">{centerTheme.name}</h1>
            {singleExplanation && (
              <p className="editorial-prose no-truncate-prose" style={{ maxWidth: "56ch" }}>
                {singleExplanation}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={() =>
            navigate({ view: "theme", themeId: centerTheme.themeId }, { recordTrail: false })
          }
          style={{ flexShrink: 0 }}
        >
          <span>
            Open companies
            {centerCountSummary.networkCount > 0
              ? ` (${centerCountSummary.networkCount})`
              : ""}
          </span>
          <ArrowRight size={15} strokeWidth={1.9} aria-hidden="true" />
        </button>
      </header>

      {/* Purified Supply Chain Flow + Separate Economic Sensitivities */}
      {hasSupplyGraphContent ? (
        <ThemeConnectionsGraph
          theme={centerTheme}
          defaultLimit={12}
          showHeader={true}
          onNavigateTheme={handleStepToTheme}
        />
      ) : (
        !assembly &&
        !primaryStory &&
        !fallbackLegacyJourney &&
        subthemes.length === 0 && (
          <section className="folio-card" style={{ padding: "18px 20px" }}>
            <p className="editorial-prose">
              No direct upstream or downstream supply-chain transfers are mapped for{" "}
              {centerTheme.name}. Explore its companies directly from the theme page.
            </p>
          </section>
        )
      )}

      {/* Explorable Technical CAD Assembly if this theme has one */}
      {assembly && (
        <InteractiveAssemblyViewer
          assembly={assembly}
          onSelectPart={(partId) => {
            rememberPartSelection(
              `theme:${centerTheme.themeId}`,
              partId,
              typeof window !== "undefined" ? window.scrollY : 0
            );
          }}
          onNavigateTheme={(targetId) =>
            navigate(
              { view: "theme", themeId: targetId, fromThemeId: centerTheme.themeId },
              { recordTrail: true }
            )
          }
          onNavigateCompany={(symbol, ctx) => {
            const partId = ctx?.fromPartId ?? undefined;
            const scrollY =
              ctx?.fromScrollY ?? (typeof window !== "undefined" ? window.scrollY : 0);
            rememberViewContext(`theme:${centerTheme.themeId}`, {
              fromOrigin: "theme",
              fromLabel: centerBackLabel,
              assemblyPartId: partId ?? null,
              selectedCompanySymbol: symbol,
              scrollY,
            });
            navigate(
              {
                view: "company",
                symbol,
                fromOrigin: "theme",
                fromLabel: centerBackLabel,
                fromThemeId: ctx?.fromThemeId ?? centerTheme.themeId,
                fromPartId: partId,
                fromScrollY: scrollY,
              },
              {
                recordTrail: false,
                fromOrigin: "theme",
                fromLabel: centerBackLabel,
                fromPartId: partId,
                fromScrollY: scrollY,
                returnContext: {
                  fromOrigin: "theme",
                  fromLabel: centerBackLabel,
                  assemblyPartId: partId ?? null,
                  selectedCompanySymbol: symbol,
                  scrollY,
                },
              }
            );
          }}
        />
      )}

      {/* Interactive Visual Storytelling Diagram */}
      {(primaryStory || fallbackLegacyJourney) && (
        <VisualStoryEngine
          story={primaryStory}
          legacyJourney={fallbackLegacyJourney}
          onSelectStage={(stageId: string | null) => {
            rememberStageSelection(
              `theme:${centerTheme.themeId}`,
              stageId,
              typeof window !== "undefined" ? window.scrollY : 0
            );
          }}
          onNavigateTheme={(targetId: string) =>
            navigate(
              { view: "theme", themeId: targetId, fromThemeId: centerTheme.themeId },
              { recordTrail: true }
            )
          }
          onNavigateCompany={(
            symbol: string,
            ctx?: {
              readonly fromThemeId?: string;
              readonly fromStageId?: string;
              readonly fromScrollY?: number;
            }
          ) => {
            const stageId = ctx?.fromStageId ?? undefined;
            const scrollY =
              ctx?.fromScrollY ?? (typeof window !== "undefined" ? window.scrollY : 0);
            if (stageId) {
              rememberStageSelection(`theme:${centerTheme.themeId}`, stageId, scrollY);
            }
            navigate(
              {
                view: "company",
                symbol,
                fromOrigin: "theme",
                fromLabel: centerBackLabel,
                fromThemeId: ctx?.fromThemeId ?? centerTheme.themeId,
                fromStageId: stageId,
                fromScrollY: scrollY,
              },
              {
                recordTrail: false,
                fromOrigin: "theme",
                fromLabel: centerBackLabel,
                fromStageId: stageId,
                fromScrollY: scrollY,
                returnContext: {
                  fromOrigin: "theme",
                  fromLabel: centerBackLabel,
                  storyStageId: stageId ?? null,
                  selectedCompanySymbol: symbol,
                  scrollY,
                },
              }
            );
          }}
        />
      )}

      {/* Subthemes Grid for Hub Themes (Adaptive Grid Matching Actual Count) */}
      {subthemes.length > 0 && (
        <section
          aria-labelledby="chain-subthemes-heading"
          style={{ display: "flex", flexDirection: "column", gap: 12 }}
        >
          <div className="section-head">
            <h2 id="chain-subthemes-heading" className="editorial-h2">
              Inside {centerTheme.shortName || centerTheme.name}
            </h2>
            <span className="editorial-meta tabular-nums">{subthemes.length} subthemes</span>
          </div>

          <div className={getAdaptiveSubthemeGridClass(subthemes.length)}>
            {subthemes.map((sub) => (
              <button
                key={sub.themeId}
                type="button"
                className="folio-card folio-card--interactive"
                style={{
                  textAlign: "left",
                  padding: "12px 14px",
                  minHeight: 56,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                }}
                onClick={() =>
                  navigate({
                    view: "theme",
                    themeId: sub.themeId,
                    fromThemeId: centerTheme.themeId,
                  })
                }
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: "0.9375rem",
                      fontWeight: 600,
                      color: "var(--ink-primary)",
                    }}
                  >
                    {sub.name}
                  </div>
                  <div className="editorial-meta tabular-nums">
                    {getThemeCompanyCountSummary(sub.themeId).headerLabel}
                  </div>
                </div>
                <ArrowRight
                  size={15}
                  strokeWidth={1.8}
                  color="var(--accent-primary)"
                  style={{ flexShrink: 0 }}
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Quiet Supertheme Return Link */}
      {primarySupertheme && (
        <div
          style={{
            paddingTop: 12,
            borderTop: "1px solid var(--border-subtle)",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <button
            type="button"
            className="text-link-btn"
            style={{ fontSize: "0.875rem", color: "var(--ink-secondary)" }}
            onClick={() =>
              navigate(
                { view: "supertheme", superthemeId: primarySupertheme.id },
                { recordTrail: false }
              )
            }
          >
            <span>Explore {primarySupertheme.title}</span>
            <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
