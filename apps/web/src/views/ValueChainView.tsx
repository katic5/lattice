import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Bookmark, Check } from "lucide-react";
import {
  VALUE_CHAIN_EDGE_META,
  type CrossSectorConnection,
  type ThemeCard,
  type TrailStep,
  type ValueChainEdge,
  type ValueChainEdgeType,
  type ValueChainViewProps,
} from "../data/types";
import { useLattice } from "../data/store";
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

function shortThemeTitle(name: string): string {
  const trimmed = name.trim();
  if (trimmed.length <= 30) return trimmed;
  const primary = trimmed.split(/\s*[–—:]\s*/)[0]?.trim();
  return primary && primary.length >= 6 ? primary : trimmed;
}

export function ValueChainView({ themeId }: ValueChainViewProps) {
  const {
    atlas,
    trail,
    getTheme,
    getCompany,
    getQuote,
    getCompanyMemberships,
    getJourneyForTheme,
    navigate,
    rewindTrailTo,
    saveCurrentTrail,
  } = useLattice();

  const [savedFeedback, setSavedFeedback] = useState(false);
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  useEffect(() => {
    setSpotlightIndex(0);
  }, [themeId]);

  const centerTheme = getTheme(themeId) ?? atlas?.themes[0];
  const journey = centerTheme ? getJourneyForTheme(centerTheme.themeId) : undefined;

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

  // Resolve outgoing + related + incoming causal links cleanly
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

    for (const edge of centerTheme.valueChainEdges) {
      if (seenTargets.has(edge.targetThemeId)) continue;
      const targetTheme = getTheme(edge.targetThemeId);
      if (!targetTheme || targetTheme.status === "REJECTED" || targetTheme.status === "PENDING") {
        continue;
      }
      seenTargets.add(targetTheme.themeId);
      collected.push({ edge, targetTheme });
    }

    for (const other of atlas.themes) {
      if (seenTargets.has(other.themeId)) continue;
      if (other.status === "REJECTED" || other.status === "PENDING") continue;
      const incoming = other.valueChainEdges.find((e) => e.targetThemeId === centerTheme.themeId);
      if (!incoming) continue;
      seenTargets.add(other.themeId);
      collected.push({
        edge: {
          targetThemeId: other.themeId,
          edgeType: invertEdgeType(incoming.edgeType),
          strengthTier: incoming.strengthTier,
          relationshipVerb: incoming.relationshipVerb,
        },
        targetTheme: other,
      });
    }

    // Backfill from relatedThemeIds if a newly added catalogue theme has no explicit edge rows yet
    for (const relId of centerTheme.relatedThemeIds ?? []) {
      if (seenTargets.has(relId)) continue;
      const targetTheme = getTheme(relId);
      if (!targetTheme || targetTheme.status === "REJECTED" || targetTheme.status === "PENDING") {
        continue;
      }
      seenTargets.add(targetTheme.themeId);
      collected.push({
        edge: {
          targetThemeId: targetTheme.themeId,
          edgeType: "SHARED_CAPABILITY_BRIDGE",
          relationshipVerb: targetTheme.shortThesis || targetTheme.oneLineThesis,
        },
        targetTheme,
      });
    }

    collected.sort((a, b) => {
      const aPop = a.targetTheme.activeMembers.length > 0 ? 1 : 0;
      const bPop = b.targetTheme.activeMembers.length > 0 ? 1 : 0;
      if (aPop !== bPop) return bPop - aPop;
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

  // Resolve curated Across-Industries connections (or synthesize from multi-theme companies)
  const matchingSpotlights: readonly CrossSectorConnection[] = useMemo(() => {
    if (!atlas || !centerTheme) return [];

    const explicit = atlas.crossSectorConnections.filter(
      (c) =>
        c.originThemeId === centerTheme.themeId ||
        c.targetThemeIds.includes(centerTheme.themeId)
    );

    if (explicit.length > 0) {
      return [...explicit].sort((a, b) => {
        const aOrigin = a.originThemeId === centerTheme.themeId ? 0 : 1;
        const bOrigin = b.originThemeId === centerTheme.themeId ? 0 : 1;
        return aOrigin - bOrigin;
      });
    }

    const candidateSymbols = new Set<string>();
    for (const m of centerTheme.activeMembers) candidateSymbols.add(m.nseSymbol);
    for (const tid of connectedThemeIds) {
      const adj = getTheme(tid);
      if (!adj) continue;
      for (const m of adj.activeMembers.slice(0, 4)) candidateSymbols.add(m.nseSymbol);
    }

    const synthesized: CrossSectorConnection[] = [];
    for (const sym of candidateSymbols) {
      const company = getCompany(sym);
      const { active } = getCompanyMemberships(sym);
      if (!company || active.length < 2) continue;

      const distinctFamilies = new Set(active.map((a) => a.theme.familyId || a.theme.archetypeId));
      if (distinctFamilies.size < 2) continue;

      const primaryEntry =
        active.find((a) => a.theme.themeId === centerTheme.themeId) ?? active[0];
      const others = active.filter((a) => a.theme.themeId !== primaryEntry.theme.themeId);
      if (others.length === 0) continue;

      synthesized.push({
        id: `synth_${centerTheme.themeId}_${sym}`,
        isin: company.isin,
        nseSymbol: company.nseSymbol,
        companyName: company.companyName,
        legacyNseIndustry: company.legacyNseIndustry,
        eyebrow: "Across industries",
        bridgeNote: primaryEntry.member.contextualThesis || primaryEntry.member.contextThesis,
        originThemeId: centerTheme.themeId,
        targetThemeIds: active.slice(0, 2).map((a) => a.theme.themeId),
        citation: primaryEntry.member.citations[0] ?? null,
        axisSummary: active.slice(0, 2).map((a) => ({
          themeId: a.theme.themeId,
          themeName: a.theme.name,
          classification: a.member.classification,
        })),
      });

      if (synthesized.length >= 2) break;
    }

    return synthesized;
  }, [atlas, centerTheme, connectedThemeIds, getCompany, getCompanyMemberships, getTheme]);

  if (!atlas || !centerTheme) {
    return (
      <div className="reading-column">
        <section className="editorial-loading-card">
          <h1 className="editorial-h2">Theme not found</h1>
          <button
            type="button"
            className="btn-primary"
            onClick={() => navigate({ view: "home", archetypeFilter: "ALL" }, { recordTrail: false })}
          >
            Back to Atlas
          </button>
        </section>
      </div>
    );
  }

  const safeIdx =
    matchingSpotlights.length > 0 ? spotlightIndex % matchingSpotlights.length : 0;
  const activeSpotlight = matchingSpotlights[safeIdx] ?? null;

  const handleSaveTrail = () => {
    const saved = saveCurrentTrail();
    if (saved) {
      setSavedFeedback(true);
      window.setTimeout(() => setSavedFeedback(false), 2400);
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
    <div className="reading-column" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Minimal Top Bar */}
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
          className="btn-ghost"
          onClick={() =>
            navigate({ view: "theme", themeId: centerTheme.themeId }, { recordTrail: false })
          }
          style={{ paddingInline: "2px 10px" }}
        >
          <ArrowLeft size={16} strokeWidth={1.9} aria-hidden="true" />
          <span>{shortThemeTitle(centerTheme.name)}</span>
        </button>

        <button
          type="button"
          className="btn-ghost"
          onClick={handleSaveTrail}
          style={{
            color: savedFeedback ? "var(--accent-primary)" : "var(--ink-secondary)",
          }}
        >
          {savedFeedback ? (
            <Check size={16} strokeWidth={2} aria-hidden="true" />
          ) : (
            <Bookmark size={16} strokeWidth={1.8} aria-hidden="true" />
          )}
          <span>{savedFeedback ? "Trail saved" : "Save trail"}</span>
        </button>
      </div>

      {/* Quiet Breadcrumb Strip (Shown only once user has hopped >= 2 stops) */}
      {displaySteps.length > 1 && (
        <BreadcrumbTrail
          steps={displaySteps}
          activeThemeId={centerTheme.themeId}
          onSelectStep={handleBreadcrumbSelect}
        />
      )}

      {/* Scannable Causal Reading List (+ Urbanisation Subthemes / Macro Shift Details) */}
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

      {/* Structured Money-Flow / Urbanisation Walkthrough Journey */}
      {journey && journey.steps.length > 0 && (
        <section
          aria-labelledby="journey-heading"
          style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}
        >
          <div>
            <h2 id="journey-heading" className="eyebrow">
              Step-by-step walkthrough · {journey.title}
            </h2>
            <p className="editorial-prose" style={{ marginTop: 4 }}>
              {journey.summary}
            </p>
          </div>

          <ol className="journey-steps">
            {journey.steps.map((step) => {
              const linked = step.linkedThemeId ? getTheme(step.linkedThemeId) : undefined;
              return (
                <li key={`${journey.journeyId}-${step.stepNumber}`} className="journey-step-card">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      justifyContent: "space-between",
                      gap: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <h3 className="editorial-h3" style={{ fontWeight: 600 }}>
                      {step.stepNumber}. {step.stage}
                    </h3>
                    {step.isOptionalOrParallel && (
                      <span className="universe-pill" style={{ fontSize: "0.75rem" }}>
                        Optional / parallel
                      </span>
                    )}
                  </div>

                  {step.description && (
                    <p className="editorial-prose" style={{ fontSize: "0.9rem" }}>
                      {step.description}
                    </p>
                  )}

                  {(step.payer || step.recipient || step.feeUnit) && (
                    <p className="editorial-meta">
                      {step.payer && step.recipient ? `${step.payer} → ${step.recipient}` : ""}
                      {step.feeUnit ? `${step.payer ? " · " : ""}Fee: ${step.feeUnit}` : ""}
                      {step.timing ? ` · ${step.timing}` : ""}
                    </p>
                  )}

                  {step.risk && (
                    <p className="editorial-meta">
                      <strong style={{ color: "var(--ink-secondary)" }}>Risk:</strong> {step.risk}
                    </p>
                  )}

                  {linked && (
                    <div>
                      <button
                        type="button"
                        className="text-link-btn text-link-btn--compact"
                        style={{ fontSize: "0.84rem" }}
                        onClick={() =>
                          navigate({ view: "theme", themeId: linked.themeId }, { recordTrail: true })
                        }
                      >
                        <span>
                          Open {linked.name}
                          {linked.activeMembers.length > 0
                            ? ` (${linked.activeMembers.length})`
                            : ""}
                        </span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          {journey.caveat && <p className="editorial-meta">{journey.caveat}</p>}
        </section>
      )}

      {/* Across Industries Spotlight */}
      {activeSpotlight && (
        <section
          aria-labelledby="across-industries-heading"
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
            <h2 id="across-industries-heading" className="eyebrow">
              Across industries
            </h2>

            {matchingSpotlights.length > 1 && (
              <div
                role="tablist"
                aria-label="Companies bridging industries"
                className="filter-wrap-row"
              >
                {matchingSpotlights.map((conn, idx) => {
                  const active = idx === safeIdx;
                  return (
                    <button
                      key={conn.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSpotlightIndex(idx)}
                      style={{
                        minHeight: 38,
                        padding: "4px 12px",
                        borderRadius: "var(--radius-pill)",
                        fontSize: "0.8125rem",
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
    </div>
  );
}
