import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  THEME_KIND_META,
  type DirectoryViewProps,
  type ThemeCard,
  type ThemeKind,
} from "../data/types";
import { DEFAULT_THEME_SKETCH_MAP, useLattice } from "../data/store";

const KIND_TABS: readonly { readonly id: ThemeKind | "ALL"; readonly label: string }[] = [
  { id: "ALL", label: "All themes" },
  { id: "BUSINESS_ACTIVITY", label: "What they sell" },
  { id: "FINANCIAL_CHARACTERISTIC", label: "How cash moves" },
  { id: "MACRO_SCENARIO", label: "What could change" },
];

/**
 * Full Browse Theme Directory (#/themes & #/themes/:familyId).
 * Groups every LIVE theme across all 18 families with plain-English Theme Kind tabs
 * so every current NIFTY 500 business is reachable by browsing as well as search.
 */
export function ThemeDirectoryView({ familyId, kindFilter = "ALL" }: DirectoryViewProps) {
  const { atlas, navigate, getFamily, getSubthemes } = useLattice();
  const [activeKind, setActiveKind] = useState<ThemeKind | "ALL">(kindFilter);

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

  const groupedByFamily = useMemo(() => {
    if (!atlas) return [];
    const families =
      atlas.families.length > 0
        ? atlas.families.filter((f) => {
            if (selectedFamily && f.familyId !== selectedFamily.familyId) return false;
            if (activeKind !== "ALL" && f.themeKind !== activeKind) return false;
            return true;
          })
        : [];

    if (families.length === 0) {
      return [
        {
          familyId: "all",
          name:
            activeKind === "ALL"
              ? "All published themes"
              : THEME_KIND_META[activeKind].label,
          themeKind: (activeKind === "ALL" ? "BUSINESS_ACTIVITY" : activeKind) as ThemeKind,
          discoveryQuestion: null,
          themes: filteredThemes,
        },
      ];
    }

    return families
      .map((fam) => ({
        familyId: fam.familyId,
        name: fam.name,
        themeKind: fam.themeKind,
        discoveryQuestion: fam.discoveryQuestion ?? null,
        themes: filteredThemes.filter((t) => t.familyId === fam.familyId),
      }))
      .filter((g) => g.themes.length > 0);
  }, [activeKind, atlas, filteredThemes, selectedFamily]);

  if (!atlas) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <header style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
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
            <span>{selectedFamily ? "All theme families" : "Atlas"}</span>
          </button>
          <span className="editorial-meta tabular-nums">
            {filteredThemes.length} {filteredThemes.length === 1 ? "theme" : "themes"}
          </span>
        </div>

        <h1 className="editorial-h1">
          {selectedFamily ? selectedFamily.name : "All Themes"}
        </h1>
        {selectedFamily?.discoveryQuestion && (
          <p className="editorial-prose">{selectedFamily.discoveryQuestion}</p>
        )}

        {!selectedFamily && (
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
                  style={{ minHeight: 44, padding: "0 14px", fontSize: "0.875rem" }}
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
        )}
      </header>

      {groupedByFamily.map((group) => (
        <section
          key={group.familyId}
          aria-labelledby={`dir-fam-${group.familyId}`}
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
              <h2 id={`dir-fam-${group.familyId}`} className="editorial-h2">
                {group.name}
              </h2>
              <span className={THEME_KIND_META[group.themeKind].badgeClass}>
                {THEME_KIND_META[group.themeKind].label}
              </span>
            </div>
            <span className="editorial-meta tabular-nums">
              {group.themes.length} {group.themes.length === 1 ? "theme" : "themes"}
            </span>
          </div>

          {group.discoveryQuestion && !selectedFamily && (
            <p className="editorial-meta" style={{ color: "var(--ink-secondary)" }}>
              {group.discoveryQuestion}
            </p>
          )}

          <div className="directory-family-grid">
            {group.themes.map((theme) => {
              const hasDedicatedSketch = Boolean(DEFAULT_THEME_SKETCH_MAP[theme.themeId]);
              const subthemes =
                theme.subthemeIds && theme.subthemeIds.length > 0
                  ? getSubthemes(theme.themeId)
                  : [];
              const dedupCount = (() => {
                if (subthemes.length === 0) return theme.activeMembers.length;
                const seen = new Set<string>();
                for (const m of theme.activeMembers) {
                  seen.add(m.companyId || m.isin || m.nseSymbol);
                }
                for (const sub of subthemes) {
                  for (const m of sub.activeMembers) {
                    seen.add(m.companyId || m.isin || m.nseSymbol);
                  }
                }
                return seen.size;
              })();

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
                    minHeight: 112,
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
                      <div className="editorial-h3" style={{ fontSize: "1.06rem" }}>
                        {theme.name}
                      </div>
                      <p className="editorial-meta tabular-nums" style={{ marginTop: 3 }}>
                        {dedupCount} {dedupCount === 1 ? "company" : "companies"}
                        {theme.subthemeIds && theme.subthemeIds.length > 0
                          ? ` · ${theme.subthemeIds.length} subthemes`
                          : ""}
                      </p>
                    </div>
                    {hasDedicatedSketch && theme.sketchImage && (
                      <img
                        src={theme.sketchImage}
                        alt=""
                        aria-hidden="true"
                        className="ink-sketch"
                        style={{ width: 64, height: 64, flexShrink: 0 }}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}
                  </div>
                  <p className="editorial-prose" style={{ fontSize: "0.88rem" }}>
                    {theme.shortThesis || theme.oneLineThesis}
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
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
