import { Info } from "lucide-react";
import {
  COMMERCIAL_MATURITY_META,
  EVIDENCE_CERTAINTY_META,
  FINANCIAL_MATERIALITY_META,
  type ThreeAxisPillsProps,
} from "../data/types";

/**
 * Transparent 3-Axis Classification Strip.
 * Displays Evidence Certainty, Financial Materiality, and Commercial Maturity
 * as three distinct, human-verifiable dimensions — never collapsed into one score.
 */
export function ThreeAxisPills({
  classification,
  compact = false,
  onInfoClick,
}: ThreeAxisPillsProps) {
  const certainty = EVIDENCE_CERTAINTY_META[classification.evidenceCertainty];
  const materiality = FINANCIAL_MATERIALITY_META[classification.financialMateriality];
  const maturity = COMMERCIAL_MATURITY_META[classification.commercialMaturity];

  if (compact) {
    return (
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 6,
        }}
        aria-label="Three-axis classification"
      >
        <span
          className={`axis-pill axis-pill--compact ${certainty.pillClass}`}
          title={`Evidence Certainty: ${certainty.description}`}
        >
          {certainty.shortLabel}
        </span>
        <span
          className={`axis-pill axis-pill--compact ${materiality.pillClass}`}
          title={`Financial Materiality: ${materiality.description}`}
        >
          {materiality.shortLabel}
        </span>
        <span
          className={`axis-pill axis-pill--compact ${maturity.pillClass}`}
          title={`Commercial Maturity: ${maturity.description}`}
        >
          {maturity.shortLabel}
        </span>
        {onInfoClick && (
          <button
            type="button"
            onClick={onInfoClick}
            aria-label="How Lattice separates these three classification axes"
            title="Explain the 3 transparent classification axes"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 28,
              height: 28,
              borderRadius: "50%",
              color: "var(--ink-muted)",
            }}
          >
            <Info size={14} strokeWidth={1.8} aria-hidden="true" />
          </button>
        )}
      </div>
    );
  }

  const axes = [
    {
      key: "certainty",
      heading: "Certainty",
      fullHeading: "Evidence Certainty",
      meta: certainty,
    },
    {
      key: "materiality",
      heading: "Materiality",
      fullHeading: "Financial Materiality",
      meta: materiality,
    },
    {
      key: "maturity",
      heading: "Maturity",
      fullHeading: "Commercial Maturity",
      meta: maturity,
    },
  ] as const;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "nowrap",
          gap: 8,
        }}
      >
        <span
          style={{
            fontSize: "0.72rem",
            fontWeight: 600,
            letterSpacing: "0.055em",
            textTransform: "uppercase",
            color: "var(--ink-muted)",
            whiteSpace: "nowrap",
          }}
        >
          3-Axis Classification
        </span>
        {onInfoClick && (
          <button
            type="button"
            onClick={onInfoClick}
            className="text-link-btn"
            style={{
              fontSize: "0.74rem",
              minHeight: 24,
              padding: "0 4px",
              color: "var(--ink-muted)",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
            aria-label="Explain the three separate classification axes"
            title="Why Lattice uses three separate dimensions instead of one score"
          >
            <Info size={13} strokeWidth={1.85} aria-hidden="true" />
            <span>Methodology</span>
          </button>
        )}
      </div>

      {/* Compact Unified Ledger: 3 tight aligned rows on 390px (~90px), single 3-col bar on desktop */}
      <div
        style={{
          backgroundColor: "var(--surface-card)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-sm)",
          padding: "8px 11px",
          display: "flex",
          flexWrap: "wrap",
          gap: "6px 14px",
        }}
      >
        {axes.map(({ key, heading, fullHeading, meta }) => (
          <div
            key={key}
            style={{
              flex: "1 1 200px",
              minWidth: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
            title={`${fullHeading}: ${meta.description}`}
          >
            <span
              style={{
                fontSize: "0.74rem",
                fontWeight: 500,
                color: "var(--ink-muted)",
                lineHeight: 1.25,
                flexShrink: 0,
              }}
            >
              {heading}
            </span>
            <span
              className={`axis-pill axis-pill--compact ${meta.pillClass}`}
              style={{ whiteSpace: "normal", textAlign: "right" }}
            >
              {meta.shortLabel}
            </span>
          </div>
        ))}
      </div>

      {classification.materialityScopeNote && (
        <p
          style={{
            margin: 0,
            fontSize: "0.77rem",
            lineHeight: 1.46,
            color: "var(--ink-muted)",
          }}
        >
          <strong style={{ fontWeight: 600, color: "var(--ink-secondary)" }}>
            Scope note:
          </strong>{" "}
          {classification.materialityScopeNote}
        </p>
      )}
    </div>
  );
}
