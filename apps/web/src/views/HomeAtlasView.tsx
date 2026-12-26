import React, { useMemo, useRef, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import type { ThemeArchetypeId } from "../data/types";
import { HERO_ILLUSTRATION, useLattice } from "../data/store";

export interface HomeAtlasViewOptionalProps {
  readonly archetypeFilter?: ThemeArchetypeId | "ALL";
  readonly onSelectArchetype?: (archetypeId: ThemeArchetypeId | "ALL") => void;
}

const DISCOVERY_SUGGESTIONS: readonly string[] = [
  "Robotics",
  "Copper",
  "Water scarcity",
  "Cupid",
  "Companies manufacturing railway brakes",
];

function shortTrailLabel(themeName: string, shortName?: string | null): string {
  if (shortName && shortName.trim().length > 0) return shortName.trim();
  return themeName.split(",")[0].split(":")[0].trim();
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
 * Lattice V5 White-First Editorial Homepage:
 * - Pure #FFFFFF canvas with compact split hero so more of "Explore the economy"
 *   is immediately visible above the fold on desktop and mobile.
 * - Restrained inline access to Economic scenarios & Business characteristics right
 *   beneath the search field (zero clutter, zero extra nav bars).
 * - 12 seamless pure-#FFFFFF technical pen-and-ink Supertheme plates.
 * - Unobtrusive "Continue exploring" strip (only when trail.length > 0).
 */
export function HomeAtlasView(_props?: HomeAtlasViewOptionalProps) {
  const {
    atlas,
    superthemes,
    trail,
    navigate,
    rewindTrailTo,
    getTheme,
    getCollectionIllustration,
  } = useLattice();

  const [query, setQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const orderedSuperthemes = useMemo(
    () => [...superthemes].sort((a, b) => a.order - b.order),
    [superthemes]
  );

  const recentTrailSteps = useMemo(() => {
    if (trail.length === 0) return [];
    return [...trail].reverse().slice(0, 3);
  }, [trail]);

  if (!atlas) return null;

  const characteristicsIllus = getCollectionIllustration("characteristics");
  const scenariosIllus = getCollectionIllustration("scenarios");

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    setIsSearchFocused(false);
    navigate(
      trimmed ? { view: "search", query: trimmed } : { view: "search" },
      { recordTrail: false }
    );
  };

  const handleSuggestionClick = (suggestion: string) => {
    setIsSearchFocused(false);
    navigate({ view: "search", query: suggestion }, { recordTrail: false });
  };

  const handleSearchWrapBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    const nextFocused = event.relatedTarget as Node | null;
    if (!nextFocused || !searchWrapRef.current?.contains(nextFocused)) {
      setIsSearchFocused(false);
    }
  };

  const handleSearchWrapKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      setIsSearchFocused(false);
      searchInputRef.current?.blur();
    }
  };

  return (
    <div className="home-v2">
      {/* A. Compact White-First Editorial Split Hero */}
      <section aria-labelledby="home-hero-heading" className="home-editorial-hero">
        <div className="home-editorial-hero__copy">
          <h1 id="home-hero-heading" className="home-editorial-hero__title">
            Discover the businesses behind India&apos;s economy.
          </h1>
          <p className="home-editorial-hero__subtitle">
            Explore the industries, products and economic forces connecting India&apos;s listed
            companies.
          </p>

          <div
            ref={searchWrapRef}
            className="home-search-wrap"
            style={{ marginTop: 2 }}
            onBlur={handleSearchWrapBlur}
            onKeyDown={handleSearchWrapKeyDown}
          >
            <form onSubmit={handleSearchSubmit} role="search" className="home-search-field">
              <Search
                size={17}
                strokeWidth={1.8}
                color="var(--ink-muted)"
                aria-hidden="true"
                style={{ flexShrink: 0 }}
              />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onClick={() => setIsSearchFocused(true)}
                className="home-search-input"
                placeholder="Search companies or themes"
                aria-label="Search companies or themes"
                aria-expanded={isSearchFocused}
                aria-controls={isSearchFocused ? "home-search-suggestions" : undefined}
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="submit"
                className="icon-action-btn"
                aria-label="Submit search"
                style={{
                  minWidth: 36,
                  minHeight: 36,
                  padding: 0,
                  color: query.trim() ? "var(--accent-primary)" : "var(--ink-muted)",
                }}
              >
                <ArrowRight size={17} strokeWidth={1.9} aria-hidden="true" />
              </button>
            </form>

            {/* Suggestions stay hidden by default and reveal cleanly on focus/click */}
            {isSearchFocused && (
              <div
                id="home-search-suggestions"
                className="home-search-hints"
                style={{ justifyContent: "flex-start" }}
                aria-label="Suggested searches"
              >
                {DISCOVERY_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    className="search-hint-chip"
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Restrained direct entry into Economic scenarios & Business characteristics */}
          <div
            aria-label="Explore by lens"
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "4px 12px",
              paddingTop: 2,
              fontSize: "0.84rem",
            }}
          >
            <button
              type="button"
              className="text-link-btn text-link-btn--compact"
              style={{ minHeight: 32, fontSize: "0.84rem" }}
              onClick={() => navigate({ view: "scenarios" }, { recordTrail: false })}
            >
              <span>Economic scenarios</span>
              <ArrowRight size={13} strokeWidth={1.9} aria-hidden="true" />
            </button>

            <span aria-hidden="true" style={{ color: "var(--border-strong)" }}>
              ·
            </span>

            <button
              type="button"
              className="text-link-btn text-link-btn--compact"
              style={{ minHeight: 32, fontSize: "0.84rem", color: "var(--ink-secondary)" }}
              onClick={() => navigate({ view: "characteristics" }, { recordTrail: false })}
            >
              <span>Business characteristics</span>
              <ArrowRight size={13} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="home-editorial-hero__media">
          <img
            src={HERO_ILLUSTRATION.src}
            alt={HERO_ILLUSTRATION.alt}
            className="home-editorial-hero__img illustration-editorial"
            loading="eager"
            onError={(e) => handleEditorialImageError(e, HERO_ILLUSTRATION.fallbackSrc)}
          />
        </div>
      </section>

      {/* B. "Explore the economy" — 12 Seamless Pure-White Technical Ink Plates */}
      <section
        aria-labelledby="explore-economy-heading"
        style={{ display: "flex", flexDirection: "column", gap: 12 }}
      >
        <div className="section-head">
          <h2 id="explore-economy-heading" className="editorial-h2">
            Explore the economy
          </h2>
        </div>

        <div className="supertheme-grid">
          {orderedSuperthemes.map((sup, idx) => (
            <button
              key={sup.id}
              type="button"
              className="supertheme-card"
              onClick={() =>
                navigate(
                  { view: "supertheme", superthemeId: sup.slug || sup.id },
                  { recordTrail: false }
                )
              }
            >
              <div className="supertheme-card__media">
                <img
                  src={sup.heroIllustration}
                  alt={sup.heroAlt}
                  className="supertheme-card__img illustration-editorial"
                  loading={idx < 8 ? "eager" : "lazy"}
                  onError={(e) => handleEditorialImageError(e, sup.heroFallbackIllustration)}
                />
              </div>

              <div className="supertheme-card__footer">
                <span className="supertheme-card__title">{sup.title}</span>
                <ArrowRight
                  size={16}
                  strokeWidth={1.8}
                  className="supertheme-card__arrow"
                  aria-hidden="true"
                />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* C. Subtle "Continue exploring" — Secondary to Discovery, ONLY When Trail Exists */}
      {recentTrailSteps.length > 0 && (
        <section aria-label="Continue exploring" className="continue-strip">
          <div className="continue-strip__items">
            <span className="editorial-meta" style={{ marginRight: 4 }}>
              Continue exploring
            </span>
            {recentTrailSteps.map((step) => {
              const resolved = getTheme(step.themeId);
              return (
                <button
                  key={step.themeId}
                  type="button"
                  className="continue-chip"
                  onClick={() => rewindTrailTo(step.themeId)}
                >
                  <span>{shortTrailLabel(step.themeName, resolved?.shortName)}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="text-link-btn text-link-btn--compact"
            style={{ fontSize: "0.84rem" }}
            onClick={() => navigate({ view: "trails" }, { recordTrail: false })}
          >
            <span>View trail</span>
            <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </section>
      )}

      {/* D. "Alternative ways to explore" — Two Editorial Collection Entry Points */}
      <section
        aria-labelledby="alt-explore-heading"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 14,
          paddingTop: 12,
          borderTop: "1px solid var(--border-subtle)",
        }}
      >
        <div className="section-head">
          <h2 id="alt-explore-heading" className="editorial-h2">
            Alternative ways to explore
          </h2>
          <button
            type="button"
            className="text-link-btn text-link-btn--compact"
            style={{ fontSize: "0.875rem", color: "var(--ink-secondary)" }}
            onClick={() => navigate({ view: "directory" }, { recordTrail: false })}
          >
            <span>Theme directory</span>
            <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        <div className="collection-entry-grid">
          <button
            type="button"
            className="collection-entry-card"
            onClick={() => navigate({ view: "characteristics" }, { recordTrail: false })}
          >
            <div className="collection-entry-card__media">
              <img
                src={characteristicsIllus.src}
                alt={characteristicsIllus.alt}
                className="collection-entry-card__img illustration-editorial"
                loading="lazy"
                onError={(e) => handleEditorialImageError(e, characteristicsIllus.fallbackSrc)}
              />
            </div>

            <div className="collection-entry-card__body">
              <span className="editorial-h3" style={{ fontWeight: 600 }}>
                Business characteristics
              </span>
              <p
                className="editorial-meta no-truncate-prose"
                style={{ color: "var(--ink-secondary)" }}
              >
                How companies earn, collect cash, finance growth, and interact with global markets.
              </p>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  marginTop: 4,
                  fontSize: "0.84rem",
                  fontWeight: 500,
                  color: "var(--accent-primary)",
                }}
              >
                <span>Explore characteristics</span>
                <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
              </span>
            </div>
          </button>

          <button
            type="button"
            className="collection-entry-card"
            onClick={() => navigate({ view: "scenarios" }, { recordTrail: false })}
          >
            <div className="collection-entry-card__media">
              <img
                src={scenariosIllus.src}
                alt={scenariosIllus.alt}
                className="collection-entry-card__img illustration-editorial"
                loading="lazy"
                onError={(e) => handleEditorialImageError(e, scenariosIllus.fallbackSrc)}
              />
            </div>

            <div className="collection-entry-card__body">
              <span className="editorial-h3" style={{ fontWeight: 600 }}>
                Economic scenarios
              </span>
              <p
                className="editorial-meta no-truncate-prose"
                style={{ color: "var(--ink-secondary)" }}
              >
                How shifts in interest rates, oil, gold, or public investment affect Indian
                businesses.
              </p>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  marginTop: 4,
                  fontSize: "0.84rem",
                  fontWeight: 500,
                  color: "var(--accent-primary)",
                }}
              >
                <span>Explore scenarios</span>
                <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
              </span>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
}
