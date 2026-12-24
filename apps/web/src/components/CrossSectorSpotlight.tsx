import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Building2,
  FileText,
  Sparkles,
} from "lucide-react";
import {
  COMMERCIAL_MATURITY_META,
  EVIDENCE_CERTAINTY_META,
  FINANCIAL_MATERIALITY_META,
  type CrossSectorSpotlightProps,
} from "../data/types";
import {
  formatDayDelta,
  formatInrPrice,
  formatMonthYear,
  formatSourceTypeLabel,
  getCompanyMonogram,
  useLattice,
} from "../data/store";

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

  // Resolve transparent 3-axis roles across connected themes (never padded!)
  const resolvedAxes =
    connection.axisSummary && connection.axisSummary.length > 0
      ? connection.axisSummary
      : memberships.active.slice(0, 3).map(({ theme, member }) => ({
          themeId: theme.themeId,
          themeName: theme.name,
          classification: member.classification,
        }));

  // Resolve primary filing citation (prefer explicit spotlight citation, else first verified membership filing)
  const spotlightCitation =
    connection.citation ??
    memberships.active.find((m) => m.member.citations.length > 0)?.member.citations[0] ??
    null;

  // Resolve target themes cleanly so every pill opens a valid Theme Card
  const targetThemes = connection.targetThemeIds
    .map((id) => getTheme(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const fallbackThemes =
    targetThemes.length > 0
      ? targetThemes
      : memberships.active.slice(0, 2).map((m) => m.theme);

  const primaryTargetTheme = fallbackThemes[0];
  const isNoteSaved = hasSavedNote(connection.nseSymbol, primaryTargetTheme?.themeId);

  const deltaClass =
    quote?.dayChangePct == null
      ? "quote-delta--flat"
      : quote.dayChangePct > 0
        ? "quote-delta--positive"
        : quote.dayChangePct < 0
          ? "quote-delta--negative"
          : "quote-delta--flat";

  const handleSaveSpotlightNote = () => {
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
      aria-label={`Cross-sector economic connection: ${connection.companyName}`}
      style={{
        border: "1.5px solid var(--accent-border)",
        backgroundColor: "var(--surface-card)",
        padding: "18px 18px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      {/* Eyebrow Monograph Frame */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        <p
          className="eyebrow eyebrow--accent"
          style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
        >
          <Sparkles size={13} strokeWidth={2} aria-hidden="true" />
          <span>{connection.eyebrow || "CROSS-SECTOR CONNECTION"}</span>
        </p>

        <span
          style={{
            fontSize: "0.72rem",
            color: "var(--ink-tertiary)",
            fontWeight: 500,
          }}
        >
          Filing-backed bridge
        </span>
      </div>

      {/* Business Identity + Quiet Secondary Quote */}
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
            display: "flex",
            alignItems: "center",
            gap: 12,
            textAlign: "left",
            minWidth: 0,
            flex: 1,
          }}
        >
          <span
            className="monogram-badge"
            style={{
              backgroundColor: "var(--accent-wash)",
              borderColor: "var(--accent-border)",
              color: "var(--accent-primary)",
              width: 42,
              height: 42,
              fontSize: "0.84rem",
            }}
          >
            {getCompanyMonogram(connection.companyName, connection.nseSymbol)}
          </span>
          <div style={{ minWidth: 0 }}>
            <h3
              className="editorial-h2"
              style={{
                fontSize: "1.2rem",
                lineHeight: 1.2,
                color: "var(--ink-primary)",
              }}
            >
              {connection.companyName}
            </h3>
            <p
              style={{
                margin: "2px 0 0",
                fontSize: "0.76rem",
                color: "var(--ink-muted)",
                letterSpacing: "0.02em",
              }}
            >
              {connection.nseSymbol} · NSE
            </p>
          </div>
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

      {/* The "Aha!" Contrast Box: Legacy Sector Label vs Real-Economy Reality */}
      <div
        style={{
          backgroundColor: "var(--surface-inset)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-sm)",
          padding: "10px 12px",
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            flexWrap: "wrap",
            fontSize: "0.77rem",
            color: "var(--ink-muted)",
          }}
        >
          <Building2 size={13} strokeWidth={1.8} aria-hidden="true" />
          <span>Traditional NSE industry:</span>
          <strong style={{ color: "var(--ink-primary)", fontWeight: 600 }}>
            &ldquo;{connection.legacyNseIndustry}&rdquo;
          </strong>
        </div>

        {connection.highlightSummary && (
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 6,
              fontSize: "0.8rem",
              color: "var(--accent-primary)",
              fontWeight: 500,
              lineHeight: 1.4,
            }}
          >
            <span aria-hidden="true">→</span>
            <span>{connection.highlightSummary}</span>
          </div>
        )}
      </div>

      {/* Concise Factual Bridge Narrative */}
      <p className="editorial-prose" style={{ fontSize: "0.88rem", lineHeight: 1.6 }}>
        {connection.bridgeNote}
      </p>

      {/* Transparent 3-Axis Role Summary Across Connected Themes */}
      {resolvedAxes.length > 0 && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            paddingTop: 4,
          }}
        >
          <p className="eyebrow" style={{ fontSize: "0.68rem" }}>
            Honest 3-Axis Roles Across Connected Themes
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {resolvedAxes.map((item) => {
              const certainty = EVIDENCE_CERTAINTY_META[item.classification.evidenceCertainty];
              const materiality =
                FINANCIAL_MATERIALITY_META[item.classification.financialMateriality];
              const maturity = COMMERCIAL_MATURITY_META[item.classification.commercialMaturity];

              return (
                <div
                  key={item.themeId}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 5,
                    padding: "9px 11px",
                    borderRadius: "var(--radius-sm)",
                    backgroundColor: "var(--surface-modal)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.81rem",
                        fontWeight: 600,
                        color: "var(--ink-primary)",
                      }}
                    >
                      {item.themeName}
                    </span>
                    <button
                      type="button"
                      className="text-link-btn"
                      style={{ fontSize: "0.74rem", minHeight: 24 }}
                      onClick={() => onOpenTheme(item.themeId, connection.nseSymbol)}
                    >
                      <span>Open</span>
                      <ArrowRight size={12} aria-hidden="true" />
                    </button>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                    <span className={`axis-pill axis-pill--compact ${certainty.pillClass}`}>
                      {certainty.shortLabel}
                    </span>
                    <span className={`axis-pill axis-pill--compact ${materiality.pillClass}`}>
                      {materiality.shortLabel}
                    </span>
                    <span className={`axis-pill axis-pill--compact ${maturity.pillClass}`}>
                      {maturity.shortLabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Primary-Source Filing Citation Card */}
      {spotlightCitation && (
        <button
          type="button"
          className="citation-card"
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
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              width: "100%",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: "0.79rem",
                fontWeight: 600,
                color: "var(--ink-primary)",
                minWidth: 0,
              }}
            >
              <FileText
                size={14}
                strokeWidth={1.8}
                color="var(--accent-primary)"
                style={{ flexShrink: 0 }}
                aria-hidden="true"
              />
              <span
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {formatSourceTypeLabel(spotlightCitation.sourceType)} ·{" "}
                {spotlightCitation.documentTitle}
              </span>
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                fontSize: "0.73rem",
                color: "var(--accent-primary)",
                flexShrink: 0,
              }}
            >
              <span>{formatMonthYear(spotlightCitation.filingDate)}</span>
              <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
            </span>
          </div>

          {spotlightCitation.verbatimQuote && (
            <p
              style={{
                margin: 0,
                fontSize: "0.78rem",
                lineHeight: 1.45,
                color: "var(--ink-secondary)",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              &ldquo;{spotlightCitation.verbatimQuote}&rdquo;
            </p>
          )}
        </button>
      )}

      {/* Calm Action Footer */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          flexWrap: "wrap",
          paddingTop: 10,
          borderTop: "1px solid var(--border-subtle)",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {fallbackThemes.slice(0, 2).map((t) => (
            <button
              key={t.themeId}
              type="button"
              className={`pastel-pill pastel-${t.pastelFamilyId}`}
              onClick={() => onOpenTheme(t.themeId, connection.nseSymbol)}
              style={{
                minHeight: 34,
                padding: "4px 11px",
                fontSize: "0.77rem",
                fontWeight: 600,
              }}
            >
              <span>Explore in {t.name.split("&")[0].trim()}</span>
              <ArrowRight size={12} strokeWidth={2} aria-hidden="true" />
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <button
            type="button"
            className="btn-ghost"
            onClick={handleSaveSpotlightNote}
            aria-pressed={isNoteSaved}
            style={{
              fontSize: "0.79rem",
              color: isNoteSaved ? "var(--accent-primary)" : "var(--ink-secondary)",
            }}
          >
            {isNoteSaved ? (
              <BookmarkCheck size={15} strokeWidth={1.9} aria-hidden="true" />
            ) : (
              <Bookmark size={15} strokeWidth={1.8} aria-hidden="true" />
            )}
            <span>{isNoteSaved ? "Saved Note" : "Save Note"}</span>
          </button>

          <button
            type="button"
            className="text-link-btn"
            style={{ fontSize: "0.79rem" }}
            onClick={() => onOpenCompany(connection.nseSymbol)}
          >
            <span>Business Map</span>
            <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
