import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
} from "lucide-react";
import {
  THEME_KIND_META,
  type Citation,
  type CompanyArchetype,
  type CompanyEconomicSensitivity,
  type CompanyHeroInsight,
  type CompanyProfile,
  type CompanyProfileViewProps,
  type CompanyThemeMembership,
  type ConsolidatedCitationGroup,
  type ConsolidatedSourceDocument,
  type FinancialCompositionGroup,
  type FinancialDisclosureItem,
  type FinancialExposureTable,
  type ThemeCard,
  type ThemeKind,
} from "../data/types";
import {
  consolidateCitationsByDocument,
  formatDayDelta,
  formatInrPrice,
  formatShortDate,
  formatSubindexLabel,
  isVerbatimVerified,
  normalizeIndianCurrencyDisplay,
  useLattice,
} from "../data/store";
import { CompanyLogo } from "../components/CompanyLogo";

// ---------------------------------------------------------------------------
// Editorial Copy, Abbreviation Expansion & Indian Unit Helpers (Non-Verbatim Only)
// ---------------------------------------------------------------------------

/** Normalizes non-verbatim display prose to Indian currency units and plain English. */
function formatDisplayText(text: string): string {
  const withIndianUnits = normalizeIndianCurrencyDisplay(text);
  return withIndianUnits
    .replace(/\bOB\b/g, "order book")
    .replace(/\bEBLR\b/g, "repo-linked lending rate")
    .replace(/\bMTM\b/g, "mark-to-market")
    .replace(/\bHFCs\b/g, "housing finance companies")
    .replace(/\bHFC\b/g, "housing finance company")
    .replace(/\bEOP\b/g, "period-end");
}

/** Keeps intros crisp at 1–2 plain-English sentences without repeating legal boilerplate. */
function takeConciseSentences(text: string, maxSentences = 1): string {
  const cleaned = formatDisplayText(text).replace(/\s+/g, " ").trim();
  if (!cleaned) return "";

  const sentences: string[] = [];
  let start = 0;
  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (ch !== "." && ch !== "?" && ch !== "!") continue;
    const next = cleaned[i + 1];
    if (ch === "." && i > 0 && /\d/.test(cleaned[i - 1]) && next && /\d/.test(next)) continue;
    const prefix = cleaned.slice(Math.max(0, i - 6), i + 1);
    if (/\b(?:Ltd|Pvt|Co|No|St|Dr|Mr|Ms|Inc|Corp|vs|approx)\.$/i.test(prefix)) continue;
    if (next && next !== " ") continue;

    sentences.push(cleaned.slice(start, i + 1).trim());
    start = i + 1;
    if (sentences.length >= maxSentences) break;
  }

  if (sentences.length === 0) return cleaned;
  return sentences.join(" ");
}

function displayShortThemeName(theme: ThemeCard): string {
  if (theme.shortName && theme.shortName.trim().length > 0) {
    return theme.shortName.trim();
  }
  return theme.name.trim();
}

function isFinancialInstitutionIndustry(industry: string): boolean {
  return /\b(financial\s+services|bank|insurance|nbfc|broking|capital\s+markets)\b/i.test(
    industry
  );
}

/**
 * Returns a genuinely disclosed quantitative figure ONLY when it reports a real company
 * number (excluding generic materiality bucket labels or caveats).
 */
function getDisclosedFigureFromString(rawInput?: string | null): string | null {
  const raw = rawInput?.trim();
  if (!raw) return null;

  if (
    /\(\s*(?:>25%|<5%|5\s*[–-]\s*25%)\s*(?:rev(?:enue)?|of\s+operations)?\s*\)|(?:pre-commercial|early\s+evaluation)\s*·\s*<5%|\b(?:core\s+(?:export\s+)?business(?:\s+pillar)?|meaningful\s+line|small\s+disclosed\s+line|small\s*\(|major\s*\(|minor\b|not\s+broken\s+out|not\s+quantified|undisclosed|not\s+treated\s+as|never\s+used\s+to\s+infer|not\s+split|not\s+separately|below\s+threshold|international\s+markets|gaining\s+oem\s+wins)\b/i.test(
      raw
    )
  ) {
    return null;
  }

  if (
    !/(?:₹|Rs\.?\s*\d|\d+(?:\.\d+)?\s*%|\d[\d,]*(?:\.\d+)?\s*(?:cr|crore|bn|lakh|gw|mw|mtpa)\b)/i.test(
      raw
    )
  ) {
    return null;
  }

  return formatDisplayText(raw);
}

function getCollapsedDisclosedFigure(member: CompanyThemeMembership): string | null {
  return getDisclosedFigureFromString(member.plainShareSummary);
}

/** Rare clarifying flag shown on collapsed rows ONLY when needed to prevent misunderstanding. */
function getClarifyingStageFlag(
  member: CompanyThemeMembership
): { readonly label: string; readonly tone: "pilot" | "exited" } | null {
  if (
    member.status === "EXITED_DIVESTED" ||
    member.classification.commercialMaturity === "DIVESTED_WINDING_DOWN"
  ) {
    return { label: "Exited", tone: "exited" };
  }
  if (member.classification.commercialMaturity === "PILOT_MOU_RD") {
    return { label: "Pilot", tone: "pilot" };
  }
  return null;
}

// ---------------------------------------------------------------------------
// Consolidated Expanded-Row Citations (V6 — Zero Duplicate Document Rows!)
// ---------------------------------------------------------------------------

function ConsolidatedRowCitations({
  citations,
  companyName,
  nseSymbol,
  themeName,
  isin,
  isRowOpen,
  onOpenCitation,
}: {
  readonly citations: readonly Citation[];
  readonly companyName: string;
  readonly nseSymbol: string;
  readonly themeName: string;
  readonly isin: string;
  readonly isRowOpen: boolean;
  readonly onOpenCitation: (cit: Citation) => void;
}) {
  const groups = useMemo(() => consolidateCitationsByDocument(citations), [citations]);
  const [expandedDocKey, setExpandedDocKey] = useState<string | null>(null);

  if (groups.length === 0) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {groups.slice(0, 3).map((group: ConsolidatedCitationGroup) => {
        if (group.citations.length === 1) {
          const cit = group.citations[0];
          const metaLine = [group.pagesLabel, group.filingDate ? formatShortDate(group.filingDate) : null]
            .filter(Boolean)
            .join(" · ");

          return (
            <button
              key={group.docKey}
              type="button"
              tabIndex={isRowOpen ? 0 : -1}
              className="source-link-row"
              onClick={() => onOpenCitation(cit)}
            >
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  minWidth: 0,
                  fontSize: "0.84rem",
                  fontWeight: 500,
                  color: "var(--ink-primary)",
                }}
              >
                <FileText size={15} color="var(--accent-primary)" aria-hidden="true" />
                <span className="no-truncate-prose">
                  {group.title}
                  {metaLine ? (
                    <span style={{ color: "var(--ink-muted)", fontWeight: 400 }}>
                      {" "}
                      · {metaLine}
                    </span>
                  ) : null}
                </span>
              </span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: "0.8125rem",
                  color: "var(--accent-primary)",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                <span>{isVerbatimVerified(cit) ? "Verified excerpt" : "Summary"}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </span>
            </button>
          );
        }

        const isGroupOpen = expandedDocKey === group.docKey;
        const metaParts = [group.pagesLabel, group.excerptCountLabel].filter(Boolean);

        return (
          <div key={group.docKey} className="consolidated-source-row">
            <button
              type="button"
              tabIndex={isRowOpen ? 0 : -1}
              aria-expanded={isGroupOpen}
              onClick={() =>
                setExpandedDocKey((prev) => (prev === group.docKey ? null : group.docKey))
              }
              style={{
                width: "100%",
                textAlign: "left",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                minHeight: 36,
              }}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="consolidated-source-row__head">
                  <span
                    className="consolidated-source-row__title no-truncate-prose"
                    style={{ display: "inline-flex", alignItems: "center", gap: 7 }}
                  >
                    <FileText size={14} color="var(--accent-primary)" aria-hidden="true" />
                    <span>{group.title}</span>
                  </span>
                </div>
                {metaParts.length > 0 && (
                  <p className="consolidated-source-row__meta no-truncate-prose">
                    {metaParts.join(" · ")}
                  </p>
                )}
              </div>

              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: "0.8125rem",
                  fontWeight: 500,
                  color: "var(--accent-primary)",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                <span>{isGroupOpen ? "Hide" : "Excerpts"}</span>
                {isGroupOpen ? (
                  <ChevronUp size={14} aria-hidden="true" />
                ) : (
                  <ChevronDown size={14} aria-hidden="true" />
                )}
              </span>
            </button>

            {isGroupOpen && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  paddingTop: 6,
                  borderTop: "1px solid var(--border-subtle)",
                }}
                aria-label={`${companyName} (${nseSymbol}) supporting excerpts in ${themeName}`}
                data-isin={isin}
              >
                {group.citations.map((cit, cIdx) => {
                  const pageLabel =
                    typeof cit.pageNumber === "number" && Number.isFinite(cit.pageNumber)
                      ? `Page ${cit.pageNumber}`
                      : cit.pageRef || `Excerpt ${cIdx + 1}`;
                  return (
                    <button
                      key={cit.citationId}
                      type="button"
                      tabIndex={isRowOpen ? 0 : -1}
                      className="source-link-row"
                      style={{ minHeight: 40, padding: "6px 10px" }}
                      onClick={() => onOpenCitation(cit)}
                    >
                      <span
                        className="no-truncate-prose"
                        style={{
                          fontSize: "0.82rem",
                          color: "var(--ink-secondary)",
                        }}
                      >
                        <strong style={{ color: "var(--ink-primary)", fontWeight: 500 }}>
                          {pageLabel}
                        </strong>
                        {cit.claimFacet ? ` · ${formatDisplayText(cit.claimFacet)}` : ""}
                      </span>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          fontSize: "0.8rem",
                          color: "var(--accent-primary)",
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                        }}
                      >
                        <span>{isVerbatimVerified(cit) ? "Verified excerpt" : "Summary"}</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Compact Business Composition Visualisation (Archetype-Aware, Collapsed Notes)
// ---------------------------------------------------------------------------

function HeroInsightCard({
  insight,
  archetype,
}: {
  readonly insight: CompanyHeroInsight;
  readonly archetype?: CompanyArchetype | null;
}) {
  // Never force a bank into a 100% single-bar mix (banks have distinct deposits/advances/fee bases)
  const showBars =
    archetype !== "bank" &&
    Array.isArray(insight.proportionBars) &&
    insight.proportionBars.length >= 2;

  const sourcePageSuffix =
    insight.sourcePage !== null &&
    insight.sourcePage !== undefined &&
    String(insight.sourcePage).trim() !== ""
      ? ` · p. ${insight.sourcePage}`
      : "";

  const subtitleText = insight.subtitle ? formatDisplayText(insight.subtitle) : null;
  const periodInSubtitle =
    Boolean(subtitleText && insight.period) &&
    subtitleText!.toLowerCase().includes(insight.period.trim().toLowerCase());

  const metaParts = [
    !periodInSubtitle ? insight.period : null,
    insight.scope || null,
  ].filter(Boolean);

  // Tuck accounting qualifications / methodology caveats cleanly behind a collapsed Notes toggle
  const noteLines: string[] = [];
  if (insight.caveat && insight.caveat.trim().length > 0) {
    noteLines.push(formatDisplayText(insight.caveat.trim()));
  }
  if (
    insight.isCalculated &&
    !noteLines.some((line) => /calculat/i.test(line))
  ) {
    noteLines.push("Calculated from reported company figures.");
  }

  return (
    <section
      aria-label={insight.label}
      className="company-hero-insight"
      data-company-archetype={archetype ?? "general"}
    >
      <div className="company-hero-insight__top">
        <p className="company-hero-insight__value">
          {formatDisplayText(insight.headlineValue)}
        </p>
        <p className="company-hero-insight__label no-truncate-prose">
          {formatDisplayText(insight.label)}
        </p>
        {subtitleText && (
          <p className="company-hero-insight__subtitle no-truncate-prose">
            {subtitleText}
          </p>
        )}
      </div>

      {showBars && insight.proportionBars && (
        <div className="company-hero-insight__bars" style={{ gap: 4, paddingTop: 4 }}>
          {insight.proportionBars.map((bar, idx) => {
            const pctWidth = Math.max(
              0,
              Math.min(100, Number.isFinite(bar.valuePct) ? bar.valuePct : 0)
            );
            const fillMod =
              bar.accent === "secondary" || (bar.accent === undefined && idx === 1)
                ? "company-hero-insight__bar-fill company-hero-insight__bar-fill--secondary"
                : bar.accent === "muted" || (bar.accent === undefined && idx >= 2)
                  ? "company-hero-insight__bar-fill company-hero-insight__bar-fill--muted"
                  : "company-hero-insight__bar-fill";

            return (
              <div
                key={`${bar.label}-${idx}`}
                className="company-hero-insight__bar-row"
                style={{ gap: 2 }}
              >
                <div className="company-hero-insight__bar-head">
                  <span className="no-truncate-prose" style={{ fontWeight: idx === 0 ? 600 : 500 }}>
                    {formatDisplayText(bar.label)}
                  </span>
                  <span className="tabular-nums" style={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                    {formatDisplayText(bar.formattedValue)}
                  </span>
                </div>
                <div className="company-hero-insight__bar-track" style={{ height: 6 }} aria-hidden="true">
                  <div className={fillMod} style={{ width: `${pctWidth}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {(metaParts.length > 0 || insight.sourceDocumentTitle || noteLines.length > 0) && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
          }}
        >
          {(metaParts.length > 0 || insight.sourceDocumentTitle) && (
            <p className="company-hero-insight__meta no-truncate-prose">
              {metaParts.join(" · ")}
              {insight.sourceDocumentTitle && (
                <>
                  {metaParts.length > 0 ? " · " : ""}
                  {insight.sourceUrl ? (
                    <a
                      href={insight.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "var(--accent-primary)" }}
                    >
                      {insight.sourceDocumentTitle}
                      {sourcePageSuffix} ↗
                    </a>
                  ) : (
                    <span>
                      {insight.sourceDocumentTitle}
                      {sourcePageSuffix}
                    </span>
                  )}
                </>
              )}
            </p>
          )}

          {noteLines.length > 0 && (
            <details style={{ margin: 0 }}>
              <summary
                style={{
                  cursor: "pointer",
                  fontSize: "0.78rem",
                  fontWeight: 500,
                  color: "var(--ink-muted)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  listStyle: "none",
                  paddingBlock: 2,
                }}
              >
                <span>Notes</span>
                <ChevronDown size={13} aria-hidden="true" />
              </summary>
              <div
                style={{
                  marginTop: 5,
                  paddingTop: 5,
                  borderTop: "1px solid var(--border-subtle)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                }}
              >
                {noteLines.map((line, i) => (
                  <p
                    key={i}
                    className="company-hero-insight__meta no-truncate-prose"
                    style={{ color: "var(--ink-secondary)" }}
                  >
                    {line}
                  </p>
                ))}
              </div>
            </details>
          )}
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Detailed Financial Disclosures Subcomponents (Zero Row-by-Row Repetition)
// ---------------------------------------------------------------------------

function HeadlineFactCard({ item }: { readonly item: FinancialDisclosureItem }) {
  const metaParts = [item.period, item.scope].filter((p) => p && p.trim().length > 0);
  const showDenominator =
    item.denominator &&
    item.denominator.trim().length > 0 &&
    !item.reportedCategory.toLowerCase().includes(item.denominator.toLowerCase());
  const sourcePageSuffix =
    item.sourcePage !== null &&
    item.sourcePage !== undefined &&
    String(item.sourcePage).trim() !== ""
      ? ` · p. ${item.sourcePage}`
      : "";

  return (
    <article className="financial-fact-card">
      <div className="financial-fact-card__value">
        {formatDisplayText(item.valueDisplay || item.formattedValue)}
      </div>
      <div className="financial-fact-card__label no-truncate-prose">
        {formatDisplayText(item.reportedCategory)}
      </div>
      {(metaParts.length > 0 || showDenominator || item.isCalculated) && (
        <div className="financial-fact-card__meta no-truncate-prose">
          {[
            showDenominator ? formatDisplayText(item.denominator) : null,
            ...metaParts,
            item.isCalculated && !/calc/i.test(item.note ?? "")
              ? "Calculated from reported figures"
              : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </div>
      )}
      {item.note && (
        <p
          className="editorial-meta no-truncate-prose"
          style={{ marginTop: 4, color: "var(--ink-secondary)", lineHeight: 1.45 }}
        >
          {formatDisplayText(item.note)}
        </p>
      )}
      {item.sourceDocumentTitle && (
        <div className="financial-fact-card__meta" style={{ marginTop: 4 }}>
          {item.sourceUrl ? (
            <a
              href={item.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--accent-primary)", fontSize: "0.78rem" }}
            >
              {item.sourceDocumentTitle}
              {sourcePageSuffix} ↗
            </a>
          ) : (
            <span style={{ fontSize: "0.78rem" }}>
              {item.sourceDocumentTitle}
              {sourcePageSuffix}
            </span>
          )}
        </div>
      )}
    </article>
  );
}

/**
 * Clean 3-column (`Category | Value | Share (calc.)`) or 2-column (`Category | Disclosed figure`)
 * table card. Prints period, denominator, methodology, and source ONCE beneath the table
 * and tucks longer notes into an expandable disclosure.
 */
function SelectedExposureTableBlock({ table }: { readonly table: FinancialExposureTable }) {
  const hasCalcShareCol = table.rows.some(
    (r) => typeof r.calculatedSharePct === "number" && Number.isFinite(r.calculatedSharePct)
  );

  const footnoteParts: string[] = [];
  const contextLine = [
    table.period,
    table.scope,
    table.denominator ? formatDisplayText(table.denominator) : null,
  ]
    .filter((v) => v && v.trim().length > 0)
    .join(" · ");
  if (contextLine) footnoteParts.push(contextLine);
  if (table.methodologyNote && table.methodologyNote.trim()) {
    footnoteParts.push(formatDisplayText(table.methodologyNote.trim()));
  }

  const firstRowSource = table.rows.find((r) => r.sourceDocumentTitle);
  const docTitle = table.sourceDocumentTitle || firstRowSource?.sourceDocumentTitle || null;
  const docUrl = table.sourceUrl || firstRowSource?.sourceUrl || null;
  const docPage =
    table.sourcePage !== null && table.sourcePage !== undefined
      ? table.sourcePage
      : firstRowSource?.sourcePage ?? null;
  const docPageSuffix =
    docPage !== null && docPage !== undefined && String(docPage).trim() !== ""
      ? ` · p. ${docPage}`
      : "";

  const methodologyNorm = (table.methodologyNote ?? "").trim().toLowerCase();
  const tableNoteNorm = (table.note ?? "").trim().toLowerCase();
  const nonEmptyRowNotes = table.rows
    .map((r) => ({ category: r.reportedCategory, note: (r.note ?? "").trim() }))
    .filter(
      (x) =>
        x.note.length > 0 &&
        x.note.toLowerCase() !== methodologyNorm &&
        x.note.toLowerCase() !== tableNoteNorm
    );

  const noteGroups = new Map<string, { note: string; categories: string[] }>();
  for (const entry of nonEmptyRowNotes) {
    const key = entry.note.toLowerCase();
    const existing = noteGroups.get(key);
    if (existing) {
      if (!existing.categories.includes(entry.category)) {
        existing.categories.push(entry.category);
      }
    } else {
      noteGroups.set(key, { note: entry.note, categories: [entry.category] });
    }
  }
  const consolidatedRowNotes = Array.from(noteGroups.values());

  const sharedSingleRowNote =
    !table.methodologyNote &&
    consolidatedRowNotes.length === 1 &&
    nonEmptyRowNotes.length >= Math.min(2, table.rows.length) &&
    consolidatedRowNotes[0].note.length <= 160
      ? consolidatedRowNotes[0].note
      : null;

  if (sharedSingleRowNote) {
    footnoteParts.push(formatDisplayText(sharedSingleRowNote));
  }

  const detailsRowNotes = sharedSingleRowNote ? [] : consolidatedRowNotes;
  const hasExpandableNotes = Boolean(
    (table.note && table.note.trim().length > 0) || detailsRowNotes.length > 0
  );

  return (
    <div className="financial-table-card">
      <h3 className="editorial-h3" style={{ fontSize: "1.02rem", fontWeight: 600 }}>
        {formatDisplayText(table.groupTitle)}
      </h3>

      <div className="financial-exposure-table-wrap">
        <table
          className={
            hasCalcShareCol
              ? "financial-exposure-table financial-exposure-table--3col"
              : "financial-exposure-table"
          }
        >
          <thead>
            <tr>
              <th scope="col">Category</th>
              <th scope="col">{hasCalcShareCol ? "Value" : "Disclosed figure"}</th>
              {hasCalcShareCol && <th scope="col">Share (calc.)</th>}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => {
              const valueCell = formatDisplayText(row.valueDisplay || row.formattedValue);
              return (
                <tr key={row.id}>
                  <td className="no-truncate-prose" style={{ fontWeight: 500 }}>
                    {formatDisplayText(row.reportedCategory)}
                  </td>
                  <td style={{ fontWeight: 600 }}>{valueCell}</td>
                  {hasCalcShareCol && (
                    <td style={{ color: "var(--ink-secondary)" }}>
                      {typeof row.calculatedSharePct === "number" &&
                      Number.isFinite(row.calculatedSharePct)
                        ? `${row.calculatedSharePct.toFixed(1)}%`
                        : "—"}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {(footnoteParts.length > 0 || table.sourceNote || docTitle) && (
        <p className="financial-table-footnote no-truncate-prose">
          {footnoteParts.join(". ")}
          {table.sourceNote ? (
            <>
              {footnoteParts.length > 0 ? " · " : ""}
              {formatDisplayText(table.sourceNote)}
            </>
          ) : docTitle ? (
            <>
              {footnoteParts.length > 0 ? " · Source: " : "Source: "}
              {docUrl ? (
                <a
                  href={docUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "var(--accent-primary)" }}
                >
                  {docTitle}
                  {docPageSuffix} ↗
                </a>
              ) : (
                <span>
                  {docTitle}
                  {docPageSuffix}
                </span>
              )}
            </>
          ) : null}
        </p>
      )}

      {hasExpandableNotes && (
        <details className="editorial-details" style={{ marginTop: 2 }}>
          <summary
            style={{ padding: "10px 14px", minHeight: 42, fontSize: "0.84rem", fontWeight: 500 }}
          >
            <span>Notes &amp; methodology</span>
            <ChevronDown size={15} color="var(--ink-muted)" aria-hidden="true" />
          </summary>
          <div
            style={{
              padding: "0 14px 12px",
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}
          >
            {table.note && (
              <p className="editorial-meta no-truncate-prose" style={{ color: "var(--ink-secondary)" }}>
                {formatDisplayText(table.note)}
              </p>
            )}
            {detailsRowNotes.map((item, idx) => (
              <p
                key={`${table.id}-note-${idx}`}
                className="editorial-meta no-truncate-prose"
                style={{ color: "var(--ink-secondary)" }}
              >
                {item.categories.length === 1 ? (
                  <>
                    <strong style={{ color: "var(--ink-primary)" }}>
                      {formatDisplayText(item.categories[0])}:
                    </strong>{" "}
                    {formatDisplayText(item.note)}
                  </>
                ) : (
                  formatDisplayText(item.note)
                )}
              </p>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

function CompositionChartBlock({ group }: { readonly group: FinancialCompositionGroup }) {
  const contextMeta = [
    group.denominator ? formatDisplayText(group.denominator) : null,
    group.period,
    group.scope,
  ]
    .filter((v) => v && v.trim().length > 0)
    .join(" · ");

  return (
    <div className="financial-table-card">
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <h3 className="editorial-h3" style={{ fontSize: "1.02rem", fontWeight: 600 }}>
          {formatDisplayText(group.groupTitle)}
        </h3>
        {contextMeta && <p className="editorial-meta no-truncate-prose">{contextMeta}</p>}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
        {group.segments.map((seg) => {
          const pctWidth = Math.max(0, Math.min(100, Number.isFinite(seg.value) ? seg.value : 0));
          return (
            <div key={seg.id} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <span
                  className="no-truncate-prose"
                  style={{ fontSize: "0.9rem", fontWeight: 500, color: "var(--ink-primary)" }}
                >
                  {formatDisplayText(seg.reportedCategory)}
                </span>
                <span
                  className="tabular-nums"
                  style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--ink-primary)" }}
                >
                  {formatDisplayText(seg.valueDisplay || seg.formattedValue)}
                </span>
              </div>

              <div
                aria-hidden="true"
                style={{
                  height: 7,
                  width: "100%",
                  borderRadius: "var(--radius-pill)",
                  backgroundColor: "var(--surface-inset)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${pctWidth}%`,
                    borderRadius: "var(--radius-pill)",
                    backgroundColor: "var(--accent-primary)",
                  }}
                />
              </div>

              {seg.note && (
                <p className="editorial-meta no-truncate-prose" style={{ fontSize: "0.8rem" }}>
                  {formatDisplayText(seg.note)}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {group.note && (
        <p className="financial-table-footnote no-truncate-prose">
          {formatDisplayText(group.note)}
        </p>
      )}
    </div>
  );
}

/** Returns true ONLY when a composition chart is an exact 1:1 duplicate of heroInsight.proportionBars. */
function isDuplicateOfHeroBars(
  group: FinancialCompositionGroup,
  heroInsight: CompanyHeroInsight | null
): boolean {
  if (!heroInsight?.proportionBars || heroInsight.proportionBars.length < 2) return false;
  if (group.segments.length !== heroInsight.proportionBars.length) return false;

  return group.segments.every((seg, i) => {
    const bar = heroInsight.proportionBars![i];
    if (!bar) return false;
    const sameLabel =
      seg.reportedCategory.trim().toLowerCase() === bar.label.trim().toLowerCase();
    const closePct = Math.abs(seg.value - bar.valuePct) < 0.25;
    return sameLabel && closePct;
  });
}

// ---------------------------------------------------------------------------
// Related Companies Types
// ---------------------------------------------------------------------------

type ConnectionFilter = "all" | "shared" | "supply";

interface RelatedCompanyCard {
  readonly company: CompanyProfile;
  readonly category: "shared" | "supply";
  readonly badgeLabel: string;
  readonly explanation: string;
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export function CompanyProfileView({
  symbol,
  fromOrigin,
  fromLabel,
  fromThemeId,
  fromPartId,
  fromStageId,
  fromScenarioDir,
}: CompanyProfileViewProps) {
  const {
    atlas,
    roster,
    getCompany,
    getTheme,
    getQuote,
    getCompanyLogoPath,
    getCompanyIllustration,
    getCompanyMemberships,
    getCompanyEconomicSensitivities,
    getCompanyFinancialDisclosures,
    getConsolidatedCompanySources,
    getAssemblyForTheme,
    getVisualStoriesForTheme,
    resolveThemeId,
    navigate,
    goBack,
    openCitation,
    saveNote,
    hasSavedNote,
  } = useLattice();

  const company = getCompany(symbol);
  const { active, exited } = getCompanyMemberships(symbol);
  const financialDisclosures = getCompanyFinancialDisclosures(symbol);
  const consolidatedSources = getConsolidatedCompanySources(symbol);
  // V6 P0: Strictly company-specific economic sensitivities (ZERO business-theme inheritance!)
  const companySensitivities: readonly CompanyEconomicSensitivity[] =
    getCompanyEconomicSensitivities(symbol);

  const resolvedFromThemeId = fromThemeId ? resolveThemeId(fromThemeId) : undefined;
  const fromTheme = resolvedFromThemeId ? getTheme(resolvedFromThemeId) : undefined;
  const fromAssembly = resolvedFromThemeId ? getAssemblyForTheme(resolvedFromThemeId) : undefined;
  const fromPart = useMemo(
    () =>
      fromPartId && fromAssembly
        ? fromAssembly.parts.find((p) => p.id === fromPartId)
        : undefined,
    [fromAssembly, fromPartId]
  );

  const fromStage = useMemo(() => {
    if (!fromStageId || !resolvedFromThemeId) return undefined;
    const stories = getVisualStoriesForTheme(resolvedFromThemeId);
    for (const story of stories) {
      const node = story.nodes.find((n) => n.id === fromStageId);
      if (node) return node;
    }
    return undefined;
  }, [fromStageId, getVisualStoriesForTheme, resolvedFromThemeId]);

  const quote = company ? getQuote(company.nseSymbol, company.isin) : getQuote(symbol);

  const [expandedThemeIds, setExpandedThemeIds] = useState<ReadonlySet<string>>(() => new Set());
  const [expandedSourceIds, setExpandedSourceIds] = useState<ReadonlySet<string>>(() => new Set());
  const [selectedTraitId, setSelectedTraitId] = useState<string | null>(null);
  const [connectionFilter, setConnectionFilter] = useState<ConnectionFilter>("all");

  const toggleThemeRow = (themeId: string) => {
    setExpandedThemeIds((prev) => {
      const next = new Set(prev);
      if (next.has(themeId)) {
        next.delete(themeId);
      } else {
        next.add(themeId);
      }
      return next;
    });
  };

  const toggleSourceCard = (canonicalId: string) => {
    setExpandedSourceIds((prev) => {
      const next = new Set(prev);
      if (next.has(canonicalId)) {
        next.delete(canonicalId);
      } else {
        next.add(canonicalId);
      }
      return next;
    });
  };

  // Resolve the arrival context theme (matches clicked component, stage, or ?from= theme/scenario)
  const arrivalThemeId = useMemo(() => {
    const activeIds = new Set(active.map((item) => item.theme.themeId));
    if (fromPart?.linkedThemeId) {
      const linked = resolveThemeId(fromPart.linkedThemeId);
      if (activeIds.has(linked)) return linked;
    }
    if (fromStage?.linkedThemeId) {
      const linked = resolveThemeId(fromStage.linkedThemeId);
      if (activeIds.has(linked)) return linked;
    }
    if (resolvedFromThemeId && activeIds.has(resolvedFromThemeId)) {
      return resolvedFromThemeId;
    }
    if (resolvedFromThemeId === "thm_metro_urban_rail") {
      if (activeIds.has("thm_railway_braking_systems")) return "thm_railway_braking_systems";
      if (activeIds.has("thm_railway_modernisation")) return "thm_railway_modernisation";
    }
    return undefined;
  }, [active, fromPart, fromStage, resolveThemeId, resolvedFromThemeId]);

  const arrivalContextLabel = useMemo(() => {
    if (!fromTheme) return null;
    const base = displayShortThemeName(fromTheme);
    if (fromPart?.label) return `Explored from ${base} · ${fromPart.label}`;
    if (fromStage?.label) return `Explored from ${base} · ${fromStage.label}`;
    if (fromScenarioDir) {
      const dirLabel = fromScenarioDir === "rises" ? "Rising case" : "Falling case";
      return `Explored from ${base} · ${dirLabel}`;
    }
    return `Explored from ${base}`;
  }, [fromPart, fromScenarioDir, fromStage, fromTheme]);

  // Group active memberships cleanly by Theme Kind with context-first ordering
  const groupedActive = useMemo(() => {
    const business: { readonly theme: ThemeCard; readonly member: CompanyThemeMembership }[] = [];
    const financial: { readonly theme: ThemeCard; readonly member: CompanyThemeMembership }[] = [];
    const macro: { readonly theme: ThemeCard; readonly member: CompanyThemeMembership }[] = [];

    for (const item of active) {
      if (item.theme.themeKind === "FINANCIAL_CHARACTERISTIC") {
        financial.push(item);
      } else if (item.theme.themeKind === "MACRO_SCENARIO") {
        macro.push(item);
      } else {
        business.push(item);
      }
    }

    business.sort((a, b) => {
      const aArr = a.theme.themeId === arrivalThemeId ? 0 : 1;
      const bArr = b.theme.themeId === arrivalThemeId ? 0 : 1;
      if (aArr !== bArr) return aArr - bArr;
      const aPrim = a.member.isPrimaryBusiness ? 0 : 1;
      const bPrim = b.member.isPrimaryBusiness ? 0 : 1;
      return aPrim - bPrim;
    });

    if (arrivalThemeId) {
      financial.sort((a, b) =>
        a.theme.themeId === arrivalThemeId ? -1 : b.theme.themeId === arrivalThemeId ? 1 : 0
      );
      macro.sort((a, b) =>
        a.theme.themeId === arrivalThemeId ? -1 : b.theme.themeId === arrivalThemeId ? 1 : 0
      );
    }

    return { business, financial, macro };
  }, [active, arrivalThemeId]);

  // Compact contextual discovery note (integrated neatly inside Business activities, zero hero bloat)
  const discoveryCallout = useMemo(() => {
    if (!fromTheme) return null;
    const matchedEntry =
      active.find((item) => item.theme.themeId === arrivalThemeId) ??
      active.find((item) => item.theme.themeId === resolvedFromThemeId) ??
      exited.find((item) => item.theme.themeId === resolvedFromThemeId);

    const explanation = matchedEntry
      ? formatDisplayText(
          matchedEntry.member.economicRole ||
            matchedEntry.member.roleSummary ||
            matchedEntry.member.contextualThesis ||
            matchedEntry.member.contextThesis
        )
      : fromPart?.shortRole || fromPart?.explanation
        ? formatDisplayText(fromPart.shortRole || fromPart.explanation || "")
        : null;

    if (!explanation) return null;

    return {
      eyebrow: arrivalContextLabel || `From ${displayShortThemeName(fromTheme)}`,
      body: takeConciseSentences(explanation, 1),
    };
  }, [active, arrivalContextLabel, arrivalThemeId, exited, fromPart, fromTheme, resolvedFromThemeId]);

  // Primary business theme ID (passed to V6 nullable audited resolver)
  const primaryBusinessThemeId = useMemo(() => {
    const primary = groupedActive.business.find((item) => item.member.isPrimaryBusiness);
    return primary?.theme.themeId ?? groupedActive.business[0]?.theme.themeId ?? null;
  }, [groupedActive.business]);

  // V6 P0: Audited nullable illustration resolver (returns null cleanly rather than a wrong picture!)
  const companyIllus = company
    ? getCompanyIllustration(company.nseSymbol, primaryBusinessThemeId)
    : null;
  const resolvedIllusSrc = companyIllus?.src ?? null;
  const resolvedIllusFallback = companyIllus?.fallbackSrc ?? null;

  const [activeIllusSrc, setActiveIllusSrc] = useState<string | null>(resolvedIllusSrc);
  const [illusFailed, setIllusFailed] = useState<boolean>(false);

  useEffect(() => {
    setActiveIllusSrc(resolvedIllusSrc);
    setIllusFailed(false);
  }, [resolvedIllusSrc, symbol, primaryBusinessThemeId]);

  // §12 PERMANENT FIX + Default-Collapsed Rule:
  // Key initialization strictly on navigation identity via ref so every company visit starts
  // cleanly collapsed (`null`) and manual expand/collapse toggles NEVER snap back!
  const initKey = `${symbol.toUpperCase()}::${resolvedFromThemeId ?? ""}::${fromPartId ?? ""}::${fromStageId ?? ""}::${fromScenarioDir ?? ""}`;
  const lastInitKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!atlas || !company) return;
    if (lastInitKeyRef.current === initKey) return;
    lastInitKeyRef.current = initKey;

    setExpandedThemeIds(new Set());
    setExpandedSourceIds(new Set());
    setSelectedTraitId(null);
    setConnectionFilter("all");
  }, [atlas, company, initKey]);

  // Related companies (STRICTLY company-specific: shared active business themes + curated company neighbors ONLY;
  // NEVER inherits broad theme-level supply-chain transferNotes onto individual sub-segment companies!)
  const relatedCompanies = useMemo<readonly RelatedCompanyCard[]>(() => {
    if (!atlas || !company) return [];

    const selfSym = company.nseSymbol.toUpperCase();
    const cards: RelatedCompanyCard[] = [];
    const seen = new Set<string>([selfSym]);

    const sharedCounts = new Map<
      string,
      { profile: CompanyProfile; themeNames: string[]; score: number; isCuratedPeer: boolean }
    >();
    const curatedPeers = new Set(
      (company.supplyChainNeighbors?.peers ?? []).map((s) => s.toUpperCase())
    );

    for (const { theme, member } of groupedActive.business) {
      const label = displayShortThemeName(theme);
      const themeWeight = member.isPrimaryBusiness ? 2 : 1;
      for (const m of theme.activeMembers) {
        const sym = m.nseSymbol.toUpperCase();
        if (sym === selfSym) continue;
        const profile = getCompany(sym);
        if (!profile) continue;
        const existing = sharedCounts.get(sym);
        if (existing) {
          if (!existing.themeNames.includes(label)) {
            existing.themeNames.push(label);
            existing.score += themeWeight;
          }
        } else {
          sharedCounts.set(sym, {
            profile,
            themeNames: [label],
            score: themeWeight + (curatedPeers.has(sym) ? 4 : 0),
            isCuratedPeer: curatedPeers.has(sym),
          });
        }
      }
    }

    const sortedShared = Array.from(sharedCounts.values()).sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.themeNames.length !== a.themeNames.length)
        return b.themeNames.length - a.themeNames.length;
      return a.profile.companyName.localeCompare(b.profile.companyName);
    });

    const curatedSupplyEntries: { readonly symbol: string; readonly badgeLabel: string }[] = [
      ...(company.supplyChainNeighbors?.upstream ?? []).map((s) => ({
        symbol: s.toUpperCase(),
        badgeLabel: "Adjacent upstream industry",
      })),
      ...(company.supplyChainNeighbors?.downstream ?? []).map((s) => ({
        symbol: s.toUpperCase(),
        badgeLabel: "Adjacent downstream industry",
      })),
    ];

    const maxShared = curatedSupplyEntries.length > 0 ? 4 : 6;

    for (const entry of sortedShared.slice(0, maxShared)) {
      const sym = entry.profile.nseSymbol.toUpperCase();
      if (seen.has(sym) || entry.themeNames.length === 0) continue;
      seen.add(sym);
      const explanation =
        entry.themeNames.length >= 2
          ? `Also operates in ${entry.themeNames[0]} and ${entry.themeNames[1]}.`
          : `Also operates in ${entry.themeNames[0]}.`;

      cards.push({
        company: entry.profile,
        category: "shared",
        badgeLabel: "Shared activity",
        explanation,
      });
    }

    // Add ONLY explicitly curated company-level supply-chain neighbors using THAT company's own business summary
    let supplyAdded = 0;
    for (const entry of curatedSupplyEntries) {
      if (seen.has(entry.symbol)) continue;
      const profile = getCompany(entry.symbol);
      if (!profile) continue;
      seen.add(entry.symbol);
      const neighborSummary = takeConciseSentences(
        profile.whatItDoes || profile.businessEssence || profile.legacyNseIndustry,
        1
      );
      cards.push({
        company: profile,
        category: "supply",
        badgeLabel: entry.badgeLabel,
        explanation: neighborSummary,
      });
      supplyAdded += 1;
      if (supplyAdded >= 4) break;
    }

    return cards;
  }, [atlas, company, getCompany, groupedActive.business]);

  if (!atlas || !company) {
    return (
      <div className="reading-column">
        <section className="editorial-loading-card">
          <h1 className="editorial-h2">Company not found ({symbol})</h1>
          <p className="editorial-prose" style={{ maxWidth: "44ch" }}>
            This ticker is not in the current NIFTY 500 snapshot.
          </p>
          <button type="button" className="btn-primary" onClick={goBack}>
            Back to Atlas
          </button>
        </section>
      </div>
    );
  }

  const hasArtwork = Boolean(companyIllus && activeIllusSrc && !illusFailed);
  const isSavedCompany = hasSavedNote(company.nseSymbol, undefined);
  const isPendingResearch =
    company.coverageStatus === "PENDING_RESEARCH" && active.length === 0;
  const rosterDate = formatShortDate(
    roster?.effectiveDate ?? atlas.rosterMeta?.effectiveDate ?? atlas.asOfDate
  );

  const deltaClass =
    quote?.dayChangePct == null
      ? "quote-delta--flat"
      : quote.dayChangePct > 0
        ? "quote-delta--positive"
        : quote.dayChangePct < 0
          ? "quote-delta--negative"
          : "quote-delta--flat";

  // V6 P0: Search -> Company ALWAYS displays "← Search" (never "← Railway Brakes")!
  const backLabel =
    fromOrigin === "search"
      ? fromLabel?.trim() || "Search"
      : fromTheme
        ? fromPart?.label
          ? `${displayShortThemeName(fromTheme)} · ${fromPart.label}`
          : fromStage?.label
            ? `${displayShortThemeName(fromTheme)} · ${fromStage.label}`
            : displayShortThemeName(fromTheme)
        : fromLabel?.trim() || "Back";

  // V6 §4: Concise ONE-sentence plain-English business description
  const conciseSummary = takeConciseSentences(
    company.businessOverview ||
      company.whatItDoes ||
      company.businessEssence ||
      (groupedActive.business.length > 0
        ? `Operates in ${groupedActive.business
            .slice(0, 3)
            .map((a) => displayShortThemeName(a.theme))
            .join(", ")}.`
        : `Listed NIFTY 500 company in ${company.legacyNseIndustry}.`),
    1
  );

  const isBankOrFin = isFinancialInstitutionIndustry(company.legacyNseIndustry);
  const traitItems = isBankOrFin
    ? []
    : company.financialCharacteristics
        .filter((id) => id !== "dna_disciplined_wc")
        .map((id) => atlas.financialCharacteristicsCatalog[id])
        .filter((d): d is NonNullable<typeof d> => Boolean(d));

  const selectedTrait = selectedTraitId
    ? atlas.financialCharacteristicsCatalog[selectedTraitId] ?? null
    : null;

  const companyArchetype =
    company.archetype ?? financialDisclosures?.archetype ?? (isBankOrFin ? "bank" : "general");
  const heroInsight = company.heroInsight ?? financialDisclosures?.heroInsight ?? null;

  // Deduplicate detailed financial disclosures against the top hero insight
  const dedupedHeadlineFacts = (() => {
    const facts = financialDisclosures?.headlineFacts ?? [];
    if (!heroInsight) return facts;
    const heroValNorm = formatDisplayText(heroInsight.headlineValue).trim().toLowerCase();
    const heroLabelNorm = formatDisplayText(heroInsight.label).trim().toLowerCase();
    return facts.filter((item) => {
      const valNorm = formatDisplayText(item.valueDisplay || item.formattedValue)
        .trim()
        .toLowerCase();
      const labelNorm = formatDisplayText(item.reportedCategory).trim().toLowerCase();
      if (valNorm === heroValNorm && labelNorm === heroLabelNorm) return false;
      if (valNorm === heroValNorm && facts.length === 1) return false;
      return true;
    });
  })();

  const dedupedCompositionCharts = (() => {
    const charts = financialDisclosures?.compositionCharts ?? [];
    if (companyArchetype === "bank") return [];
    return charts.filter((group) => !isDuplicateOfHeroBars(group, heroInsight));
  })();

  const hasDetailedFinancials = Boolean(
    financialDisclosures &&
      (dedupedHeadlineFacts.length > 0 ||
        financialDisclosures.selectedExposureTables.length > 0 ||
        dedupedCompositionCharts.length > 0)
  );

  const sharedCount = relatedCompanies.filter((c) => c.category === "shared").length;
  const supplyCount = relatedCompanies.filter((c) => c.category === "supply").length;
  const visibleConnections =
    connectionFilter === "all"
      ? relatedCompanies
      : relatedCompanies.filter((c) => c.category === connectionFilter);

  const arrivalRowInBusiness = Boolean(
    arrivalThemeId && groupedActive.business.some((item) => item.theme.themeId === arrivalThemeId)
  );

  const renderActivityList = (
    kind: ThemeKind,
    subHeading: string | null,
    items: readonly { readonly theme: ThemeCard; readonly member: CompanyThemeMembership }[]
  ) => {
    if (items.length === 0) return null;
    const kindMeta = THEME_KIND_META[kind];

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {subHeading && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <h3 id={`company-group-${kind}`} className="eyebrow">
              {subHeading} ({items.length})
            </h3>
            {kind !== "BUSINESS_ACTIVITY" && (
              <span
                className={kindMeta.badgeClass}
                style={{ fontSize: "0.75rem", padding: "1px 8px" }}
              >
                {kindMeta.shortLabel}
              </span>
            )}
          </div>
        )}

        <div className="company-activity-list">
          {items.map(({ theme, member }) => {
            const isOpen = expandedThemeIds.has(theme.themeId);
            const isArrivalRow = theme.themeId === arrivalThemeId;
            const triggerId = `company-theme-trigger-${theme.themeId}`;
            const panelId = `company-theme-panel-${theme.themeId}`;
            const disclosedFigure = getCollapsedDisclosedFigure(member);
            const clarifyingFlag = getClarifyingStageFlag(member);
            const summaryText = formatDisplayText(
              member.contextualThesis || member.contextThesis
            );
            const roleText = formatDisplayText(member.economicRole || member.roleSummary);
            const isSavedInTheme = hasSavedNote(company.nseSymbol, theme.themeId);

            return (
              <article
                key={theme.themeId}
                className="company-activity-row"
                data-theme-id={theme.themeId}
                data-arrival-context={isArrivalRow ? "true" : undefined}
              >
                <button
                  id={triggerId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="company-activity-row__trigger"
                  onClick={() => toggleThemeRow(theme.themeId)}
                >
                  <div className="company-activity-row__content">
                    {isArrivalRow && arrivalContextLabel && (
                      <span className="eyebrow eyebrow--accent" style={{ fontSize: "0.76rem" }}>
                        {arrivalContextLabel}
                      </span>
                    )}

                    <div className="company-activity-row__title-line">
                      <h4 className="editorial-h3" style={{ fontWeight: 600, fontSize: "1.06rem" }}>
                        {theme.name}
                      </h4>
                      {member.isPrimaryBusiness && (
                        <span
                          className="editorial-meta"
                          style={{
                            fontSize: "0.78rem",
                            fontWeight: 600,
                            color: "var(--accent-primary)",
                          }}
                        >
                          Primary
                        </span>
                      )}
                      {clarifyingFlag && (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            padding: "1px 8px",
                            borderRadius: "var(--radius-pill)",
                            fontSize: "0.74rem",
                            fontWeight: 500,
                            backgroundColor:
                              clarifyingFlag.tone === "pilot"
                                ? "var(--axis-maturity-pilot-bg)"
                                : "var(--axis-maturity-divested-bg)",
                            color:
                              clarifyingFlag.tone === "pilot"
                                ? "var(--axis-maturity-pilot-ink)"
                                : "var(--axis-maturity-divested-ink)",
                            border: `1px ${clarifyingFlag.tone === "pilot" ? "dashed" : "solid"} ${
                              clarifyingFlag.tone === "pilot"
                                ? "var(--axis-maturity-pilot-border)"
                                : "var(--axis-maturity-divested-border)"
                            }`,
                          }}
                        >
                          {clarifyingFlag.label}
                        </span>
                      )}
                    </div>

                    <p className="company-activity-row__summary no-truncate-prose">{roleText}</p>

                    {disclosedFigure && (
                      <span className="company-activity-row__figure">{disclosedFigure}</span>
                    )}
                  </div>

                  <span
                    aria-hidden="true"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 28,
                      height: 28,
                      flexShrink: 0,
                      borderRadius: "50%",
                      color: isOpen ? "var(--accent-primary)" : "var(--ink-muted)",
                      marginTop: 2,
                      transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                      transition:
                        "transform 220ms cubic-bezier(0.22, 1, 0.36, 1), color 160ms ease",
                    }}
                  >
                    <ChevronDown size={18} strokeWidth={1.85} />
                  </span>
                </button>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  aria-hidden={!isOpen}
                  className="drawer-collapse"
                  data-open={isOpen ? "true" : "false"}
                >
                  <div className="drawer-collapse__inner">
                    <div className="company-activity-row__panel">
                      <p className="editorial-prose no-truncate-prose">{summaryText}</p>

                      {member.citations.length > 0 && (
                        <ConsolidatedRowCitations
                          citations={member.citations}
                          companyName={company.companyName}
                          nseSymbol={company.nseSymbol}
                          themeName={theme.name}
                          isin={company.isin}
                          isRowOpen={isOpen}
                          onOpenCitation={(cit) =>
                            openCitation({
                              citation: cit,
                              companyName: company.companyName,
                              nseSymbol: company.nseSymbol,
                              themeName: theme.name,
                              isin: company.isin,
                            })
                          }
                        />
                      )}

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 12,
                          flexWrap: "wrap",
                          paddingTop: 4,
                        }}
                      >
                        <button
                          type="button"
                          tabIndex={isOpen ? 0 : -1}
                          className="text-link-btn text-link-btn--compact"
                          style={{ fontSize: "0.875rem" }}
                          onClick={() =>
                            navigate(
                              {
                                view: "theme",
                                themeId: theme.themeId,
                                expandSymbol: company.nseSymbol,
                              },
                              {
                                recordTrail: true,
                                viaSymbol: company.nseSymbol,
                                returnContext: {
                                  selectedCompanySymbol: company.nseSymbol,
                                  scrollY: typeof window !== "undefined" ? window.scrollY : 0,
                                },
                              }
                            )
                          }
                        >
                          <span>Explore theme</span>
                          <ArrowRight size={14} aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          tabIndex={isOpen ? 0 : -1}
                          className="btn-ghost"
                          style={{
                            fontSize: "0.84rem",
                            color: isSavedInTheme
                              ? "var(--accent-primary)"
                              : "var(--ink-muted)",
                          }}
                          onClick={() =>
                            saveNote({
                              kind: "company_in_theme",
                              nseSymbol: company.nseSymbol,
                              companyName: company.companyName,
                              themeId: theme.themeId,
                              themeName: theme.name,
                              noteText: "",
                            })
                          }
                        >
                          {isSavedInTheme ? (
                            <BookmarkCheck size={15} aria-hidden="true" />
                          ) : (
                            <Bookmark size={15} aria-hidden="true" />
                          )}
                          <span>{isSavedInTheme ? "Saved" : "Save note"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  };

  const renderConsolidatedSourceCard = (doc: ConsolidatedSourceDocument) => {
    const isExpanded = expandedSourceIds.has(doc.canonicalId);
    const triggerId = `source-doc-trigger-${doc.canonicalId}`;
    const panelId = `source-doc-panel-${doc.canonicalId}`;

    const pagesText =
      doc.pageNumbers.length > 0
        ? `Relevant pages · ${doc.pageNumbers.join(", ")}`
        : doc.pageLabels.length > 0
          ? `Relevant sections · ${doc.pageLabels.join(", ")}`
          : null;

    const metaParts = [
      company.companyName,
      doc.filingDate ? formatShortDate(doc.filingDate) : null,
      doc.fiscalPeriod && !doc.documentTitle.toLowerCase().includes(doc.fiscalPeriod.toLowerCase())
        ? doc.fiscalPeriod
        : null,
    ].filter(Boolean);

    return (
      <article key={doc.canonicalId} className="source-doc-card">
        <div className="source-doc-card__head">
          <div
            style={{
              minWidth: 0,
              flex: "1 1 260px",
              display: "flex",
              flexDirection: "column",
              gap: 3,
            }}
          >
            <h3
              className="no-truncate-prose"
              style={{
                margin: 0,
                fontSize: "0.95rem",
                fontWeight: 600,
                color: "var(--ink-primary)",
                lineHeight: 1.4,
              }}
            >
              {doc.documentTitle}
            </h3>
            <p className="editorial-meta no-truncate-prose">{metaParts.join(" · ")}</p>
            {pagesText && <p className="source-doc-pages">{pagesText}</p>}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
              flexShrink: 0,
            }}
          >
            {doc.documentUrl && (
              <a
                href={doc.documentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link-btn text-link-btn--compact"
                style={{ fontSize: "0.84rem" }}
              >
                <span>Open document</span>
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            )}

            {doc.claims.length > 0 && (
              <button
                id={triggerId}
                type="button"
                aria-expanded={isExpanded}
                aria-controls={panelId}
                className="btn-ghost"
                style={{ fontSize: "0.82rem", color: "var(--ink-secondary)", paddingInline: 8 }}
                onClick={() => toggleSourceCard(doc.canonicalId)}
              >
                <span>
                  {isExpanded
                    ? "Hide citations"
                    : `${doc.claims.length} ${doc.claims.length === 1 ? "citation" : "citations"}`}
                </span>
                <ChevronDown
                  size={15}
                  aria-hidden="true"
                  style={{
                    transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                />
              </button>
            )}
          </div>
        </div>

        <div
          id={panelId}
          role="region"
          aria-labelledby={triggerId}
          aria-hidden={!isExpanded}
          className="drawer-collapse"
          data-open={isExpanded ? "true" : "false"}
        >
          <div className="drawer-collapse__inner">
            <div style={{ display: "flex", flexDirection: "column", gap: 6, paddingTop: 6 }}>
              {doc.claims.map((claim) => {
                const pageTag =
                  claim.pageNumber !== null ? `p. ${claim.pageNumber}` : claim.pageRef || null;

                return (
                  <button
                    key={`${doc.canonicalId}-${claim.citation.citationId}-${claim.themeId}`}
                    type="button"
                    tabIndex={isExpanded ? 0 : -1}
                    className="source-link-row"
                    onClick={() =>
                      openCitation({
                        citation: claim.citation,
                        companyName: company.companyName,
                        nseSymbol: company.nseSymbol,
                        themeName: claim.isExited
                          ? `${claim.themeName} (Exited)`
                          : claim.themeName,
                        isin: company.isin,
                      })
                    }
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        minWidth: 0,
                        fontSize: "0.84rem",
                        color: "var(--ink-primary)",
                      }}
                    >
                      <FileText size={14} color="var(--accent-primary)" aria-hidden="true" />
                      <span className="no-truncate-prose">
                        <strong>{claim.themeName}</strong>
                        {pageTag ? ` · ${pageTag}` : ""}
                        {claim.isExited ? " · Exited" : ""}
                      </span>
                    </span>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        fontSize: "0.8125rem",
                        color: "var(--accent-primary)",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                    >
                      <span>
                        {isVerbatimVerified(claim.citation) ? "Verified excerpt" : "Summary"}
                      </span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="reading-column" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Quiet Navigation & Save Bar (Restores Exact ReturnContext & Origin Label on Back) */}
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
          onClick={goBack}
          style={{ paddingInline: "2px 10px" }}
        >
          <ArrowLeft size={16} strokeWidth={1.9} aria-hidden="true" />
          <span>{backLabel}</span>
        </button>

        <button
          type="button"
          className="btn-ghost"
          onClick={() =>
            saveNote({
              kind: "company",
              nseSymbol: company.nseSymbol,
              companyName: company.companyName,
              noteText: "",
            })
          }
          aria-pressed={isSavedCompany}
          style={{
            color: isSavedCompany ? "var(--accent-primary)" : "var(--ink-secondary)",
          }}
        >
          {isSavedCompany ? (
            <BookmarkCheck size={16} strokeWidth={2} aria-hidden="true" />
          ) : (
            <Bookmark size={16} strokeWidth={1.8} aria-hidden="true" />
          )}
          <span>{isSavedCompany ? "Saved" : "Save"}</span>
        </button>
      </div>

      {/* 1. Split Editorial Header on Pure #FFFFFF (Full-Width Balanced Layout When Illustration Is Null) */}
      <header
        className={
          hasArtwork
            ? "company-profile-hero"
            : "company-profile-hero company-profile-hero--no-media"
        }
      >
        <div className="company-profile-hero__identity">
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            <CompanyLogo
              symbol={company.nseSymbol}
              name={company.companyName}
              size="lg"
              logoPath={getCompanyLogoPath(company.nseSymbol)}
            />
            <div style={{ minWidth: 0 }}>
              <h1 className="editorial-h1">{company.companyName}</h1>
              <p className="editorial-meta" style={{ marginTop: 3 }}>
                <span style={{ fontWeight: 600, color: "var(--ink-secondary)" }}>
                  {company.nseSymbol}
                </span>
                {company.series && company.series !== "EQ"
                  ? ` · ${company.series === "RR" ? "Office REIT" : company.series}`
                  : ""}
                {" · "}
                {formatSubindexLabel(company.niftySubindex)}
                {" · "}
                {company.legacyNseIndustry}
              </p>
            </div>
          </div>

          {quote && (
            <div
              aria-label="Latest stock close"
              style={{
                display: "flex",
                alignItems: "baseline",
                flexWrap: "wrap",
                gap: "3px 9px",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              <span
                style={{
                  fontSize: "1.02rem",
                  fontWeight: 600,
                  color: "var(--ink-primary)",
                }}
              >
                {formatInrPrice(quote.closeInr)}
              </span>
              <span className={`quote-delta ${deltaClass}`} style={{ fontWeight: 500 }}>
                {formatDayDelta(quote.dayChangePct)}
              </span>
              {quote.tradeDate && (
                <span className="editorial-meta" style={{ fontSize: "0.78rem" }}>
                  Stock close · {formatShortDate(quote.tradeDate)}
                </span>
              )}
            </div>
          )}

          <p
            className="no-truncate-prose"
            style={{
              margin: 0,
              fontSize: "0.9375rem",
              lineHeight: 1.5,
              color: "var(--ink-primary)",
            }}
          >
            {conciseSummary}
          </p>
        </div>

        {hasArtwork && activeIllusSrc && companyIllus && (
          <div className="company-profile-hero__media" aria-hidden="true">
            <img
              src={activeIllusSrc}
              alt={companyIllus.alt}
              className="company-profile-hero__img"
              loading="eager"
              decoding="async"
              onError={() => {
                if (resolvedIllusFallback && activeIllusSrc !== resolvedIllusFallback) {
                  setActiveIllusSrc(resolvedIllusFallback);
                } else {
                  setIllusFailed(true);
                }
              }}
            />
          </div>
        )}
      </header>

      {/* 2. Compact Business Composition Visualisation (Archetype-Aware, Collapsed Notes) */}
      {heroInsight && <HeroInsightCard insight={heroInsight} archetype={companyArchetype} />}

      {/* Honest Pending-Research State */}
      {isPendingResearch && (
        <section
          className="inset-well"
          style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 6 }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "0.9375rem",
              fontWeight: 600,
              color: "var(--ink-primary)",
            }}
          >
            Research in progress
          </p>
          <p className="editorial-prose">
            {company.companyName} ({company.nseSymbol}) is an active NIFTY 500 constituent as of{" "}
            {rosterDate}. Primary-source business activities and verified filings are being
            compiled.
          </p>
        </section>
      )}

      {/* 3. Business Activities and Thematic Exposure (Full-Width Vertical List — Collapsed by Default) */}
      {(groupedActive.business.length > 0 ||
        groupedActive.financial.length > 0 ||
        exited.length > 0 ||
        traitItems.length > 0 ||
        Boolean(discoveryCallout && !arrivalRowInBusiness)) && (
        <section
          aria-labelledby="business-activities-heading"
          style={{ display: "flex", flexDirection: "column", gap: 16 }}
        >
          <h2 id="business-activities-heading" className="editorial-h2">
            Business activities
          </h2>

          {/* Compact 1-line contextual arrival note when arriving via ?from= (zero vertical bloat) */}
          {discoveryCallout && !arrivalRowInBusiness && (
            <aside className="company-discovery-callout" aria-label={discoveryCallout.eyebrow}>
              <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: 1 }}>
                <span className="eyebrow eyebrow--accent" style={{ fontSize: "0.75rem" }}>
                  {discoveryCallout.eyebrow}
                </span>
                <p className="company-discovery-callout__text no-truncate-prose">
                  {discoveryCallout.body}
                </p>
              </div>
            </aside>
          )}

          {renderActivityList("BUSINESS_ACTIVITY", null, groupedActive.business)}

          {renderActivityList(
            "FINANCIAL_CHARACTERISTIC",
            "Business characteristics",
            groupedActive.financial
          )}

          {exited.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <h3 className="eyebrow">Historical or divested ({exited.length})</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {exited.map(({ theme, member }) => (
                  <article
                    key={`exit-${theme.themeId}`}
                    className="folio-card"
                    style={{
                      borderLeft: "3px solid var(--axis-maturity-divested-ink)",
                      padding: "14px 16px",
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "baseline",
                        justifyContent: "space-between",
                        gap: 10,
                        flexWrap: "wrap",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <h4 className="editorial-h3" style={{ fontWeight: 600 }}>
                          {theme.name}
                        </h4>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            padding: "1px 8px",
                            borderRadius: "var(--radius-pill)",
                            fontSize: "0.74rem",
                            fontWeight: 500,
                            backgroundColor: "var(--axis-maturity-divested-bg)",
                            color: "var(--axis-maturity-divested-ink)",
                            border: "1px solid var(--axis-maturity-divested-border)",
                          }}
                        >
                          Exited
                        </span>
                      </div>
                      <span className="editorial-meta">
                        {member.exitEffectiveDate
                          ? formatShortDate(member.exitEffectiveDate)
                          : "Divested"}
                      </span>
                    </div>

                    <p className="editorial-prose no-truncate-prose">
                      {formatDisplayText(member.contextualThesis || member.contextThesis)}
                    </p>

                    {member.citations.length > 0 && (
                      <ConsolidatedRowCitations
                        citations={member.citations}
                        companyName={company.companyName}
                        nseSymbol={company.nseSymbol}
                        themeName={`${theme.name} (Exited)`}
                        isin={company.isin}
                        isRowOpen={true}
                        onOpenCitation={(cit) =>
                          openCitation({
                            citation: cit,
                            companyName: company.companyName,
                            nseSymbol: company.nseSymbol,
                            themeName: `${theme.name} (Exited)`,
                            isin: company.isin,
                          })
                        }
                      />
                    )}

                    {member.retainedThemeIds && member.retainedThemeIds.length > 0 && (
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          gap: "4px 12px",
                          paddingTop: 6,
                          borderTop: "1px solid var(--border-subtle)",
                        }}
                      >
                        <span className="editorial-meta">Continuing in:</span>
                        {member.retainedThemeIds.map((tid) => {
                          const retained = getTheme(tid);
                          if (!retained) return null;
                          return (
                            <button
                              key={tid}
                              type="button"
                              className="text-link-btn text-link-btn--compact"
                              style={{ fontSize: "0.84rem" }}
                              onClick={() =>
                                navigate(
                                  {
                                    view: "theme",
                                    themeId: tid,
                                    expandSymbol: company.nseSymbol,
                                  },
                                  {
                                    recordTrail: true,
                                    viaSymbol: company.nseSymbol,
                                    returnContext: {
                                      selectedCompanySymbol: company.nseSymbol,
                                      scrollY: typeof window !== "undefined" ? window.scrollY : 0,
                                    },
                                  }
                                )
                              }
                            >
                              <span>{displayShortThemeName(retained)}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          {traitItems.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <h3 className="eyebrow">Operating traits</h3>
              <div className="filter-wrap-row">
                {traitItems.map((trait) => {
                  const isSelected = selectedTraitId === trait.id;
                  return (
                    <button
                      key={trait.id}
                      type="button"
                      className="kind-badge kind-badge--financial"
                      aria-pressed={isSelected}
                      onClick={() =>
                        setSelectedTraitId((prev) => (prev === trait.id ? null : trait.id))
                      }
                      style={{
                        minHeight: 38,
                        padding: "5px 13px",
                        outline: isSelected ? "1.5px solid var(--accent-primary)" : undefined,
                      }}
                    >
                      {trait.shortLabel}
                    </button>
                  );
                })}
              </div>
              {selectedTrait && (
                <div className="inset-well" style={{ padding: "12px 14px" }}>
                  <p className="editorial-prose no-truncate-prose" style={{ fontSize: "0.875rem" }}>
                    <strong style={{ color: "var(--ink-primary)" }}>{selectedTrait.label}:</strong>{" "}
                    {formatDisplayText(selectedTrait.description)}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* 4. Economic Sensitivities (V6 P0: Strictly Company-Specific — Omitted Completely When Empty!) */}
      {companySensitivities.length > 0 && (
        <section
          aria-labelledby="company-sensitivities-heading"
          style={{ display: "flex", flexDirection: "column", gap: 12 }}
        >
          <h2 id="company-sensitivities-heading" className="editorial-h2">
            Economic sensitivities
          </h2>

          <div className="theme-sensitivity-strip">
            {companySensitivities.map((item) => {
              const quantDisplay = getDisclosedFigureFromString(item.quantSignal);
              const firstCit = item.citations[0];

              return (
                <div key={item.scenarioId} className="theme-sensitivity-item">
                  <div className="theme-sensitivity-item__body">
                    <h3 className="theme-sensitivity-item__title">{item.scenarioTitle}</h3>
                    {item.whatChanges &&
                      item.whatChanges.trim().toLowerCase() !==
                        item.scenarioTitle.trim().toLowerCase() && (
                        <p
                          className="editorial-meta no-truncate-prose"
                          style={{ color: "var(--ink-muted)", fontSize: "0.8rem" }}
                        >
                          {formatDisplayText(item.whatChanges)}
                        </p>
                      )}
                    <p className="theme-sensitivity-item__summary no-truncate-prose">
                      {formatDisplayText(item.companyImpact)}
                    </p>
                    {quantDisplay && (
                      <span
                        className="company-activity-row__figure"
                        style={{ marginTop: 2 }}
                      >
                        {quantDisplay}
                      </span>
                    )}
                    {firstCit && (
                      <div style={{ marginTop: 4 }}>
                        <button
                          type="button"
                          className="text-link-btn text-link-btn--compact"
                          style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}
                          onClick={() =>
                            openCitation({
                              citation: firstCit,
                              companyName: company.companyName,
                              nseSymbol: company.nseSymbol,
                              themeName: item.scenarioTitle,
                              isin: company.isin,
                            })
                          }
                        >
                          <FileText size={13} aria-hidden="true" />
                          <span>
                            {isVerbatimVerified(firstCit) ? "Verified excerpt" : "Source summary"}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    className="theme-sensitivity-item__cta"
                    onClick={() =>
                      navigate(
                        { view: "theme", themeId: item.scenarioId },
                        {
                          recordTrail: true,
                          returnContext: {
                            selectedCompanySymbol: company.nseSymbol,
                            scrollY: typeof window !== "undefined" ? window.scrollY : 0,
                          },
                        }
                      )
                    }
                  >
                    <span>Explore scenario</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. Related Companies */}
      {relatedCompanies.length > 0 && (
        <section
          aria-labelledby="related-companies-heading"
          style={{ display: "flex", flexDirection: "column", gap: 12 }}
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
            <h2 id="related-companies-heading" className="editorial-h2">
              Related companies
            </h2>

            {sharedCount > 0 && supplyCount > 0 && (
              <div
                className="segmented-control"
                role="group"
                aria-label="Filter related companies"
              >
                <button
                  type="button"
                  aria-pressed={connectionFilter === "all"}
                  className="segmented-control__btn"
                  onClick={() => setConnectionFilter("all")}
                >
                  All ({relatedCompanies.length})
                </button>
                <button
                  type="button"
                  aria-pressed={connectionFilter === "shared"}
                  className="segmented-control__btn"
                  onClick={() => setConnectionFilter("shared")}
                >
                  Shared activity ({sharedCount})
                </button>
                <button
                  type="button"
                  aria-pressed={connectionFilter === "supply"}
                  className="segmented-control__btn"
                  onClick={() => setConnectionFilter("supply")}
                >
                  Industry chain ({supplyCount})
                </button>
              </div>
            )}
          </div>

          <div className="connected-companies-grid">
            {visibleConnections.map((item) => {
              const nQuote = getQuote(item.company.nseSymbol, item.company.isin);
              const nDeltaClass =
                nQuote?.dayChangePct == null
                  ? "quote-delta--flat"
                  : nQuote.dayChangePct > 0
                    ? "quote-delta--positive"
                    : nQuote.dayChangePct < 0
                      ? "quote-delta--negative"
                      : "quote-delta--flat";

              return (
                <button
                  key={item.company.nseSymbol}
                  type="button"
                  className="folio-card folio-card--interactive"
                  onClick={() =>
                    navigate(
                      { view: "company", symbol: item.company.nseSymbol },
                      {
                        recordTrail: false,
                        fromLabel: company.companyName,
                        returnContext: {
                          selectedCompanySymbol: company.nseSymbol,
                          scrollY: typeof window !== "undefined" ? window.scrollY : 0,
                        },
                      }
                    )
                  }
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "13px 14px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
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
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        minWidth: 0,
                        flex: 1,
                      }}
                    >
                      <CompanyLogo
                        symbol={item.company.nseSymbol}
                        name={item.company.companyName}
                        size="sm"
                        logoPath={getCompanyLogoPath(item.company.nseSymbol)}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: "0.9375rem",
                            fontWeight: 600,
                            color: "var(--ink-primary)",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.company.companyName}
                        </div>
                        <div className="editorial-meta">{item.company.nseSymbol}</div>
                      </div>
                    </div>

                    {nQuote && (
                      <div className="quote-meta">
                        <span className="quote-price">{formatInrPrice(nQuote.closeInr)}</span>
                        <span className={`quote-delta ${nDeltaClass}`}>
                          {formatDayDelta(nQuote.dayChangePct)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                    <span className="eyebrow" style={{ fontSize: "0.74rem" }}>
                      {item.badgeLabel}
                    </span>
                    <p
                      className="editorial-meta no-truncate-prose"
                      style={{ color: "var(--ink-secondary)", lineHeight: 1.42 }}
                    >
                      {item.explanation}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 6. Detailed Financial Disclosures (Deduplicated from Hero Insight, Clean 3-Col Tables) */}
      {hasDetailedFinancials && financialDisclosures && (
        <section
          aria-labelledby="financial-disclosures-heading"
          style={{ display: "flex", flexDirection: "column", gap: 16 }}
        >
          <h2 id="financial-disclosures-heading" className="editorial-h2">
            {heroInsight ? "Detailed financial disclosures" : "Financial disclosures"}
          </h2>

          {dedupedHeadlineFacts.length > 0 && (
            <div className="financial-facts-grid">
              {dedupedHeadlineFacts.map((item) => (
                <HeadlineFactCard key={item.id} item={item} />
              ))}
            </div>
          )}

          {financialDisclosures.selectedExposureTables.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {financialDisclosures.selectedExposureTables.map((table) => (
                <SelectedExposureTableBlock key={table.id} table={table} />
              ))}
            </div>
          )}

          {dedupedCompositionCharts.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {dedupedCompositionCharts.map((group) => (
                <CompositionChartBlock key={group.id} group={group} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* 7. Sources (Canonical Deduplicated Source Documents) */}
      {consolidatedSources.length > 0 && (
        <section
          aria-labelledby="company-sources-heading"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            paddingTop: 16,
            borderTop: "1px solid var(--border-subtle)",
          }}
        >
          <h2 id="company-sources-heading" className="eyebrow">
            Sources · {consolidatedSources.length}{" "}
            {consolidatedSources.length === 1 ? "document" : "documents"}
          </h2>

          <div className="source-doc-list">
            {consolidatedSources.map(renderConsolidatedSourceCard)}
          </div>
        </section>
      )}
    </div>
  );
}
