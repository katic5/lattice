import React, { useEffect, useMemo } from "react";
import { ArrowLeft, ArrowRight, Compass, Link2 } from "lucide-react";
import type { SuperthemeDefinition, ThemeCard } from "../data/types";
import { INDEPENDENT_COLLECTION_SUPERTHEMES, useLattice } from "../data/store";
import { InteractiveEcosystemDiagram } from "../components/InteractiveEcosystemDiagram";
import { VisualStoryEngine } from "../components/VisualStoryEngine";

export interface SuperthemeViewProps {
  readonly superthemeId: string;
  readonly initialBranchId?: string;
}

interface ResolvedBranchItem {
  readonly theme: ThemeCard;
  readonly companyCount: number;
  readonly crossLinkPrimary: SuperthemeDefinition | null;
}

interface BranchDisplaySection {
  readonly id: string;
  readonly title: string | null;
  readonly description?: string | null;
  readonly showHeading: boolean;
  readonly anchorIds: readonly string[];
  readonly items: readonly ResolvedBranchItem[];
}

function getAdaptiveGridClass(count: number): string {
  if (count <= 1) return "adaptive-grid adaptive-grid--1";
  if (count === 2) return "adaptive-grid adaptive-grid--2";
  if (count === 3) return "adaptive-grid adaptive-grid--3";
  return "adaptive-grid adaptive-grid--4";
}

function handleEditorialImageError(
  event: React.SyntheticEvent<HTMLImageElement>,
  fallbackSrc?: string | null
) {
  const img = event.currentTarget;
  if (!fallbackSrc || img.dataset.fallbackApplied === "true") {
    img.style.visibility = "hidden";
    return;
  }
  img.dataset.fallbackApplied = "true";
  img.src = fallbackSrc;
}

/**
 * Lattice v4 Supertheme Chapter View (§5, §6, §12, §14):
 * - Independent Collections (Travel & Leisure, Banking, Consumer, etc.): open directly onto
 *   generous seamless technical ink plates selectable in any order (zero numbered pins or cover duplication).
 * - Spatial Scenes (Urbanisation, Energy & Power, Making in India, Mobility & Trade, Digital India):
 *   present the interactive architectural plate with verified reticle markers anchored to the drawing.
 * - Adaptive grids (§5): match columns strictly to item count (1 -> horizontal feature split,
 *   2 -> balanced 2-col, 3 -> 3-col, 4+ -> responsive 3/4-col) with zero single-card redundant headings.
 */
export function SuperthemeView({ superthemeId, initialBranchId }: SuperthemeViewProps) {
  const {
    atlas,
    route,
    superthemes,
    navigate,
    rememberPartSelection,
    rememberViewContext,
    getSupertheme,
    getTheme,
    getSuperthemesForTheme,
    getDeduplicatedThemeCompanyCount,
    getDeduplicatedSuperthemeCompanyCount,
    getVisualStoryForSupertheme,
    getVisualStory,
    getJourneyForTheme,
    getThemeSketch,
  } = useLattice();

  const supertheme = getSupertheme(superthemeId);
  const targetBranchId =
    initialBranchId || (route.view === "supertheme" ? route.branchId : undefined);
  const focusPartId = route.view === "supertheme" ? route.focusPartId : undefined;

  const orderedSuperthemes = useMemo(
    () => [...superthemes].sort((a, b) => a.order - b.order),
    [superthemes]
  );

  const isIndependentCollection = useMemo(() => {
    if (!supertheme) return false;
    if (supertheme.presentationMode) {
      return supertheme.presentationMode === "independent_collection";
    }
    return INDEPENDENT_COLLECTION_SUPERTHEMES.has(supertheme.id);
  }, [supertheme]);

  // Resolve branches and coalesce single-card branches so NO redundant single-card heading appears
  const displaySections = useMemo<readonly BranchDisplaySection[]>(() => {
    if (!supertheme) return [];

    const rawBranches = supertheme.branches
      .map((branch) => {
        const seen = new Set<string>();
        const secondarySet = new Set(branch.secondaryThemeIds ?? []);
        const items: ResolvedBranchItem[] = [];

        for (const rawId of branch.themeIds) {
          const theme = getTheme(rawId);
          if (!theme || theme.status === "REJECTED" || seen.has(theme.themeId)) continue;
          seen.add(theme.themeId);

          let crossLinkPrimary: SuperthemeDefinition | null = null;
          if (theme.primarySuperthemeId && theme.primarySuperthemeId !== supertheme.id) {
            crossLinkPrimary = getSupertheme(theme.primarySuperthemeId) ?? null;
          } else if (secondarySet.has(theme.themeId)) {
            const parents = getSuperthemesForTheme(theme.themeId);
            crossLinkPrimary = parents.find((s) => s.id !== supertheme.id) ?? null;
          } else {
            const parents = getSuperthemesForTheme(theme.themeId);
            if (parents.length > 1 && parents[0].id !== supertheme.id) {
              crossLinkPrimary = parents[0];
            }
          }

          items.push({
            theme,
            companyCount: getDeduplicatedThemeCompanyCount(theme.themeId),
            crossLinkPrimary,
          });
        }

        return {
          id: branch.id,
          title: branch.title,
          description: branch.description,
          items,
        };
      })
      .filter((b) => b.items.length > 0);

    // Coalesce consecutive single-card branches into heading-free adaptive grids
    const sections: BranchDisplaySection[] = [];
    let pendingSingleItems: ResolvedBranchItem[] = [];
    let pendingAnchorIds: string[] = [];

    const flushSingles = () => {
      if (pendingSingleItems.length === 0) return;
      sections.push({
        id: pendingAnchorIds[0] || `section_${sections.length}`,
        title: null,
        description: null,
        showHeading: false,
        anchorIds: [...pendingAnchorIds],
        items: [...pendingSingleItems],
      });
      pendingSingleItems = [];
      pendingAnchorIds = [];
    };

    for (const branch of rawBranches) {
      if (branch.items.length === 1) {
        pendingSingleItems.push(branch.items[0]);
        pendingAnchorIds.push(branch.id);
      } else {
        flushSingles();
        sections.push({
          id: branch.id,
          title: branch.title,
          description: branch.description,
          showHeading: rawBranches.length > 1,
          anchorIds: [branch.id],
          items: branch.items,
        });
      }
    }
    flushSingles();

    return sections;
  }, [
    supertheme,
    getTheme,
    getSupertheme,
    getSuperthemesForTheme,
    getDeduplicatedThemeCompanyCount,
  ]);

  // Distinct non-ecosystem visual story (financial flow, supply chain, product decomposition)
  // Never duplicate an infrastructure_ecosystem story below a spatial_scene plate
  const embeddedVisualStory = useMemo(() => {
    if (!supertheme) return undefined;
    const direct =
      getVisualStoryForSupertheme(supertheme.id) ??
      (supertheme.featuredStoryId ? getVisualStory(supertheme.featuredStoryId) : undefined);

    let candidate = direct;
    if (!candidate) {
      const legacyFallback: Readonly<Record<string, string>> = {
        sup_savings_markets: "thm_sip_economy",
        sup_banking_credit: "thm_home_loans",
      };
      const fbThemeId = legacyFallback[supertheme.id];
      if (fbThemeId) {
        const legacy = getJourneyForTheme(fbThemeId);
        if (legacy) candidate = getVisualStory(legacy.journeyId);
      }
    }

    if (!candidate || candidate.nodes.length === 0) return undefined;
    if (candidate.paradigm === "infrastructure_ecosystem" && !isIndependentCollection) {
      return undefined;
    }
    return candidate;
  }, [
    supertheme,
    isIndependentCollection,
    getVisualStoryForSupertheme,
    getVisualStory,
    getJourneyForTheme,
  ]);

  useEffect(() => {
    if (!targetBranchId) return;
    const el = document.getElementById(`branch-${targetBranchId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [targetBranchId, supertheme?.id]);

  if (!atlas) return null;

  if (!supertheme) {
    return (
      <section className="editorial-loading-card">
        <Compass size={26} strokeWidth={1.6} color="var(--accent-primary)" aria-hidden="true" />
        <h1 className="editorial-h2">Chapter not found</h1>
        <p className="editorial-prose" style={{ maxWidth: "46ch" }}>
          Return to the Atlas to browse all 12 chapters of the Indian economy.
        </p>
        <button
          type="button"
          className="btn-primary"
          onClick={() => navigate({ view: "home" }, { recordTrail: false })}
        >
          Explore the economy
        </button>
      </section>
    );
  }

  const totalCompanies = getDeduplicatedSuperthemeCompanyCount(supertheme.id);
  const currentIdx = orderedSuperthemes.findIndex((s) => s.id === supertheme.id);
  const prevChapter = currentIdx > 0 ? orderedSuperthemes[currentIdx - 1] : null;
  const nextChapter =
    currentIdx >= 0 && currentIdx < orderedSuperthemes.length - 1
      ? orderedSuperthemes[currentIdx + 1]
      : null;

  const chapterNum = String(supertheme.order).padStart(2, "0");
  const totalChapters = String(orderedSuperthemes.length).padStart(2, "0");

  const renderDestinationCard = (
    { theme, companyCount, crossLinkPrimary }: ResolvedBranchItem,
    isSingleFeature: boolean
  ) => {
    const sketch = getThemeSketch(theme);

    if (sketch.mode === "typography" || !sketch.src) {
      return (
        <button
          key={theme.themeId}
          type="button"
          className="theme-card--typography"
          onClick={() => navigate({ view: "theme", themeId: theme.themeId })}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span className="theme-card--typography__title">
              {theme.shortName || theme.name}
            </span>
            <p className="theme-card--typography__desc no-truncate-prose">
              {theme.shortThesis || theme.oneLineThesis}
            </p>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <span className="editorial-meta tabular-nums">
              {companyCount} {companyCount === 1 ? "company" : "companies"}
            </span>
            <ArrowRight
              size={15}
              strokeWidth={1.8}
              color="var(--accent-primary)"
              aria-hidden="true"
            />
          </div>
        </button>
      );
    }

    return (
      <button
        key={theme.themeId}
        type="button"
        className="supertheme-card"
        onClick={() => navigate({ view: "theme", themeId: theme.themeId })}
      >
        <div className="supertheme-card__media">
          <img
            src={sketch.src}
            alt={sketch.alt}
            className="supertheme-card__img illustration-editorial"
            loading="lazy"
            onError={(e) => handleEditorialImageError(e, sketch.fallbackSrc)}
          />
        </div>

        <div
          className="supertheme-card__footer"
          style={{
            flexDirection: "column",
            alignItems: "stretch",
            justifyContent: isSingleFeature ? "center" : "flex-start",
            gap: isSingleFeature ? 8 : 4,
            minHeight: isSingleFeature ? 96 : 62,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <span
              className="supertheme-card__title"
              style={{
                fontSize: isSingleFeature
                  ? "clamp(1.08rem, 1rem + 0.35vw, 1.28rem)"
                  : "clamp(0.95rem, 0.9rem + 0.2vw, 1.06rem)",
              }}
            >
              {theme.shortName || theme.name}
            </span>
            <ArrowRight
              size={15}
              strokeWidth={1.8}
              className="supertheme-card__arrow"
              aria-hidden="true"
            />
          </div>

          {isSingleFeature && (theme.shortThesis || theme.oneLineThesis) && (
            <p className="editorial-prose no-truncate-prose" style={{ fontSize: "0.9rem" }}>
              {theme.shortThesis || theme.oneLineThesis}
            </p>
          )}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "2px 8px",
            }}
          >
            <span className="editorial-meta tabular-nums">
              {companyCount} {companyCount === 1 ? "company" : "companies"}
            </span>

            {crossLinkPrimary && (
              <span
                className="editorial-meta"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 3,
                  fontSize: "0.75rem",
                  lineHeight: 1.3,
                  color: "var(--accent-primary)",
                }}
                title={`Primary home: ${crossLinkPrimary.title}`}
              >
                <Link2 size={11} strokeWidth={2} aria-hidden="true" />
                <span>Also in {crossLinkPrimary.title}</span>
              </span>
            )}
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="supertheme-chapter">
      {/* Quiet Chapter Navigation Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "6px 14px",
        }}
      >
        <button
          type="button"
          className="text-link-btn text-link-btn--compact"
          onClick={() => navigate({ view: "home" }, { recordTrail: false })}
        >
          <ArrowLeft size={16} strokeWidth={1.85} aria-hidden="true" />
          <span>Explore the economy</span>
        </button>

        <span className="editorial-meta tabular-nums">
          Chapter {chapterNum} of {totalChapters}
          {totalCompanies > 0 ? ` · ${totalCompanies} listed companies` : ""}
        </span>
      </div>

      {/* Chapter Title, Single-Sentence Overview & Optional Spatial Scene Plate */}
      <section
        aria-labelledby="supertheme-chapter-title"
        style={{ display: "flex", flexDirection: "column", gap: 18 }}
      >
        <header
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: isIndependentCollection ? "flex-start" : "center",
            textAlign: isIndependentCollection ? "left" : "center",
            gap: 8,
            paddingTop: 4,
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 36,
              height: 3,
              borderRadius: 999,
              backgroundColor: supertheme.accentInk,
              opacity: 0.72,
            }}
          />
          <h1 id="supertheme-chapter-title" className="editorial-h1">
            {supertheme.title}
          </h1>
          <p className="supertheme-hero__intro no-truncate-prose">{supertheme.oneLineIntro}</p>
        </header>

        {/* Spatial Scene Plate ONLY for spatial_scene superthemes — zero instructional filler */}
        {!isIndependentCollection && (
          <InteractiveEcosystemDiagram
            title={supertheme.title}
            illustrationSrc={supertheme.heroIllustration}
            illustrationAlt={supertheme.heroAlt}
            accentTint={supertheme.accentTint}
            accentInk={supertheme.accentInk}
            hotspots={supertheme.hotspots}
            defaultActiveHotspotId={focusPartId ?? null}
            onSelectHotspot={(hotspot) => {
              rememberPartSelection(`supertheme:${supertheme.id}`, hotspot.id);
              rememberViewContext(`supertheme:${supertheme.id}`, {
                assemblyPartId: hotspot.id,
              });
            }}
            onClearHotspot={() => {
              rememberPartSelection(`supertheme:${supertheme.id}`, null);
              rememberViewContext(`supertheme:${supertheme.id}`, {
                assemblyPartId: null,
              });
            }}
            onNavigateTheme={(themeId) => navigate({ view: "theme", themeId })}
            onNavigateCompany={(symbol) =>
              navigate(
                {
                  view: "company",
                  symbol,
                  fromScrollY: typeof window !== "undefined" ? window.scrollY : 0,
                },
                { recordTrail: false }
              )
            }
          />
        )}
      </section>

      {/* Adaptive Destination Grids (§5 — Never 2 Cards Inside a 4-Column Grid) */}
      {displaySections.length > 0 && (
        <section aria-label={`${supertheme.title} themes`} className="supertheme-branches">
          {displaySections.map((section) => {
            const gridClassName = getAdaptiveGridClass(section.items.length);
            const isSingleFeature = section.items.length === 1;

            return (
              <div
                key={section.id}
                id={`branch-${section.id}`}
                className="supertheme-branch"
                style={{ scrollMarginTop: 80 }}
              >
                {section.showHeading && section.title && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: "4px 12px",
                      paddingBottom: 8,
                      borderBottom: "1px solid var(--border-subtle)",
                    }}
                  >
                    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                      <h2 className="editorial-h2">{section.title}</h2>
                      {section.description && (
                        <p
                          className="editorial-meta no-truncate-prose"
                          style={{ color: "var(--ink-secondary)" }}
                        >
                          {section.description}
                        </p>
                      )}
                    </div>
                    <span className="editorial-meta tabular-nums">
                      {section.items.length}{" "}
                      {section.items.length === 1 ? "theme" : "themes"}
                    </span>
                  </div>
                )}

                <div className={gridClassName}>
                  {section.items.map((item) => renderDestinationCard(item, isSingleFeature))}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Integrated Distinct Visual Story (§8, §14 natural heading "How it works") */}
      {embeddedVisualStory && (
        <section
          aria-labelledby="chapter-visual-story-heading"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            paddingTop: 10,
            borderTop: "1px solid var(--border-subtle)",
          }}
        >
          <div className="section-head">
            <h2 id="chapter-visual-story-heading" className="editorial-h2">
              How it works
            </h2>
            {embeddedVisualStory.themeId && getTheme(embeddedVisualStory.themeId) && (
              <button
                type="button"
                className="text-link-btn text-link-btn--compact"
                style={{ fontSize: "0.875rem" }}
                onClick={() =>
                  navigate({ view: "theme", themeId: embeddedVisualStory.themeId! })
                }
              >
                <span>Open full theme</span>
                <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
              </button>
            )}
          </div>

          <VisualStoryEngine
            story={embeddedVisualStory}
            onNavigateTheme={(themeId) => navigate({ view: "theme", themeId })}
            onNavigateCompany={(symbol, context) =>
              navigate(
                {
                  view: "company",
                  symbol,
                  fromThemeId: context?.fromThemeId ?? embeddedVisualStory.themeId ?? undefined,
                  fromStageId: context?.fromStageId,
                  fromScrollY:
                    context?.fromScrollY ?? (typeof window !== "undefined" ? window.scrollY : 0),
                },
                { recordTrail: false }
              )
            }
          />
        </section>
      )}

      {/* Calm Encyclopedia Chapter-to-Chapter Navigation */}
      {(prevChapter || nextChapter) && (
        <nav
          aria-label="Other chapters of the economy"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            paddingTop: 18,
            borderTop: "1px solid var(--border-subtle)",
          }}
        >
          <div>
            {prevChapter && (
              <button
                type="button"
                className="text-link-btn text-link-btn--compact"
                onClick={() =>
                  navigate(
                    { view: "supertheme", superthemeId: prevChapter.slug || prevChapter.id },
                    { recordTrail: false }
                  )
                }
              >
                <ArrowLeft size={15} strokeWidth={1.85} aria-hidden="true" />
                <span>{prevChapter.title}</span>
              </button>
            )}
          </div>

          <div>
            {nextChapter && (
              <button
                type="button"
                className="text-link-btn text-link-btn--compact"
                onClick={() =>
                  navigate(
                    { view: "supertheme", superthemeId: nextChapter.slug || nextChapter.id },
                    { recordTrail: false }
                  )
                }
              >
                <span>{nextChapter.title}</span>
                <ArrowRight size={15} strokeWidth={1.85} aria-hidden="true" />
              </button>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
