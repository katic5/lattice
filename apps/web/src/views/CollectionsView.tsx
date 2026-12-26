import React, { useEffect, useMemo } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { CharacteristicGroupId, ThemeCard } from "../data/types";
import { useLattice } from "../data/store";

export interface CollectionsViewProps {
  readonly mode: "characteristics" | "scenarios";
  readonly initialGroupId?: CharacteristicGroupId;
  readonly initialScenarioId?: string;
}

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

function getAdaptiveCharacteristicsGrid(count: number): string {
  if (count <= 1) return "adaptive-grid adaptive-grid--1";
  if (count === 2) return "adaptive-grid adaptive-grid--2";
  return "adaptive-grid adaptive-grid--3";
}

function getConciseScenarioSummary(scenario: ThemeCard): string {
  const fromData = scenario.macroDetails?.directorySummary?.trim();
  if (fromData && !/^scenario lens\b/i.test(fromData)) {
    return fromData;
  }
  if (CONCISE_SCENARIO_SUMMARIES[scenario.themeId]) {
    return CONCISE_SCENARIO_SUMMARIES[scenario.themeId];
  }
  const fallback = (scenario.shortThesis || scenario.oneLineThesis || "")
    .replace(/^scenario lens\s+(?:tracking|examining|tracing|separating|distinguishing)\s+/i, "")
    .trim();
  return fallback ? fallback.charAt(0).toUpperCase() + fallback.slice(1) : "";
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
 * Lattice V5 Collections View:
 * - mode="scenarios": Compact, visual 8-card Economic Scenario Directory on pure #FFFFFF —
 *   zero large barometer banner, zero nested badge/mechanism clutter; every card displays ONLY
 *   its bespoke pen-and-ink illustration, title, one short consequence sentence, and company count.
 * - mode="characteristics": Business characteristics organised cleanly into 4 intuitive groups
 *   with adaptive grids and crisp typographic cards.
 */
export function CollectionsView({
  mode,
  initialGroupId,
  initialScenarioId,
}: CollectionsViewProps) {
  const {
    atlas,
    route,
    characteristicGroups,
    navigate,
    getTheme,
    getEconomicScenarios,
    getDeduplicatedThemeCompanyCount,
    getCollectionIllustration,
    getScenarioIllustration,
    getThemeSketch,
  } = useLattice();

  const activeGroupId =
    initialGroupId || (route.view === "characteristics" ? route.groupId : undefined);
  const activeScenarioId =
    initialScenarioId || (route.view === "scenarios" ? route.scenarioId : undefined);

  const resolvedCharacteristicGroups = useMemo(() => {
    if (!atlas) return [];
    const groupedIds = new Set<string>();

    const groups = [...characteristicGroups]
      .sort((a, b) => a.order - b.order)
      .map((group) => {
        const themes: ThemeCard[] = [];
        for (const tid of group.themeIds) {
          const found = getTheme(tid);
          if (found && found.status !== "REJECTED") {
            groupedIds.add(found.themeId);
            themes.push(found);
          }
        }
        return { group, themes };
      });

    const ungrouped = atlas.themes.filter(
      (t) =>
        t.themeKind === "FINANCIAL_CHARACTERISTIC" &&
        t.status !== "REJECTED" &&
        !groupedIds.has(t.themeId)
    );
    if (ungrouped.length > 0 && groups.length > 0) {
      groups[0] = {
        ...groups[0],
        themes: [...groups[0].themes, ...ungrouped],
      };
    }

    return groups;
  }, [atlas, characteristicGroups, getTheme]);

  const scenarios = useMemo(() => getEconomicScenarios(), [getEconomicScenarios]);

  useEffect(() => {
    if (mode === "characteristics" && activeGroupId) {
      const el = document.getElementById(`char-group-${activeGroupId}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (mode === "scenarios" && activeScenarioId) {
      const el = document.getElementById(`scenario-${activeScenarioId}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [mode, activeGroupId, activeScenarioId]);

  if (!atlas) return null;

  const isCharacteristics = mode === "characteristics";
  const characteristicsIllus = getCollectionIllustration("characteristics");
  const totalLiveCharacteristics = resolvedCharacteristicGroups.reduce(
    (sum, item) => sum + item.themes.length,
    0
  );

  // MODE B: Visual, Low-Text 8-Card Economic Scenario Directory
  if (!isCharacteristics) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {/* Compact Top Bar */}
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

          <button
            type="button"
            className="text-link-btn text-link-btn--compact"
            style={{ fontSize: "0.875rem", color: "var(--ink-secondary)" }}
            onClick={() => navigate({ view: "characteristics" }, { recordTrail: false })}
          >
            <span>Business characteristics</span>
            <ArrowRight size={14} strokeWidth={1.85} aria-hidden="true" />
          </button>
        </div>

        {/* Clean Compact Heading — Zero Large Barometer Banner */}
        <header
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            paddingBottom: 14,
            borderBottom: "1px solid var(--border-subtle)",
          }}
        >
          <h1 className="editorial-h1">Economic scenarios</h1>
          <p className="editorial-prose no-truncate-prose" style={{ maxWidth: "56ch" }}>
            How shifts in interest rates, commodities, currency, or public spending affect Indian
            businesses.
          </p>
        </header>

        {/* 8 Visual Scenario Cards (Illustration + Title + 1 Short Sentence + Company Count) */}
        <section aria-label="Economic scenarios" className="scenario-directory-grid">
          {scenarios.map((scenario, idx) => {
            const illus = getScenarioIllustration(scenario.themeId);
            const companyCount = getDeduplicatedThemeCompanyCount(scenario.themeId);
            const summary = getConciseScenarioSummary(scenario);
            const isHighlighted = activeScenarioId === scenario.themeId;

            return (
              <button
                key={scenario.themeId}
                id={`scenario-${scenario.themeId}`}
                type="button"
                className="scenario-visual-card"
                style={{
                  scrollMarginTop: 80,
                  borderColor: isHighlighted ? "var(--accent-primary)" : undefined,
                  backgroundColor: isHighlighted
                    ? "var(--surface-editorial-highlight)"
                    : undefined,
                }}
                onClick={() => navigate({ view: "theme", themeId: scenario.themeId })}
              >
                <div className="scenario-visual-card__media">
                  <img
                    src={illus.src}
                    alt={illus.alt}
                    className="scenario-visual-card__img illustration-editorial"
                    loading={idx < 4 ? "eager" : "lazy"}
                    onError={(e) => handleEditorialImageError(e, illus.fallbackSrc)}
                  />
                </div>

                <div className="scenario-visual-card__body">
                  <h2 className="scenario-visual-card__title">{scenario.name}</h2>
                  <p className="scenario-visual-card__summary no-truncate-prose">{summary}</p>
                  <p className="scenario-visual-card__meta tabular-nums">
                    {companyCount} {companyCount === 1 ? "company" : "companies"}
                  </p>
                </div>
              </button>
            );
          })}
        </section>
      </div>
    );
  }

  // MODE A: Business Characteristics (4 Intuitive Groups, Adaptive Grids, Typography Cards)
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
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

        <button
          type="button"
          className="text-link-btn text-link-btn--compact"
          style={{ fontSize: "0.875rem", color: "var(--ink-secondary)" }}
          onClick={() => navigate({ view: "scenarios" }, { recordTrail: false })}
        >
          <span>Economic scenarios</span>
          <ArrowRight size={14} strokeWidth={1.85} aria-hidden="true" />
        </button>
      </div>

      <header className="theme-v2-header">
        <div className="theme-v2-header__media">
          <img
            src={characteristicsIllus.src}
            alt={characteristicsIllus.alt}
            className="theme-v2-header__img illustration-editorial"
            loading="eager"
            onError={(e) => handleEditorialImageError(e, characteristicsIllus.fallbackSrc)}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span className="eyebrow eyebrow--accent">
            Financial patterns · {totalLiveCharacteristics}{" "}
            {totalLiveCharacteristics === 1 ? "theme" : "themes"}
          </span>

          <h1 className="editorial-h1">Business characteristics</h1>

          <p className="editorial-prose no-truncate-prose" style={{ maxWidth: "56ch" }}>
            Cross-industry financial and operating patterns grounded in multi-year audited accounts
            — how businesses earn, collect cash, finance growth, and trade globally.
          </p>
        </div>
      </header>

      <div className="characteristics-groups">
        {resolvedCharacteristicGroups.map(({ group, themes }) => {
          const isHighlighted = activeGroupId === group.id;
          const gridClassName = getAdaptiveCharacteristicsGrid(themes.length);

          return (
            <section
              key={group.id}
              id={`char-group-${group.id}`}
              aria-labelledby={`char-group-title-${group.id}`}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 14,
                scrollMarginTop: 80,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "4px 12px",
                  paddingBottom: 8,
                  borderBottom: `1px solid ${
                    isHighlighted ? "var(--accent-primary)" : "var(--border-subtle)"
                  }`,
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  <h2 id={`char-group-title-${group.id}`} className="editorial-h2">
                    {group.title}
                  </h2>
                  <p
                    className="editorial-meta no-truncate-prose"
                    style={{ color: "var(--ink-secondary)" }}
                  >
                    {group.subtitle}
                  </p>
                </div>

                <span className="editorial-meta tabular-nums">
                  {themes.length} {themes.length === 1 ? "theme" : "themes"}
                </span>
              </div>

              {themes.length > 0 && (
                <div className={gridClassName}>
                  {themes.map((theme) => {
                    const sketch = getThemeSketch(theme);
                    const useTypography = sketch.mode === "typography" || !sketch.src;
                    const companyCount = getDeduplicatedThemeCompanyCount(theme.themeId);

                    if (useTypography) {
                      return (
                        <button
                          key={theme.themeId}
                          type="button"
                          className="theme-card--typography theme-card--typography-financial"
                          onClick={() => navigate({ view: "theme", themeId: theme.themeId })}
                        >
                          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                            <span className="theme-card--typography__eyebrow tabular-nums">
                              {companyCount} {companyCount === 1 ? "company" : "companies"}
                            </span>
                            <span className="theme-card--typography__title">{theme.name}</span>
                            <p className="theme-card--typography__desc no-truncate-prose">
                              {theme.shortThesis || theme.oneLineThesis}
                            </p>
                          </div>

                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 5,
                              fontSize: "0.84rem",
                              fontWeight: 500,
                              color: "var(--accent-primary)",
                            }}
                          >
                            <span>Explore companies</span>
                            <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
                          </span>
                        </button>
                      );
                    }

                    return (
                      <button
                        key={theme.themeId}
                        type="button"
                        className="folio-card folio-card--interactive theme-kind-financial"
                        style={{
                          textAlign: "left",
                          padding: "16px 18px",
                          display: "flex",
                          flexDirection: "column",
                          gap: 10,
                          minHeight: 152,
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
                            <div
                              className="editorial-h3"
                              style={{ fontWeight: 600, fontSize: "1.08rem" }}
                            >
                              {theme.name}
                            </div>
                            <p className="editorial-meta tabular-nums" style={{ marginTop: 4 }}>
                              {companyCount} {companyCount === 1 ? "company" : "companies"}
                            </p>
                          </div>

                          <img
                            src={sketch.src}
                            alt=""
                            aria-hidden="true"
                            className="ink-sketch illustration-editorial"
                            style={{ width: 68, height: 52, flexShrink: 0 }}
                            loading="lazy"
                            onError={(e) => handleEditorialImageError(e, sketch.fallbackSrc)}
                          />
                        </div>

                        <p
                          className="editorial-prose no-truncate-prose"
                          style={{ fontSize: "0.88rem" }}
                        >
                          {theme.shortThesis || theme.oneLineThesis}
                        </p>

                        <span
                          style={{
                            marginTop: "auto",
                            paddingTop: 4,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            fontSize: "0.84rem",
                            fontWeight: 500,
                            color: "var(--accent-primary)",
                          }}
                        >
                          <span>Explore companies</span>
                          <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {group.upcomingLabels && group.upcomingLabels.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                    paddingTop: 6,
                  }}
                >
                  <span className="editorial-meta" style={{ fontWeight: 500 }}>
                    In research (awaiting multi-year filing review):
                  </span>
                  <ul className="editorial-inline-list">
                    {group.upcomingLabels.map((label, idx) => (
                      <li key={label}>
                        {label}
                        {idx < group.upcomingLabels!.length - 1 ? " ·" : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
