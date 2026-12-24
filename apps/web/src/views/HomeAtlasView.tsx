import { useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Compass,
  Route,
  X,
} from "lucide-react";
import {
  CAP_TIER_LABELS,
  type HomeAtlasViewProps,
  type ThemeArchetypeId,
  type ThemeCard,
} from "../data/types";
import {
  formatDayDelta,
  formatInrPrice,
  getCompanyMonogram,
  useLattice,
} from "../data/store";
import { ArchetypeSheet } from "../components/ArchetypeSheet";
import { SplitFrameFolioCard } from "../components/SplitFrameFolioCard";

/**
 * Screen 1 — "The Economy Atlas" (Home View).
 * Light-first editorial monograph presenting India's NSE 500 businesses through
 * 16 structural economic archetypes, Split-Frame daylight Folio Cards, live
 * Exploration Trail resume strip, and multi-theme connectors.
 */
export function HomeAtlasView({
  archetypeFilter,
  onSelectArchetype,
}: HomeAtlasViewProps) {
  const {
    atlas,
    capTier,
    setCapTier,
    trail,
    navigate,
    rewindTrailTo,
    getArchetype,
    getQuote,
    getCompanyMemberships,
    matchesCapTier,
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

  // Count themes per archetype for filter rail and ArchetypeSheet
  const themeCountByArchetype = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const theme of launchThemes) {
      counts[theme.archetypeId] = (counts[theme.archetypeId] ?? 0) + 1;
    }
    return counts;
  }, [launchThemes]);

  // Featured horizontal deck (top 4 signature themes when browsing All)
  const featuredThemes = useMemo(() => {
    const priorityIds = [
      "thm_robotics",
      "thm_transformer_grid_bottlenecks",
      "thm_precision_engineering",
      "thm_datacentre_cooling_power",
    ];
    const eligible =
      capTier === "ALL"
        ? launchThemes
        : launchThemes.filter((t) => t.activeMembers.some((m) => matchesCapTier(m)));
    const byId = new Map(eligible.map((t) => [t.themeId, t]));
    const picked: ThemeCard[] = [];
    for (const id of priorityIds) {
      const found = byId.get(id);
      if (found) picked.push(found);
    }
    for (const t of eligible) {
      if (picked.length >= 4) break;
      if (!picked.some((p) => p.themeId === t.themeId)) picked.push(t);
    }
    return picked;
  }, [launchThemes, capTier, matchesCapTier]);

  const featuredThemeIdSet = useMemo(
    () => new Set(featuredThemes.map((t) => t.themeId)),
    [featuredThemes]
  );

  // Quick-access archetypes for the horizontal pastel rail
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
        // Place Transition Watch cleanly at the end of the quick rail as its dedicated lens
        if (a.archetypeId === "ARCH_ECONOMIC_DISRUPTION") return 1;
        if (b.archetypeId === "ARCH_ECONOMIC_DISRUPTION") return -1;
        return a.order - b.order;
      });
  }, [atlas, themeCountByArchetype, archetypeFilter]);

  // Filtered themes matching both Archetype lens and active Cap-Tier slice
  const filteredThemeEntries = useMemo(() => {
    const byArch =
      archetypeFilter === "ALL"
        ? launchThemes
        : launchThemes.filter((t) => t.archetypeId === archetypeFilter);

    return byArch.map((theme) => {
      const matchingCount = theme.activeMembers.filter((m) => matchesCapTier(m)).length;
      return { theme, matchingCount };
    });
  }, [launchThemes, archetypeFilter, matchesCapTier]);

  const visibleThemeEntries = useMemo(() => {
    const capMatched =
      capTier === "ALL"
        ? filteredThemeEntries
        : filteredThemeEntries.filter((entry) => entry.matchingCount > 0);
    if (archetypeFilter === "ALL" && featuredThemeIdSet.size > 0) {
      return capMatched.filter((entry) => !featuredThemeIdSet.has(entry.theme.themeId));
    }
    return capMatched;
  }, [filteredThemeEntries, capTier, archetypeFilter, featuredThemeIdSet]);

  const hiddenByCapCount =
    capTier === "ALL"
      ? 0
      : filteredThemeEntries.filter((entry) => entry.matchingCount === 0).length;

  // Cross-Theme Connectors: NSE 500 businesses spanning multiple real-economy themes
  const crossThemeConnectors = useMemo(() => {
    if (!atlas) return [];
    const candidates = atlas.companies
      .filter((c) => matchesCapTier(c))
      .map((company) => {
        const memberships = getCompanyMemberships(company.nseSymbol);
        return { company, memberships };
      })
      .filter(({ memberships }) => memberships.active.length >= 2)
      .sort((a, b) => {
        const totalB = b.memberships.active.length + (b.memberships.exited.length > 0 ? 0.5 : 0);
        const totalA = a.memberships.active.length + (a.memberships.exited.length > 0 ? 0.5 : 0);
        if (totalB !== totalA) return totalB - totalA;
        return a.company.companyName.localeCompare(b.company.companyName);
      });

    return candidates.slice(0, 6);
  }, [atlas, getCompanyMemberships, matchesCapTier]);

  if (!atlas) return null;

  const selectedArchetypeDef =
    archetypeFilter !== "ALL" ? getArchetype(archetypeFilter) : undefined;

  const handleOpenTheme = (themeId: string) => {
    navigate({ view: "theme", themeId });
  };

  const handleSelectArchetype = (next: ThemeArchetypeId | "ALL") => {
    onSelectArchetype(next);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
      {/* 1. Unhurried Editorial Masthead */}
      <header style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 2 }}>
        <p className="eyebrow eyebrow--accent">The Economy Atlas · India NSE 500</p>
        <h1 className="editorial-h1">
          Explore the Indian economy by how businesses actually work —{" "}
          <em
            style={{
              fontStyle: "italic",
              fontWeight: 400,
              color: "var(--accent-primary)",
            }}
          >
            not just tickers.
          </em>
        </h1>
        <p
          className="editorial-prose tabular-nums"
          style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}
        >
          {launchThemes.length} evidence-driven themes · {atlas.companies.length} NSE 500
          businesses · Grounded in primary BSE/NSE disclosures
        </p>
      </header>

      {/* 2. Live "Continue Your Trail" Strip — Mobile/Tablet only (Desktop uses Sticky Right Rail) */}
      {trail.length > 0 && (
        <section
          aria-label="Continue your exploration trail"
          className="inset-well hide-on-desktop-rail"
          style={{
            borderLeft: "3px solid var(--accent-primary)",
            padding: "11px 14px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                flexWrap: "nowrap",
              }}
            >
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, minWidth: 0 }}>
                <Route
                  size={13}
                  strokeWidth={1.9}
                  color="var(--accent-primary)"
                  aria-hidden="true"
                  style={{ flexShrink: 0 }}
                />
                <span
                  className="eyebrow eyebrow--accent tabular-nums"
                  style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                >
                  Continue Trail · Stop {trail.length}
                </span>
              </div>

              <button
                type="button"
                className="text-link-btn"
                style={{ fontSize: "0.76rem", minHeight: 26, whiteSpace: "nowrap", flexShrink: 0 }}
                onClick={() =>
                  navigate(
                    {
                      view: "value-chain",
                      themeId: trail[trail.length - 1].themeId,
                    },
                    { recordTrail: false }
                  )
                }
              >
                <span>Follow thread</span>
                <ArrowRight size={12} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            <div
              className="scroll-rail"
              style={{
                gap: 6,
                paddingBottom: 0,
              }}
            >
              {trail.slice(-4).map((step, idx, arr) => {
                const isLatest = idx === arr.length - 1;
                const compactStepLabel = step.themeName.split(",")[0].split(":")[0].trim();
                return (
                  <span
                    key={step.themeId}
                    style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0 }}
                  >
                    {idx > 0 && (
                      <span
                        style={{ color: "var(--ink-tertiary)", fontSize: "0.75rem" }}
                        aria-hidden="true"
                      >
                        →
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => rewindTrailTo(step.themeId)}
                      title={step.themeName}
                      style={{
                        padding: "3px 10px",
                        minHeight: 28,
                        borderRadius: "var(--radius-pill)",
                        backgroundColor: isLatest
                          ? "var(--accent-wash)"
                          : "var(--surface-card)",
                        border: `1px solid ${
                          isLatest ? "var(--accent-border)" : "var(--border-subtle)"
                        }`,
                        color: isLatest ? "var(--accent-primary)" : "var(--ink-secondary)",
                        fontSize: "0.76rem",
                        fontWeight: isLatest ? 600 : 500,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {compactStepLabel}
                    </button>
                  </span>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 3. Featured Theme Folio Horizontal Snap-Scroll Deck (when browsing All) */}
      {archetypeFilter === "ALL" && featuredThemes.length > 0 && (
        <section aria-labelledby="featured-folios-heading" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <h2 id="featured-folios-heading" className="eyebrow">
              Featured Folios
            </h2>
            <span style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>
              Swipe to explore
            </span>
          </div>

          <div
            className="scroll-rail"
            style={{
              alignItems: "stretch",
              gap: 14,
              scrollSnapType: "x mandatory",
              paddingBottom: 6,
            }}
          >
            {featuredThemes.map((theme) => {
              const filteredCount =
                capTier === "ALL"
                  ? undefined
                  : theme.activeMembers.filter((m) => matchesCapTier(m)).length;

              return (
                <div
                  key={theme.themeId}
                  style={{
                    flex: "0 0 min(86%, 408px)",
                    maxWidth: "min(86%, 408px)",
                    minWidth: 0,
                    scrollSnapAlign: "start",
                    display: "flex",
                  }}
                >
                  <SplitFrameFolioCard
                    theme={theme}
                    archetype={getArchetype(theme.archetypeId)}
                    variant="featured"
                    activeCountOverride={filteredCount}
                    onSelect={handleOpenTheme}
                  />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. Horizontal Pastel 16-Archetype Filter Bar + All 16 Trigger */}
      <section aria-labelledby="lenses-heading" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ minWidth: 0 }}>
            <h2 id="lenses-heading" className="editorial-h2">
              {selectedArchetypeDef
                ? selectedArchetypeDef.name
                : featuredThemes.length > 0 && visibleThemeEntries.length > 0
                  ? `More Across the Economy (${visibleThemeEntries.length})`
                  : "Browse by Economic Lens"}
            </h2>
            {!selectedArchetypeDef && featuredThemes.length > 0 && visibleThemeEntries.length > 0 && (
              <p
                className="tabular-nums"
                style={{
                  margin: "2px 0 0",
                  fontSize: "0.75rem",
                  color: "var(--ink-muted)",
                }}
              >
                {featuredThemes.length} featured above · filter across all {atlas.archetypes.length} lenses
              </p>
            )}
          </div>

          <button
            type="button"
            className="btn-secondary"
            style={{
              minHeight: 36,
              padding: "0 12px",
              fontSize: "0.78rem",
              flexShrink: 0,
            }}
            onClick={() => setIsArchetypeSheetOpen(true)}
            aria-haspopup="dialog"
          >
            <span>All {atlas.archetypes.length}</span>
            <ChevronDown size={14} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {/* Horizontal Pastel Lens Rail */}
        <div
          className="scroll-rail"
          role="tablist"
          aria-label="Filter atlas by economic archetype"
          style={{ paddingBlock: 2 }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={archetypeFilter === "ALL"}
            onClick={() => handleSelectArchetype("ALL")}
            className="pastel-pill"
            style={{
              minHeight: 34,
              padding: "4px 12px",
              backgroundColor:
                archetypeFilter === "ALL" ? "var(--accent-primary)" : "var(--surface-card)",
              borderColor:
                archetypeFilter === "ALL" ? "var(--accent-primary)" : "var(--border-subtle)",
              color:
                archetypeFilter === "ALL" ? "var(--ink-on-accent)" : "var(--ink-secondary)",
            }}
          >
            <span>All ({launchThemes.length})</span>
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
                className={`pastel-pill pastel-${arch.pastelFamilyId}`}
                style={{
                  minHeight: 34,
                  padding: "4px 12px",
                  boxShadow: isSelected ? "inset 0 0 0 1.5px var(--accent-primary)" : "none",
                  fontWeight: isSelected ? 600 : 500,
                }}
              >
                <span>{label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setIsArchetypeSheetOpen(true)}
            className="pastel-pill"
            style={{
              minHeight: 34,
              padding: "4px 12px",
              backgroundColor: "var(--surface-inset)",
              borderColor: "var(--border-strong)",
              color: "var(--ink-secondary)",
            }}
          >
            <span>All 16 ▾</span>
          </button>
        </div>

        {/* Active Archetype Context Explainer */}
        {selectedArchetypeDef && (
          <div
            className={`pastel-surface-${selectedArchetypeDef.pastelFamilyId}`}
            style={{
              padding: "11px 14px",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--border-subtle)",
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "0.82rem",
                lineHeight: 1.5,
                color: "var(--ink-secondary)",
              }}
            >
              {selectedArchetypeDef.description}
            </p>
            <button
              type="button"
              className="btn-ghost"
              style={{ minHeight: 30, padding: "0 8px", flexShrink: 0, fontSize: "0.78rem" }}
              onClick={() => handleSelectArchetype("ALL")}
            >
              <X size={14} aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        )}

        {/* Active Cap-Tier Slice Banner (when narrowed from AppShell) */}
        {capTier !== "ALL" && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 8,
              padding: "8px 12px",
              borderRadius: "var(--radius-sm)",
              backgroundColor: "var(--surface-inset)",
              border: "1px solid var(--border-subtle)",
              fontSize: "0.79rem",
              color: "var(--ink-secondary)",
            }}
          >
            <span>
              Showing <strong>{CAP_TIER_LABELS[capTier]}-cap</strong> NSE 500 slice
              {hiddenByCapCount > 0
                ? ` (${hiddenByCapCount} ${hiddenByCapCount === 1 ? "theme has" : "themes have"} no ${CAP_TIER_LABELS[capTier].toLowerCase()}-cap members)`
                : ""}
            </span>
            <button
              type="button"
              className="text-link-btn"
              style={{ fontSize: "0.79rem", minHeight: 28 }}
              onClick={() => setCapTier("ALL")}
            >
              Show all NSE 500
            </button>
          </div>
        )}

        {/* 5. Responsive 1-col / 2-col Editorial Theme Grid */}
        {visibleThemeEntries.length > 0 ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))",
              gap: 16,
              alignItems: "stretch",
            }}
          >
            {visibleThemeEntries.map(({ theme, matchingCount }) => {
              const isTransition =
                theme.archetypeId === "ARCH_ECONOMIC_DISRUPTION" ||
                theme.pastelFamilyId === "transition";

              return (
                <div
                  key={theme.themeId}
                  style={{
                    gridColumn: isTransition ? "1 / -1" : undefined,
                    display: "flex",
                  }}
                >
                  <SplitFrameFolioCard
                    theme={theme}
                    archetype={getArchetype(theme.archetypeId)}
                    variant={isTransition ? "full" : "compact"}
                    activeCountOverride={capTier === "ALL" ? undefined : matchingCount}
                    onSelect={handleOpenTheme}
                  />
                </div>
              );
            })}
          </div>
        ) : archetypeFilter === "ALL" && featuredThemes.length > 0 ? (
          <p
            className="editorial-prose"
            style={{ fontSize: "0.82rem", color: "var(--ink-muted)", paddingTop: 2 }}
          >
            All {featuredThemes.length} matching{" "}
            {capTier !== "ALL" ? `${CAP_TIER_LABELS[capTier].toLowerCase()}-cap ` : ""}folios are
            featured above. Select any economic lens to inspect by archetype.
          </p>
        ) : (
          <div className="editorial-loading-card" style={{ padding: "32px 20px" }}>
            <Compass size={24} strokeWidth={1.6} color="var(--accent-primary)" aria-hidden="true" />
            <h3 className="editorial-h3">
              {selectedArchetypeDef
                ? `No launch folios under ${selectedArchetypeDef.name} yet`
                : `No ${CAP_TIER_LABELS[capTier]}-cap matches in this view`}
            </h3>
            <p className="editorial-prose" style={{ maxWidth: "44ch", fontSize: "0.83rem" }}>
              {selectedArchetypeDef
                ? "Lattice expands themes only when primary BSE/NSE filings verify every constituent. Explore all active launch folios across the atlas."
                : "Try resetting the cap-tier filter to explore the complete NSE 500 membership."}
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
              {archetypeFilter !== "ALL" && (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => handleSelectArchetype("ALL")}
                >
                  View all launch themes
                </button>
              )}
              {capTier !== "ALL" && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setCapTier("ALL")}
                >
                  Show all NSE 500
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 6. Quiet Cross-Theme Connectors Shelf (Discovery Interlude) */}
      {archetypeFilter === "ALL" && crossThemeConnectors.length > 0 && (
        <section
          aria-labelledby="connectors-heading"
          style={{ display: "flex", flexDirection: "column", gap: 12 }}
        >
          <div>
            <p className="eyebrow">Cross-Theme Connectors</p>
            <h2 id="connectors-heading" className="editorial-h2" style={{ marginTop: 4 }}>
              Businesses bridging multiple parts of the economy
            </h2>
            <p className="editorial-prose" style={{ marginTop: 4, fontSize: "0.83rem" }}>
              Tap any theme pill to see how the exact same business shifts role and evidence across cards.
            </p>
          </div>

          <div
            className="scroll-rail"
            style={{
              alignItems: "stretch",
              gap: 12,
              scrollSnapType: "x mandatory",
              paddingBottom: 6,
            }}
          >
            {crossThemeConnectors.map(({ company, memberships }) => {
              const quote = getQuote(company.nseSymbol, company.isin);
              const deltaClass =
                quote?.dayChangePct == null
                  ? "quote-delta--flat"
                  : quote.dayChangePct > 0
                    ? "quote-delta--positive"
                    : quote.dayChangePct < 0
                      ? "quote-delta--negative"
                      : "quote-delta--flat";

              return (
                <article
                  key={company.nseSymbol}
                  className="folio-card"
                  style={{
                    flex: "0 0 min(84%, 312px)",
                    scrollSnapAlign: "start",
                    padding: "14px 15px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 11,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          { view: "company", symbol: company.nseSymbol },
                          { recordTrail: false }
                        )
                      }
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        textAlign: "left",
                        minWidth: 0,
                        flex: "1 1 auto",
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="monogram-badge"
                        style={{ width: 36, height: 36, fontSize: "0.74rem" }}
                      >
                        {getCompanyMonogram(company.companyName, company.nseSymbol)}
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: "0.92rem",
                            fontWeight: 600,
                            color: "var(--ink-primary)",
                            lineHeight: 1.25,
                          }}
                        >
                          {company.companyName}
                        </div>
                        <div
                          className="tabular-nums"
                          style={{ fontSize: "0.74rem", color: "var(--ink-muted)", marginTop: 2 }}
                        >
                          {company.nseSymbol} · {memberships.active.length} active themes
                        </div>
                      </div>
                    </button>

                    <div className="quote-meta">
                      <span className="quote-price">
                        {quote ? formatInrPrice(quote.closeInr) : "—"}
                      </span>
                      <span className={`quote-delta ${deltaClass}`}>
                        {quote ? formatDayDelta(quote.dayChangePct) : "EOD"}
                      </span>
                    </div>
                  </div>

                  {/* Tappable Pastel Theme Pills */}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {memberships.active.slice(0, 4).map(({ theme: t }) => (
                      <button
                        key={t.themeId}
                        type="button"
                        className={`pastel-pill pastel-${t.pastelFamilyId}`}
                        style={{ fontSize: "0.73rem", minHeight: 28, padding: "2px 9px" }}
                        onClick={() =>
                          navigate(
                            {
                              view: "theme",
                              themeId: t.themeId,
                              expandSymbol: company.nseSymbol,
                            },
                            { viaSymbol: company.nseSymbol }
                          )
                        }
                      >
                        {t.name.split(",")[0].split("&")[0].trim()}
                      </button>
                    ))}
                    {memberships.exited.length > 0 && (
                      <span
                        className="axis-pill axis-pill--compact axis-maturity-divested"
                        style={{ fontSize: "0.71rem" }}
                      >
                        {memberships.exited.length} archived exit
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Native <dialog> 16-Archetype Directory Sheet */}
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
