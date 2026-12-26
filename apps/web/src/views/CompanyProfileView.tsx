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
  type CompanyArchetype,
  type CompanyHeroInsight,
  type CompanyProfile,
  type CompanyProfileViewProps,
  type CompanyThemeMembership,
  type ConsolidatedSourceDocument,
  type FinancialCompositionGroup,
  type FinancialDisclosureItem,
  type FinancialExposureTable,
  type ThemeCard,
  type ThemeKind,
} from "../data/types";
import {
  formatDayDelta,
  formatInrPrice,
  formatShortDate,
  formatShortSourceLabel,
  formatSubindexLabel,
  isVerbatimVerified,
  normalizeIndianCurrencyDisplay,
  useLattice,
} from "../data/store";
import { CompanyLogo } from "../components/CompanyLogo";

// ---------------------------------------------------------------------------
// Editorial Copy & Indian Unit Display Helpers (Non-Verbatim Copy Only)
// ---------------------------------------------------------------------------

/** Normalizes non-verbatim display text to Indian currency units (`lakh`, `crore`, `lakh crore`). */
function formatDisplayCurrency(text: string): string {
  return normalizeIndianCurrencyDisplay(text);
}

/** Keeps Section B crisp at 1–2 plain-English sentences without repeating legal boilerplate. */
function takeConciseSentences(text: string, maxSentences = 2): string {
  const cleaned = formatDisplayCurrency(text).replace(/\s+/g, " ").trim();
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
 * Returns a genuinely disclosed quantitative figure from `plainShareSummary` ONLY when it
 * reports a real company number (excluding generic materiality bucket labels or caveats).
 * Never truncates monetary figures and normalizes to Indian units.
 */
function getCollapsedDisclosedFigure(member: CompanyThemeMembership): string | null {
  const raw = member.plainShareSummary?.trim();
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

  return formatDisplayCurrency(raw);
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
// Split Header Editorial Artwork (Bespoke Company Plate -> Primary Theme Fallback)
// ---------------------------------------------------------------------------

function CompanyEditorialArtwork({
  symbol,
  primaryThemeId,
}: {
  readonly symbol: string;
  readonly primaryThemeId?: string | null;
}) {
  const { getCompanyIllustration } = useLattice();
  const illus = getCompanyIllustration(symbol, primaryThemeId);
  const [activeSrc, setActiveSrc] = useState<string>(illus.src);
  const [failed, setFailed] = useState<boolean>(false);

  useEffect(() => {
    setActiveSrc(illus.src);
    setFailed(false);
  }, [illus.src, symbol, primaryThemeId]);

  if (!activeSrc || failed) return null;

  return (
    <div className="company-profile-hero__media" aria-hidden="true">
      <img
        src={activeSrc}
        alt={illus.alt}
        className="company-profile-hero__img"
        loading="eager"
        decoding="async"
        onError={() => {
          if (illus.fallbackSrc && activeSrc !== illus.fallbackSrc) {
            setActiveSrc(illus.fallbackSrc);
          } else {
            setFailed(true);
          }
        }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Memorable Verified Hero Insight Card (Archetype-Aware — Never Forces Pie/Bar on Banks)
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

  const metaParts = [
    insight.period,
    insight.scope || null,
    insight.isCalculated ? "Calculated from reported figures" : null,
    insight.caveat ? formatDisplayCurrency(insight.caveat) : null,
  ].filter(Boolean);

  return (
    <section
      aria-label={insight.label}
      className="company-hero-insight"
      data-company-archetype={archetype ?? "general"}
    >
      <div className="company-hero-insight__top">
        <p className="company-hero-insight__value">
          {formatDisplayCurrency(insight.headlineValue)}
        </p>
        <p className="company-hero-insight__label no-truncate-prose">
          {formatDisplayCurrency(insight.label)}
        </p>
        {insight.subtitle && (
          <p className="company-hero-insight__subtitle no-truncate-prose">
            {formatDisplayCurrency(insight.subtitle)}
          </p>
        )}
      </div>

      {showBars && insight.proportionBars && (
        <div className="company-hero-insight__bars">
          {insight.proportionBars.map((bar, idx) => {
            const pctWidth = Math.max(0, Math.min(100, Number.isFinite(bar.valuePct) ? bar.valuePct : 0));
            const fillMod =
              bar.accent === "secondary" || (bar.accent === undefined && idx === 1)
                ? "company-hero-insight__bar-fill company-hero-insight__bar-fill--secondary"
                : bar.accent === "muted" || (bar.accent === undefined && idx >= 2)
                  ? "company-hero-insight__bar-fill company-hero-insight__bar-fill--muted"
                  : "company-hero-insight__bar-fill";

            return (
              <div key={`${bar.label}-${idx}`} className="company-hero-insight__bar-row">
                <div className="company-hero-insight__bar-head">
                  <span className="no-truncate-prose" style={{ fontWeight: idx === 0 ? 600 : 500 }}>
                    {bar.label}
                  </span>
                  <span className="tabular-nums" style={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                    {formatDisplayCurrency(bar.formattedValue)}
                  </span>
                </div>
                <div className="company-hero-insight__bar-track" aria-hidden="true">
                  <div className={fillMod} style={{ width: `${pctWidth}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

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
    </section>
  );
}

// ---------------------------------------------------------------------------
// Simplified Financial Disclosures Subcomponents (Zero Row-by-Row Repetition!)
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
        {formatDisplayCurrency(item.valueDisplay || item.formattedValue)}
      </div>
      <div className="financial-fact-card__label no-truncate-prose">{item.reportedCategory}</div>
      {(metaParts.length > 0 || showDenominator || item.isCalculated) && (
        <div className="financial-fact-card__meta no-truncate-prose">
          {[
            showDenominator ? formatDisplayCurrency(item.denominator) : null,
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
          {formatDisplayCurrency(item.note)}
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
 * (never repeated under every row!) and tucks longer notes into an expandable disclosure.
 */
function SelectedExposureTableBlock({ table }: { readonly table: FinancialExposureTable }) {
  const hasCalcShareCol = table.rows.some(
    (r) => typeof r.calculatedSharePct === "number" && Number.isFinite(r.calculatedSharePct)
  );

  // Collect single table-level footnote parts (period, scope, denominator, methodology, source)
  const footnoteParts: string[] = [];
  const contextLine = [
    table.period,
    table.scope,
    table.denominator ? formatDisplayCurrency(table.denominator) : null,
  ]
    .filter((v) => v && v.trim().length > 0)
    .join(" · ");
  if (contextLine) footnoteParts.push(contextLine);
  if (table.methodologyNote && table.methodologyNote.trim()) {
    footnoteParts.push(formatDisplayCurrency(table.methodologyNote.trim()));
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

  // Deduplicate row-level notes cleanly so repeated period/basis notes are NEVER printed per row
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

  // If multiple rows share one identical note, consolidate it once rather than repeating per row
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

  // If all rows share one short identical note and table.methodologyNote is absent, promote to bottom footnote
  const sharedSingleRowNote =
    !table.methodologyNote &&
    consolidatedRowNotes.length === 1 &&
    nonEmptyRowNotes.length >= Math.min(2, table.rows.length) &&
    consolidatedRowNotes[0].note.length <= 160
      ? consolidatedRowNotes[0].note
      : null;

  if (sharedSingleRowNote) {
    footnoteParts.push(formatDisplayCurrency(sharedSingleRowNote));
  }

  const detailsRowNotes = sharedSingleRowNote ? [] : consolidatedRowNotes;

  const hasExpandableNotes = Boolean(
    (table.note && table.note.trim().length > 0) || detailsRowNotes.length > 0
  );

  return (
    <div className="financial-table-card">
      <h3 className="editorial-h3" style={{ fontSize: "1.02rem", fontWeight: 600 }}>
        {table.groupTitle}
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
              const valueCell = formatDisplayCurrency(row.valueDisplay || row.formattedValue);
              return (
                <tr key={row.id}>
                  <td className="no-truncate-prose" style={{ fontWeight: 500 }}>
                    {row.reportedCategory}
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

      {/* Single bottom footnote printed ONCE per table */}
      {(footnoteParts.length > 0 || table.sourceNote || docTitle) && (
        <p className="financial-table-footnote no-truncate-prose">
          {footnoteParts.join(". ")}
          {table.sourceNote ? (
            <>
              {footnoteParts.length > 0 ? " · " : ""}
              {formatDisplayCurrency(table.sourceNote)}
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

      {/* Longer explanatory notes tucked cleanly behind expandable disclosure */}
      {hasExpandableNotes && (
        <details className="editorial-details" style={{ marginTop: 2 }}>
          <summary style={{ padding: "10px 14px", minHeight: 42, fontSize: "0.84rem", fontWeight: 500 }}>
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
                {formatDisplayCurrency(table.note)}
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
                    <strong style={{ color: "var(--ink-primary)" }}>{item.categories[0]}:</strong>{" "}
                    {formatDisplayCurrency(item.note)}
                  </>
                ) : (
                  formatDisplayCurrency(item.note)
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
    group.denominator ? formatDisplayCurrency(group.denominator) : null,
    group.period,
    group.scope,
  ]
    .filter((v) => v && v.trim().length > 0)
    .join(" · ");

  return (
    <div className="financial-table-card">
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <h3 className="editorial-h3" style={{ fontSize: "1.02rem", fontWeight: 600 }}>
          {group.groupTitle}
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
                  {seg.reportedCategory}
                </span>
                <span
                  className="tabular-nums"
                  style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--ink-primary)" }}
                >
                  {formatDisplayCurrency(seg.valueDisplay || seg.formattedValue)}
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
                  {formatDisplayCurrency(seg.note)}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {group.note && (
        <p className="financial-table-footnote no-truncate-prose">
          {formatDisplayCurrency(group.note)}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Related Companies & Economic Sensitivity Types
// ---------------------------------------------------------------------------

type ConnectionFilter = "all" | "shared" | "supply";

interface RelatedCompanyCard {
  readonly company: CompanyProfile;
  readonly category: "shared" | "supply";
  readonly badgeLabel: string;
  readonly explanation: string;
}

interface CompanySensitivityLink {
  readonly scenarioId: string;
  readonly title: string;
  readonly summary: string;
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export function CompanyProfileView({
  symbol,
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
    getCompanyMemberships,
    getCompanyFinancialDisclosures,
    getConsolidatedCompanySources,
    getSupplyChainGraph,
    getThemeEconomicSensitivities,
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

  const [expandedThemeId, setExpandedThemeId] = useState<string | null>(null);
  const [expandedSourceId, setExpandedSourceId] = useState<string | null>(null);
  const [selectedTraitId, setSelectedTraitId] = useState<string | null>(null);
  const [connectionFilter, setConnectionFilter] = useState<ConnectionFilter>("all");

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

  // Contextual discovery callout text (#F7F4EE band right beneath split header when arriving via ?from=)
  const discoveryCallout = useMemo(() => {
    if (!fromTheme) return null;
    const matchedEntry =
      active.find((item) => item.theme.themeId === arrivalThemeId) ??
      active.find((item) => item.theme.themeId === resolvedFromThemeId) ??
      exited.find((item) => item.theme.themeId === resolvedFromThemeId);

    const explanation = matchedEntry
      ? formatDisplayCurrency(
          matchedEntry.member.contextualThesis ||
            matchedEntry.member.contextThesis ||
            matchedEntry.member.economicRole ||
            matchedEntry.member.roleSummary
        )
      : fromPart?.explanation || fromPart?.shortRole
        ? formatDisplayCurrency(fromPart.explanation || fromPart.shortRole)
        : null;

    if (!explanation) return null;

    return {
      eyebrow: arrivalContextLabel || `From ${displayShortThemeName(fromTheme)}`,
      body: takeConciseSentences(explanation, 2),
    };
  }, [active, arrivalContextLabel, arrivalThemeId, exited, fromPart, fromTheme, resolvedFromThemeId]);

  // Primary business theme ID (for fallback editorial illustration if no bespoke company plate exists)
  const primaryBusinessThemeId = useMemo(() => {
    const primary = groupedActive.business.find((item) => item.member.isPrimaryBusiness);
    return primary?.theme.themeId ?? groupedActive.business[0]?.theme.themeId ?? null;
  }, [groupedActive.business]);

  // §12 PERMANENT FIX + Default-Collapsed Rule:
  // Key initialization strictly on navigation identity via ref so every company visit starts
  // cleanly collapsed (`null`) and manual expand/collapse toggles NEVER snap back!
  const initKey = `${symbol.toUpperCase()}::${resolvedFromThemeId ?? ""}::${fromPartId ?? ""}::${fromStageId ?? ""}::${fromScenarioDir ?? ""}`;
  const lastInitKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!atlas || !company) return;
    if (lastInitKeyRef.current === initKey) return;
    lastInitKeyRef.current = initKey;

    setExpandedThemeId(null);
    setExpandedSourceId(null);
    setSelectedTraitId(null);
    setConnectionFilter("all");
  }, [atlas, company, initKey]);

  // Dedicated Economic Sensitivities (direct macro memberships + primary theme macro sensitivities)
  const companySensitivities = useMemo<readonly CompanySensitivityLink[]>(() => {
    const list: CompanySensitivityLink[] = [];
    const seen = new Set<string>();

    for (const { theme, member } of groupedActive.macro) {
      if (seen.has(theme.themeId)) continue;
      seen.add(theme.themeId);
      list.push({
        scenarioId: theme.themeId,
        title: theme.name,
        summary: takeConciseSentences(
          member.economicRole || member.roleSummary || member.contextualThesis || theme.shortThesis || theme.oneLineThesis,
          2
        ),
      });
    }

    for (const { theme } of groupedActive.business.slice(0, 3)) {
      const links = getThemeEconomicSensitivities(theme.themeId);
      for (const link of links) {
        const scenarioId = link.scenarioId || link.targetThemeId;
        if (!scenarioId || seen.has(scenarioId)) continue;
        const target = link.targetTheme ?? getTheme(scenarioId);
        if (!target || target.themeKind !== "MACRO_SCENARIO") continue;
        seen.add(scenarioId);
        list.push({
          scenarioId,
          title: target.name,
          summary: takeConciseSentences(link.summary || target.shortThesis || target.oneLineThesis, 2),
        });
        if (list.length >= 4) break;
      }
      if (list.length >= 4) break;
    }

    return list;
  }, [getTheme, getThemeEconomicSensitivities, groupedActive.business, groupedActive.macro]);

  // Related companies (concrete shared activities + purified supply-chain peers only)
  const relatedCompanies = useMemo<readonly RelatedCompanyCard[]>(() => {
    if (!atlas || !company) return [];

    const selfSym = company.nseSymbol.toUpperCase();
    const companyThemeIds = new Set(groupedActive.business.map((item) => item.theme.themeId));
    const cards: RelatedCompanyCard[] = [];
    const seen = new Set<string>([selfSym]);

    const sharedCounts = new Map<
      string,
      { profile: CompanyProfile; themeNames: string[]; isCuratedPeer: boolean }
    >();
    const curatedPeers = new Set(
      (company.supplyChainNeighbors?.peers ?? []).map((s) => s.toUpperCase())
    );

    for (const { theme } of groupedActive.business) {
      const label = displayShortThemeName(theme);
      for (const m of theme.activeMembers) {
        const sym = m.nseSymbol.toUpperCase();
        if (sym === selfSym) continue;
        const profile = getCompany(sym);
        if (!profile) continue;
        const existing = sharedCounts.get(sym);
        if (existing) {
          if (!existing.themeNames.includes(label)) existing.themeNames.push(label);
        } else {
          sharedCounts.set(sym, {
            profile,
            themeNames: [label],
            isCuratedPeer: curatedPeers.has(sym),
          });
        }
      }
    }

    const sortedShared = Array.from(sharedCounts.values()).sort((a, b) => {
      if (a.isCuratedPeer !== b.isCuratedPeer) return a.isCuratedPeer ? -1 : 1;
      if (b.themeNames.length !== a.themeNames.length)
        return b.themeNames.length - a.themeNames.length;
      return a.profile.companyName.localeCompare(b.profile.companyName);
    });

    for (const entry of sortedShared.slice(0, 4)) {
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

    let supplyAdded = 0;
    for (const { theme } of groupedActive.business.slice(0, 2)) {
      const graph = getSupplyChainGraph(theme.themeId);
      const links = [
        ...graph.upstream.map((l) => ({ link: l, dir: "Upstream industry" as const })),
        ...graph.downstream.map((l) => ({ link: l, dir: "Downstream industry" as const })),
      ];

      for (const { link, dir } of links) {
        if (companyThemeIds.has(link.targetThemeId)) continue;
        if (!link.transferNote || link.transferNote.trim().length < 10) continue;
        for (const m of link.targetTheme.activeMembers.slice(0, 1)) {
          const sym = m.nseSymbol.toUpperCase();
          if (seen.has(sym)) continue;
          const profile = getCompany(sym);
          if (!profile) continue;
          seen.add(sym);
          const cleanNote = link.transferNote.endsWith(".")
            ? link.transferNote
            : `${link.transferNote}.`;
          cards.push({
            company: profile,
            category: "supply",
            badgeLabel: dir,
            explanation: `${displayShortThemeName(link.targetTheme)}: ${cleanNote}`,
          });
          supplyAdded += 1;
          if (supplyAdded >= 4) break;
        }
        if (supplyAdded >= 4) break;
      }
      if (supplyAdded >= 4) break;
    }

    return cards;
  }, [atlas, company, getCompany, getSupplyChainGraph, groupedActive.business]);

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

  const backLabel = fromTheme
    ? fromPart?.label
      ? `${displayShortThemeName(fromTheme)} · ${fromPart.label}`
      : fromStage?.label
        ? `${displayShortThemeName(fromTheme)} · ${fromStage.label}`
        : displayShortThemeName(fromTheme)
    : "Back";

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
    2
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

  const dedupedHeadlineFacts = (() => {
    const facts = financialDisclosures?.headlineFacts ?? [];
    if (!heroInsight) return facts;
    const heroValNorm = formatDisplayCurrency(heroInsight.headlineValue).trim().toLowerCase();
    const heroLabelNorm = formatDisplayCurrency(heroInsight.label).trim().toLowerCase();
    return facts.filter((item) => {
      const valNorm = formatDisplayCurrency(item.valueDisplay || item.formattedValue)
        .trim()
        .toLowerCase();
      const labelNorm = formatDisplayCurrency(item.reportedCategory).trim().toLowerCase();
      return !(valNorm === heroValNorm && labelNorm === heroLabelNorm);
    });
  })();

  const hasStructuredFinancials = Boolean(
    financialDisclosures &&
      (dedupedHeadlineFacts.length > 0 ||
        financialDisclosures.selectedExposureTables.length > 0 ||
        (financialDisclosures.compositionCharts.length > 0 && companyArchetype !== "bank"))
  );

  const sharedCount = relatedCompanies.filter((c) => c.category === "shared").length;
  const supplyCount = relatedCompanies.filter((c) => c.category === "supply").length;
  const visibleConnections =
    connectionFilter === "all"
      ? relatedCompanies
      : relatedCompanies.filter((c) => c.category === connectionFilter);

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
            const isOpen = expandedThemeId === theme.themeId;
            const isArrivalRow = theme.themeId === arrivalThemeId;
            const triggerId = `company-theme-trigger-${theme.themeId}`;
            const panelId = `company-theme-panel-${theme.themeId}`;
            const disclosedFigure = getCollapsedDisclosedFigure(member);
            const clarifyingFlag = getClarifyingStageFlag(member);
            const summaryText = formatDisplayCurrency(
              member.contextualThesis || member.contextThesis
            );
            const roleText = formatDisplayCurrency(
              member.economicRole || member.roleSummary
            );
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
                  onClick={() =>
                    setExpandedThemeId((prev) =>
                      prev === theme.themeId ? null : theme.themeId
                    )
                  }
                >
                  <div className="company-activity-row__content">
                    {isArrivalRow && arrivalContextLabel && (
                      <span className="eyebrow eyebrow--accent" style={{ fontSize: "0.78rem" }}>
                        {arrivalContextLabel}
                      </span>
                    )}

                    <div className="company-activity-row__title-line">
                      <h4 className="editorial-h3" style={{ fontWeight: 600, fontSize: "1.08rem" }}>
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
                      color: "var(--ink-muted)",
                      marginTop: 2,
                    }}
                  >
                    {isOpen ? (
                      <ChevronUp size={18} strokeWidth={1.85} />
                    ) : (
                      <ChevronDown size={18} strokeWidth={1.85} />
                    )}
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
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          {member.citations.slice(0, 2).map((cit) => (
                            <button
                              key={cit.citationId}
                              type="button"
                              tabIndex={isOpen ? 0 : -1}
                              className="source-link-row"
                              onClick={() =>
                                openCitation({
                                  citation: cit,
                                  companyName: company.companyName,
                                  nseSymbol: company.nseSymbol,
                                  themeName: theme.name,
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
                                  fontWeight: 500,
                                  color: "var(--ink-primary)",
                                }}
                              >
                                <FileText
                                  size={15}
                                  color="var(--accent-primary)"
                                  aria-hidden="true"
                                />
                                <span className="no-truncate-prose">
                                  {formatShortSourceLabel(cit)}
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
                                  {isVerbatimVerified(cit) ? "Verified excerpt" : "Summary"}
                                </span>
                                <ArrowUpRight size={14} aria-hidden="true" />
                              </span>
                            </button>
                          ))}
                        </div>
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
    const isExpanded = expandedSourceId === doc.canonicalId;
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
                onClick={() =>
                  setExpandedSourceId((prev) =>
                    prev === doc.canonicalId ? null : doc.canonicalId
                  )
                }
              >
                <span>
                  {isExpanded
                    ? "Hide citations"
                    : `${doc.claims.length} ${doc.claims.length === 1 ? "citation" : "citations"}`}
                </span>
                {isExpanded ? (
                  <ChevronUp size={15} aria-hidden="true" />
                ) : (
                  <ChevronDown size={15} aria-hidden="true" />
                )}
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
    <div className="reading-column" style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      {/* Quiet Navigation & Save Bar (Restores Exact ReturnContext & Scroll Position on Back) */}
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

      {/* 1. Split Editorial Header on Pure #FFFFFF with Right-Hand Technical Artwork */}
      <header className="company-profile-hero">
        <div className="company-profile-hero__identity">
          <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
            <CompanyLogo
              symbol={company.nseSymbol}
              name={company.companyName}
              size="lg"
              logoPath={getCompanyLogoPath(company.nseSymbol)}
            />
            <div style={{ minWidth: 0 }}>
              <h1 className="editorial-h1">{company.companyName}</h1>
              <p className="editorial-meta" style={{ marginTop: 4 }}>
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
              aria-label="Latest end-of-day price"
              style={{
                display: "flex",
                alignItems: "baseline",
                flexWrap: "wrap",
                gap: "4px 10px",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              <span
                style={{
                  fontSize: "1.05rem",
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
                  {formatShortDate(quote.tradeDate)}
                </span>
              )}
            </div>
          )}

          <p
            className="no-truncate-prose"
            style={{
              margin: 0,
              fontSize: "0.96rem",
              lineHeight: 1.56,
              color: "var(--ink-primary)",
            }}
          >
            {conciseSummary}
          </p>
        </div>

        <CompanyEditorialArtwork
          symbol={company.nseSymbol}
          primaryThemeId={primaryBusinessThemeId}
        />
      </header>

      {/* 2. Contextual Discovery Callout (#F7F4EE band when arriving from a theme or scenario) */}
      {discoveryCallout && (
        <aside className="company-discovery-callout" aria-label={discoveryCallout.eyebrow}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0, flex: 1 }}>
            <span className="eyebrow eyebrow--accent" style={{ fontSize: "0.78rem" }}>
              {discoveryCallout.eyebrow}
            </span>
            <p className="company-discovery-callout__text no-truncate-prose">
              {discoveryCallout.body}
            </p>
          </div>
        </aside>
      )}

      {/* 3. One Memorable Verified Financial Insight (Archetype-Aware #F7F4EE Highlight) */}
      {heroInsight && <HeroInsightCard insight={heroInsight} archetype={companyArchetype} />}

      {/* Honest Pending-Research State */}
      {isPendingResearch && (
        <section
          className="inset-well"
          style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 6 }}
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

      {/* 4. Business activities (Full-Width Vertical Expandable List — All Collapsed by Default) */}
      {(groupedActive.business.length > 0 ||
        groupedActive.financial.length > 0 ||
        exited.length > 0 ||
        traitItems.length > 0) && (
        <section
          aria-labelledby="business-activities-heading"
          style={{ display: "flex", flexDirection: "column", gap: 20 }}
        >
          <h2 id="business-activities-heading" className="editorial-h2">
            Business activities
          </h2>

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
                      padding: "16px 18px",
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
                      {formatDisplayCurrency(member.contextualThesis || member.contextThesis)}
                    </p>

                    {member.citations.length > 0 && (
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {member.citations.slice(0, 2).map((cit) => (
                          <button
                            key={cit.citationId}
                            type="button"
                            className="source-link-row"
                            onClick={() =>
                              openCitation({
                                citation: cit,
                                companyName: company.companyName,
                                nseSymbol: company.nseSymbol,
                                themeName: `${theme.name} (Exited)`,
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
                                fontWeight: 500,
                                color: "var(--ink-primary)",
                              }}
                            >
                              <FileText
                                size={15}
                                color="var(--accent-primary)"
                                aria-hidden="true"
                              />
                              <span className="no-truncate-prose">
                                {formatShortSourceLabel(cit)}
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
                                {isVerbatimVerified(cit) ? "Verified excerpt" : "Summary"}
                              </span>
                              <ArrowUpRight size={14} aria-hidden="true" />
                            </span>
                          </button>
                        ))}
                      </div>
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
                                  { recordTrail: true, viaSymbol: company.nseSymbol }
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
                    {selectedTrait.description}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* 5. Simplified Financial Disclosures (Clean 3-Col Tables, Single Footnote, Zero Regex Scraping) */}
      {hasStructuredFinancials && financialDisclosures && (
        <section
          aria-labelledby="financial-disclosures-heading"
          style={{ display: "flex", flexDirection: "column", gap: 18 }}
        >
          <h2 id="financial-disclosures-heading" className="editorial-h2">
            Financial disclosures
          </h2>

          {dedupedHeadlineFacts.length > 0 && (
            <div className="financial-facts-grid">
              {dedupedHeadlineFacts.map((item) => (
                <HeadlineFactCard key={item.id} item={item} />
              ))}
            </div>
          )}

          {financialDisclosures.selectedExposureTables.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {financialDisclosures.selectedExposureTables.map((table) => (
                <SelectedExposureTableBlock key={table.id} table={table} />
              ))}
            </div>
          )}

          {financialDisclosures.compositionCharts.length > 0 && companyArchetype !== "bank" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {financialDisclosures.compositionCharts.map((group) => (
                <CompositionChartBlock key={group.id} group={group} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* 6. Economic sensitivities (Concise links to dedicated scenario pages) */}
      {companySensitivities.length > 0 && (
        <section
          aria-labelledby="company-sensitivities-heading"
          style={{ display: "flex", flexDirection: "column", gap: 12 }}
        >
          <h2 id="company-sensitivities-heading" className="editorial-h2">
            Economic sensitivities
          </h2>

          <div className="theme-sensitivity-strip">
            {companySensitivities.map((item) => (
              <div key={item.scenarioId} className="theme-sensitivity-item">
                <div className="theme-sensitivity-item__body">
                  <h3 className="theme-sensitivity-item__title">{item.title}</h3>
                  <p className="theme-sensitivity-item__summary no-truncate-prose">
                    {item.summary}
                  </p>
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
            ))}
          </div>
        </section>
      )}

      {/* 7. Related companies */}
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

      {/* 8. Sources (Canonical Deduplicated Source Documents) */}
      {consolidatedSources.length > 0 && (
        <section
          aria-labelledby="company-sources-heading"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            paddingTop: 18,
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
