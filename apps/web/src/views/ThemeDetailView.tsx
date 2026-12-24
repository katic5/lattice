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
  THEME_KIND_META,
  VALUE_CHAIN_EDGE_META,
  type ThemeDetailViewProps,
} from "../data/types";
import {
  formatMonthYear,
  getFallbackSketchForFamily,
  groupActiveMembersByMaturity,
  useLattice,
} from "../data/store";
import { CompanyRowDrawer } from "../components/CompanyRowDrawer";

const ZONE_HEADINGS = {
  upstream: "Upstream & inputs",
  substitute: "Alternatives & shifts",
  downstream: "Downstream & demand",
} as const;

function formatMarginCaption(
  relationshipVerb: string | undefined,
  fallbackThesis: string
): string {
  const verb = (relationshipVerb || "").trim();
  if (
    !verb ||
    /^(connects operationally with|depends on|related to|shares ecosystem with|operates alongside)\b/i.test(
      verb
    )
  ) {
    return fallbackThesis;
  }
  return verb.replace(/^[a-z]/, (c) => c.toUpperCase());
}

/**
 * Phase 5 — Company-First Editorial Theme Spread.
 * Preserves the beloved compact desktop Robotics reading layout while supporting:
 * - Larger seamless pen-and-ink sketches (92px mobile / 120px desktop)
 * - Visually distinct context notes for Business / Financial / Macro themes
 * - Navigable subthemes (e.g. Urbanisation's 12 subthemes)
 * - Structured Money-Flow / Worked journeys below the active company list
 * - Borderless sticky Related Themes right margin across all 106 LIVE themes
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
    resolveThemeId,
    getTheme,
    getFamily,
    getSubthemes,
    getJourneyForTheme,
    getArchetype,
    getQuote,
    toggleBookmarkTheme,
    isThemeBookmarked,
  } = useLattice();

  const resolvedId = resolveThemeId(themeId);
  const theme = getTheme(resolvedId);
  const fromTheme = fromThemeId ? getTheme(resolveThemeId(fromThemeId)) : undefined;
  const parentTheme = theme?.parentThemeId ? getTheme(theme.parentThemeId) : undefined;
  const family = theme?.familyId ? getFamily(theme.familyId) : undefined;
  const archetype = theme ? getArchetype(theme.archetypeId) : undefined;
  const subthemes = useMemo(() => (theme ? getSubthemes(theme.themeId) : []), [theme, getSubthemes]);
  const journey = useMemo(
    () => (theme ? getJourneyForTheme(theme.themeId) : undefined),
    [theme, getJourneyForTheme]
  );

  const fallbackSketch = getFallbackSketchForFamily(theme?.familyId, theme?.themeKind);
  const [sketchSrc, setSketchSrc] = useState<string | null>(
    theme?.sketchImage || fallbackSketch
  );
  const [sketchFailed, setSketchFailed] = useState(false);

  const [expandedSymbol, setExpandedSymbol] = useState<string | null>(
    initialExpandedSymbol?.toUpperCase() ?? null
  );
  const [showArchived, setShowArchived] = useState<boolean>(false);
  const [expandedArchivedSymbol, setExpandedArchivedSymbol] = useState<string | null>(null);
  const rosterContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSketchSrc(theme?.sketchImage || fallbackSketch);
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
  }, [resolvedId, initialExpandedSymbol, theme, fallbackSketch]);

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
  }, [resolvedId, initialExpandedSymbol]);

  const groupedByMaturity = useMemo(
    () => groupActiveMembersByMaturity(theme?.activeMembers ?? []),
    [theme]
  );

  // Combine directional valueChainEdges AND catalogue relatedThemeIds cleanly,
  // excluding subthemes already displayed prominently in "Systems inside <Theme>"
  const { relatedByZone, extraRelatedThemes } = useMemo(() => {
    const empty = {
      relatedByZone: {
        upstream: [] as { edge: { edgeType: string; targetThemeId: string; relationshipVerb: string }; targetTheme: NonNullable<ReturnType<typeof getTheme>> }[],
        substitute: [] as { edge: { edgeType: string; targetThemeId: string; relationshipVerb: string }; targetTheme: NonNullable<ReturnType<typeof getTheme>> }[],
        downstream: [] as { edge: { edgeType: string; targetThemeId: string; relationshipVerb: string }; targetTheme: NonNullable<ReturnType<typeof getTheme>> }[],
      },
      extraRelatedThemes: [] as NonNullable<ReturnType<typeof getTheme>>[],
    };
    if (!theme || !atlas) return empty;

    const subthemeIdSet = new Set(theme.subthemeIds ?? []);
    const seenTargets = new Set<string>([theme.themeId, ...subthemeIdSet]);
    const allEdges = theme.valueChainEdges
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
        } =>
          Boolean(
            item.targetTheme &&
              item.targetTheme.status !== "REJECTED" &&
              !subthemeIdSet.has(item.targetTheme.themeId)
          )
      );

    const populated = allEdges.filter((item) => item.targetTheme.activeMembers.length > 0);
    const chosen = populated.length > 0 ? populated : allEdges;

    for (const item of chosen) {
      if (seenTargets.has(item.targetTheme.themeId)) continue;
      seenTargets.add(item.targetTheme.themeId);
      empty.relatedByZone[item.meta.zone].push({
        edge: item.edge,
        targetTheme: item.targetTheme,
      });
    }

    if (theme.relatedThemeIds) {
      for (const relId of theme.relatedThemeIds) {
        if (seenTargets.has(relId)) continue;
        const target = getTheme(relId);
        if (target && target.status !== "REJECTED" && target.status !== "PENDING") {
          seenTargets.add(target.themeId);
          empty.extraRelatedThemes.push(target);
        }
      }
    }

    return empty;
  }, [theme, atlas, getTheme]);

  // Deduplicated active company count across parent + all subthemes (e.g. Urbanisation = 109)
  const dedupActiveCount = useMemo(() => {
    if (!theme) return 0;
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
  }, [theme, subthemes]);

  const hasRelatedThemes =
    relatedByZone.upstream.length > 0 ||
    relatedByZone.substitute.length > 0 ||
    relatedByZone.downstream.length > 0 ||
    extraRelatedThemes.length > 0 ||
    Boolean(parentTheme) ||
    Boolean(family);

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

  const kindMeta = THEME_KIND_META[theme.themeKind];
  const bookmarked = isThemeBookmarked(theme.themeId);

  const arrivalMember = initialExpandedSymbol
    ? [...theme.activeMembers, ...theme.exitedOrDivested].find(
        (m) => m.nseSymbol.toUpperCase() === initialExpandedSymbol.toUpperCase()
      )
    : undefined;

  const headerTagLabel =
    theme.themeKind !== "BUSINESS_ACTIVITY"
      ? kindMeta.label
      : family?.name || archetype?.name || "Theme";

  const countLabel =
    theme.exitedOrDivested.length > 0
      ? `${dedupActiveCount} active · ${theme.exitedOrDivested.length} exited`
      : subthemes.length > 0 && dedupActiveCount > 0
        ? `${dedupActiveCount} companies · ${subthemes.length} subthemes`
        : subthemes.length > 0
          ? `${subthemes.length} subthemes`
          : `${dedupActiveCount} ${dedupActiveCount === 1 ? "company" : "companies"}`;

  const summaryLine = theme.shortThesis?.trim() || theme.oneLineThesis;
  // Keep header compact on mobile: show question alongside thesis only on multi-subtheme hubs
  const showQuestionLine = Boolean(theme.question && subthemes.length > 0);

  const backTargetTheme = fromTheme ?? parentTheme;

  const handleToggleArchived = () => {
    setShowArchived((prev) => {
      const next = !prev;
      if (next && theme.exitedOrDivested.length === 1) {
        setExpandedArchivedSymbol(theme.exitedOrDivested[0].nseSymbol);
      }
      return next;
    });
  };

  const handleSketchError = () => {
    if (sketchSrc && sketchSrc !== fallbackSketch) {
      setSketchSrc(fallbackSketch);
    } else {
      setSketchFailed(true);
    }
  };

  return (
    <div ref={rosterContainerRef} className="theme-spread">
      {/* Main Column (~720px): Compact Header + Immediate Company-First Roster */}
      <div className="theme-spread__main" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Compact Header (~96-110px — 4 full readable company rows sit above mobile dock!) */}
        <header style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {/* Row 1: Clean Back Link (left) + Bookmark (right) — zero lonely bookmark row! */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              marginTop: -8,
            }}
          >
            <button
              type="button"
              className="btn-ghost"
              style={{
                padding: "0 6px 0 0",
                minHeight: 44,
                fontSize: "0.84rem",
                color: "var(--ink-secondary)",
              }}
              onClick={() => {
                if (backTargetTheme) {
                  navigate(
                    { view: "theme", themeId: backTargetTheme.themeId },
                    { recordTrail: false }
                  );
                } else {
                  goBack();
                }
              }}
            >
              <ArrowLeft size={15} strokeWidth={1.9} aria-hidden="true" style={{ flexShrink: 0 }} />
              <span>
                {backTargetTheme
                  ? backTargetTheme.shortName?.trim() ||
                    backTargetTheme.name.split(",")[0].trim()
                  : "Atlas"}
              </span>
            </button>

            <button
              type="button"
              className="icon-action-btn"
              aria-pressed={bookmarked}
              onClick={() => toggleBookmarkTheme(theme.themeId)}
              aria-label={bookmarked ? "Remove theme bookmark" : "Bookmark theme to Trails"}
              title={bookmarked ? "Saved in Trails" : "Bookmark theme"}
              style={{
                color: bookmarked ? "var(--accent-primary)" : "var(--ink-muted)",
                marginRight: -8,
                flexShrink: 0,
              }}
            >
              {bookmarked ? (
                <BookmarkCheck size={18} strokeWidth={1.9} aria-hidden="true" />
              ) : (
                <Bookmark size={18} strokeWidth={1.8} aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Row 2: Compact Meta + Title + Single Thesis beside Seamless Ink Sketch */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 14,
              marginTop: -4,
            }}
          >
            <div style={{ flex: "1 1 auto", minWidth: 0 }}>
              <div
                className="tabular-nums"
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "4px 8px",
                  fontSize: "0.8125rem",
                  color: "var(--ink-muted)",
                  marginBottom: 4,
                }}
              >
                <span className={kindMeta.badgeClass} style={{ padding: "1px 8px" }}>
                  {kindMeta.label}
                </span>
                {theme.themeKind === "BUSINESS_ACTIVITY" && headerTagLabel !== kindMeta.label && (
                  <span
                    style={{
                      fontWeight: 500,
                      color: `var(--pastel-${theme.pastelFamilyId}-ink)`,
                    }}
                  >
                    {headerTagLabel}
                  </span>
                )}
                <span>{countLabel}</span>
              </div>

              <h1 className="editorial-h1">{theme.name}</h1>

              {showQuestionLine && (
                <p
                  className="font-editorial"
                  style={{
                    margin: "4px 0 0",
                    fontStyle: "italic",
                    fontSize: "0.97rem",
                    lineHeight: 1.38,
                    color: "var(--accent-primary)",
                  }}
                >
                  {theme.question}
                </p>
              )}

              <p className="editorial-prose" style={{ marginTop: 4 }}>
                {summaryLine}
              </p>
            </div>

            {sketchSrc && !sketchFailed && (
              <img
                src={sketchSrc}
                alt={theme.sketchAlt || ""}
                className="ink-sketch ink-sketch--header"
                onError={handleSketchError}
              />
            )}
          </div>

          {/* Macro Scenario Context Note (What Could Change: Transmission + Offset + Failure) */}
          {theme.themeKind === "MACRO_SCENARIO" && theme.macroDetails ? (
            <div
              style={{
                marginTop: 6,
                padding: "10px 13px",
                borderLeft: "2.5px solid var(--pastel-transition-accent)",
                backgroundColor: "var(--pastel-transition-subtle)",
                borderRadius: "0 var(--radius-xs) var(--radius-xs) 0",
                fontSize: "0.84rem",
                lineHeight: 1.5,
                color: "var(--pastel-transition-ink)",
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              <div>
                <strong>How it transmits:</strong> {theme.macroDetails.transmissionPath}
              </div>
              <div>
                <strong>Offset &amp; limit:</strong> {theme.macroDetails.counterforce}{" "}
                <span style={{ opacity: 0.9 }}>({theme.macroDetails.failureCondition})</span>
              </div>
            </div>
          ) : isTransitionWatch ? (
            <p
              style={{
                margin: "6px 0 0",
                padding: "8px 12px",
                borderLeft: "2.5px solid var(--pastel-transition-accent)",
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
          ) : null}

          {/* Financial Characteristic Context Note (How Cash Moves: Rule + Sector Exclusions) */}
          {theme.themeKind === "FINANCIAL_CHARACTERISTIC" && theme.financialRule && (
            <div
              style={{
                marginTop: 6,
                padding: "10px 13px",
                borderLeft: "2.5px solid var(--kind-financial-accent)",
                backgroundColor: "var(--kind-financial-bg)",
                borderRadius: "0 var(--radius-xs) var(--radius-xs) 0",
                fontSize: "0.84rem",
                lineHeight: 1.5,
                color: "var(--kind-financial-ink)",
              }}
            >
              <strong>How this is measured:</strong> {theme.financialRule.formula}
              {theme.financialRule.windowYears
                ? ` (${theme.financialRule.windowYears}-year multi-period check).`
                : "."}{" "}
              {theme.financialRule.falsePositiveGuard}
            </div>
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

        {/* Navigable Subthemes (e.g. Urbanisation's 12 Subthemes) */}
        {subthemes.length > 0 && (
          <section aria-labelledby="subthemes-heading" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
              <h2 id="subthemes-heading" className="editorial-h2" style={{ fontSize: "1.125rem" }}>
                Systems inside {theme.shortName || theme.name}
              </h2>
              <span className="editorial-meta tabular-nums">{subthemes.length} subthemes</span>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 220px), 1fr))",
                gap: 10,
              }}
            >
              {subthemes.map((sub) => (
                <button
                  key={sub.themeId}
                  type="button"
                  className="folio-card folio-card--interactive"
                  style={{
                    textAlign: "left",
                    padding: "11px 13px",
                    minHeight: 56,
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                  }}
                  onClick={() =>
                    navigate({
                      view: "theme",
                      themeId: sub.themeId,
                      fromThemeId: theme.themeId,
                    })
                  }
                >
                  <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
                    <span style={{ fontSize: "0.9375rem", fontWeight: 600, color: "var(--ink-primary)" }}>
                      {sub.name}
                    </span>
                    <span className="editorial-meta tabular-nums" style={{ flexShrink: 0 }}>
                      {sub.activeMembers.length}
                    </span>
                  </div>
                  <span className="editorial-meta" style={{ lineHeight: 1.4 }}>
                    {sub.question || sub.shortThesis || sub.oneLineThesis}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Active Company Roster — Grouped by Plain-English Operating Stage */}
        {theme.activeMembers.length > 0 && (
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
        )}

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

        {/* Structured Money-Flow / Worked Narrative Journey (Below Companies So Roster Stays First) */}
        {journey && journey.steps.length > 0 && (
          <section
            aria-labelledby="money-flow-heading"
            style={{
              marginTop: 6,
              paddingTop: 18,
              borderTop: "1px solid var(--border-subtle)",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div>
              <h2 id="money-flow-heading" className="editorial-h2">
                {journey.title}
              </h2>
              <p className="editorial-prose" style={{ marginTop: 4 }}>
                {journey.summary}
              </p>
              {journey.caveat && (
                <p className="editorial-meta" style={{ marginTop: 4 }}>
                  {journey.caveat}
                </p>
              )}
            </div>

            <ol className="journey-steps">
              {journey.steps.map((step) => {
                const linkedTheme = step.linkedThemeId ? getTheme(step.linkedThemeId) : undefined;
                return (
                  <li key={`${journey.journeyId}_${step.stepNumber}`} className="journey-step-card">
                    <div
                      style={{
                        display: "flex",
                        alignItems: "baseline",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 8,
                      }}
                    >
                      <span style={{ fontSize: "0.9375rem", fontWeight: 600, color: "var(--ink-primary)" }}>
                        {step.stepNumber}. {step.stage}
                      </span>
                      {step.isOptionalOrParallel && (
                        <span className="editorial-meta">Optional / parallel</span>
                      )}
                    </div>

                    {step.description && (
                      <p className="editorial-prose" style={{ fontSize: "0.875rem" }}>
                        {step.description}
                      </p>
                    )}

                    {(step.payer || step.recipient || step.feeUnit) && (
                      <div className="editorial-meta" style={{ color: "var(--ink-secondary)" }}>
                        {step.payer && step.recipient && (
                          <span>
                            {step.payer} → {step.recipient}
                          </span>
                        )}
                        {step.feeUnit && (
                          <span>
                            {step.payer && step.recipient ? " · " : ""}
                            Fee: {step.feeUnit}
                          </span>
                        )}
                      </div>
                    )}

                    {step.risk && (
                      <div className="editorial-meta">
                        <strong style={{ fontWeight: 500, color: "var(--ink-secondary)" }}>
                          Key risk:
                        </strong>{" "}
                        {step.risk}
                      </div>
                    )}

                    {linkedTheme && linkedTheme.themeId !== theme.themeId && (
                      <div style={{ marginTop: 2 }}>
                        <button
                          type="button"
                          className="text-link-btn text-link-btn--compact"
                          style={{ fontSize: "0.84rem" }}
                          onClick={() =>
                            navigate({
                              view: "theme",
                              themeId: linkedTheme.themeId,
                              fromThemeId: theme.themeId,
                            })
                          }
                        >
                          <span>Explore {linkedTheme.name}</span>
                          <ArrowRight size={14} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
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
            {parentTheme && (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div className="editorial-meta" style={{ fontWeight: 500 }}>
                  Part of
                </div>
                <button
                  type="button"
                  onClick={() =>
                    navigate({
                      view: "theme",
                      themeId: parentTheme.themeId,
                      fromThemeId: theme.themeId,
                    })
                  }
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "8px 0",
                    minHeight: 44,
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                  }}
                >
                  <span style={{ fontSize: "0.906rem", fontWeight: 500, color: "var(--accent-primary)" }}>
                    {parentTheme.name}
                  </span>
                  <span className="editorial-meta" style={{ lineHeight: 1.4 }}>
                    {parentTheme.shortThesis || parentTheme.oneLineThesis}
                  </span>
                </button>
              </div>
            )}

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
                        {formatMarginCaption(
                          edge.relationshipVerb,
                          targetTheme.shortThesis || targetTheme.oneLineThesis
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              );
            })}

            {extraRelatedThemes.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div className="editorial-meta" style={{ fontWeight: 500, marginBottom: 2 }}>
                  Connected themes
                </div>
                {extraRelatedThemes.slice(0, 6).map((targetTheme, idx) => (
                  <button
                    key={targetTheme.themeId}
                    type="button"
                    onClick={() =>
                      navigate({
                        view: "theme",
                        themeId: targetTheme.themeId,
                        fromThemeId: theme.themeId,
                      })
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
                    <span className="editorial-meta" style={{ lineHeight: 1.4 }}>
                      {targetTheme.shortThesis || targetTheme.oneLineThesis}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 2 }}>
            {family && (
              <button
                type="button"
                className="text-link-btn"
                style={{ fontSize: "0.84rem" }}
                onClick={() =>
                  navigate(
                    { view: "directory", familyId: family.familyId },
                    { recordTrail: false }
                  )
                }
              >
                <span>More in {family.name}</span>
                <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              className="text-link-btn"
              style={{ fontSize: "0.84rem" }}
              onClick={() =>
                navigate({ view: "value-chain", themeId: theme.themeId }, { recordTrail: false })
              }
            >
              <span>Explore supply chain</span>
              <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
