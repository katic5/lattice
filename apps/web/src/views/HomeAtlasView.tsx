import { useMemo, useState } from "react";
import { ArrowRight, ChevronDown, Compass, X } from "lucide-react";
import {
  type HomeAtlasViewProps,
  type ThemeArchetypeId,
  type ThemeCard,
} from "../data/types";
import { useLattice } from "../data/store";
import { ArchetypeSheet } from "../components/ArchetypeSheet";
import { SplitFrameFolioCard } from "../components/SplitFrameFolioCard";

const SHORT_THEME_LABELS: Readonly<Record<string, string>> = {
  thm_robotics: "Robotics",
  thm_precision_engineering: "Precision Eng",
  thm_ev_components: "EV Components",
  thm_semiconductor_packaging_esdm: "Semicon OSAT",
  thm_transformer_grid_bottlenecks: "Grid Transformers",
  thm_datacentre_cooling_power: "Data-Centre Power",
  thm_rare_earth_critical_derisking: "Rare-Earth Motors",
  thm_china_plus_one: "China+1",
  thm_falling_crude_oil: "Falling Crude",
  thm_disruption_ai_ev_digital: "Transition Watch",
  thm_negative_wc_pricing_power: "Negative WC",
  thm_railway_modernisation: "Railways",
};

function formatRecentThemeLabel(themeId: string, themeName: string): string {
  if (SHORT_THEME_LABELS[themeId]) return SHORT_THEME_LABELS[themeId];
  return themeName.split(",")[0].split(":")[0].split("&")[0].trim();
}

/**
 * Phase 4 — Simplified Editorial Economy Index (Home View).
 * Starts immediately with a compact 1-line lens bar, wide 3-col Theme Index
 * (6–9 themes above the fold on desktop) with seamless hand-drawn technical ink
 * sketches, and a concise "Across Industries" strip — zero hero essay, zero carousel,
 * zero permanent sidebar.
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
    getArchetype,
  } = useLattice();

  const [isArchetypeSheetOpen, setIsArchetypeSheetOpen] = useState(false);

  const launchThemes = useMemo<readonly ThemeCard[]>(() => {
    if (!atlas) return [];
    const populated = atlas.themes.filter(
      (t) => t.activeMembers.length > 0 || t.isLaunchTheme
    );
    const source = populated.length > 0 ? populated : atlas.themes;
    return [...source].sort(
      (a, b) => (a.featuredOrder ?? 999) - (b.featuredOrder ?? 999)
    );
  }, [atlas]);

  const themeCountByArchetype = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const theme of launchThemes) {
      counts[theme.archetypeId] = (counts[theme.archetypeId] ?? 0) + 1;
    }
    return counts;
  }, [launchThemes]);

  const railArchetypes = useMemo(() => {
    if (!atlas) return [];
    return [...atlas.archetypes]
      .filter(
        (a) =>
          (themeCountByArchetype[a.archetypeId] ?? 0) > 0 ||
          a.archetypeId === "ARCH_ECONOMIC_DISRUPTION" ||
          a.archetypeId === archetypeFilter
      )
      .sort((a, b) => {
        if (a.archetypeId === "ARCH_ECONOMIC_DISRUPTION") return 1;
        if (b.archetypeId === "ARCH_ECONOMIC_DISRUPTION") return -1;
        return a.order - b.order;
      });
  }, [atlas, themeCountByArchetype, archetypeFilter]);

  const visibleThemes = useMemo(() => {
    if (archetypeFilter === "ALL") return launchThemes;
    return launchThemes.filter((t) => t.archetypeId === archetypeFilter);
  }, [launchThemes, archetypeFilter]);

  if (!atlas) return null;

  const selectedArchetypeDef =
    archetypeFilter !== "ALL" ? getArchetype(archetypeFilter) : undefined;

  const juxtapositions = atlas.homeJuxtapositions.slice(0, 4);
  const showAcrossIndustries = archetypeFilter === "ALL" && juxtapositions.length > 0;
  const topThemes = showAcrossIndustries ? visibleThemes.slice(0, 6) : visibleThemes;
  const remainingThemes = showAcrossIndustries ? visibleThemes.slice(6) : [];

  const handleOpenTheme = (themeId: string) => {
    navigate({ view: "theme", themeId });
  };

  const handleSelectArchetype = (next: ThemeArchetypeId | "ALL") => {
    onSelectArchetype(next);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* 1. Compact Single-Line Lens Filter Strip (Zero Hero Essay, Zero Clutter) */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          borderBottom: "1px solid var(--border-subtle)",
          paddingBottom: 6,
        }}
      >
        <div
          className="scroll-rail scroll-rail--fade"
          role="tablist"
          aria-label="Filter themes by economic lens"
          style={{ flex: "1 1 auto", minWidth: 0, gap: 4, paddingBottom: 0 }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={archetypeFilter === "ALL"}
            onClick={() => handleSelectArchetype("ALL")}
            style={{
              minHeight: 44,
              padding: "0 12px",
              borderRadius: "var(--radius-pill)",
              backgroundColor:
                archetypeFilter === "ALL" ? "var(--accent-wash)" : "transparent",
              color:
                archetypeFilter === "ALL" ? "var(--accent-primary)" : "var(--ink-secondary)",
              fontSize: "0.875rem",
              fontWeight: archetypeFilter === "ALL" ? 600 : 500,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            All ({launchThemes.length})
          </button>

          {railArchetypes.map((arch) => {
            const isSelected = archetypeFilter === arch.archetypeId;
            const label =
              arch.archetypeId === "ARCH_ECONOMIC_DISRUPTION"
                ? "Transition Watch"
                : arch.name;

            return (
              <button
                key={arch.archetypeId}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectArchetype(arch.archetypeId)}
                style={{
                  minHeight: 44,
                  padding: "0 12px",
                  borderRadius: "var(--radius-pill)",
                  backgroundColor: isSelected
                    ? `var(--pastel-${arch.pastelFamilyId}-bg)`
                    : "transparent",
                  color: isSelected
                    ? `var(--pastel-${arch.pastelFamilyId}-ink)`
                    : "var(--ink-secondary)",
                  fontSize: "0.875rem",
                  fontWeight: isSelected ? 600 : 500,
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="btn-ghost"
          onClick={() => setIsArchetypeSheetOpen(true)}
          aria-haspopup="dialog"
          style={{
            minHeight: 44,
            padding: "0 10px",
            fontSize: "0.84rem",
            color: "var(--ink-secondary)",
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          <span>All {atlas.archetypes.length}</span>
          <ChevronDown size={15} strokeWidth={1.9} aria-hidden="true" />
        </button>
      </div>

      {/* Quiet Single-Line Trail Resume (Shown only after visiting >= 1 theme) */}
      {trail.length > 0 && archetypeFilter === "ALL" && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginTop: -10,
            fontSize: "0.84rem",
          }}
        >
          <div
            className="scroll-rail scroll-rail--fade"
            style={{ flex: "1 1 auto", minWidth: 0, gap: 6, paddingBottom: 0 }}
          >
            <span style={{ color: "var(--ink-muted)", whiteSpace: "nowrap", flexShrink: 0 }}>
              Recent:
            </span>
            {trail.slice(-3).map((step, idx) => (
              <span
                key={step.themeId}
                style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0 }}
              >
                {idx > 0 && (
                  <span aria-hidden="true" style={{ color: "var(--ink-tertiary)" }}>
                    →
                  </span>
                )}
                <button
                  type="button"
                  className="text-link-btn"
                  style={{ minHeight: 44, fontSize: "0.84rem", whiteSpace: "nowrap" }}
                  title={step.themeName}
                  onClick={() => rewindTrailTo(step.themeId)}
                >
                  {formatRecentThemeLabel(step.themeId, step.themeName)}
                </button>
              </span>
            ))}
          </div>

          <button
            type="button"
            className="text-link-btn"
            style={{ fontSize: "0.84rem", whiteSpace: "nowrap", flexShrink: 0 }}
            onClick={() =>
              navigate(
                { view: "value-chain", themeId: trail[trail.length - 1].themeId },
                { recordTrail: false }
              )
            }
          >
            <span>Supply chain</span>
            <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Selected Archetype 1-Line Context Note */}
      {selectedArchetypeDef && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginTop: -6,
          }}
        >
          <p className="editorial-prose" style={{ fontSize: "0.906rem", color: "var(--ink-secondary)" }}>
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

      {/* 2. Immediate Wide 3-Col Editorial Theme Index (Top 6 Themes Above the Fold) */}
      {topThemes.length > 0 ? (
        <section aria-label="Economic themes" className="home-theme-grid">
          {topThemes.map((theme) => (
            <SplitFrameFolioCard
              key={theme.themeId}
              theme={theme}
              archetype={getArchetype(theme.archetypeId)}
              onSelect={handleOpenTheme}
            />
          ))}
        </section>
      ) : (
        <div className="editorial-loading-card" style={{ padding: "32px 20px" }}>
          <Compass size={24} strokeWidth={1.6} color="var(--accent-primary)" aria-hidden="true" />
          <h2 className="editorial-h3">
            No active themes under {selectedArchetypeDef?.name ?? "this lens"} yet
          </h2>
          <p className="editorial-prose" style={{ maxWidth: "46ch" }}>
            Themes are added as primary company filings are verified. Return to all active themes to
            continue exploring.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => handleSelectArchetype("ALL")}
          >
            Show all themes
          </button>
        </div>
      )}

      {/* 3. Concise "Across Industries" Surprising-Connections Strip (Above the Fold on Desktop) */}
      {showAcrossIndustries && (
        <section
          aria-labelledby="across-industries-heading"
          style={{
            padding: "18px 0",
            borderTop: "1px solid var(--border-subtle)",
            borderBottom: "1px solid var(--border-subtle)",
            display: "flex",
            flexDirection: "column",
            gap: 12,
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
                  padding: "11px 13px",
                  borderRadius: "var(--radius-sm)",
                  minHeight: 44,
                  display: "flex",
                  flexDirection: "column",
                  gap: 5,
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
                      lineHeight: 1.3,
                    }}
                  >
                    {item.companyName}
                  </span>
                  <span style={{ fontSize: "0.8125rem", color: "var(--ink-muted)", lineHeight: 1.35 }}>
                    {item.conventionalLabel}
                  </span>
                </div>

                <p
                  style={{
                    margin: 0,
                    fontSize: "0.875rem",
                    lineHeight: 1.46,
                    color: "var(--ink-secondary)",
                  }}
                >
                  {item.realEconomyLine}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 4. Remaining Editorial Theme Index Rows */}
      {remainingThemes.length > 0 && (
        <section aria-label="More economic themes" className="home-theme-grid">
          {remainingThemes.map((theme) => (
            <SplitFrameFolioCard
              key={theme.themeId}
              theme={theme}
              archetype={getArchetype(theme.archetypeId)}
              onSelect={handleOpenTheme}
            />
          ))}
        </section>
      )}

      {/* Native <dialog> 16-Lens Directory */}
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
