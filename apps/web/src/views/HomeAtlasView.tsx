import { useMemo, useState } from "react";
import { ArrowRight, Compass, X } from "lucide-react";
import {
  THEME_KIND_META,
  type HomeAtlasViewProps,
  type ThemeArchetypeId,
  type ThemeCard,
  type ThemeKind,
} from "../data/types";
import { useLattice } from "../data/store";
import { ArchetypeSheet } from "../components/ArchetypeSheet";
import { SplitFrameFolioCard } from "../components/SplitFrameFolioCard";

const KIND_FILTERS: readonly { readonly id: ThemeKind | "ALL"; readonly label: string }[] = [
  { id: "ALL", label: "Featured" },
  { id: "BUSINESS_ACTIVITY", label: "What they sell" },
  { id: "FINANCIAL_CHARACTERISTIC", label: "How cash moves" },
  { id: "MACRO_SCENARIO", label: "What could change" },
];

const CURATED_FALLBACK_ORDER: readonly string[] = [
  "thm_urbanisation",
  "thm_robotics",
  "thm_sip_economy",
  "thm_transformer_grid_bottlenecks",
  "thm_semiconductor_packaging_esdm",
  "thm_railway_modernisation",
  "thm_datacentre_cooling_power",
  "thm_ev_components",
  "thm_disruption_ai_ev_digital",
  "thm_negative_operating_wc",
];

function shortTrailName(themeName: string, shortName?: string | null): string {
  if (shortName && shortName.trim()) return shortName.trim();
  return themeName.split(",")[0].split(":")[0].trim();
}

/**
 * Phase 5 — Curated Asymmetric Editorial Homepage.
 * - Zero hero essay, zero carousel, zero permanent sidebar.
 * - Unambiguous Theme Kind filters ("What they sell" / "How cash moves" / "What could change")
 *   plus a crystal-clear "All N themes →" link to the full family directory (#/themes).
 * - Asymmetric discovery grid led by a 2-column lead card with larger seamless pen-and-ink
 *   sketches, prominent "Across Industries" strip above the fold, and curated curiosity prompts.
 */
export function HomeAtlasView({
  archetypeFilter,
  onSelectArchetype,
}: HomeAtlasViewProps) {
  const {
    atlas,
    trail,
    navigate,
    rewindTrailTo,
    getTheme,
    getArchetype,
  } = useLattice();

  const [kindFilter, setKindFilter] = useState<ThemeKind | "ALL">("ALL");
  const [isArchetypeSheetOpen, setIsArchetypeSheetOpen] = useState(false);

  const liveThemes = useMemo<readonly ThemeCard[]>(() => {
    if (!atlas) return [];
    const live = atlas.themes.filter(
      (t) => t.status !== "REJECTED" && t.status !== "PENDING"
    );
    const populated = live.filter(
      (t) =>
        t.activeMembers.length > 0 ||
        (t.subthemeIds && t.subthemeIds.length > 0) ||
        t.isLaunchTheme
    );
    const source = populated.length > 0 ? populated : live;
    return [...source].sort(
      (a, b) => (a.featuredOrder ?? 999) - (b.featuredOrder ?? 999)
    );
  }, [atlas]);

  const themeCountByArchetype = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const theme of liveThemes) {
      counts[theme.archetypeId] = (counts[theme.archetypeId] ?? 0) + 1;
    }
    return counts;
  }, [liveThemes]);

  // Curated 8-theme discovery selection for the default Home view
  const curatedThemes = useMemo(() => {
    if (!atlas) return [] as ThemeCard[];
    const byId = new Map(liveThemes.map((t) => [t.themeId, t]));
    const picked: ThemeCard[] = [];
    const seen = new Set<string>();

    const candidateIds = [
      ...atlas.curatedHomepageThemeIds,
      ...CURATED_FALLBACK_ORDER,
    ];
    for (const id of candidateIds) {
      if (picked.length >= 8) break;
      const found = byId.get(id);
      if (found && !seen.has(found.themeId)) {
        seen.add(found.themeId);
        picked.push(found);
      }
    }
    for (const theme of liveThemes) {
      if (picked.length >= 8) break;
      if (!seen.has(theme.themeId)) {
        seen.add(theme.themeId);
        picked.push(theme);
      }
    }
    return picked;
  }, [atlas, liveThemes]);

  const filteredThemes = useMemo(() => {
    if (archetypeFilter !== "ALL") {
      return liveThemes.filter((t) => t.archetypeId === archetypeFilter);
    }
    if (kindFilter !== "ALL") {
      return liveThemes.filter((t) => t.themeKind === kindFilter);
    }
    return curatedThemes;
  }, [liveThemes, curatedThemes, archetypeFilter, kindFilter]);

  const availableKindFilters = useMemo(() => {
    const kindCounts: Record<string, number> = {};
    for (const theme of liveThemes) {
      kindCounts[theme.themeKind] = (kindCounts[theme.themeKind] ?? 0) + 1;
    }
    return KIND_FILTERS.filter(
      (item) => item.id === "ALL" || (kindCounts[item.id] ?? 0) > 0 || kindFilter === item.id
    );
  }, [liveThemes, kindFilter]);

  if (!atlas) return null;

  const isDefaultCurated = archetypeFilter === "ALL" && kindFilter === "ALL";
  const selectedArchetypeDef =
    archetypeFilter !== "ALL" ? getArchetype(archetypeFilter) : undefined;

  const juxtapositions = atlas.homeJuxtapositions.slice(0, 4);
  const discoveryPrompts = atlas.curatedDiscoveryPrompts.slice(0, 6);
  const familyCount = atlas.families.length;
  const totalLiveCount = liveThemes.length;

  // For default curated view: Row 1 (Lead 2-col + Card 2) + Row 2 (Cards 3-5) = 5 cards,
  // followed immediately by Across Industries (visible above fold on 1440x900!), then Cards 6-8.
  const topBatch = isDefaultCurated ? filteredThemes.slice(0, 5) : filteredThemes.slice(0, 9);
  const lowerBatch = isDefaultCurated ? filteredThemes.slice(5, 8) : [];
  const hasMoreInKind = !isDefaultCurated && filteredThemes.length > 9;

  const latestTrailStep = trail.length > 0 ? trail[trail.length - 1] : null;
  const latestTrailTheme = latestTrailStep ? getTheme(latestTrailStep.themeId) : undefined;

  const handleOpenTheme = (themeId: string) => {
    navigate({ view: "theme", themeId });
  };

  const handleSelectArchetype = (next: ThemeArchetypeId | "ALL") => {
    if (next !== "ALL") setKindFilter("ALL");
    onSelectArchetype(next);
  };

  const handleSelectKind = (next: ThemeKind | "ALL") => {
    setKindFilter(next);
    if (archetypeFilter !== "ALL") {
      onSelectArchetype("ALL");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* 1. Clean Non-Clipping Navigation Strip (Distinct Labels: Theme Kinds vs All Themes Directory) */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "6px 12px",
          paddingBottom: 8,
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div
          className="filter-wrap-row"
          role="tablist"
          aria-label="Explore by theme type"
          style={{ gap: 6 }}
        >
          {availableKindFilters.map((item) => {
            const isSelected = archetypeFilter === "ALL" && kindFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectKind(item.id)}
                style={{
                  minHeight: 44,
                  padding: "0 13px",
                  borderRadius: "var(--radius-pill)",
                  backgroundColor: isSelected ? "var(--accent-wash)" : "transparent",
                  border: `1px solid ${
                    isSelected ? "var(--accent-border)" : "transparent"
                  }`,
                  color: isSelected ? "var(--accent-primary)" : "var(--ink-secondary)",
                  fontSize: "0.875rem",
                  fontWeight: isSelected ? 600 : 500,
                  whiteSpace: "nowrap",
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="text-link-btn"
          style={{ fontSize: "0.875rem", whiteSpace: "nowrap" }}
          onClick={() =>
            navigate(
              { view: "directory", kindFilter: kindFilter === "ALL" ? "ALL" : kindFilter },
              { recordTrail: false }
            )
          }
        >
          <span>Browse all {totalLiveCount} themes</span>
          <ArrowRight size={15} strokeWidth={1.9} aria-hidden="true" />
        </button>
      </div>

      {/* Deliberately Condensed Returning-Reader Resume Line (Zero Mid-Word Clipping on 360px/390px) */}
      {latestTrailStep && isDefaultCurated && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "4px 12px",
            marginTop: -10,
            fontSize: "0.84rem",
          }}
        >
          <div style={{ display: "inline-flex", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
            <span style={{ color: "var(--ink-muted)" }}>Recent:</span>
            <button
              type="button"
              className="text-link-btn"
              style={{ minHeight: 44, fontSize: "0.84rem" }}
              onClick={() => rewindTrailTo(latestTrailStep.themeId)}
            >
              {shortTrailName(latestTrailStep.themeName, latestTrailTheme?.shortName)}
            </button>
            {trail.length > 1 && (
              <span className="editorial-meta tabular-nums">+{trail.length - 1}</span>
            )}
          </div>

          <button
            type="button"
            className="text-link-btn"
            style={{ minHeight: 44, fontSize: "0.84rem", color: "var(--ink-secondary)" }}
            onClick={() => navigate({ view: "trails" }, { recordTrail: false })}
          >
            <span>View trail</span>
            <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Kind or Archetype Concise 1-Line Context Note */}
      {kindFilter !== "ALL" && archetypeFilter === "ALL" && (
        <p className="editorial-prose" style={{ marginTop: -8, fontSize: "0.906rem" }}>
          {THEME_KIND_META[kindFilter].description}
        </p>
      )}

      {selectedArchetypeDef && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginTop: -8,
          }}
        >
          <p className="editorial-prose" style={{ fontSize: "0.906rem" }}>
            <strong style={{ color: "var(--ink-primary)", fontWeight: 600 }}>
              {selectedArchetypeDef.name}:
            </strong>{" "}
            {selectedArchetypeDef.description}
          </p>
          <button
            type="button"
            className="btn-ghost"
            style={{ flexShrink: 0, fontSize: "0.84rem" }}
            onClick={() => handleSelectArchetype("ALL")}
          >
            <X size={15} aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      )}

      {/* 2. Asymmetric Curated Editorial Discovery Grid (Lead 2-Col Card + Prominent 96px Ink Sketches) */}
      {topBatch.length > 0 ? (
        <section aria-label="Curated themes" className="home-editorial-grid">
          {topBatch.map((theme, idx) => (
            <SplitFrameFolioCard
              key={theme.themeId}
              theme={theme}
              archetype={getArchetype(theme.archetypeId)}
              variant={isDefaultCurated && idx === 0 ? "lead" : "compact"}
              onSelect={handleOpenTheme}
            />
          ))}
        </section>
      ) : (
        <div className="editorial-loading-card" style={{ padding: "32px 20px" }}>
          <Compass size={24} strokeWidth={1.6} color="var(--accent-primary)" aria-hidden="true" />
          <h2 className="editorial-h3">
            No active themes in this view yet
          </h2>
          <p className="editorial-prose" style={{ maxWidth: "46ch" }}>
            Explore all published NIFTY 500 themes across the directory.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setKindFilter("ALL");
              handleSelectArchetype("ALL");
            }}
          >
            Return to curated themes
          </button>
        </div>
      )}

      {/* 3. Prominent "Across Industries" Discovery Strip (Fits Cleanly Inside 1440x900) */}
      {isDefaultCurated && juxtapositions.length > 0 && (
        <section
          aria-labelledby="across-industries-heading"
          style={{
            padding: "13px 0",
            borderTop: "1px solid var(--border-subtle)",
            borderBottom: "1px solid var(--border-subtle)",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "4px 12px",
            }}
          >
            <h2 id="across-industries-heading" className="editorial-h2">
              Across Industries
            </h2>
            <span className="editorial-meta">
              Where filings tell a different story than traditional sector labels
            </span>
          </div>

          <div className="across-industries-grid">
            {juxtapositions.map((item) => (
              <button
                key={item.id}
                type="button"
                className="folio-card folio-card--interactive"
                onClick={() =>
                  navigate(
                    {
                      view: "theme",
                      themeId: item.themeId,
                      expandSymbol: item.nseSymbol,
                    },
                    { viaSymbol: item.nseSymbol }
                  )
                }
                style={{
                  textAlign: "left",
                  padding: "10px 12px",
                  borderRadius: "var(--radius-sm)",
                  minHeight: 44,
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    gap: 1,
                  }}
                >
                  <span
                    style={{
                      fontSize: "0.9375rem",
                      fontWeight: 600,
                      color: "var(--ink-primary)",
                      lineHeight: 1.28,
                    }}
                  >
                    {item.companyName}
                  </span>
                  <span style={{ fontSize: "0.8125rem", color: "var(--ink-muted)", lineHeight: 1.3 }}>
                    {item.conventionalLabel}
                  </span>
                </div>

                <p
                  style={{
                    margin: 0,
                    fontSize: "0.84rem",
                    lineHeight: 1.42,
                    color: "var(--ink-secondary)",
                    display: "-webkit-box",
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {item.realEconomyLine}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 4. Remaining Curated Themes */}
      {lowerBatch.length > 0 && (
        <section aria-label="More curated themes" className="home-editorial-grid">
          {lowerBatch.map((theme) => (
            <SplitFrameFolioCard
              key={theme.themeId}
              theme={theme}
              archetype={getArchetype(theme.archetypeId)}
              onSelect={handleOpenTheme}
            />
          ))}
        </section>
      )}

      {/* 5. Serendipitous Curiosity Questions (Part III §9 Prompts) */}
      {isDefaultCurated && discoveryPrompts.length > 0 && (
        <section
          aria-labelledby="curiosity-prompts-heading"
          style={{
            paddingTop: 18,
            borderTop: "1px solid var(--border-subtle)",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <h2 id="curiosity-prompts-heading" className="editorial-h2">
            Start with a question
          </h2>
          <div className="directory-family-grid" style={{ gap: 10 }}>
            {discoveryPrompts.map((prompt) => {
              const firstTarget = prompt.targetThemeIds?.[0];
              return (
                <button
                  key={prompt.promptId}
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
                  onClick={() => {
                    if (firstTarget && getTheme(firstTarget)) {
                      navigate({ view: "theme", themeId: firstTarget });
                    } else if (prompt.searchQuery) {
                      navigate({ view: "search", query: prompt.searchQuery }, { recordTrail: false });
                    } else {
                      navigate({ view: "directory" }, { recordTrail: false });
                    }
                  }}
                >
                  <span
                    style={{
                      fontSize: "0.9375rem",
                      fontWeight: 500,
                      lineHeight: 1.4,
                      color: "var(--ink-primary)",
                    }}
                  >
                    {prompt.question}
                  </span>
                  <ArrowRight
                    size={16}
                    strokeWidth={1.8}
                    color="var(--accent-primary)"
                    aria-hidden="true"
                    style={{ flexShrink: 0 }}
                  />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 6. Full Directory Route Invitation (Reaches All 106 LIVE Themes & All 500 Issuers) */}
      <div
        style={{
          paddingTop: 14,
          borderTop: "1px solid var(--border-subtle)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div>
          <div style={{ fontSize: "0.9375rem", fontWeight: 600, color: "var(--ink-primary)" }}>
            {hasMoreInKind
              ? `Showing 9 of ${filteredThemes.length} themes in ${THEME_KIND_META[kindFilter as ThemeKind].label}`
              : `Browse all ${totalLiveCount} themes${familyCount > 0 ? ` across ${familyCount} families` : ""}`}
          </div>
          <p className="editorial-meta" style={{ marginTop: 2 }}>
            Every current NIFTY 500 business is reachable by browsing or searching.
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            className="btn-primary"
            onClick={() =>
              navigate(
                { view: "directory", kindFilter: kindFilter === "ALL" ? "ALL" : kindFilter },
                { recordTrail: false }
              )
            }
          >
            <span>Open theme directory</span>
            <ArrowRight size={15} strokeWidth={1.9} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => setIsArchetypeSheetOpen(true)}
            aria-haspopup="dialog"
          >
            <span>Filter by economic force</span>
          </button>
        </div>
      </div>

      {/* Native <dialog> 16-Force Directory Sheet */}
      <ArchetypeSheet
        isOpen={isArchetypeSheetOpen}
        archetypes={atlas.archetypes}
        selectedArchetype={archetypeFilter}
        themeCountByArchetype={themeCountByArchetype}
        onSelect={handleSelectArchetype}
        onClose={() => setIsArchetypeSheetOpen(false)}
      />
    </div>
  );
}
