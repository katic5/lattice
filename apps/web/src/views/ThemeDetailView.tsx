import { useEffect, useMemo, useRef, useState } from "react";
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  Compass,
  GitBranch,
  Info,
  Scale,
} from "lucide-react";
import {
  ACTIVE_MATURITY_ORDER,
  CAP_TIER_LABELS,
  COMMERCIAL_MATURITY_META,
  VALUE_CHAIN_EDGE_META,
  type CommercialMaturity,
  type ThemeDetailViewProps,
} from "../data/types";
import {
  formatShortDate,
  getMaturitySummaryCounts,
  groupActiveMembersByMaturity,
  useLattice,
} from "../data/store";
import { CompanyRowDrawer } from "../components/CompanyRowDrawer";

const MATURITY_BAND_LABELS: Readonly<Record<CommercialMaturity, string>> = {
  AT_SCALE: "Operating at Scale",
  SCALING_ORDER_BOOK: "Scaling / Order Book",
  PILOT_MOU_RD: "Pilot / MoU / R&D",
  DIVESTED_WINDING_DOWN: "Divested / Winding Down",
};

/**
 * Screen 3 + Screen 4 — Expanded Editorial Theme View.
 * - Pattern 2 Inset Daylight Plate (ZERO overlaid text, ZERO dark scrim)
 * - Calm Warm Stone-Amber Transition Watch context banner for Archetype #13
 * - Variable active roster grouped transparently by Commercial Maturity
 * - Smooth expandable CompanyRowDrawer with 3-axis pills & max-2 primary filings
 * - Collapsible Warm Archival Ash section for Recently Divested / Exited entities
 * - In-flow Follow the Value Chain continuation strip
 */
export function ThemeDetailView({
  themeId,
  initialExpandedSymbol,
  fromThemeId,
}: ThemeDetailViewProps) {
  const {
    atlas,
    capTier,
    setCapTier,
    navigate,
    goBack,
    getTheme,
    getArchetype,
    getQuote,
    matchesCapTier,
    toggleBookmarkTheme,
    isThemeBookmarked,
    openMethodology,
  } = useLattice();

  const theme = getTheme(themeId);
  const fromTheme = fromThemeId ? getTheme(fromThemeId) : undefined;
  const archetype = theme ? getArchetype(theme.archetypeId) : undefined;

  const [imgFailed, setImgFailed] = useState(false);
  const [expandedSymbol, setExpandedSymbol] = useState<string | null>(
    initialExpandedSymbol?.toUpperCase() ?? null
  );
  const [showArchived, setShowArchived] = useState<boolean>(false);
  const [expandedArchivedSymbol, setExpandedArchivedSymbol] = useState<string | null>(null);
  const rosterContainerRef = useRef<HTMLDivElement>(null);

  // Sync expansion state cleanly whenever themeId or deep-linked symbol changes
  useEffect(() => {
    setImgFailed(false);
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

  // Gently bring a bridge-linked pre-expanded company into view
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

  const filteredActiveMembers = useMemo(() => {
    if (!theme) return [];
    return theme.activeMembers.filter((m) => matchesCapTier(m));
  }, [theme, matchesCapTier]);

  const groupedByMaturity = useMemo(
    () => groupActiveMembersByMaturity(filteredActiveMembers),
    [filteredActiveMembers]
  );

  const maturitySummary = useMemo(
    () => getMaturitySummaryCounts(filteredActiveMembers),
    [filteredActiveMembers]
  );

  const resolvedEdges = useMemo(() => {
    if (!theme || !atlas) return [];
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
    return populated.length > 0 ? populated : allResolved;
  }, [theme, atlas, getTheme]);

  if (!theme) {
    return (
      <section className="editorial-loading-card">
        <Compass size={26} strokeWidth={1.6} color="var(--accent-primary)" aria-hidden="true" />
        <h1 className="editorial-h2">Theme folio not found</h1>
        <p className="editorial-prose">
          The requested theme identifier (<code>{themeId}</code>) is not present in the active
          NSE 500 atlas snapshot.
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

  const maturitySummaryParts: string[] = [];
  if (maturitySummary.atScale > 0) maturitySummaryParts.push(`${maturitySummary.atScale} At Scale`);
  if (maturitySummary.scaling > 0) maturitySummaryParts.push(`${maturitySummary.scaling} Scaling`);
  if (maturitySummary.pilot > 0) maturitySummaryParts.push(`${maturitySummary.pilot} Pilot`);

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
    <div ref={rosterContainerRef} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* 1. Quiet Editorial Top Back Bar (Zero Overlap with Photo!) */}
      <nav
        aria-label="Theme navigation"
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
          style={{
            padding: "0 10px 0 4px",
            minHeight: 40,
            color: "var(--ink-primary)",
            flex: "0 1 auto",
            minWidth: 0,
          }}
          onClick={() => {
            if (fromTheme) {
              navigate({ view: "theme", themeId: fromTheme.themeId }, { recordTrail: false });
            } else {
              goBack();
            }
          }}
        >
          <ArrowLeft size={16} strokeWidth={1.9} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              fontSize: "0.84rem",
            }}
          >
            {fromTheme ? `From: ${fromTheme.name}` : "Atlas"}
          </span>
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          <button
            type="button"
            className="icon-action-btn"
            style={{ minHeight: 38, padding: "0 11px" }}
            onClick={() =>
              navigate({ view: "value-chain", themeId: theme.themeId }, { recordTrail: false })
            }
            title="Open interactive Value-Chain Causal Ladder"
          >
            <GitBranch size={14} strokeWidth={1.85} aria-hidden="true" />
            <span>Value Chain</span>
          </button>

          <button
            type="button"
            className="icon-action-btn"
            aria-pressed={bookmarked}
            onClick={() => toggleBookmarkTheme(theme.themeId)}
            aria-label={bookmarked ? "Remove theme bookmark" : "Bookmark this theme to Trails"}
            title={bookmarked ? "Bookmarked in Trails" : "Bookmark theme to Trails"}
          >
            {bookmarked ? (
              <BookmarkCheck size={16} strokeWidth={1.9} aria-hidden="true" />
            ) : (
              <Bookmark size={16} strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className="icon-action-btn"
            onClick={openMethodology}
            aria-label="Open 3-axis classification methodology"
            title="How Lattice classifies businesses"
          >
            <Info size={16} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      </nav>

      {/* 2. Pattern 2 — Inset Daylight Editorial Plate + Warm Alabaster Paper Folio Header */}
      <header style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div
          className={`editorial-plate-frame pastel-surface-${theme.pastelFamilyId}`}
          style={{
            borderRadius: "var(--radius-lg)",
            border: isTransitionWatch
              ? "1px solid var(--pastel-transition-border)"
              : "1px solid var(--border-subtle)",
            aspectRatio: "16 / 9",
            maxHeight: 288,
          }}
        >
          {theme.heroImage && !imgFailed ? (
            <img
              src={theme.heroImage}
              alt={theme.heroAlt || `${theme.name} daylight editorial plate`}
              onError={() => setImgFailed(true)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          ) : (
            <div
              aria-hidden="true"
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background:
                  "repeating-linear-gradient(135deg, transparent 0 20px, rgba(28,31,36,0.03) 20px 21px)",
              }}
            >
              <span className={`pastel-pill pastel-${theme.pastelFamilyId}`}>
                {archetype?.name ?? "Editorial Plate"}
              </span>
            </div>
          )}
        </div>

        {/* Clean Warm-Alabaster Typography Directly Below Plate */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "6px 10px",
            }}
          >
            <span className={`pastel-pill pastel-${theme.pastelFamilyId}`}>
              {isTransitionWatch ? "Transition Watch · Archetype #13" : archetype?.name ?? "Theme"}
            </span>

            <span
              className="tabular-nums"
              style={{ fontSize: "0.8rem", fontWeight: 500, color: "var(--ink-muted)" }}
            >
              {filteredActiveMembers.length} active NSE 500{" "}
              {filteredActiveMembers.length === 1 ? "business" : "businesses"}
              {capTier !== "ALL" && filteredActiveMembers.length !== theme.activeMembers.length
                ? ` (of ${theme.activeMembers.length})`
                : ""}
            </span>

            {theme.exitedOrDivested.length > 0 && (
              <span className="axis-pill axis-pill--compact axis-maturity-divested">
                {theme.exitedOrDivested.length} archived{" "}
                {theme.exitedOrDivested.length === 1 ? "exit" : "exits"}
              </span>
            )}
          </div>

          <h1 className="editorial-h1">{theme.name}</h1>

          <p className="editorial-prose" style={{ fontSize: "0.94rem", lineHeight: 1.58 }}>
            {theme.oneLineThesis}
          </p>
        </div>

        {/* Dedicated Archetype #13 Transition Watch Calm Context Banner */}
        {isTransitionWatch && (
          <aside
            aria-label="Transition Watch editorial context"
            style={{
              backgroundColor: "var(--pastel-transition-bg)",
              border: "1px solid var(--pastel-transition-border)",
              borderRadius: "var(--radius-md)",
              padding: "13px 15px",
              color: "var(--pastel-transition-ink)",
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
            }}
          >
            <Scale
              size={17}
              strokeWidth={1.85}
              aria-hidden="true"
              style={{ flexShrink: 0, marginTop: 2 }}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                Transition Watch — Balanced Primary-Filing Context
              </div>
              <p style={{ margin: 0, fontSize: "0.81rem", lineHeight: 1.55 }}>
                This card documents filing-disclosed structural transition exposure alongside
                management&apos;s reported pivot and adaptation steps. Every entry pairs legacy
                exposure with disclosed strategic response — neutral research indexing only, never
                bearish advice.
              </p>
            </div>
          </aside>
        )}

        {/* Cross-Theme Bridge Arrival Context Cue */}
        {fromTheme && arrivalMember && (
          <div
            style={{
              backgroundColor: "var(--accent-wash)",
              border: "1px solid var(--accent-border)",
              borderRadius: "var(--radius-md)",
              padding: "10px 14px",
              fontSize: "0.81rem",
              lineHeight: 1.5,
              color: "var(--accent-primary)",
            }}
          >
            Connected from <strong>{fromTheme.name}</strong> via{" "}
            <strong>{arrivalMember.companyName}</strong> — notice how its 3-axis profile and
            primary filings shift in this context.
          </div>
        )}
      </header>

      {/* 3. Grouping & Maturity Sub-Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "6px 12px",
          paddingTop: 4,
          borderTop: "1px solid var(--border-subtle)",
        }}
      >
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: "0.78rem", fontWeight: 500, color: "var(--ink-muted)" }}>
            Grouped by Commercial Maturity
          </span>
          <button
            type="button"
            onClick={openMethodology}
            aria-label="Learn why companies are grouped by Commercial Maturity rather than a single score"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 26,
              height: 26,
              borderRadius: "50%",
              color: "var(--ink-muted)",
            }}
          >
            <Info size={13} strokeWidth={1.9} aria-hidden="true" />
          </button>
        </div>

        <div
          className="tabular-nums"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            fontSize: "0.76rem",
            color: "var(--ink-muted)",
          }}
        >
          {maturitySummaryParts.length > 0 && <span>{maturitySummaryParts.join(" · ")}</span>}
          {capTier !== "ALL" && (
            <button
              type="button"
              className="text-link-btn"
              style={{ fontSize: "0.76rem", minHeight: 26 }}
              onClick={() => setCapTier("ALL")}
            >
              Show All NSE 500
            </button>
          )}
        </div>
      </div>

      {/* 4. Variable Active Roster Grouped Naturally by Commercial Maturity */}
      {filteredActiveMembers.length > 0 ? (
        <section
          aria-label={`${theme.name} active NSE 500 businesses`}
          className="roster-sheet"
        >
          {ACTIVE_MATURITY_ORDER.map((maturityKey) => {
            const groupMembers = groupedByMaturity[maturityKey];
            if (!groupMembers || groupMembers.length === 0) return null;
            const meta = COMMERCIAL_MATURITY_META[maturityKey];

            return (
              <div key={maturityKey}>
                {/* Maturity Band Divider Header */}
                <div
                  style={{
                    padding: "10px 16px",
                    backgroundColor: "var(--surface-canvas)",
                    borderBottom: "1px solid var(--border-subtle)",
                    borderTop: "1px solid var(--border-subtle)",
                    marginTop: -1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <span className={`axis-pill axis-pill--compact ${meta.pillClass}`}>
                    {MATURITY_BAND_LABELS[maturityKey]}
                  </span>
                  <span
                    className="tabular-nums"
                    style={{ fontSize: "0.74rem", fontWeight: 500, color: "var(--ink-muted)" }}
                  >
                    {groupMembers.length}{" "}
                    {groupMembers.length === 1 ? "business" : "businesses"}
                  </span>
                </div>

                {/* Hairline-Separated Company Rows */}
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
      ) : (
        <div className="roster-sheet" style={{ padding: "28px 20px", textAlign: "center" }}>
          <p className="editorial-prose" style={{ color: "var(--ink-secondary)" }}>
            No <strong>{CAP_TIER_LABELS[capTier]}-cap</strong> businesses appear in{" "}
            <strong>{theme.name}</strong>. All {theme.activeMembers.length} active constituents
            sit in other NSE 500 cap tiers.
          </p>
          <button
            type="button"
            className="btn-secondary"
            style={{ marginTop: 14 }}
            onClick={() => setCapTier("ALL")}
          >
            Show all {theme.activeMembers.length} NSE 500 businesses
          </button>
        </div>
      )}

      {/* 5. Collapsible Recently Divested / Exited Archival Section (Warm Archival Ash) */}
      {theme.exitedOrDivested.length > 0 && (
        <section
          aria-label="Recently divested or exited businesses"
          style={{
            backgroundColor: "var(--axis-maturity-divested-bg)",
            border: "1px solid var(--axis-maturity-divested-border)",
            borderRadius: "var(--radius-lg)",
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
              padding: "13px 16px",
              minHeight: 54,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              color: "var(--axis-maturity-divested-ink)",
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", gap: 10, minWidth: 0 }}>
              <Archive
                size={16}
                strokeWidth={1.85}
                aria-hidden="true"
                style={{ flexShrink: 0, marginTop: 2 }}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: "0.82rem", fontWeight: 600, lineHeight: 1.3 }}>
                  Recently Divested / Exited ({theme.exitedOrDivested.length})
                </div>
                <div
                  style={{
                    marginTop: 2,
                    fontSize: "0.76rem",
                    lineHeight: 1.4,
                    opacity: 0.9,
                  }}
                >
                  {theme.exitedOrDivested
                    .map((ex) =>
                      ex.exitEffectiveDate
                        ? `${ex.companyName} · Exited ${formatShortDate(ex.exitEffectiveDate)}`
                        : ex.companyName
                    )
                    .join(" · ")}
                </div>
              </div>
            </div>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                fontSize: "0.76rem",
                fontWeight: 500,
                flexShrink: 0,
              }}
            >
              <span>{showArchived ? "Hide" : "Inspect"}</span>
              <ChevronDown
                size={15}
                strokeWidth={1.9}
                aria-hidden="true"
                style={{
                  transform: showArchived ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              />
            </div>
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

      {/* 6. In-Flow "Follow the Value Chain" Continuation Strip */}
      {resolvedEdges.length > 0 && (
        <section
          aria-labelledby="value-chain-strip-heading"
          style={{
            marginTop: 6,
            paddingTop: 20,
            borderTop: "1px solid var(--border-subtle)",
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            <div>
              <p className="eyebrow eyebrow--accent">Follow the Value Chain</p>
              <h2 id="value-chain-strip-heading" className="editorial-h2" style={{ marginTop: 4 }}>
                Where this thread connects next
              </h2>
            </div>

            <button
              type="button"
              className="text-link-btn"
              style={{ fontSize: "0.82rem" }}
              onClick={() =>
                navigate({ view: "value-chain", themeId: theme.themeId }, { recordTrail: false })
              }
            >
              <span>Interactive Causal Map</span>
              <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))",
              gap: 10,
            }}
          >
            {resolvedEdges.map(({ edge, targetTheme, meta }) => (
              <button
                key={`${edge.edgeType}_${edge.targetThemeId}`}
                type="button"
                className={`folio-card folio-card--interactive pastel-surface-${targetTheme.pastelFamilyId}`}
                style={{
                  textAlign: "left",
                  padding: "13px 15px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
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
              >
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <span
                    className={`pastel-pill pastel-${targetTheme.pastelFamilyId}`}
                    style={{ fontSize: "0.72rem", padding: "2px 8px" }}
                  >
                    <span aria-hidden="true">{meta.badgeSymbol}</span>
                    <span>{meta.label}</span>
                  </span>
                  <span
                    className="tabular-nums"
                    style={{ fontSize: "0.73rem", color: "var(--ink-muted)" }}
                  >
                    {targetTheme.activeMembers.length} active
                  </span>
                </div>

                <div
                  className="font-editorial"
                  style={{
                    fontSize: "1.02rem",
                    fontWeight: 600,
                    lineHeight: 1.26,
                    color: "var(--ink-primary)",
                    marginTop: 2,
                  }}
                >
                  {targetTheme.name}
                </div>

                <p
                  style={{
                    margin: 0,
                    fontSize: "0.79rem",
                    lineHeight: 1.46,
                    color: "var(--ink-secondary)",
                  }}
                >
                  {edge.relationshipVerb}
                </p>

                <div
                  style={{
                    marginTop: "auto",
                    paddingTop: 6,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    fontSize: "0.76rem",
                    fontWeight: 500,
                    color: "var(--accent-primary)",
                  }}
                >
                  <span>Follow connection</span>
                  <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
                </div>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="inset-well"
            onClick={() =>
              navigate({ view: "value-chain", themeId: theme.themeId }, { recordTrail: false })
            }
            style={{
              width: "100%",
              padding: "13px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              textAlign: "left",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <GitBranch size={16} strokeWidth={1.85} color="var(--accent-primary)" aria-hidden="true" />
              <div>
                <div style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--ink-primary)" }}>
                  Open Full Value-Chain Ladder
                </div>
                <div style={{ fontSize: "0.77rem", color: "var(--ink-muted)" }}>
                  Trace upstream inputs, supply substitutes, and cross-sector connections
                </div>
              </div>
            </div>
            <ArrowRight size={16} strokeWidth={2} color="var(--accent-primary)" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* 7. Quiet Expandable Working-Hypothesis & Disambiguation Notes */}
      {((theme.hypothesisTags && theme.hypothesisTags.length > 0) ||
        (theme.disambiguationNotes && theme.disambiguationNotes.length > 0)) && (
        <details className="editorial-details">
          <summary>
            <span style={{ fontSize: "0.81rem", fontWeight: 500, color: "var(--ink-secondary)" }}>
              Editorial inclusion guardrails &amp; working-hypothesis notes
            </span>
            <ChevronDown size={15} strokeWidth={1.8} color="var(--ink-muted)" aria-hidden="true" />
          </summary>
          <div
            style={{
              padding: "0 16px 15px",
              borderTop: "1px solid var(--border-subtle)",
              paddingTop: 12,
              display: "flex",
              flexDirection: "column",
              gap: 10,
              fontSize: "0.8rem",
              lineHeight: 1.55,
              color: "var(--ink-secondary)",
            }}
          >
            {theme.hypothesisTags?.map((tag, idx) => (
              <p key={idx} style={{ margin: 0 }}>
                <strong style={{ color: "var(--ink-primary)" }}>
                  {tag.needsEmpiricalValidation ? "Working hypothesis: " : "Validation note: "}
                </strong>
                {tag.rationale}
              </p>
            ))}
            {theme.disambiguationNotes?.map((note, idx) => (
              <p key={`disamb_${idx}`} style={{ margin: 0 }}>
                • {note}
              </p>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
