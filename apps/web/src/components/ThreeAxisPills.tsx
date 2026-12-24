import { Info } from "lucide-react";
import {
  COMMERCIAL_MATURITY_META,
  EVIDENCE_CERTAINTY_META,
  FINANCIAL_MATERIALITY_META,
  type ThreeAxisPillsProps,
} from "../data/types";

/**
 * Level 2 — Plain-English Three-Fact Summary Line.
 * Keeps source quality, share of business, and operating stage visibly distinct
 * on 1–2 tidy lines with (i) pinned top-right (never wrapping onto an orphan line).
 */
export function ThreeAxisPills({
  classification,
  plainShareSummary,
  compact = false,
  onInfoClick,
}: ThreeAxisPillsProps) {
  const source = EVIDENCE_CERTAINTY_META[classification.evidenceCertainty];
  const materiality = FINANCIAL_MATERIALITY_META[classification.financialMateriality];
  const stage = COMMERCIAL_MATURITY_META[classification.commercialMaturity];

  const shareText = plainShareSummary?.trim() || materiality.label;

  return (
    <div
      className="three-fact-line"
      style={{
        fontSize: compact ? "0.8125rem" : "0.8125rem",
        display: "flex",
        flexWrap: "nowrap",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 8,
      }}
      aria-label={`Source: ${source.label}. Share of business: ${shareText}. Stage: ${stage.label}.`}
    >
      <div
        style={{
          flex: "1 1 auto",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "2px 6px",
          minWidth: 0,
        }}
      >
        <span
          style={{ fontWeight: 500, color: "var(--ink-primary)" }}
          title={source.description}
        >
          {source.label}
        </span>
        <span className="three-fact-line__sep" aria-hidden="true">
          ·
        </span>
        <span
          style={{ fontWeight: 500, color: "var(--ink-secondary)" }}
          title={materiality.description}
        >
          {shareText}
        </span>
        <span className="three-fact-line__sep" aria-hidden="true">
          ·
        </span>
        <span
          style={{ fontWeight: 500, color: "var(--ink-primary)" }}
          title={stage.description}
        >
          {stage.label}
        </span>
      </div>

      {onInfoClick && (
        <button
          type="button"
          onClick={onInfoClick}
          aria-label="How Lattice organises company disclosures"
          title="About these three facts"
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
      )}
    </div>
  );
}
