import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Search, X } from "lucide-react";
import {
  THEME_KIND_META,
  type DirectoryViewProps,
  type ThemeCard,
  type ThemeKind,
} from "../data/types";
import { useLattice } from "../data/store";

export type ThemeDirectoryViewProps = DirectoryViewProps;

type DirectoryLayoutMode = "supertheme" | "az";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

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

const SCOPED_STYLE_ID = "lattice-theme-directory-v6-styles";

const SCOPED_STYLES = `
.dir-az-bar {
  position: sticky;
  top: var(--header-height, 50px);
  z-index: 20;
  background-color: var(--surface-canvas, #FFFFFF);
  border-top: 1px solid var(--border-subtle, #E6E8EB);
  border-bottom: 1px solid var(--border-subtle, #E6E8EB);
  padding: 6px 0;
  margin: -4px 0 4px;
}

.dir-az-bar__rail {
  display: flex;
  align-items: center;
  gap: 2px;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.dir-az-bar__rail::-webkit-scrollbar {
  display: none;
}

@media (min-width: 860px) {
  .dir-az-bar__rail {
    flex-wrap: wrap;
    justify-content: space-between;
  }
}

.dir-az-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 30px;
  padding: 0 4px;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--ink-primary, #1C1F24);
  flex-shrink: 0;
  transition: background-color 140ms ease, color 140ms ease;
}

.dir-az-btn:hover:not(:disabled) {
  background-color: var(--surface-editorial-highlight, #F7F4EE);
  color: var(--accent-primary, #1E4466);
}

.dir-az-btn:disabled {
  color: var(--ink-muted, #5A606A);
  opacity: 0.3;
  cursor: default;
}

/* Compact scannable rows on mobile (<720px), clean multi-column editorial grid on tablet/desktop */
.dir-theme-grid {
  display: flex;
  flex-direction: column;
}

.dir-theme-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  min-height: 54px;
  padding: 9px 4px;
  text-align: left;
  border-bottom: 1px solid var(--border-subtle, #E6E8EB);
  background-color: transparent;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.dir-theme-row:hover {
  background-color: var(--surface-editorial-highlight, #F7F4EE);
}

.dir-theme-row__thumb {
  width: 44px;
  height: 34px;
  flex-shrink: 0;
  object-fit: contain;
  mix-blend-mode: multiply;
}

.dir-theme-row__main {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dir-theme-row__title {
  font-family: var(--font-editorial-display);
  font-weight: 600;
  font-size: 0.98rem;
  line-height: 1.24;
  color: var(--ink-primary, #1C1F24);
}

.dir-theme-row__count {
  font-size: 0.79rem;
  line-height: 1.35;
  color: var(--ink-muted, #5A606A);
}

.dir-theme-row__desc {
  display: none;
  margin: 4px 0 0;
  font-size: 0.84rem;
  line-height: 1.44;
  color: var(--ink-secondary, #3D434D);
}

.dir-theme-row__arrow {
  flex-shrink: 0;
  color: var(--ink-muted, #5A606A);
  transition: transform 140ms ease, color 140ms ease;
}

.dir-theme-row:hover .dir-theme-row__arrow {
  color: var(--accent-primary, #1E4466);
  transform: translateX(2px);
}

@media (min-width: 720px) {
  .dir-theme-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }

  .dir-theme-grid--1 {
    grid-template-columns: minmax(0, 1fr);
  }

  .dir-theme-grid--3 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dir-theme-row {
    align-items: flex-start;
    padding: 14px 16px;
    border: 1px solid var(--border-subtle, #E6E8EB);
    border-radius: var(--radius-md, 12px);
    background-color: var(--surface-card, #FFFFFF);
    min-height: 106px;
  }

  .dir-theme-row:hover {
    border-color: var(--accent-primary, #1E4466);
    background-color: var(--surface-editorial-highlight, #F7F4EE);
  }

  .dir-theme-row__thumb {
    width: 60px;
    height: 46px;
    order: 2;
  }

  .dir-theme-row__main {
    order: 1;
    gap: 3px;
  }

  .dir-theme-row__title {
    font-size: 1.04rem;
  }

  .dir-theme-row__desc {
    display: block;
  }

  .dir-theme-row__arrow {
    display: none;
  }
}

@media (min-width: 1040px) {
  .dir-theme-grid--3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
`;

function ensureScopedStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(SCOPED_STYLE_ID)) return;
  const el = document.createElement("style");
  el.id = SCOPED_STYLE_ID;
  el.textContent = SCOPED_STYLES;
  document.head.appendChild(el);
}

interface DirectoryGroup {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string | null;
  readonly superthemeSlug?: string | null;
  readonly themeKind: ThemeKind;
  readonly themes: readonly ThemeCard[];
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

function getLetterBucket(name: string): string {
  const cleaned = name.trim().replace(/^The\s+/i, "");
  const first = cleaned.charAt(0).toUpperCase();
  return /^[A-Z]$/.test(first) ? first : "#";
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
 * Lattice V6 Compact Theme Directory (#/themes & #/themes/:familyId):
 * - Instant local filter input ("Filter 106 themes...") with clean 320px safety.
 * - Sticky A–Z alphabetical jump bar highlighting only available starting letters.
 * - Compact scannable theme rows on mobile slashing vertical scroll height dramatically,
 *   paired with accurate getThemeCompanyCountSummary(themeId).headerLabel counts.
 */
export function ThemeDirectoryView({ familyId, kindFilter = "ALL" }: ThemeDirectoryViewProps) {
  const {
    atlas,
    superthemes,
    navigate,
    getFamily,
    getThemesForSupertheme,
    getThemeCompanyCountSummary,
    getScenarioIllustration,
    getThemeSketch,
  } = useLattice();

  const [activeKind, setActiveKind] = useState<ThemeKind | "ALL">(kindFilter);
  const [layoutMode, setLayoutMode] = useState<DirectoryLayoutMode>("supertheme");
  const [filterText, setFilterText] = useState("");
  const [pendingLetterJump, setPendingLetterJump] = useState<string | null>(null);

  useEffect(() => {
    ensureScopedStyles();
  }, []);

  useEffect(() => {
    setActiveKind(kindFilter);
  }, [kindFilter]);

  const selectedFamily = familyId ? getFamily(familyId) : undefined;

  const liveThemes = useMemo(() => {
    if (!atlas) return [] as ThemeCard[];
    return atlas.themes.filter((t) => t.status !== "REJECTED" && t.status !== "PENDING");
  }, [atlas]);

  const superthemeTitleById = useMemo(() => {
    const map = new Map<string, string>();
    for (const sup of superthemes) map.set(sup.id, sup.title);
    return map;
  }, [superthemes]);

  const availableKindTabs = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const theme of liveThemes) {
      counts[theme.themeKind] = (counts[theme.themeKind] ?? 0) + 1;
    }
    return KIND_TABS.filter(
      (tab) => tab.id === "ALL" || (counts[tab.id] ?? 0) > 0 || activeKind === tab.id
    );
  }, [liveThemes, activeKind]);

  const normalizedFilter = filterText.trim().toLowerCase();

  const filteredThemes = useMemo(() => {
    return liveThemes.filter((t) => {
      if (selectedFamily && t.familyId !== selectedFamily.familyId) return false;
      if (activeKind !== "ALL" && t.themeKind !== activeKind) return false;
      if (!normalizedFilter) return true;

      const supTitle = t.primarySuperthemeId
        ? superthemeTitleById.get(t.primarySuperthemeId) ?? ""
        : "";
      const haystack = [
        t.name,
        t.shortName ?? "",
        t.shortThesis ?? "",
        t.oneLineThesis ?? "",
        supTitle,
        ...(t.searchSynonyms ?? []),
      ]
        .join(" ")
        .toLowerCase();

      return normalizedFilter
        .split(/\s+/)
        .filter(Boolean)
        .every((token) => haystack.includes(token));
    });
  }, [activeKind, liveThemes, normalizedFilter, selectedFamily, superthemeTitleById]);

  const alphabeticalGroups = useMemo(() => {
    const sorted = [...filteredThemes].sort((a, b) =>
      a.name.replace(/^The\s+/i, "").localeCompare(b.name.replace(/^The\s+/i, ""))
    );
    const byLetter = new Map<string, ThemeCard[]>();
    for (const theme of sorted) {
      const letter = getLetterBucket(theme.name);
      const bucket = byLetter.get(letter) ?? [];
      bucket.push(theme);
      byLetter.set(letter, bucket);
    }
    return Array.from(byLetter.entries()).map(([letter, themes]) => ({
      letter,
      themes,
    }));
  }, [filteredThemes]);

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const group of alphabeticalGroups) set.add(group.letter);
    return set;
  }, [alphabeticalGroups]);

  useEffect(() => {
    if (!pendingLetterJump || layoutMode !== "az") return;
    const targetId = `dir-letter-${pendingLetterJump}`;
    const frame = requestAnimationFrame(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      setPendingLetterJump(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [layoutMode, pendingLetterJump]);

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

    const filteredIdSet = new Set(filteredThemes.map((t) => t.themeId));
    const groups: DirectoryGroup[] = [];
    const placedIds = new Set<string>();

    if (activeKind === "ALL" || activeKind === "BUSINESS_ACTIVITY") {
      const orderedSupers = [...superthemes].sort((a, b) => a.order - b.order);
      for (const sup of orderedSupers) {
        const supThemes = getThemesForSupertheme(sup.id).filter(
          (t) =>
            filteredIdSet.has(t.themeId) &&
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

  const handleJumpToLetter = (letter: string) => {
    if (!availableLetters.has(letter)) return;
    if (layoutMode !== "az") {
      setLayoutMode("az");
      setPendingLetterJump(letter);
      return;
    }
    const el = document.getElementById(`dir-letter-${letter}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderVisualCollectionCard = (theme: ThemeCard) => {
    const illus =
      theme.themeKind === "MACRO_SCENARIO"
        ? getScenarioIllustration(theme.themeId)
        : getThemeSketch(theme);
    const countSummary = getThemeCompanyCountSummary(theme.themeId);

    return (
      <button
        key={theme.themeId}
        type="button"
        className="scenario-visual-card"
        onClick={() => navigate({ view: "theme", themeId: theme.themeId })}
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
          <span className="scenario-visual-card__title">{theme.name}</span>
          <p className="scenario-visual-card__summary no-truncate-prose">
            {getCleanThemeSummary(theme)}
          </p>
          <p className="scenario-visual-card__meta tabular-nums">{countSummary.headerLabel}</p>
        </div>
      </button>
    );
  };

  const renderCompactThemeRow = (theme: ThemeCard) => {
    const sketch = getThemeSketch(theme);
    const hasArt = Boolean(sketch.src);
    const countSummary = getThemeCompanyCountSummary(theme.themeId);

    return (
      <button
        key={theme.themeId}
        type="button"
        className="dir-theme-row"
        onClick={() => navigate({ view: "theme", themeId: theme.themeId })}
      >
        {hasArt && (
          <img
            src={sketch.src}
            alt=""
            aria-hidden="true"
            className="dir-theme-row__thumb illustration-editorial"
            loading="lazy"
            onError={(e) => handleEditorialImageError(e, sketch.fallbackSrc)}
          />
        )}

        <div className="dir-theme-row__main">
          <span className="dir-theme-row__title">{theme.name}</span>
          <span className="dir-theme-row__count tabular-nums">{countSummary.headerLabel}</span>
          <p className="dir-theme-row__desc no-truncate-prose">{getCleanThemeSummary(theme)}</p>
        </div>

        <ArrowRight
          size={15}
          strokeWidth={1.8}
          className="dir-theme-row__arrow"
          aria-hidden="true"
        />
      </button>
    );
  };

  const getRowGridClass = (count: number) => {
    if (count <= 1) return "dir-theme-grid dir-theme-grid--1";
    if (count === 2) return "dir-theme-grid";
    return "dir-theme-grid dir-theme-grid--3";
  };

  const isVisualCollectionTab =
    activeKind === "MACRO_SCENARIO" || activeKind === "FINANCIAL_CHARACTERISTIC";
  const showAzBar = !selectedFamily && !isVisualCollectionTab && filteredThemes.length > 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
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
            {normalizedFilter
              ? `${filteredThemes.length} of ${liveThemes.length} themes`
              : `${filteredThemes.length} ${filteredThemes.length === 1 ? "theme" : "themes"}`}
          </span>
        </div>

        <h1 className="editorial-h1">
          {selectedFamily ? selectedFamily.name : "Theme directory"}
        </h1>
        {selectedFamily?.discoveryQuestion && (
          <p className="editorial-prose no-truncate-prose">{selectedFamily.discoveryQuestion}</p>
        )}

        {/* Instant Local Theme Filter Input */}
        <div className="search-bar" style={{ maxWidth: 520 }}>
          <Search
            size={16}
            strokeWidth={1.8}
            color="var(--ink-muted)"
            aria-hidden="true"
            style={{ flexShrink: 0 }}
          />
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder={`Filter ${liveThemes.length} themes...`}
            aria-label={`Filter ${liveThemes.length} themes`}
            autoComplete="off"
            spellCheck={false}
          />
          {filterText.length > 0 && (
            <button
              type="button"
              className="icon-action-btn"
              aria-label="Clear theme filter"
              style={{ minWidth: 32, minHeight: 32, padding: 0, flexShrink: 0 }}
              onClick={() => setFilterText("")}
            >
              <X size={15} strokeWidth={1.9} aria-hidden="true" />
            </button>
          )}
        </div>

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
                    style={{ minHeight: 38, padding: "0 13px", fontSize: "0.82rem" }}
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

            {!isVisualCollectionTab && (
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

      {/* Sticky A–Z Alphabetical Jump Bar */}
      {showAzBar && (
        <nav aria-label="Jump to themes by letter" className="dir-az-bar">
          <div className="dir-az-bar__rail">
            {ALPHABET.map((letter) => {
              const hasMatches = availableLetters.has(letter);
              return (
                <button
                  key={letter}
                  type="button"
                  className="dir-az-btn"
                  disabled={!hasMatches}
                  aria-label={`Jump to themes starting with ${letter}`}
                  onClick={() => handleJumpToLetter(letter)}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {filteredThemes.length === 0 ? (
        <section className="editorial-loading-card" style={{ padding: "28px 20px" }}>
          <h2 className="editorial-h3">No matching themes</h2>
          <p className="editorial-prose">
            No themes matched &ldquo;{filterText.trim()}&rdquo;. Try clearing the filter or
            searching across all 500 NIFTY 500 companies.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10 }}>
            <button type="button" className="btn-secondary" onClick={() => setFilterText("")}>
              Clear filter
            </button>
            {filterText.trim() && (
              <button
                type="button"
                className="btn-primary"
                onClick={() =>
                  navigate({ view: "search", query: filterText.trim() }, { recordTrail: false })
                }
              >
                <span>Search companies for &ldquo;{filterText.trim()}&rdquo;</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        </section>
      ) : isVisualCollectionTab && !selectedFamily ? (
        <section
          aria-label={
            activeKind === "MACRO_SCENARIO" ? "Economic scenarios" : "Business characteristics"
          }
          className="scenario-directory-grid"
        >
          {filteredThemes.map(renderVisualCollectionCard)}
        </section>
      ) : layoutMode === "az" && !selectedFamily ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {alphabeticalGroups.map((group) => (
            <section
              key={group.letter}
              id={`dir-letter-${group.letter}`}
              aria-labelledby={`dir-letter-heading-${group.letter}`}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                scrollMarginTop: 112,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  paddingBottom: 4,
                  borderBottom: "1px solid var(--border-subtle)",
                }}
              >
                <h2 id={`dir-letter-heading-${group.letter}`} className="editorial-h2">
                  {group.letter}
                </h2>
                <span className="editorial-meta tabular-nums">{group.themes.length}</span>
              </div>

              <div className={getRowGridClass(group.themes.length)}>
                {group.themes.map(renderCompactThemeRow)}
              </div>
            </section>
          ))}
        </div>
      ) : (
        groupedSections.map((group) => (
          <section
            key={group.id}
            aria-labelledby={`dir-group-${group.id}`}
            style={{ display: "flex", flexDirection: "column", gap: 8 }}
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

            {group.themeKind === "MACRO_SCENARIO" ||
            group.themeKind === "FINANCIAL_CHARACTERISTIC" ? (
              <div className="scenario-directory-grid">
                {group.themes.map(renderVisualCollectionCard)}
              </div>
            ) : (
              <div className={getRowGridClass(group.themes.length)}>
                {group.themes.map(renderCompactThemeRow)}
              </div>
            )}
          </section>
        ))
      )}
    </div>
  );
}
