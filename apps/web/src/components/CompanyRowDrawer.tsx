import { useId } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  FileText,
} from "lucide-react";
import {
  COMMERCIAL_MATURITY_META,
  FINANCIAL_MATERIALITY_META,
  type CompanyRowDrawerProps,
} from "../data/types";
import {
  formatDayDelta,
  formatInrPrice,
  formatMonthYear,
  formatShortDate,
  formatSourceTypeLabel,
  getCompanyMonogram,
  useLattice,
} from "../data/store";
import { ThreeAxisPills } from "./ThreeAxisPills";

/**
 * Interactive Company Row + Full-Inner-Width Inline Context Drawer.
 * - Collapsed: Tactile mineral monogram, Company Name (Sumi Ink), 1-line economic role
 *   in THIS theme, selective materiality cue, and visually secondary quiet INR EOD quote.
 * - Expanded: Smooth CSS grid-row height reveal in Soft Linen (#F0EBE1) with 2px Prussian
 *   Indigo left accent rail, 3 separate classification axes, 2-sentence thesis, strictly
 *   max-2 verifiable primary sources, and dynamic cross-theme bridge pills.
 */
export function CompanyRowDrawer({
  theme,
  member,
  quote,
  isExpanded,
  onToggle,
}: CompanyRowDrawerProps) {
  const panelId = useId();
  const {
    navigate,
    openCitation,
    openMethodology,
    getCompanyMemberships,
    getTheme,
    saveNote,
    hasSavedNote,
  } = useLattice();

  const isExited = member.status === "EXITED_DIVESTED";
  const monogram = getCompanyMonogram(member.companyName, member.nseSymbol);
  const materialityMeta = FINANCIAL_MATERIALITY_META[member.classification.financialMateriality];

  const showCollapsedMaterialityChip =
    !isExited &&
    (member.classification.financialMateriality === "PRIMARY" ||
      member.classification.financialMateriality === "MINOR");

  // Strictly cap primary sources at 2 verifiable filings (never padded)
  const visibleCitations = member.citations.slice(0, 2);

  // Cross-theme bridge links for this business
  const memberships = getCompanyMemberships(member.nseSymbol);
  const bridgeThemes = memberships.active.filter(
    ({ theme: otherTheme }) => otherTheme.themeId !== theme.themeId
  );

  // Fallback retained theme lookup for archived exits if not yet cross-indexed in active memberships
  const fallbackRetainedThemes =
    isExited && bridgeThemes.length === 0 && member.retainedThemeIds?.length
      ? member.retainedThemeIds
          .map((id) => getTheme(id))
          .filter((t): t is NonNullable<typeof t> => Boolean(t))
      : [];

  const noteSaved = hasSavedNote(member.nseSymbol, theme.themeId);

  const deltaClass =
    quote?.dayChangePct == null
      ? "quote-delta--flat"
      : quote.dayChangePct > 0
        ? "quote-delta--positive"
        : quote.dayChangePct < 0
          ? "quote-delta--negative"
          : "quote-delta--flat";

  const handleSaveOrOpenTrails = () => {
    if (noteSaved) {
      navigate({ view: "trails" }, { recordTrail: false });
      return;
    }
    saveNote({
      kind: "company_in_theme",
      nseSymbol: member.nseSymbol,
      companyName: member.companyName,
      themeId: theme.themeId,
      themeName: theme.name,
      noteText: member.roleSummary,
    });
  };

  return (
    <div
      data-company-symbol={member.nseSymbol}
      style={{
        backgroundColor: isExpanded ? "var(--surface-modal)" : "transparent",
        transition: "background-color 160ms ease",
      }}
    >
      {/* Collapsed / Trigger Row */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        aria-controls={panelId}
        style={{
          width: "100%",
          textAlign: "left",
          padding: "14px 16px",
          minHeight: 72,
          display: "flex",
          alignItems: "flex-start",
          gap: 12,
          backgroundColor: "transparent",
        }}
      >
        {/* Left: Tactile 36x36 Mineral-Tinted Circular Monogram */}
        <span
          aria-hidden="true"
          className="monogram-badge"
          style={{
            width: 36,
            height: 36,
            fontSize: "0.75rem",
            marginTop: 2,
            backgroundColor: isExited
              ? "var(--axis-maturity-divested-bg)"
              : `var(--pastel-${theme.pastelFamilyId}-bg)`,
            borderColor: isExited
              ? "var(--axis-maturity-divested-border)"
              : `var(--pastel-${theme.pastelFamilyId}-border)`,
            color: isExited
              ? "var(--axis-maturity-divested-ink)"
              : `var(--pastel-${theme.pastelFamilyId}-ink)`,
          }}
        >
          {monogram}
        </span>

        {/* Center: Primary Visual Focus — Company Name & Plain-English Economic Role */}
        <div style={{ flex: "1 1 auto", minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              flexWrap: "wrap",
              gap: "2px 8px",
            }}
          >
            <span
              style={{
                fontSize: "0.96rem",
                fontWeight: 600,
                color: isExited ? "var(--ink-secondary)" : "var(--ink-primary)",
                lineHeight: 1.3,
              }}
            >
              {member.companyName}
            </span>
            <span
              className="tabular-nums"
              style={{
                fontSize: "0.73rem",
                fontWeight: 500,
                letterSpacing: "0.02em",
                color: "var(--ink-muted)",
              }}
            >
              {member.nseSymbol}
            </span>
          </div>

          <p
            style={{
              margin: "3px 0 0",
              fontSize: "0.82rem",
              lineHeight: 1.44,
              color: "var(--ink-secondary)",
              display: isExpanded ? "block" : "-webkit-box",
              WebkitLineClamp: isExpanded ? undefined : 2,
              WebkitBoxOrient: "vertical",
              overflow: isExpanded ? "visible" : "hidden",
            }}
          >
            {member.roleSummary}
          </p>

          {(showCollapsedMaterialityChip || isExited) && (
            <div style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: 6 }}>
              {isExited ? (
                <span className="axis-pill axis-pill--compact axis-maturity-divested">
                  {member.exitEffectiveDate
                    ? `Exited ${formatShortDate(member.exitEffectiveDate)}`
                    : "Divested / Exited"}
                </span>
              ) : (
                <span className={`axis-pill axis-pill--compact ${materialityMeta.pillClass}`}>
                  {materialityMeta.shortLabel}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Right: Quiet Visually Secondary EOD Close & Restrained Delta + Chevron */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            flexShrink: 0,
            marginTop: 2,
          }}
        >
          <div
            className="quote-meta"
            title={
              quote
                ? `EOD close ${formatShortDate(quote.tradeDate)} (${quote.sourceName})${
                    quote.corporateActionNotice
                      ? ` · Corporate action: ${quote.corporateActionNotice.actionType}`
                      : ""
                  }`
                : "Secondary EOD quote unavailable"
            }
          >
            <span className="quote-price">
              {quote ? formatInrPrice(quote.closeInr) : "—"}
            </span>
            <span className={`quote-delta ${deltaClass}`}>
              {quote ? formatDayDelta(quote.dayChangePct) : "EOD"}
            </span>
          </div>

          <ChevronDown
            size={16}
            strokeWidth={1.8}
            color="var(--ink-tertiary)"
            aria-hidden="true"
            style={{
              flexShrink: 0,
              transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          />
        </div>
      </button>

      {/* Smooth Expanded Inline Drawer (CSS Grid-Row Height Transition) */}
      <div
        id={panelId}
        className="drawer-collapse"
        data-open={isExpanded ? "true" : "false"}
        aria-hidden={!isExpanded}
      >
        <div className="drawer-collapse__inner">
          <div
            className="inline-drawer-surface"
            style={{
              borderLeftWidth: 2,
              borderLeftColor: isExited
                ? "var(--axis-maturity-divested-ink)"
                : "var(--accent-primary)",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            {/* Block 1: Context Eyebrow & Transparent 3-Axis Classification */}
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "6px 10px",
                }}
              >
                <span
                  className={isExited ? "eyebrow" : "eyebrow eyebrow--accent"}
                >
                  {isExited ? "Archived Corporate Exit" : `In ${theme.name}`}
                </span>
                {member.valueChainLayer && (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      padding: "2px 8px",
                      borderRadius: "var(--radius-pill)",
                      backgroundColor: "var(--surface-pill-neutral)",
                      border: "1px solid var(--border-subtle)",
                      fontSize: "0.72rem",
                      fontWeight: 500,
                      color: "var(--ink-muted)",
                      lineHeight: 1.3,
                    }}
                  >
                    {member.valueChainLayer}
                  </span>
                )}
              </div>

              {isExited && member.archiveBadge && (
                <div
                  style={{
                    padding: "9px 12px",
                    borderRadius: "var(--radius-sm)",
                    backgroundColor: "var(--axis-maturity-divested-bg)",
                    border: "1px solid var(--axis-maturity-divested-border)",
                    fontSize: "0.8rem",
                    fontWeight: 500,
                    color: "var(--axis-maturity-divested-ink)",
                    lineHeight: 1.45,
                  }}
                >
                  {member.archiveBadge}
                </div>
              )}

              <ThreeAxisPills
                classification={member.classification}
                onInfoClick={openMethodology}
              />
            </div>

            {/* Block 2: Contextual 2-Sentence Factual Explanation */}
            <p
              style={{
                margin: 0,
                fontSize: "0.875rem",
                lineHeight: 1.6,
                color: "var(--ink-primary)",
                textWrap: "pretty",
              }}
            >
              {member.contextThesis}
            </p>

            {/* Block 3: Primary Sources (Strictly Max 2 Verifiable Filings) */}
            {visibleCitations.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <span className="eyebrow">
                    Primary Sources ({visibleCitations.length})
                  </span>
                  <span style={{ fontSize: "0.73rem", color: "var(--ink-muted)" }}>
                    Tap to read verified excerpt
                  </span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {visibleCitations.map((citation) => {
                    const roleNorm = citation.citationRole?.toUpperCase();
                    return (
                      <button
                        key={citation.citationId}
                        type="button"
                        className="citation-card"
                        tabIndex={isExpanded ? 0 : -1}
                        onClick={() =>
                          openCitation({
                            citation,
                            companyName: member.companyName,
                            nseSymbol: member.nseSymbol,
                            themeName: theme.name,
                            isin: member.isin,
                          })
                        }
                      >
                        <div
                          style={{
                            width: "100%",
                            display: "flex",
                            alignItems: "flex-start",
                            justifyContent: "space-between",
                            gap: 10,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: 7,
                              minWidth: 0,
                            }}
                          >
                            <FileText
                              size={14}
                              strokeWidth={1.85}
                              color="var(--accent-primary)"
                              aria-hidden="true"
                              style={{ flexShrink: 0, marginTop: 2 }}
                            />
                            <div style={{ minWidth: 0 }}>
                              <div
                                style={{
                                  fontSize: "0.82rem",
                                  fontWeight: 600,
                                  color: "var(--ink-primary)",
                                  lineHeight: 1.35,
                                }}
                              >
                                {citation.documentTitle}
                              </div>
                              <div
                                className="tabular-nums"
                                style={{
                                  marginTop: 2,
                                  fontSize: "0.73rem",
                                  color: "var(--ink-muted)",
                                  display: "flex",
                                  flexWrap: "wrap",
                                  alignItems: "center",
                                  gap: "4px 6px",
                                }}
                              >
                                <span>{formatSourceTypeLabel(citation.sourceType)}</span>
                                {citation.filingDate && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>{formatMonthYear(citation.filingDate)}</span>
                                  </>
                                )}
                                {citation.pageRef && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>{citation.pageRef}</span>
                                  </>
                                )}
                                {roleNorm === "LEGACY_EXPOSURE" && (
                                  <span
                                    className="pastel-pill pastel-transition"
                                    style={{ padding: "1px 7px", fontSize: "0.7rem" }}
                                  >
                                    Legacy Exposure
                                  </span>
                                )}
                                {roleNorm === "ADAPTATION_PIVOT" && (
                                  <span
                                    className="pastel-pill pastel-sage"
                                    style={{ padding: "1px 7px", fontSize: "0.7rem" }}
                                  >
                                    Disclosed Pivot
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <ArrowUpRight
                            size={15}
                            strokeWidth={1.9}
                            color="var(--accent-primary)"
                            aria-hidden="true"
                            style={{ flexShrink: 0, marginTop: 1 }}
                          />
                        </div>

                        <p
                          style={{
                            margin: "2px 0 0 21px",
                            fontSize: "0.8rem",
                            lineHeight: 1.48,
                            color: "var(--ink-secondary)",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          “{citation.verbatimQuote}”
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Block 4: Cross-Theme Bridge Pills (Context-Shift Jumps!) */}
            {(bridgeThemes.length > 0 || fallbackRetainedThemes.length > 0) && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span className="eyebrow">
                  {isExited
                    ? `Retained continuing themes for ${member.companyName}`
                    : "Also connects to"}
                </span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                  {bridgeThemes.map(({ theme: otherTheme, member: otherMember }) => {
                    const matShort =
                      COMMERCIAL_MATURITY_META[otherMember.classification.commercialMaturity]
                        .shortLabel;
                    const compactThemeName = otherTheme.name.split(",")[0].trim();
                    return (
                      <button
                        key={otherTheme.themeId}
                        type="button"
                        tabIndex={isExpanded ? 0 : -1}
                        className={`pastel-pill pastel-${otherTheme.pastelFamilyId}`}
                        style={{
                          minHeight: 34,
                          padding: "5px 11px",
                          fontSize: "0.77rem",
                          whiteSpace: "normal",
                          textAlign: "left",
                          maxWidth: "100%",
                          lineHeight: 1.32,
                          transition: "filter 140ms ease, transform 140ms ease",
                        }}
                        title={`Jump to ${otherTheme.name} with ${member.companyName} expanded in that context`}
                        onClick={() =>
                          navigate(
                            {
                              view: "theme",
                              themeId: otherTheme.themeId,
                              expandSymbol: member.nseSymbol,
                              fromThemeId: theme.themeId,
                            },
                            { viaSymbol: member.nseSymbol }
                          )
                        }
                      >
                        <span>{compactThemeName}</span>
                        <span style={{ opacity: 0.72 }}>· {matShort}</span>
                        <ArrowRight size={12} strokeWidth={2} aria-hidden="true" style={{ flexShrink: 0 }} />
                      </button>
                    );
                  })}

                  {fallbackRetainedThemes.map((retainedTheme) => (
                    <button
                      key={retainedTheme.themeId}
                      type="button"
                      tabIndex={isExpanded ? 0 : -1}
                      className={`pastel-pill pastel-${retainedTheme.pastelFamilyId}`}
                      style={{
                        minHeight: 34,
                        padding: "5px 11px",
                        fontSize: "0.77rem",
                        whiteSpace: "normal",
                        textAlign: "left",
                        maxWidth: "100%",
                      }}
                      onClick={() =>
                        navigate(
                          {
                            view: "theme",
                            themeId: retainedTheme.themeId,
                            expandSymbol: member.nseSymbol,
                            fromThemeId: theme.themeId,
                          },
                          { viaSymbol: member.nseSymbol }
                        )
                      }
                    >
                      <span>{retainedTheme.name.split(",")[0].trim()}</span>
                      <ArrowRight size={12} strokeWidth={2} aria-hidden="true" style={{ flexShrink: 0 }} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Block 5: Quiet Action Footer */}
            <div
              style={{
                paddingTop: 12,
                borderTop: "1px solid var(--border-subtle)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              <button
                type="button"
                tabIndex={isExpanded ? 0 : -1}
                className="btn-ghost"
                onClick={handleSaveOrOpenTrails}
                style={{
                  padding: "0 10px",
                  minHeight: 38,
                  color: noteSaved ? "var(--accent-primary)" : "var(--ink-secondary)",
                  backgroundColor: noteSaved ? "var(--accent-wash)" : "transparent",
                }}
              >
                {noteSaved ? (
                  <>
                    <BookmarkCheck size={15} strokeWidth={1.9} aria-hidden="true" />
                    <span>Saved in Trails</span>
                  </>
                ) : (
                  <>
                    <Bookmark size={15} strokeWidth={1.8} aria-hidden="true" />
                    <span>Save Note</span>
                  </>
                )}
              </button>

              <button
                type="button"
                tabIndex={isExpanded ? 0 : -1}
                className="text-link-btn"
                style={{ fontSize: "0.83rem", minHeight: 38 }}
                onClick={() =>
                  navigate(
                    {
                      view: "company",
                      symbol: member.nseSymbol,
                      fromThemeId: theme.themeId,
                    },
                    { recordTrail: false }
                  )
                }
              >
                <span>Full Business Map</span>
                <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
