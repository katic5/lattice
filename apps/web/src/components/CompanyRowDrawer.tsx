import { useId } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  FileText,
} from "lucide-react";
import { type CompanyRowDrawerProps } from "../data/types";
import {
  formatDayDelta,
  formatInrPrice,
  formatMonthYear,
  formatShortDate,
  useLattice,
} from "../data/store";
import { ThreeAxisPills } from "./ThreeAxisPills";

/**
 * Strict 3-Level Progressive Disclosure Company Row:
 * - Level 1 (Collapsed): Company Name + 1-line plain-English economic role + quiet
 *   secondary INR EOD close & %. Zero pills or badges cluttering collapsed rows.
 * - Level 2 (Expanded Inline): (a) One plain-English 3-fact line, (b) concise 2-sentence
 *   factual summary, (c) max 2 single-line primary source links opening Level 3 reader,
 *   (d) quiet "Also in:" cross-theme links + Full profile + Bookmark icon.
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
  const roleLine = member.economicRole?.trim() || member.roleSummary;
  const summaryText = member.contextualThesis?.trim() || member.contextThesis;

  // Strictly cap primary sources at 2 verifiable filings (never padded)
  const visibleCitations = member.citations.slice(0, 2);

  // Cross-theme links for this business
  const memberships = getCompanyMemberships(member.nseSymbol);
  const bridgeThemes = memberships.active.filter(
    ({ theme: otherTheme }) => otherTheme.themeId !== theme.themeId
  );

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
      noteText: roleLine,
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
      {/* Level 1 — Clean Collapsed Row (Zero Pills / Zero Badge Clutter) */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        aria-controls={panelId}
        style={{
          width: "100%",
          textAlign: "left",
          padding: "13px 16px",
          minHeight: 68,
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 14,
          backgroundColor: "transparent",
        }}
      >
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
                fontSize: "0.97rem",
                fontWeight: 600,
                color: isExited ? "var(--ink-secondary)" : "var(--ink-primary)",
                lineHeight: 1.32,
              }}
            >
              {member.companyName}
            </span>
            <span
              className="tabular-nums"
              style={{
                fontSize: "0.8125rem",
                fontWeight: 400,
                color: "var(--ink-muted)",
              }}
            >
              {member.nseSymbol}
            </span>
            {isExited && member.exitEffectiveDate && (
              <span
                className="tabular-nums"
                style={{ fontSize: "0.8125rem", color: "var(--ink-muted)" }}
              >
                · Exited {formatMonthYear(member.exitEffectiveDate)}
              </span>
            )}
          </div>

          <p
            style={{
              margin: "3px 0 0",
              fontSize: "0.906rem",
              lineHeight: 1.44,
              color: "var(--ink-secondary)",
              display: isExpanded ? "block" : "-webkit-box",
              WebkitLineClamp: isExpanded ? undefined : 2,
              WebkitBoxOrient: "vertical",
              overflow: isExpanded ? "visible" : "hidden",
            }}
          >
            {roleLine}
          </p>
        </div>

        {/* Quiet Visually Secondary End-of-Day Price & Chevron */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexShrink: 0,
            marginTop: 2,
          }}
        >
          <div
            className="quote-meta"
            title={
              quote
                ? `End-of-day close ${formatShortDate(quote.tradeDate)}${
                    quote.corporateActionNotice
                      ? ` · Adjusted for ${quote.corporateActionNotice.actionType}`
                      : ""
                  }`
                : "End-of-day price unavailable"
            }
          >
            <span className="quote-price">
              {quote ? formatInrPrice(quote.closeInr) : "—"}
            </span>
            <span className={`quote-delta ${deltaClass}`}>
              {quote ? formatDayDelta(quote.dayChangePct) : "—"}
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

      {/* Level 2 — Focused Inline Context Drawer */}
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
              gap: 13,
            }}
          >
            {/* (a) One Compact Plain-English 3-Fact Line */}
            <ThreeAxisPills
              classification={member.classification}
              plainShareSummary={member.plainShareSummary}
              onInfoClick={openMethodology}
            />

            {isExited && member.archiveBadge && (
              <p
                style={{
                  margin: 0,
                  fontSize: "0.84rem",
                  fontWeight: 500,
                  color: "var(--axis-maturity-divested-ink)",
                  lineHeight: 1.45,
                }}
              >
                {member.archiveBadge}
              </p>
            )}

            {/* (b) Crisp 2-Sentence Factual Summary */}
            <p
              style={{
                margin: 0,
                fontSize: "0.9375rem",
                lineHeight: 1.58,
                color: "var(--ink-primary)",
                textWrap: "pretty",
              }}
            >
              {summaryText}
            </p>

            {/* (c) Max 2 Compact Single-Line Primary Source Links → Level 3 Reader */}
            {visibleCitations.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {visibleCitations.map((citation) => {
                  const roleNorm = citation.citationRole?.toUpperCase();
                  const rolePrefix =
                    roleNorm === "LEGACY_EXPOSURE"
                      ? "Legacy exposure · "
                      : roleNorm === "ADAPTATION_PIVOT"
                        ? "Disclosed pivot · "
                        : "";

                  return (
                    <button
                      key={citation.citationId}
                      type="button"
                      className="source-link-row"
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
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                          minWidth: 0,
                          flex: "1 1 auto",
                        }}
                      >
                        <FileText
                          size={15}
                          strokeWidth={1.8}
                          color="var(--accent-primary)"
                          aria-hidden="true"
                        />
                        <span
                          style={{
                            fontSize: "0.84rem",
                            fontWeight: 500,
                            color: "var(--ink-primary)",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {rolePrefix && (
                            <span style={{ color: "var(--ink-muted)", fontWeight: 500 }}>
                              {rolePrefix}
                            </span>
                          )}
                          {citation.documentTitle}
                        </span>
                      </span>

                      <span
                        className="tabular-nums"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          flexShrink: 0,
                          fontSize: "0.8125rem",
                          color: "var(--ink-muted)",
                        }}
                      >
                        {citation.filingDate && (
                          <span>{formatMonthYear(citation.filingDate)}</span>
                        )}
                        <ArrowUpRight
                          size={15}
                          strokeWidth={1.9}
                          color="var(--accent-primary)"
                          aria-hidden="true"
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* (d) Quiet Footer: Also in + Full profile + Bookmark */}
            <div
              style={{
                paddingTop: 8,
                borderTop: "1px solid var(--border-subtle)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "4px 12px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "2px 14px",
                  minWidth: 0,
                  fontSize: "0.84rem",
                }}
              >
                {(bridgeThemes.length > 0 || fallbackRetainedThemes.length > 0) && (
                  <>
                    <span style={{ color: "var(--ink-muted)" }}>
                      {isExited ? "Continuing in:" : "Also in:"}
                    </span>

                    {bridgeThemes.map(({ theme: otherTheme }) => (
                      <button
                        key={otherTheme.themeId}
                        type="button"
                        tabIndex={isExpanded ? 0 : -1}
                        className="text-link-btn"
                        style={{ fontSize: "0.84rem", minHeight: 44 }}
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
                        {otherTheme.name.split(",")[0].split("&")[0].trim()}
                      </button>
                    ))}

                    {fallbackRetainedThemes.map((retainedTheme) => (
                      <button
                        key={retainedTheme.themeId}
                        type="button"
                        tabIndex={isExpanded ? 0 : -1}
                        className="text-link-btn"
                        style={{ fontSize: "0.84rem", minHeight: 44 }}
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
                        {retainedTheme.name.split(",")[0].split("&")[0].trim()}
                      </button>
                    ))}
                  </>
                )}
              </div>

              <div style={{ display: "inline-flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                <button
                  type="button"
                  tabIndex={isExpanded ? 0 : -1}
                  className="text-link-btn"
                  style={{ fontSize: "0.84rem", minHeight: 44, padding: "0 4px" }}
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
                  <span>Full profile</span>
                  <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  tabIndex={isExpanded ? 0 : -1}
                  onClick={handleSaveOrOpenTrails}
                  aria-label={noteSaved ? "View saved note in Trails" : `Save ${member.companyName} note to Trails`}
                  title={noteSaved ? "Saved in Trails" : "Save note to Trails"}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minWidth: 44,
                    minHeight: 44,
                    borderRadius: "50%",
                    color: noteSaved ? "var(--accent-primary)" : "var(--ink-muted)",
                  }}
                >
                  {noteSaved ? (
                    <BookmarkCheck size={17} strokeWidth={1.9} aria-hidden="true" />
                  ) : (
                    <Bookmark size={17} strokeWidth={1.8} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
