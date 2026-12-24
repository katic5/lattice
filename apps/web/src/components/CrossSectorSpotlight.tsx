import { ArrowRight, ArrowUpRight, Bookmark, BookmarkCheck, FileText } from "lucide-react";
import {
  COMMERCIAL_MATURITY_META,
  EVIDENCE_CERTAINTY_META,
  FINANCIAL_MATERIALITY_META,
  type CrossSectorSpotlightProps,
} from "../data/types";
import {
  formatDayDelta,
  formatInrPrice,
  formatPlainCompanyFacts,
  formatShortSourceLabel,
  isVerbatimVerified,
  useLattice,
} from "../data/store";

function shortThemeName(name: string): string {
  const trimmed = name.trim();
  if (trimmed.length <= 34) return trimmed;
  const first = trimmed.split(/\s*[–—:]\s*/)[0]?.trim() || trimmed;
  return first.length <= 34 ? first : `${first.slice(0, 32).trimEnd()}…`;
}

export function CrossSectorSpotlight({
  connection,
  quote,
  onOpenTheme,
  onOpenCompany,
}: CrossSectorSpotlightProps) {
  const {
    getTheme,
    getCompanyMemberships,
    openCitation,
    saveNote,
    hasSavedNote,
  } = useLattice();

  const memberships = getCompanyMemberships(connection.nseSymbol);

  const roleEntries =
    connection.axisSummary && connection.axisSummary.length > 0
      ? connection.axisSummary.map((item) => {
          const match = memberships.active.find((m) => m.theme.themeId === item.themeId);
          const facts = match
            ? formatPlainCompanyFacts(match.member)
            : {
                source: EVIDENCE_CERTAINTY_META[item.classification.evidenceCertainty].label,
                share: FINANCIAL_MATERIALITY_META[item.classification.financialMateriality].label,
                stage: COMMERCIAL_MATURITY_META[item.classification.commercialMaturity].label,
              };
          return {
            themeId: item.themeId,
            themeName: match?.theme.name ?? item.themeName,
            facts,
          };
        })
      : memberships.active.slice(0, 2).map(({ theme, member }) => ({
          themeId: theme.themeId,
          themeName: theme.name,
          facts: formatPlainCompanyFacts(member),
        }));

  const spotlightCitation =
    connection.citation ??
    memberships.active.find((m) => m.member.citations.length > 0)?.member.citations[0] ??
    null;

  const primaryTargetTheme =
    (connection.targetThemeIds[0] ? getTheme(connection.targetThemeIds[0]) : undefined) ??
    memberships.active[0]?.theme;

  const isNoteSaved = hasSavedNote(connection.nseSymbol, primaryTargetTheme?.themeId);

  const deltaClass =
    quote?.dayChangePct == null
      ? "quote-delta--flat"
      : quote.dayChangePct > 0
        ? "quote-delta--positive"
        : quote.dayChangePct < 0
          ? "quote-delta--negative"
          : "quote-delta--flat";

  const handleSaveNote = () => {
    saveNote({
      kind: primaryTargetTheme ? "company_in_theme" : "company",
      nseSymbol: connection.nseSymbol,
      companyName: connection.companyName,
      themeId: primaryTargetTheme?.themeId,
      themeName: primaryTargetTheme?.name,
      noteText: connection.bridgeNote,
    });
  };

  return (
    <article
      className="folio-card"
      aria-label={`Cross-industry note: ${connection.companyName}`}
      style={{
        borderLeft: "3px solid var(--accent-primary)",
        padding: "16px 18px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      {/* Company Identity + Quiet Secondary Price */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <button
          type="button"
          onClick={() => onOpenCompany(connection.nseSymbol)}
          style={{
            textAlign: "left",
            minWidth: 0,
            flex: 1,
            minHeight: 44,
          }}
        >
          <h3 className="editorial-h2" style={{ fontSize: "1.22rem" }}>
            {connection.companyName}
          </h3>
          <p className="editorial-meta" style={{ marginTop: 2 }}>
            Listed under {connection.legacyNseIndustry} · {connection.nseSymbol}
          </p>
        </button>

        {quote && (
          <div className="quote-meta" aria-label="Secondary end-of-day price">
            <span className="quote-price">{formatInrPrice(quote.closeInr)}</span>
            <span className={`quote-delta ${deltaClass}`}>
              {formatDayDelta(quote.dayChangePct)}
            </span>
          </div>
        )}
      </div>

      {/* Plain-English Factual Explanation */}
      <p className="editorial-prose">{connection.bridgeNote}</p>

      {/* Clean Plain-English Role Lines Across Connected Themes */}
      {roleEntries.length > 0 && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            borderTop: "1px solid var(--border-subtle)",
            paddingTop: 8,
          }}
        >
          {roleEntries.map(({ themeId, themeName, facts }) => (
            <button
              key={themeId}
              type="button"
              onClick={() => onOpenTheme(themeId, connection.nseSymbol)}
              style={{
                width: "100%",
                minHeight: 44,
                padding: "6px 0",
                textAlign: "left",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <div style={{ minWidth: 0 }}>
                <span
                  style={{
                    fontSize: "0.9rem",
                    fontWeight: 600,
                    color: "var(--ink-primary)",
                  }}
                >
                  {shortThemeName(themeName)}
                </span>
                <span className="editorial-meta" style={{ display: "block" }}>
                  {facts.source} · {facts.share} · {facts.stage}
                </span>
              </div>
              <ArrowRight
                size={15}
                strokeWidth={1.8}
                color="var(--accent-primary)"
                style={{ flexShrink: 0 }}
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      )}

      {/* Level-2 Compact Meaningful Primary Source Link */}
      {spotlightCitation && (
        <button
          type="button"
          className="source-link-row"
          onClick={() =>
            openCitation({
              citation: spotlightCitation,
              companyName: connection.companyName,
              nseSymbol: connection.nseSymbol,
              themeName: primaryTargetTheme?.name,
              isin: connection.isin,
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
            <FileText size={15} color="var(--accent-primary)" aria-hidden="true" />
            <span
              style={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {formatShortSourceLabel(spotlightCitation)}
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
            <span>{isVerbatimVerified(spotlightCitation) ? "Excerpt" : "Summary"}</span>
            <ArrowUpRight size={14} strokeWidth={1.9} aria-hidden="true" />
          </span>
        </button>
      )}

      {/* Quiet Footer Actions */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          paddingTop: 4,
          borderTop: "1px solid var(--border-subtle)",
        }}
      >
        <button
          type="button"
          className="text-link-btn"
          style={{ fontSize: "0.875rem" }}
          onClick={() => onOpenCompany(connection.nseSymbol)}
        >
          <span>Full profile</span>
          <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="btn-ghost"
          onClick={handleSaveNote}
          aria-pressed={isNoteSaved}
          style={{
            color: isNoteSaved ? "var(--accent-primary)" : "var(--ink-muted)",
            fontSize: "0.84rem",
          }}
        >
          {isNoteSaved ? (
            <BookmarkCheck size={16} strokeWidth={1.9} aria-hidden="true" />
          ) : (
            <Bookmark size={16} strokeWidth={1.8} aria-hidden="true" />
          )}
          <span>{isNoteSaved ? "Saved" : "Save note"}</span>
        </button>
      </div>
    </article>
  );
}
