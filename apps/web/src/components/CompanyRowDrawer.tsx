import { useId } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  FileText,
  Info,
} from "lucide-react";
import {
  EVIDENCE_CERTAINTY_META,
  type CompanyRowDrawerProps,
} from "../data/types";
import {
  formatDayDelta,
  formatInrPrice,
  formatMonthYear,
  formatShortDate,
  formatShortSourceLabel,
  isVerbatimVerified,
  normalizeIndianCurrencyDisplay,
  useLattice,
} from "../data/store";
import { CompanyLogo } from "./CompanyLogo";

function getCleanThemeChipLabel(name: string, shortName?: string | null): string {
  return shortName?.trim() || name.trim();
}

const GENERIC_TIER_BUCKET_RE =
  /\(\s*(?:>25%|<5%|5\s*[–-]\s*25%)\s*(?:rev(?:enue)?|of\s+operations)?\s*\)|(?:pre-commercial|early\s+evaluation)\s*·\s*<5%|\b(?:core\s+(?:export\s+)?business(?:\s+pillar)?|meaningful\s+line|small\s+disclosed\s+line|small\s*\(|major\s*\(|minor\b|not\s+broken\s+out|not\s+quantified|undisclosed|not\s+treated\s+as|never\s+used\s+to\s+infer|not\s+split|not\s+separately|below\s+threshold|gaining\s+oem\s+wins)\b/i;

/**
 * Returns a disclosed quantitative figure ONLY when plainShareSummary holds a genuine
 * filing-disclosed number/percentage rather than a generic materiality tier bucket or
 * "not split / undisclosed / below threshold" filler.
 */
function extractDisclosedFigure(raw?: string | null): string | null {
  const cleaned = raw ? normalizeIndianCurrencyDisplay(raw.trim()) : "";
  if (!cleaned) return null;
  if (GENERIC_TIER_BUCKET_RE.test(cleaned)) {
    return null;
  }
  if (
    !/(?:₹\s*\d|\d+(?:\.\d+)?\s*%|\b\d[\d,]*(?:\.\d+)?\s*(?:crore|cr|lakh|gw|mw|units|trains|programs)\b)/i.test(
      cleaned
    )
  ) {
    return null;
  }
  return cleaned;
}

/**
 * Lattice V5 — Restrained Editorial Company Row (White-First + Full ReturnContext):
 * - Level 1 (Collapsed): Logo + company name & ticker + rare clarifying flag ONLY when needed
 *   (Pilot / Exited), crisp 1-sentence role, optional 1 disclosed quantitative figure (Indian
 *   units, never truncated mid-figure), and quiet secondary EOD price & % change.
 * - Level 2 (Expanded): Concise factual context, strictly 1–2 primary source rows ("Verified excerpt"
 *   vs "Summary" strictly gated via `isVerbatimVerified`), full-label cross-theme chips, and
 *   Full profile + Bookmark actions saving full `ReturnContext` for seamless Back restoration.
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
    rememberViewContext,
    getRememberedViewContext,
    openCitation,
    openMethodology,
    getCompanyLogoPath,
    getCompanyMemberships,
    getTheme,
    saveNote,
    hasSavedNote,
  } = useLattice();

  const isExited = member.status === "EXITED_DIVESTED";
  const isPilot =
    !isExited && member.classification.commercialMaturity === "PILOT_MOU_RD";
  const isScaling =
    !isExited && member.classification.commercialMaturity === "SCALING_ORDER_BOOK";

  const roleLine = normalizeIndianCurrencyDisplay(
    member.conciseSummary?.trim() || member.economicRole?.trim() || member.roleSummary
  );
  const summaryText = normalizeIndianCurrencyDisplay(
    member.contextualThesis?.trim() || member.contextThesis
  );
  const disclosedFigure = extractDisclosedFigure(member.plainShareSummary);
  const sourceQualityLabel =
    EVIDENCE_CERTAINTY_META[member.classification.evidenceCertainty]?.label || "Company filing";

  // Strictly cap first-view primary sources at 2 filings
  const visibleCitations = member.citations.slice(0, 2);

  // Memoized cross-theme links for this business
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
  const logoPath = getCompanyLogoPath(member.nseSymbol);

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

  const handleOpenFullProfile = () => {
    const scrollY = typeof window !== "undefined" ? window.scrollY : 0;
    const routeKey = `theme:${theme.themeId}`;
    const existingCtx = getRememberedViewContext(routeKey);
    const scenarioDirection = existingCtx?.scenarioDirection ?? undefined;
    const assemblyPartId = existingCtx?.assemblyPartId ?? undefined;
    const storyStageId = existingCtx?.storyStageId ?? undefined;

    const returnContext = {
      selectedCompanySymbol: member.nseSymbol,
      expandedCompanySymbol: member.nseSymbol,
      scrollY,
      scenarioDirection: scenarioDirection ?? null,
      assemblyPartId: assemblyPartId ?? null,
      storyStageId: storyStageId ?? null,
    };

    rememberViewContext(routeKey, returnContext);
    navigate(
      {
        view: "company",
        symbol: member.nseSymbol,
        fromThemeId: theme.themeId,
        fromExpandedSymbol: member.nseSymbol,
        fromScenarioDir: scenarioDirection,
        fromPartId: assemblyPartId,
        fromStageId: storyStageId,
        fromScrollY: scrollY,
      },
      {
        recordTrail: false,
        fromExpandedSymbol: member.nseSymbol,
        fromScenarioDir: scenarioDirection,
        fromPartId: assemblyPartId,
        fromStageId: storyStageId,
        fromScrollY: scrollY,
        returnContext,
      }
    );
  };

  return (
    <div
      data-company-symbol={member.nseSymbol}
      style={{
        backgroundColor: isExpanded ? "var(--surface-editorial-highlight)" : "transparent",
        transition: "background-color 160ms ease",
      }}
    >
      {/* Level 1 — Clean Editorial Company Row (Zero Badge Clutter, Zero Mid-Number Truncation) */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        aria-controls={panelId}
        style={{
          width: "100%",
          textAlign: "left",
          padding: "13px 16px",
          minHeight: 72,
          backgroundColor: "transparent",
        }}
      >
        <div className="company-row-layout">
          <div className="company-row-layout__identity">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                minWidth: 0,
              }}
            >
              <CompanyLogo
                symbol={member.nseSymbol}
                name={member.companyName}
                size="sm"
                logoPath={logoPath}
              />

              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  flexWrap: "wrap",
                  gap: "2px 8px",
                  minWidth: 0,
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
                {isPilot && (
                  <span
                    className="axis-pill axis-pill--compact axis-maturity-pilot"
                    style={{ fontSize: "0.75rem", padding: "1px 8px" }}
                  >
                    Pilot
                  </span>
                )}
                {isExited && (
                  <span
                    className="axis-pill axis-pill--compact axis-maturity-divested tabular-nums"
                    style={{ fontSize: "0.75rem", padding: "1px 8px" }}
                  >
                    {member.exitEffectiveDate
                      ? `Exited ${formatMonthYear(member.exitEffectiveDate)}`
                      : "Exited"}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div
            className="company-row-layout__role no-truncate-prose"
            style={{ display: "flex", flexDirection: "column", gap: 3 }}
          >
            <span>{roleLine}</span>
            {disclosedFigure && (
              <span className="company-activity-row__figure">{disclosedFigure}</span>
            )}
          </div>

          <div
            className="company-row-layout__price quote-meta"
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

          <span className="company-row-layout__chevron" aria-hidden="true">
            <ChevronDown
              size={16}
              strokeWidth={1.8}
              style={{
                transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            />
          </span>
        </div>
      </button>

      {/* Level 2 — Focused Inline Context Drawer */}
      <div
        id={panelId}
        className="drawer-collapse"
        data-open={isExpanded ? "true" : "false"}
        aria-hidden={!isExpanded}
        inert={!isExpanded}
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
            {/* (a) Quiet Plain-English Disclosure Context Line */}
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <div
                className="editorial-meta no-truncate-prose"
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "2px 6px",
                  color: "var(--ink-secondary)",
                }}
              >
                <span style={{ fontWeight: 500, color: "var(--ink-primary)" }}>
                  {sourceQualityLabel}
                </span>
                {isPilot && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Early pilot</span>
                  </>
                )}
                {isScaling && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Orders secured</span>
                  </>
                )}
                {isExited && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Divested</span>
                  </>
                )}
                {disclosedFigure && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span
                      className="tabular-nums"
                      style={{ color: "var(--accent-primary)", fontWeight: 500 }}
                    >
                      {disclosedFigure}
                    </span>
                  </>
                )}
              </div>

              <button
                type="button"
                tabIndex={isExpanded ? 0 : -1}
                onClick={openMethodology}
                aria-label="How Lattice organises company disclosures"
                title="About Lattice methodology"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minWidth: 44,
                  minHeight: 44,
                  margin: "-11px -10px -11px 0",
                  borderRadius: "50%",
                  color: "var(--ink-muted)",
                  flexShrink: 0,
                }}
              >
                <Info size={15} strokeWidth={1.8} aria-hidden="true" />
              </button>
            </div>

            {isExited && member.archiveBadge && (
              <p
                className="no-truncate-prose"
                style={{
                  margin: 0,
                  fontSize: "0.84rem",
                  fontWeight: 500,
                  color: "var(--axis-maturity-divested-ink)",
                  lineHeight: 1.45,
                }}
              >
                {normalizeIndianCurrencyDisplay(member.archiveBadge)}
              </p>
            )}

            {/* (b) Concise Short Paragraph */}
            <p
              className="no-truncate-prose"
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

            {/* (c) Strictly 1–2 Primary Source Links → Level 3 Reader */}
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

                  const shortLabel = formatShortSourceLabel(citation);
                  const verbatim = isVerbatimVerified(citation);

                  return (
                    <button
                      key={citation.citationId}
                      type="button"
                      className="source-link-row"
                      tabIndex={isExpanded ? 0 : -1}
                      title={citation.documentTitle}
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
                          className="no-truncate-prose"
                          style={{
                            fontSize: "0.875rem",
                            fontWeight: 500,
                            color: "var(--ink-primary)",
                            lineHeight: 1.38,
                          }}
                        >
                          {rolePrefix && (
                            <span style={{ color: "var(--ink-muted)", fontWeight: 500 }}>
                              {rolePrefix}
                            </span>
                          )}
                          {shortLabel}
                        </span>
                      </span>

                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          flexShrink: 0,
                          fontSize: "0.8125rem",
                          color: "var(--ink-muted)",
                        }}
                      >
                        <span>{verbatim ? "Verified excerpt" : "Summary"}</span>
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

            {/* (d) Quiet Footer: Cross-Theme Chips + Full Profile + Bookmark */}
            <div
              style={{
                paddingTop: 10,
                borderTop: "1px solid var(--border-subtle)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "8px 12px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 6,
                  minWidth: 0,
                  fontSize: "0.8125rem",
                }}
              >
                {(bridgeThemes.length > 0 || fallbackRetainedThemes.length > 0) && (
                  <>
                    <span style={{ color: "var(--ink-muted)", marginRight: 2 }}>
                      {isExited ? "Continuing in:" : "Also in:"}
                    </span>

                    {bridgeThemes.slice(0, 4).map(({ theme: otherTheme }) => (
                      <button
                        key={otherTheme.themeId}
                        type="button"
                        tabIndex={isExpanded ? 0 : -1}
                        className="search-hint-chip"
                        style={{ minHeight: 34, padding: "4px 10px", fontSize: "0.8125rem" }}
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
                        {getCleanThemeChipLabel(otherTheme.name, otherTheme.shortName)}
                      </button>
                    ))}

                    {fallbackRetainedThemes.slice(0, 4).map((retainedTheme) => (
                      <button
                        key={retainedTheme.themeId}
                        type="button"
                        tabIndex={isExpanded ? 0 : -1}
                        className="search-hint-chip"
                        style={{ minHeight: 34, padding: "4px 10px", fontSize: "0.8125rem" }}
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
                        {getCleanThemeChipLabel(retainedTheme.name, retainedTheme.shortName)}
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
                  style={{ fontSize: "0.84rem", minHeight: 44, padding: "0 6px" }}
                  onClick={handleOpenFullProfile}
                >
                  <span>Full profile</span>
                  <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  tabIndex={isExpanded ? 0 : -1}
                  onClick={handleSaveOrOpenTrails}
                  aria-pressed={noteSaved}
                  aria-label={
                    noteSaved
                      ? "View saved note in Trails"
                      : `Save ${member.companyName} note to Trails`
                  }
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
