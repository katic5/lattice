import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  GitBranch,
  Info,
  Sparkles,
} from "lucide-react";
import {
  VALUE_CHAIN_EDGE_META,
  type CrossSectorConnection,
  type ThemeCard,
  type TrailStep,
  type ValueChainEdge,
  type ValueChainEdgeType,
  type ValueChainViewProps,
} from "../data/types";
import {
  formatDayDelta,
  formatInrPrice,
  getCompanyMonogram,
  useLattice,
} from "../data/store";
import { BreadcrumbTrail } from "../components/BreadcrumbTrail";
import { CausalLadder } from "../components/CausalLadder";
import { CrossSectorSpotlight } from "../components/CrossSectorSpotlight";

interface ResolvedEdge {
  readonly edge: ValueChainEdge;
  readonly targetTheme: ThemeCard;
}

function invertEdgeType(edgeType: ValueChainEdgeType): ValueChainEdgeType {
  switch (edgeType) {
    case "UPSTREAM_SUPPLIES":
      return "DOWNSTREAM_BUYS";
    case "DOWNSTREAM_BUYS":
      return "UPSTREAM_SUPPLIES";
    case "ENABLES_TECH":
      return "DOWNSTREAM_BUYS";
    default:
      return edgeType;
  }
}

export function ValueChainView({ themeId }: ValueChainViewProps) {
  const {
    atlas,
    trail,
    getTheme,
    getCompany,
    getQuote,
    getCompanyMemberships,
    navigate,
    rewindTrailTo,
    saveCurrentTrail,
    openMethodology,
  } = useLattice();

  const [savedFeedback, setSavedFeedback] = useState(false);
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  useEffect(() => {
    setSpotlightIndex(0);
  }, [themeId]);

  const centerTheme = getTheme(themeId) ?? atlas?.themes[0];

  // Ensure the breadcrumb trail always shows the current theme cleanly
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

  // Partition outgoing + reverse incoming edges into Upstream, Substitutes, and Downstream
  const { upstreamEdges, substituteEdges, downstreamEdges, connectedThemeIds } = useMemo(() => {
    if (!atlas || !centerTheme) {
      return {
        upstreamEdges: [] as ResolvedEdge[],
        substituteEdges: [] as ResolvedEdge[],
        downstreamEdges: [] as ResolvedEdge[],
        connectedThemeIds: new Set<string>(),
      };
    }

    const seenTargets = new Set<string>([centerTheme.themeId]);
    const collected: ResolvedEdge[] = [];

    // 1. Direct outgoing edges from the center theme
    for (const edge of centerTheme.valueChainEdges) {
      if (seenTargets.has(edge.targetThemeId)) continue;
      const targetTheme = getTheme(edge.targetThemeId);
      if (!targetTheme) continue;
      seenTargets.add(targetTheme.themeId);
      collected.push({ edge, targetTheme });
    }

    // 2. Incoming edges from other themes pointing to centerTheme (fills out sparse nodes)
    for (const other of atlas.themes) {
      if (seenTargets.has(other.themeId)) continue;
      const incoming = other.valueChainEdges.find((e) => e.targetThemeId === centerTheme.themeId);
      if (!incoming) continue;
      seenTargets.add(other.themeId);
      const effectiveEdgeType = invertEdgeType(incoming.edgeType);
      collected.push({
        edge: {
          targetThemeId: other.themeId,
          edgeType: effectiveEdgeType,
          strengthTier: incoming.strengthTier,
          relationshipVerb: incoming.relationshipVerb,
        },
        targetTheme: other,
      });
    }

    // Prioritize richly verified launch themes (activeMembers > 0) over ontology-only stubs
    collected.sort((a, b) => {
      const aHas = a.targetTheme.activeMembers.length > 0 ? 1 : 0;
      const bHas = b.targetTheme.activeMembers.length > 0 ? 1 : 0;
      if (aHas !== bHas) return bHas - aHas;
      return b.targetTheme.activeMembers.length - a.targetTheme.activeMembers.length;
    });

    const up: ResolvedEdge[] = [];
    const sub: ResolvedEdge[] = [];
    const down: ResolvedEdge[] = [];

    for (const item of collected) {
      const zone = VALUE_CHAIN_EDGE_META[item.edge.edgeType]?.zone ?? "downstream";
      if (zone === "upstream") up.push(item);
      else if (zone === "substitute") sub.push(item);
      else down.push(item);
    }

    const ids = new Set<string>();
    for (const item of [...up.slice(0, 4), ...sub.slice(0, 3), ...down.slice(0, 4)]) {
      ids.add(item.targetTheme.themeId);
    }

    return {
      upstreamEdges: up.slice(0, 4),
      substituteEdges: sub.slice(0, 3),
      downstreamEdges: down.slice(0, 4),
      connectedThemeIds: ids,
    };
  }, [atlas, centerTheme, getTheme]);

  // Resolve curated Cross-Sector Spotlights (or synthesize filing-backed cross-archetype bridges)
  const matchingSpotlights: readonly CrossSectorConnection[] = useMemo(() => {
    if (!atlas || !centerTheme) return [];

    // 1. Explicit curated connections where current theme is origin or target
    const explicit = atlas.crossSectorConnections.filter(
      (c) =>
        c.originThemeId === centerTheme.themeId ||
        c.targetThemeIds.includes(centerTheme.themeId)
    );

    if (explicit.length > 0) {
      // Order direct origin matches first
      return [...explicit].sort((a, b) => {
        const aOrigin = a.originThemeId === centerTheme.themeId ? 0 : 1;
        const bOrigin = b.originThemeId === centerTheme.themeId ? 0 : 1;
        return aOrigin - bOrigin;
      });
    }

    // 2. Synthesize an authentic cross-sector connection from multi-theme NSE 500 companies
    const candidateSymbols = new Set<string>();
    for (const member of centerTheme.activeMembers) {
      candidateSymbols.add(member.nseSymbol);
    }
    for (const tid of connectedThemeIds) {
      const adj = getTheme(tid);
      if (!adj) continue;
      for (const m of adj.activeMembers.slice(0, 4)) {
        candidateSymbols.add(m.nseSymbol);
      }
    }

    const synthesized: CrossSectorConnection[] = [];
    for (const sym of candidateSymbols) {
      const company = getCompany(sym);
      const { active } = getCompanyMemberships(sym);
      if (!company || active.length < 2) continue;

      const distinctArchetypes = new Set(active.map((a) => a.theme.archetypeId));
      if (distinctArchetypes.size < 2) continue;

      const primaryEntry =
        active.find((a) => a.theme.themeId === centerTheme.themeId) ?? active[0];
      const bridgeEntries = active.filter(
        (a) => a.theme.themeId !== primaryEntry.theme.themeId
      );
      if (bridgeEntries.length === 0) continue;

      const otherNames = bridgeEntries
        .slice(0, 2)
        .map((e) => e.theme.name.split("&")[0].trim())
        .join(" & ");

      synthesized.push({
        id: `synth_${centerTheme.themeId}_${sym}`,
        isin: company.isin,
        nseSymbol: company.nseSymbol,
        companyName: company.companyName,
        legacyNseIndustry: company.legacyNseIndustry,
        eyebrow: "CROSS-SECTOR CONNECTION · MULTI-THEME BRIDGE",
        highlightSummary: `Connects ${primaryEntry.theme.name.split("&")[0].trim()} with ${otherNames}`,
        bridgeNote: `${primaryEntry.member.contextThesis} Across Lattice, filings also document active participation in ${otherNames}.`,
        originThemeId: centerTheme.themeId,
        targetThemeIds: active.slice(0, 3).map((a) => a.theme.themeId),
        citation: primaryEntry.member.citations[0] ?? null,
        axisSummary: active.slice(0, 3).map((a) => ({
          themeId: a.theme.themeId,
          themeName: a.theme.name,
          classification: a.member.classification,
        })),
      });

      if (synthesized.length >= 2) break;
    }

    return synthesized;
  }, [atlas, centerTheme, connectedThemeIds, getCompany, getCompanyMemberships, getTheme]);

  // Multi-theme businesses operating across this theme and its immediate causal neighbors
  const bridgingCompanies = useMemo(() => {
    if (!atlas || !centerTheme) return [];
    const seen = new Set<string>();
    const results: {
      readonly nseSymbol: string;
      readonly companyName: string;
      readonly legacyNseIndustry: string;
      readonly sharedThemes: readonly ThemeCard[];
    }[] = [];

    const poolThemes = [
      centerTheme,
      ...upstreamEdges.map((e) => e.targetTheme),
      ...substituteEdges.map((e) => e.targetTheme),
      ...downstreamEdges.map((e) => e.targetTheme),
    ];

    for (const t of poolThemes) {
      for (const m of t.activeMembers) {
        if (seen.has(m.nseSymbol)) continue;
        seen.add(m.nseSymbol);
        const { active } = getCompanyMemberships(m.nseSymbol);
        const connectedActive = active.filter(
          (item) =>
            item.theme.themeId === centerTheme.themeId ||
            connectedThemeIds.has(item.theme.themeId)
        );
        if (connectedActive.length >= 2) {
          const profile = getCompany(m.nseSymbol);
          results.push({
            nseSymbol: m.nseSymbol,
            companyName: m.companyName,
            legacyNseIndustry: profile?.legacyNseIndustry ?? "NSE 500",
            sharedThemes: connectedActive.map((c) => c.theme),
          });
        }
      }
    }

    return results
      .sort((a, b) => b.sharedThemes.length - a.sharedThemes.length)
      .slice(0, 4);
  }, [
    atlas,
    centerTheme,
    connectedThemeIds,
    downstreamEdges,
    getCompany,
    getCompanyMemberships,
    substituteEdges,
    upstreamEdges,
  ]);

  if (!atlas || !centerTheme) {
    return (
      <section className="editorial-loading-card">
        <GitBranch size={24} color="var(--accent-primary)" aria-hidden="true" />
        <h1 className="editorial-h2">Theme not found in Value Chain</h1>
        <button
          type="button"
          className="btn-primary"
          onClick={() => navigate({ view: "home", archetypeFilter: "ALL" }, { recordTrail: false })}
        >
          Return to Atlas
        </button>
      </section>
    );
  }

  const safeSpotlightIdx =
    matchingSpotlights.length > 0 ? spotlightIndex % matchingSpotlights.length : 0;
  const activeSpotlight = matchingSpotlights[safeSpotlightIdx] ?? null;

  const handleSaveTrail = () => {
    const saved = saveCurrentTrail();
    if (saved) {
      setSavedFeedback(true);
      window.setTimeout(() => setSavedFeedback(false), 2600);
    }
  };

  const handleBreadcrumbSelect = (selectedThemeId: string) => {
    if (selectedThemeId === centerTheme.themeId) {
      navigate({ view: "theme", themeId: selectedThemeId }, { recordTrail: false });
      return;
    }
    rewindTrailTo(selectedThemeId);
  };

  const handleStepToTheme = (targetThemeId: string, viaEdgeVerb: string) => {
    setSpotlightIndex(0);
    navigate(
      { view: "value-chain", themeId: targetThemeId },
      { recordTrail: true, viaEdgeVerb }
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Clean Editorial Top Action Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <button
          type="button"
          className="btn-ghost"
          onClick={() =>
            navigate({ view: "theme", themeId: centerTheme.themeId }, { recordTrail: false })
          }
          style={{ paddingInline: "4px 10px", minHeight: 40 }}
        >
          <ArrowLeft size={16} strokeWidth={1.9} aria-hidden="true" />
          <span>Back to {centerTheme.name.split("&")[0].trim()}</span>
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={handleSaveTrail}
            style={{
              minHeight: 38,
              padding: "0 13px",
              fontSize: "0.81rem",
              borderColor: savedFeedback ? "var(--accent-border)" : "var(--border-strong)",
              backgroundColor: savedFeedback ? "var(--accent-wash)" : "var(--surface-card)",
              color: savedFeedback ? "var(--accent-primary)" : "var(--ink-primary)",
            }}
          >
            {savedFeedback ? (
              <Check size={14} strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <Bookmark size={14} strokeWidth={1.9} aria-hidden="true" />
            )}
            <span>{savedFeedback ? "Saved in Trails" : "Save Trail"}</span>
          </button>
        </div>
      </div>

      {/* Editorial Heading */}
      <header style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <p className="eyebrow eyebrow--accent">Follow the Thread · Physical Value Chain</p>
        <h1 className="editorial-h1">How {centerTheme.name} Connects Across India&apos;s Economy</h1>
        <p className="editorial-prose" style={{ fontSize: "0.86rem" }}>
          Tap any adjacent node to shift the ladder and extend your trail, or open the anchor folio
          to inspect primary BSE/NSE filings.{" "}
          <button
            type="button"
            className="text-link-btn"
            style={{ fontSize: "0.8rem", minHeight: 22, verticalAlign: "baseline" }}
            onClick={openMethodology}
          >
            <Info size={12} aria-hidden="true" />
            <span>Working-hypothesis graph</span>
          </button>
        </p>
      </header>

      {/* Reversible Horizontal Breadcrumb Trail */}
      <BreadcrumbTrail
        steps={displaySteps}
        activeThemeId={centerTheme.themeId}
        onSelectStep={handleBreadcrumbSelect}
      />

      {/* Vertical Causal Flow Ladder (Zero Spiderweb Clutter) */}
      <CausalLadder
        centerTheme={centerTheme}
        upstreamEdges={upstreamEdges}
        substituteEdges={substituteEdges}
        downstreamEdges={downstreamEdges}
        onNavigateTheme={handleStepToTheme}
        onOpenCenterTheme={() =>
          navigate({ view: "theme", themeId: centerTheme.themeId }, { recordTrail: false })
        }
      />

      {/* The "Aha!" Moment — Unexpected Cross-Sector Economic Relationship */}
      {activeSpotlight && (
        <section
          aria-labelledby="cross-sector-section-heading"
          style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <h2
              id="cross-sector-section-heading"
              className="eyebrow eyebrow--accent"
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <Sparkles size={13} strokeWidth={2} aria-hidden="true" />
              <span>Unexpected Cross-Sector Discovery</span>
            </h2>

            {matchingSpotlights.length > 1 && (
              <div
                role="tablist"
                aria-label="Cross-sector spotlights for this theme"
                style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}
              >
                {matchingSpotlights.map((conn, idx) => {
                  const active = idx === safeSpotlightIdx;
                  return (
                    <button
                      key={conn.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSpotlightIndex(idx)}
                      style={{
                        padding: "3px 10px",
                        borderRadius: "var(--radius-pill)",
                        fontSize: "0.75rem",
                        fontWeight: active ? 600 : 500,
                        backgroundColor: active ? "var(--accent-wash)" : "var(--surface-card)",
                        border: active
                          ? "1px solid var(--accent-border)"
                          : "1px solid var(--border-subtle)",
                        color: active ? "var(--accent-primary)" : "var(--ink-muted)",
                      }}
                    >
                      {conn.companyName}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <CrossSectorSpotlight
            connection={activeSpotlight}
            quote={getQuote(activeSpotlight.nseSymbol, activeSpotlight.isin)}
            onOpenTheme={(targetId, viaSymbol) =>
              navigate(
                {
                  view: "theme",
                  themeId: targetId,
                  expandSymbol: viaSymbol,
                  fromThemeId: centerTheme.themeId,
                },
                { recordTrail: true, viaSymbol }
              )
            }
            onOpenCompany={(symbol) =>
              navigate(
                { view: "company", symbol, fromThemeId: centerTheme.themeId },
                { recordTrail: false }
              )
            }
          />
        </section>
      )}

      {/* Businesses Bridging Connected Nodes */}
      {bridgingCompanies.length > 0 && (
        <section
          aria-labelledby="bridging-businesses-heading"
          style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 2 }}
        >
          <div>
            <h2 id="bridging-businesses-heading" className="eyebrow">
              NSE 500 Businesses Spanning This Corridor
            </h2>
            <p
              style={{
                margin: "3px 0 0",
                fontSize: "0.8rem",
                color: "var(--ink-muted)",
              }}
            >
              Tap a theme pill to inspect its contextual role, or open the company&apos;s Full Business Map.
            </p>
          </div>

          <div className="roster-sheet">
            {bridgingCompanies.map((item, idx) => {
              const quote = getQuote(item.nseSymbol);
              const deltaClass =
                quote?.dayChangePct == null
                  ? "quote-delta--flat"
                  : quote.dayChangePct > 0
                    ? "quote-delta--positive"
                    : quote.dayChangePct < 0
                      ? "quote-delta--negative"
                      : "quote-delta--flat";

              return (
                <div
                  key={item.nseSymbol}
                  style={{
                    padding: "13px 15px",
                    borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                    display: "flex",
                    flexDirection: "column",
                    gap: 9,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          { view: "company", symbol: item.nseSymbol, fromThemeId: centerTheme.themeId },
                          { recordTrail: false }
                        )
                      }
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        textAlign: "left",
                        minWidth: 0,
                        flex: 1,
                      }}
                    >
                      <span className="monogram-badge">
                        {getCompanyMonogram(item.companyName, item.nseSymbol)}
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: "0.93rem",
                            fontWeight: 600,
                            color: "var(--ink-primary)",
                            lineHeight: 1.25,
                          }}
                        >
                          {item.companyName}
                        </div>
                        <div
                          style={{
                            fontSize: "0.75rem",
                            color: "var(--ink-muted)",
                            marginTop: 2,
                          }}
                        >
                          {item.nseSymbol} · {item.legacyNseIndustry}
                        </div>
                      </div>
                    </button>

                    {quote && (
                      <div className="quote-meta">
                        <span className="quote-price">{formatInrPrice(quote.closeInr)}</span>
                        <span className={`quote-delta ${deltaClass}`}>
                          {formatDayDelta(quote.dayChangePct)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {item.sharedThemes.map((t) => (
                      <button
                        key={`${item.nseSymbol}-${t.themeId}`}
                        type="button"
                        className={`pastel-pill pastel-${t.pastelFamilyId}`}
                        onClick={() =>
                          navigate(
                            {
                              view: "theme",
                              themeId: t.themeId,
                              expandSymbol: item.nseSymbol,
                              fromThemeId: centerTheme.themeId,
                            },
                            { recordTrail: true, viaSymbol: item.nseSymbol }
                          )
                        }
                        style={{ minHeight: 28, fontSize: "0.74rem" }}
                      >
                        <span>{t.name.split("&")[0].trim()}</span>
                        <ArrowRight size={11} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
