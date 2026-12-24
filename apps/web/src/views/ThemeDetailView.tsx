import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  Compass,
} from "lucide-react";
import {
  ACTIVE_MATURITY_ORDER,
  COMMERCIAL_MATURITY_META,
  VALUE_CHAIN_EDGE_META,
  type ThemeDetailViewProps,
} from "../data/types";
import {
  formatMonthYear,
  groupActiveMembersByMaturity,
  useLattice,
} from "../data/store";
import { CompanyRowDrawer } from "../components/CompanyRowDrawer";

const ZONE_HEADINGS = {
  upstream: "Upstream & inputs",
  substitute: "Alternatives & shifts",
  downstream: "Downstream & demand",
} as const;

/**
 * Phase 4 — Company-First Theme Reading Spread.
 * - Compact header (~110px) with quiet back link, Newsreader title, 1 crisp sentence,
 *   and seamless multiply hand-drawn technical ink sketch — companies start immediately above the fold.
 * - Desktop (>=960px): ~720px Company Roster + quiet borderless 248px Related Themes right margin.
 * - Strict 3-level progressive disclosure with plain-English stage headings.
 */
export function ThemeDetailView({
  themeId,
  initialExpandedSymbol,
  fromThemeId,
}: ThemeDetailViewProps) {
  const {
    atlas,
    navigate,
    goBack,
    getTheme,
    getArchetype,
    getQuote,
    toggleBookmarkTheme,
    isThemeBookmarked,
  } = useLattice();

  const theme = getTheme(themeId);
  const fromTheme = fromThemeId ? getTheme(fromThemeId) : undefined;
  const archetype = theme ? getArchetype(theme.archetypeId) : undefined;

  const [sketchFailed, setSketchFailed] = useState(false);
  const [expandedSymbol, setExpandedSymbol] = useState<string | null>(
    initialExpandedSymbol?.toUpperCase() ?? null
  );
  const [showArchived, setShowArchived] = useState<boolean>(false);
  const [expandedArchivedSymbol, setExpandedArchivedSymbol] = useState<string | null>(null);
  const rosterContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSketchFailed(false);
    const target = initialExpandedSymbol?.toUpperCase() ?? null;
    if (!theme) {
      setExpandedSymbol(target);
      setShowArchived(false);
      setExpandedArchivedSymbol(null);
      return;
    }

    const isInArchived =
      target !== null &&
      theme.exitedOrDivested.some((m) => m.nseSymbol.toUpperCase() === target);

    if (isInArchived) {
      setExpandedSymbol(null);
      setShowArchived(true);
      setExpandedArchivedSymbol(target);
    } else {
      setExpandedSymbol(target);
      setShowArchived(false);
      setExpandedArchivedSymbol(
        theme.exitedOrDivested.length === 1 ? theme.exitedOrDivested[0].nseSymbol : null
      );
    }
  }, [themeId, initialExpandedSymbol, theme]);

  useEffect(() => {
    if (!initialExpandedSymbol) return;
    const target = initialExpandedSymbol.toUpperCase();
    const timer = window.setTimeout(() => {
      const el = rosterContainerRef.current?.querySelector(
        `[data-company-symbol="${CSS.escape(target)}"]`
      );
      if (el instanceof HTMLElement) {
        const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView({
          behavior: prefersReduced ? "auto" : "smooth",
          block: "center",
        });
      }
    }, 140);
    return () => window.clearTimeout(timer);
  }, [themeId, initialExpandedSymbol]);

  const groupedByMaturity = useMemo(
    () => groupActiveMembersByMaturity(theme?.activeMembers ?? []),
    [theme]
  );

  const relatedByZone = useMemo(() => {
    if (!theme || !atlas) return { upstream: [], substitute: [], downstream: [] };
    const allResolved = theme.valueChainEdges
      .map((edge) => ({
        edge,
        targetTheme: getTheme(edge.targetThemeId),
        meta: VALUE_CHAIN_EDGE_META[edge.edgeType],
      }))
      .filter(
        (item): item is {
          edge: typeof item.edge;
          targetTheme: NonNullable<typeof item.targetTheme>;
          meta: typeof item.meta;
        } => Boolean(item.targetTheme)
      );

    const populated = allResolved.filter((item) => item.targetTheme.activeMembers.length > 0);
    const chosen = populated.length > 0 ? populated : allResolved;

    const grouped: Record<"upstream" | "substitute" | "downstream", typeof chosen> = {
      upstream: [],
      substitute: [],
      downstream: [],
    };
    for (const item of chosen) {
      grouped[item.meta.zone].push(item);
    }
    return grouped;
  }, [theme, atlas, getTheme]);

  const hasRelatedThemes =
    relatedByZone.upstream.length > 0 ||
    relatedByZone.substitute.length > 0 ||
    relatedByZone.downstream.length > 0;

  if (!theme) {
    return (
      <section className="editorial-loading-card">
        <Compass size={26} strokeWidth={1.6} color="var(--accent-primary)" aria-hidden="true" />
        <h1 className="editorial-h2">Theme not found</h1>
        <p className="editorial-prose">
          The requested theme could not be found in the current atlas snapshot.
        </p>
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

  const isTransitionWatch =
    theme.archetypeId === "ARCH_ECONOMIC_DISRUPTION" ||
    theme.polarity === "DISRUPTION_HEADWIND";

  const bookmarked = isThemeBookmarked(theme.themeId);

  const arrivalMember = initialExpandedSymbol
    ? [...theme.activeMembers, ...theme.exitedOrDivested].find(
        (m) => m.nseSymbol.toUpperCase() === initialExpandedSymbol.toUpperCase()
      )
    : undefined;

  const archetypeLabel = isTransitionWatch
    ? "Transition Watch"
    : archetype?.name ?? "Theme";

  const countLabel =
    theme.exitedOrDivested.length > 0
      ? `${theme.activeMembers.length} active · ${theme.exitedOrDivested.length} exited`
      : `${theme.activeMembers.length} ${
          theme.activeMembers.length === 1 ? "company" : "companies"
        }`;

  const summaryLine = theme.shortThesis?.trim() || theme.oneLineThesis;

  const handleToggleArchived = () => {
    setShowArchived((prev) => {
      const next = !prev;
      if (next && theme.exitedOrDivested.length === 1) {
        setExpandedArchivedSymbol(theme.exitedOrDivested[0].nseSymbol);
      }
      return next;
    });
  };

  return (
    <div ref={rosterContainerRef} className="theme-spread">
      {/* Main Column (~720px): Compact Header + Immediate Company-First Roster */}
      <div className="theme-spread__main" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Compact Header (~106px total — companies begin immediately above the fold) */}
        <header style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <div style={{ flex: "1 1 auto", minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "0 12px",
                  marginTop: -8,
                  marginBottom: 2,
                }}
              >
                <button
                  type="button"
                  className="btn-ghost"
                  style={{
                    padding: "0 4px 0 0",
                    minHeight: 44,
                    fontSize: "0.84rem",
                    color: "var(--ink-secondary)",
                  }}
                  onClick={() => {
                    if (fromTheme) {
                      navigate({ view: "theme", themeId: fromTheme.themeId }, { recordTrail: false });
                    } else {
                      goBack();
                    }
                  }}
                >
                  <ArrowLeft size={15} strokeWidth={1.9} aria-hidden="true" style={{ flexShrink: 0 }} />
                  <span>
                    {fromTheme ? fromTheme.name.split(",")[0].trim() : "Atlas"}
                  </span>
                </button>

                <span
                  className="tabular-nums"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: "0.8125rem",
                    color: "var(--ink-muted)",
                  }}
                >
                  <span
                    style={{
                      fontWeight: 500,
                      color: `var(--pastel-${theme.pastelFamilyId}-ink)`,
                    }}
                  >
                    {archetypeLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{countLabel}</span>
                </span>

                <button
                  type="button"
                  className="icon-action-btn"
                  aria-pressed={bookmarked}
                  onClick={() => toggleBookmarkTheme(theme.themeId)}
                  aria-label={bookmarked ? "Remove theme bookmark" : "Bookmark theme to Trails"}
                  title={bookmarked ? "Saved in Trails" : "Bookmark theme"}
                  style={{
                    color: bookmarked ? "var(--accent-primary)" : "var(--ink-muted)",
                    marginLeft: -4,
                  }}
                >
                  {bookmarked ? (
                    <BookmarkCheck size={17} strokeWidth={1.9} aria-hidden="true" />
                  ) : (
                    <Bookmark size={17} strokeWidth={1.8} aria-hidden="true" />
                  )}
                </button>
              </div>

              <h1 className="editorial-h1">{theme.name}</h1>
              <p className="editorial-prose" style={{ marginTop: 4 }}>
                {summaryLine}
              </p>
            </div>

            {theme.sketchImage && !sketchFailed && (
              <img
                src={theme.sketchImage}
                alt={theme.sketchAlt || ""}
                className="ink-sketch ink-sketch--header"
                onError={() => setSketchFailed(true)}
              />
            )}
          </div>

          {isTransitionWatch && (
            <p
              style={{
                margin: "6px 0 0",
                padding: "8px 12px",
                borderLeft: "2px solid var(--pastel-transition-accent)",
                backgroundColor: "var(--pastel-transition-subtle)",
                borderRadius: "0 var(--radius-xs) var(--radius-xs) 0",
                fontSize: "0.84rem",
                lineHeight: 1.48,
                color: "var(--pastel-transition-ink)",
              }}
            >
              Each entry pairs filing-disclosed transition exposure with the company&apos;s
              reported pivot steps — descriptive research only.
            </p>
          )}

          {fromTheme && arrivalMember && (
            <p
              style={{
                margin: "4px 0 0",
                fontSize: "0.84rem",
                lineHeight: 1.45,
                color: "var(--accent-primary)",
              }}
            >
              Opened from {fromTheme.name} via <strong>{arrivalMember.companyName}</strong>.
            </p>
          )}
        </header>

        {/* Active Company Roster — Grouped by Plain-English Operating Stage */}
        <section
          aria-label={`${theme.name} companies`}
          className="roster-sheet"
        >
          {ACTIVE_MATURITY_ORDER.map((maturityKey) => {
            const groupMembers = groupedByMaturity[maturityKey];
            if (!groupMembers || groupMembers.length === 0) return null;
            const meta = COMMERCIAL_MATURITY_META[maturityKey];

            return (
              <div key={maturityKey}>
                <div
                  style={{
                    padding: "9px 16px",
                    backgroundColor: "var(--surface-canvas)",
                    borderBottom: "1px solid var(--border-subtle)",
                    borderTop: "1px solid var(--border-subtle)",
                    marginTop: -1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    fontSize: "0.8125rem",
                    fontWeight: 500,
                    color: "var(--ink-muted)",
                  }}
                >
                  <span>{meta.groupHeading || meta.label}</span>
                  <span className="tabular-nums">{groupMembers.length}</span>
                </div>

                <div>
                  {groupMembers.map((member, idx) => {
                    const isExpanded =
                      expandedSymbol?.toUpperCase() === member.nseSymbol.toUpperCase();
                    return (
                      <div
                        key={member.isin || member.nseSymbol}
                        style={{
                          borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                        }}
                      >
                        <CompanyRowDrawer
                          theme={theme}
                          member={member}
                          quote={getQuote(member.nseSymbol, member.isin)}
                          isExpanded={isExpanded}
                          onToggle={() =>
                            setExpandedSymbol((curr) =>
                              curr?.toUpperCase() === member.nseSymbol.toUpperCase()
                                ? null
                                : member.nseSymbol
                            )
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>

        {/* Collapsible Recently Exited Archival Disclosure */}
        {theme.exitedOrDivested.length > 0 && (
          <section
            aria-label="Recently exited companies"
            style={{
              backgroundColor: "var(--axis-maturity-divested-bg)",
              border: "1px solid var(--axis-maturity-divested-border)",
              borderRadius: "var(--radius-md)",
              overflow: "hidden",
            }}
          >
            <button
              type="button"
              onClick={handleToggleArchived}
              aria-expanded={showArchived}
              style={{
                width: "100%",
                textAlign: "left",
                padding: "12px 16px",
                minHeight: 52,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                color: "var(--axis-maturity-divested-ink)",
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: "0.875rem", fontWeight: 600, lineHeight: 1.35 }}>
                  Recently exited ({theme.exitedOrDivested.length})
                </div>
                <div style={{ fontSize: "0.8125rem", opacity: 0.9, marginTop: 1 }}>
                  {theme.exitedOrDivested
                    .map((ex) =>
                      ex.exitEffectiveDate
                        ? `${ex.companyName} · Exited ${formatMonthYear(ex.exitEffectiveDate)}`
                        : ex.companyName
                    )
                    .join(" · ")}
                </div>
              </div>

              <ChevronDown
                size={16}
                strokeWidth={1.9}
                aria-hidden="true"
                style={{
                  flexShrink: 0,
                  transform: showArchived ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              />
            </button>

            <div className="drawer-collapse" data-open={showArchived ? "true" : "false"}>
              <div className="drawer-collapse__inner">
                <div
                  style={{
                    backgroundColor: "var(--surface-card)",
                    borderTop: "1px solid var(--axis-maturity-divested-border)",
                  }}
                >
                  {theme.exitedOrDivested.map((exitedMember, idx) => {
                    const isExp =
                      expandedArchivedSymbol?.toUpperCase() ===
                      exitedMember.nseSymbol.toUpperCase();
                    return (
                      <div
                        key={exitedMember.isin || exitedMember.nseSymbol}
                        style={{
                          borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                        }}
                      >
                        <CompanyRowDrawer
                          theme={theme}
                          member={exitedMember}
                          quote={getQuote(exitedMember.nseSymbol, exitedMember.isin)}
                          isExpanded={isExp}
                          onToggle={() =>
                            setExpandedArchivedSymbol((curr) =>
                              curr?.toUpperCase() === exitedMember.nseSymbol.toUpperCase()
                                ? null
                                : exitedMember.nseSymbol
                            )
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Quiet Borderless Right Margin on Desktop (>=960px) / Clean In-Flow Section on Mobile */}
      {hasRelatedThemes && (
        <aside className="theme-spread__margin" aria-labelledby="related-themes-heading">
          <h2
            id="related-themes-heading"
            style={{
              margin: "0 0 12px",
              fontSize: "0.84rem",
              fontWeight: 600,
              color: "var(--ink-secondary)",
            }}
          >
            Related themes
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {(["upstream", "substitute", "downstream"] as const).map((zoneKey) => {
              const items = relatedByZone[zoneKey];
              if (items.length === 0) return null;

              return (
                <div key={zoneKey} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <div className="editorial-meta" style={{ fontWeight: 500, marginBottom: 2 }}>
                    {ZONE_HEADINGS[zoneKey]}
                  </div>

                  {items.map(({ edge, targetTheme }, idx) => (
                    <button
                      key={`${edge.edgeType}_${edge.targetThemeId}`}
                      type="button"
                      onClick={() =>
                        navigate(
                          {
                            view: "theme",
                            themeId: targetTheme.themeId,
                            fromThemeId: theme.themeId,
                          },
                          { viaEdgeVerb: edge.relationshipVerb }
                        )
                      }
                      style={{
                        width: "100%",
                        textAlign: "left",
                        padding: "9px 0",
                        minHeight: 44,
                        borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                      }}
                    >
                      <span
                        style={{
                          fontSize: "0.906rem",
                          fontWeight: 500,
                          color: "var(--ink-primary)",
                          lineHeight: 1.32,
                        }}
                      >
                        {targetTheme.name}
                      </span>
                      <span
                        className="editorial-meta"
                        style={{ lineHeight: 1.4 }}
                      >
                        {edge.relationshipVerb.replace(/^[a-z]/, (c) => c.toUpperCase())}
                      </span>
                    </button>
                  ))}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="text-link-btn"
            style={{ marginTop: 10, fontSize: "0.84rem" }}
            onClick={() =>
              navigate({ view: "value-chain", themeId: theme.themeId }, { recordTrail: false })
            }
          >
            <span>Explore supply chain</span>
            <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
          </button>
        </aside>
      )}
    </div>
  );
}
