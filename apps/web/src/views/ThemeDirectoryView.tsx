import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  THEME_KIND_META,
  type DirectoryViewProps,
  type ThemeCard,
  type ThemeKind,
} from "../data/types";
import { useLattice } from "../data/store";

export type ThemeDirectoryViewProps = DirectoryViewProps;

type DirectoryLayoutMode = "supertheme" | "az";

const KIND_TABS: readonly { readonly id: ThemeKind | "ALL"; readonly label: string }[] = [
  { id: "ALL", label: "All themes" },
  { id: "BUSINESS_ACTIVITY", label: "Economic themes" },
  { id: "FINANCIAL_CHARACTERISTIC", label: "Business characteristics" },
  { id: "MACRO_SCENARIO", label: "Economic scenarios" },
];

const CONCISE_SCENARIO_SUMMARIES: Readonly<Record<string, string>> = {
  thm_falling_crude_oil:
    "Lower petroleum costs ease fuel and raw-material expenses while pressuring upstream oil producers.",
  thm_rates_remain_high:
    "Elevated borrowing rates raise debt rollovers and EMIs while supporting yields on surplus cash.",
  thm_rates_fall:
    "Lower policy rates ease refinancing and household EMIs while floating bank loans reprice before deposits.",
  thm_rupee_weakens:
    "A weaker rupee lifts rupee revenue for net exporters while raising input costs for net importers.",
  thm_gold_prices_change:
    "Gold price moves reshape collateral cover for gold lenders and purchasing volumes at jewellers.",
  thm_trading_activity_cools:
    "Softer market volumes reduce broking and exchange turnover fees more than recurring custody income.",
  thm_public_investment_slows:
    "Slower government tender awards weigh on fresh orders and collections for infrastructure contractors.",
  thm_disruption_ai_ev_digital:
    "Electrification, AI, and digital shifts test legacy business lines alongside incumbent adaptation.",
};

interface DirectoryGroup {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string | null;
  readonly superthemeSlug?: string | null;
  readonly themeKind: ThemeKind;
  readonly themes: readonly ThemeCard[];
}

function getAdaptiveDirectoryGrid(count: number): string {
  if (count <= 1) return "adaptive-grid adaptive-grid--1";
  if (count === 2) return "adaptive-grid adaptive-grid--2";
  return "adaptive-grid adaptive-grid--3";
}

function getCleanThemeSummary(theme: ThemeCard): string {
  if (theme.themeKind === "MACRO_SCENARIO") {
    const dir = theme.macroDetails?.directorySummary?.trim();
    if (dir && !/^scenario lens\b/i.test(dir)) return dir;
    if (CONCISE_SCENARIO_SUMMARIES[theme.themeId]) {
      return CONCISE_SCENARIO_SUMMARIES[theme.themeId];
    }
  }
  return theme.shortThesis || theme.oneLineThesis;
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
 * Lattice V5 White-First Theme Directory Index (#/themes & #/themes/:familyId):
 * - Pure-#FFFFFF editorial pen-and-ink plates for business themes & economic scenarios.
 * - Uses the visual 8-card `.scenario-directory-grid` / `.scenario-visual-card` layout for
 *   Economic scenarios; crisp typographic cards for Business characteristics.
 */
export function ThemeDirectoryView({ familyId, kindFilter = "ALL" }: ThemeDirectoryViewProps) {
  const {
    atlas,
    superthemes,
    navigate,
    getFamily,
    getThemesForSupertheme,
    getDeduplicatedThemeCompanyCount,
    getScenarioIllustration,
    getThemeSketch,
  } = useLattice();

  const [activeKind, setActiveKind] = useState<ThemeKind | "ALL">(kindFilter);
  const [layoutMode, setLayoutMode] = useState<DirectoryLayoutMode>("supertheme");

  useEffect(() => {
    setActiveKind(kindFilter);
  }, [kindFilter]);

  const selectedFamily = familyId ? getFamily(familyId) : undefined;

  const liveThemes = useMemo(() => {
    if (!atlas) return [] as ThemeCard[];
    return atlas.themes.filter((t) => t.status !== "REJECTED" && t.status !== "PENDING");
  }, [atlas]);

  const availableKindTabs = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const theme of liveThemes) {
      counts[theme.themeKind] = (counts[theme.themeKind] ?? 0) + 1;
    }
    return KIND_TABS.filter(
      (tab) => tab.id === "ALL" || (counts[tab.id] ?? 0) > 0 || activeKind === tab.id
    );
  }, [liveThemes, activeKind]);

  const filteredThemes = useMemo(() => {
    return liveThemes.filter((t) => {
      if (selectedFamily && t.familyId !== selectedFamily.familyId) return false;
      if (activeKind !== "ALL" && t.themeKind !== activeKind) return false;
      return true;
    });
  }, [activeKind, liveThemes, selectedFamily]);

  const alphabeticalThemes = useMemo(
    () => [...filteredThemes].sort((a, b) => a.name.localeCompare(b.name)),
    [filteredThemes]
  );

  const groupedSections = useMemo<readonly DirectoryGroup[]>(() => {
    if (!atlas) return [];

    if (selectedFamily) {
      return [
        {
          id: selectedFamily.familyId,
          title: selectedFamily.name,
          subtitle: selectedFamily.discoveryQuestion ?? selectedFamily.description ?? null,
          themeKind: selectedFamily.themeKind,
          themes: filteredThemes,
        },
      ];
    }

    const groups: DirectoryGroup[] = [];
    const placedIds = new Set<string>();

    if (activeKind === "ALL" || activeKind === "BUSINESS_ACTIVITY") {
      const orderedSupers = [...superthemes].sort((a, b) => a.order - b.order);
      for (const sup of orderedSupers) {
        const supThemes = getThemesForSupertheme(sup.id).filter(
          (t) =>
            t.themeKind === "BUSINESS_ACTIVITY" &&
            (!t.primarySuperthemeId || t.primarySuperthemeId === sup.id) &&
            !placedIds.has(t.themeId)
        );
        if (supThemes.length === 0) continue;
        for (const t of supThemes) placedIds.add(t.themeId);
        groups.push({
          id: sup.id,
          title: sup.title,
          subtitle: sup.oneLineIntro,
          superthemeSlug: sup.slug || sup.id,
          themeKind: "BUSINESS_ACTIVITY",
          themes: supThemes,
        });
      }

      const remainingBusiness = filteredThemes.filter(
        (t) => t.themeKind === "BUSINESS_ACTIVITY" && !placedIds.has(t.themeId)
      );
      if (remainingBusiness.length > 0) {
        groups.push({
          id: "other_business",
          title: "Additional economic themes",
          themeKind: "BUSINESS_ACTIVITY",
          themes: remainingBusiness,
        });
      }
    }

    if (activeKind === "ALL" || activeKind === "FINANCIAL_CHARACTERISTIC") {
      const chars = filteredThemes.filter((t) => t.themeKind === "FINANCIAL_CHARACTERISTIC");
      if (chars.length > 0) {
        groups.push({
          id: "col_characteristics",
          title: "Business characteristics",
          subtitle: THEME_KIND_META.FINANCIAL_CHARACTERISTIC.description,
          themeKind: "FINANCIAL_CHARACTERISTIC",
          themes: chars,
        });
      }
    }

    if (activeKind === "ALL" || activeKind === "MACRO_SCENARIO") {
      const scenarios = filteredThemes.filter((t) => t.themeKind === "MACRO_SCENARIO");
      if (scenarios.length > 0) {
        groups.push({
          id: "col_scenarios",
          title: "Economic scenarios",
          subtitle:
            "How shifts in interest rates, commodities, currency, or public spending affect Indian businesses.",
          themeKind: "MACRO_SCENARIO",
          themes: scenarios,
        });
      }
    }

    return groups;
  }, [atlas, selectedFamily, filteredThemes, activeKind, superthemes, getThemesForSupertheme]);

  if (!atlas) return null;

  const renderScenarioVisualCard = (scenario: ThemeCard) => {
    const illus = getScenarioIllustration(scenario.themeId);
    const dedupCount = getDeduplicatedThemeCompanyCount(scenario.themeId);

    return (
      <button
        key={scenario.themeId}
        type="button"
        className="scenario-visual-card"
        onClick={() => navigate({ view: "theme", themeId: scenario.themeId })}
      >
        <div className="scenario-visual-card__media">
          <img
            src={illus.src}
            alt={illus.alt}
            className="scenario-visual-card__img illustration-editorial"
            loading="lazy"
            onError={(e) => handleEditorialImageError(e, illus.fallbackSrc)}
          />
        </div>
        <div className="scenario-visual-card__body">
          <span className="scenario-visual-card__title">{scenario.name}</span>
          <p className="scenario-visual-card__summary no-truncate-prose">
            {getCleanThemeSummary(scenario)}
          </p>
          <p className="scenario-visual-card__meta tabular-nums">
            {dedupCount} {dedupCount === 1 ? "company" : "companies"}
          </p>
        </div>
      </button>
    );
  };

  const renderThemeCard = (theme: ThemeCard) => {
    if (theme.themeKind === "MACRO_SCENARIO" && activeKind === "MACRO_SCENARIO") {
      return renderScenarioVisualCard(theme);
    }

    const sketch = getThemeSketch(theme);
    const useTypography = sketch.mode === "typography" || !sketch.src;
    const dedupCount = getDeduplicatedThemeCompanyCount(theme.themeId);

    if (useTypography) {
      const kindModifier =
        theme.themeKind === "FINANCIAL_CHARACTERISTIC"
          ? "theme-card--typography-financial"
          : theme.themeKind === "MACRO_SCENARIO"
            ? "theme-card--typography-macro"
            : "";

      return (
        <button
          key={theme.themeId}
          type="button"
          className={`theme-card--typography ${kindModifier}`}
          style={{ minHeight: 126, padding: "15px 16px" }}
          onClick={() => navigate({ view: "theme", themeId: theme.themeId })}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <span className="theme-card--typography__eyebrow tabular-nums">
              {THEME_KIND_META[theme.themeKind].shortLabel} · {dedupCount}{" "}
              {dedupCount === 1 ? "company" : "companies"}
            </span>
            <span className="theme-card--typography__title" style={{ fontSize: "1.08rem" }}>
              {theme.name}
            </span>
            <p
              className="theme-card--typography__desc no-truncate-prose"
              style={{ fontSize: "0.86rem" }}
            >
              {getCleanThemeSummary(theme)}
            </p>
          </div>

          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              fontSize: "0.8125rem",
              fontWeight: 500,
              color: "var(--accent-primary)",
            }}
          >
            <span>Explore</span>
            <ArrowRight size={13} aria-hidden="true" />
          </span>
        </button>
      );
    }

    return (
      <button
        key={theme.themeId}
        type="button"
        className={`folio-card folio-card--interactive ${THEME_KIND_META[theme.themeKind].cardClass}`}
        style={{
          padding: "14px 16px",
          textAlign: "left",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          minHeight: 118,
        }}
        onClick={() => navigate({ view: "theme", themeId: theme.themeId })}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="editorial-h3" style={{ fontSize: "1.04rem", fontWeight: 600 }}>
              {theme.name}
            </div>
            <p className="editorial-meta tabular-nums" style={{ marginTop: 3 }}>
              {dedupCount} {dedupCount === 1 ? "company" : "companies"}
              {theme.subthemeIds && theme.subthemeIds.length > 0
                ? ` · ${theme.subthemeIds.length} subthemes`
                : ""}
            </p>
          </div>
          <img
            src={sketch.src}
            alt=""
            aria-hidden="true"
            className="ink-sketch illustration-editorial"
            style={{ width: 72, height: 54, flexShrink: 0 }}
            loading="lazy"
            onError={(e) => handleEditorialImageError(e, sketch.fallbackSrc)}
          />
        </div>

        <p className="editorial-prose no-truncate-prose" style={{ fontSize: "0.86rem" }}>
          {getCleanThemeSummary(theme)}
        </p>

        <span
          style={{
            marginTop: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            fontSize: "0.8125rem",
            fontWeight: 500,
            color: "var(--accent-primary)",
          }}
        >
          <span>Explore</span>
          <ArrowRight size={13} aria-hidden="true" />
        </span>
      </button>
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <header style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <button
            type="button"
            className="text-link-btn text-link-btn--compact"
            onClick={() =>
              selectedFamily
                ? navigate({ view: "directory", kindFilter: activeKind }, { recordTrail: false })
                : navigate({ view: "home", archetypeFilter: "ALL" }, { recordTrail: false })
            }
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{selectedFamily ? "Full theme directory" : "Explore the economy"}</span>
          </button>
          <span className="editorial-meta tabular-nums">
            {filteredThemes.length} {filteredThemes.length === 1 ? "theme" : "themes"}
          </span>
        </div>

        <h1 className="editorial-h1">
          {selectedFamily ? selectedFamily.name : "Theme directory"}
        </h1>
        {selectedFamily?.discoveryQuestion && (
          <p className="editorial-prose no-truncate-prose">{selectedFamily.discoveryQuestion}</p>
        )}

        {!selectedFamily && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <div className="filter-wrap-row" role="tablist" aria-label="Filter by theme type">
              {availableKindTabs.map((tab) => {
                const isSelected = activeKind === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={isSelected ? "btn-primary" : "btn-secondary"}
                    style={{ minHeight: 40, padding: "0 14px", fontSize: "0.84rem" }}
                    onClick={() => {
                      setActiveKind(tab.id);
                      navigate({ view: "directory", kindFilter: tab.id }, { recordTrail: false });
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeKind !== "MACRO_SCENARIO" && (
              <div className="segmented-control" role="group" aria-label="Directory grouping">
                <button
                  type="button"
                  className="segmented-control__btn"
                  aria-pressed={layoutMode === "supertheme"}
                  onClick={() => setLayoutMode("supertheme")}
                >
                  By supertheme
                </button>
                <button
                  type="button"
                  className="segmented-control__btn"
                  aria-pressed={layoutMode === "az"}
                  onClick={() => setLayoutMode("az")}
                >
                  A–Z
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {activeKind === "MACRO_SCENARIO" && !selectedFamily ? (
        <section aria-label="Economic scenarios" className="scenario-directory-grid">
          {filteredThemes.map(renderScenarioVisualCard)}
        </section>
      ) : layoutMode === "az" && !selectedFamily ? (
        <section
          aria-label="Alphabetical theme index"
          className={getAdaptiveDirectoryGrid(alphabeticalThemes.length)}
        >
          {alphabeticalThemes.map(renderThemeCard)}
        </section>
      ) : (
        groupedSections.map((group) => (
          <section
            key={group.id}
            aria-labelledby={`dir-group-${group.id}`}
            style={{ display: "flex", flexDirection: "column", gap: 12 }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: 8,
                paddingBottom: 6,
                borderBottom: "1px solid var(--border-subtle)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <h2 id={`dir-group-${group.id}`} className="editorial-h2">
                  {group.title}
                </h2>
                {group.superthemeSlug && (
                  <button
                    type="button"
                    className="text-link-btn text-link-btn--compact"
                    style={{ fontSize: "0.82rem" }}
                    onClick={() =>
                      navigate(
                        { view: "supertheme", superthemeId: group.superthemeSlug! },
                        { recordTrail: false }
                      )
                    }
                  >
                    <span>Open chapter</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                )}
              </div>
              <span className="editorial-meta tabular-nums">
                {group.themes.length} {group.themes.length === 1 ? "theme" : "themes"}
              </span>
            </div>

            {group.subtitle && !selectedFamily && (
              <p
                className="editorial-meta no-truncate-prose"
                style={{ color: "var(--ink-secondary)" }}
              >
                {group.subtitle}
              </p>
            )}

            <div
              className={
                group.themeKind === "MACRO_SCENARIO"
                  ? "scenario-directory-grid"
                  : getAdaptiveDirectoryGrid(group.themes.length)
              }
            >
              {group.themeKind === "MACRO_SCENARIO"
                ? group.themes.map(renderScenarioVisualCard)
                : group.themes.map(renderThemeCard)}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
