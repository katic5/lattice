import { useEffect, useId, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  FileText,
  X,
} from "lucide-react";
import { type CitationModalPayload, type CitationReaderDialogProps } from "../data/types";
import {
  formatMonthYear,
  formatShortDate,
  formatSourceLinkLabel,
  formatSourceTypeLabel,
  isVerbatimVerified,
  normalizeIndianCurrencyDisplay,
} from "../data/store";

function formatPlainSummaryText(raw: string): string {
  return normalizeIndianCurrencyDisplay(raw)
    .replace(/\bHFC\s+housing\b/g, "housing finance")
    .replace(/\bHFCs\b/g, "housing finance companies")
    .replace(/\bHFC\b/g, "housing finance company")
    .replace(/\bQAAUM\b/g, "quarterly average AUM")
    .replace(/\bEBLR\b/g, "repo-linked lending rate")
    .replace(/\bMTM\b/g, "mark-to-market")
    .replace(/\bEOP\b/g, "period-end")
    .replace(/\bOB\b/g, "order book");
}

function resolveDisplayPeriod(citation: CitationModalPayload["citation"]): string {
  const explicit = (citation as { fiscalPeriod?: string | null }).fiscalPeriod?.trim();
  if (explicit) return explicit;
  if (citation.fiscalPeriodEndDate) {
    return `Ended ${formatMonthYear(citation.fiscalPeriodEndDate)}`;
  }
  const match = citation.documentTitle.match(
    /\b(Q[1-4]\s*(?:FY|CY)\d{2,4}|H[12]\s*(?:FY|CY)\d{2,4}|(?:FY|CY)\d{2,4})\b/i
  );
  if (match) {
    return match[1].replace(/\s+/g, " ").toUpperCase();
  }
  return "Company filing";
}

function formatContextBefore(raw: string): string {
  const cleaned = raw.trim().replace(/^[.…]+/, "");
  if (/^(Table|Note|Slide|Section|Context):/i.test(cleaned)) {
    return cleaned;
  }
  return `…${cleaned}`;
}

function formatContextAfter(raw: string): string {
  const cleaned = raw.trim().replace(/[.…]+$/, "");
  if (/^(Table|Note|Slide|Section|Context):/i.test(cleaned)) {
    return raw.trim();
  }
  return `${cleaned}…`;
}

/**
 * Level 3 — Primary-Source Verification Reader (<dialog>) (§13).
 *
 * Citation honesty invariant (`scripts/verify-citations.mjs --check-ui`):
 * - Quotation marks and the "Verified excerpt" badge are strictly gated behind
 *   `isVerbatimVerified(active?.citation)` (`citationMode === "VERIFIED_EXCERPT"`).
 * - `LATTICE_SUMMARY` renders with a quiet "Summary" label, ZERO quotation marks,
 *   and ZERO verification checkmark.
 * - Entity boundary and verification provenance live cleanly inside the collapsed
 *   "Source details & scope" disclosure so the reading surface stays calm and focused.
 */
export function CitationReaderDialog({ payload, onClose }: CitationReaderDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [renderedPayload, setRenderedPayload] = useState<CitationModalPayload | null>(payload);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (payload) {
      setRenderedPayload(payload);
      setCopied(false);
    }
  }, [payload]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (payload && !dialog.open) {
      dialog.showModal();
    } else if (!payload && dialog.open) {
      dialog.close();
    }
  }, [payload]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose();
    };
    dialog.addEventListener("close", handleClose);

    const supportsClosedBy = "closedBy" in HTMLDialogElement.prototype;
    const handleBackdropClick = (event: MouseEvent) => {
      if (supportsClosedBy || event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) {
        dialog.close();
      }
    };

    dialog.addEventListener("click", handleBackdropClick);

    const handleRouteClose = () => {
      if (dialog.open) {
        dialog.close();
      }
    };
    window.addEventListener("hashchange", handleRouteClose);
    window.addEventListener("popstate", handleRouteClose);

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("click", handleBackdropClick);
      window.removeEventListener("hashchange", handleRouteClose);
      window.removeEventListener("popstate", handleRouteClose);
    };
  }, [onClose]);

  const closedByProps = { closedby: "any" } as Record<string, string>;
  const active = payload ?? renderedPayload;
  const verbatimVerified = isVerbatimVerified(active?.citation);

  const handleCopyReference = async () => {
    if (!active) return;
    const { citation, companyName, nseSymbol } = active;
    const locationStr = citation.pageNumber
      ? `Page ${citation.pageNumber}${citation.pageRef ? ` (${citation.pageRef})` : ""}`
      : citation.pageRef || "";

    const refText = [
      `${companyName} (${nseSymbol}) — ${citation.documentTitle}`,
      citation.filingDate ? `Date: ${citation.filingDate}` : "",
      locationStr ? `Location: ${locationStr}` : "",
      citation.sourceUrl ? `Source: ${citation.sourceUrl}` : "",
      verbatimVerified
        ? `“${citation.verbatimQuote}”`
        : `Summary: ${formatPlainSummaryText(citation.verbatimQuote)}`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(refText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  const renderRoleTag = (role?: string | null) => {
    if (!role) return null;
    const norm = role.toUpperCase();
    if (norm === "LEGACY_EXPOSURE") {
      return (
        <span
          style={{
            fontSize: "0.8125rem",
            fontWeight: 500,
            color: "var(--pastel-transition-ink)",
          }}
        >
          · Legacy exposure
        </span>
      );
    }
    if (norm === "ADAPTATION_PIVOT") {
      return (
        <span
          style={{
            fontSize: "0.8125rem",
            fontWeight: 500,
            color: "var(--pastel-sage-ink)",
          }}
        >
          · Disclosed pivot
        </span>
      );
    }
    return null;
  };

  const linkInfo = active
    ? formatSourceLinkLabel(active.citation.sourceLinkKind, active.citation.sourceUrl)
    : null;

  const locationDisplay = active
    ? active.citation.pageRef ||
      (active.citation.pageNumber ? `Page ${active.citation.pageNumber}` : "Main filing")
    : "Main filing";

  return (
    <dialog
      ref={dialogRef}
      className="editorial-dialog"
      aria-labelledby={titleId}
      {...closedByProps}
    >
      {active && (
        <div
          className="editorial-dialog__inner"
          style={{
            maxHeight: "min(88dvh, 720px)",
            overflow: "hidden",
          }}
        >
          <header className="editorial-dialog__header" style={{ flexShrink: 0 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
                <span className="eyebrow eyebrow--accent">Primary source</span>
                {renderRoleTag(active.citation.citationRole)}
              </div>
              <h2 id={titleId} className="editorial-h2" style={{ marginTop: 4 }}>
                {active.citation.documentTitle}
              </h2>
              <p
                className="editorial-meta"
                style={{
                  marginTop: 5,
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "4px 8px",
                }}
              >
                <span style={{ fontWeight: 600, color: "var(--ink-secondary)" }}>
                  {active.companyName}
                </span>
                <span className="tabular-nums">{active.nseSymbol}</span>
                {active.themeName && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{active.themeName}</span>
                  </>
                )}
              </p>
            </div>
            <button
              type="button"
              className="editorial-dialog__close"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close primary source reader"
            >
              <X size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </header>

          <div
            className="editorial-dialog__body"
            style={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto" }}
          >
            {/* Compact Filing Metadata */}
            <div
              className="inset-well"
              style={{
                padding: "11px 14px",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(112px, 1fr))",
                gap: "10px 14px",
              }}
            >
              <div>
                <div className="editorial-meta" style={{ marginBottom: 2 }}>
                  Document
                </div>
                <div
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    color: "var(--ink-primary)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                  }}
                >
                  <FileText
                    size={14}
                    strokeWidth={1.8}
                    color="var(--accent-primary)"
                    aria-hidden="true"
                  />
                  <span>{formatSourceTypeLabel(active.citation.sourceType)}</span>
                </div>
              </div>

              <div>
                <div className="editorial-meta" style={{ marginBottom: 2 }}>
                  Filed
                </div>
                <div
                  className="tabular-nums"
                  style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--ink-primary)" }}
                >
                  {formatShortDate(active.citation.filingDate) || "Company filing"}
                </div>
              </div>

              <div>
                <div className="editorial-meta" style={{ marginBottom: 2 }}>
                  Period
                </div>
                <div
                  className="tabular-nums"
                  style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--ink-primary)" }}
                >
                  {resolveDisplayPeriod(active.citation)}
                </div>
              </div>

              <div>
                <div className="editorial-meta" style={{ marginBottom: 2 }}>
                  Location
                </div>
                <div style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--ink-primary)" }}>
                  {locationDisplay}
                </div>
              </div>
            </div>

            {/* Strictly Gated Verbatim Excerpt vs Clean Summary */}
            <section
              aria-label={verbatimVerified ? "Verified excerpt from filing" : "Summary"}
              style={{ display: "flex", flexDirection: "column", gap: 10 }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                {verbatimVerified ? (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      fontSize: "0.8125rem",
                      fontWeight: 500,
                      color: "var(--axis-maturity-scale-ink)",
                    }}
                  >
                    <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />
                    <span>Verified excerpt</span>
                  </span>
                ) : (
                  <span
                    className="editorial-meta"
                    style={{ fontWeight: 500, color: "var(--ink-secondary)" }}
                  >
                    Summary
                  </span>
                )}
              </div>

              {verbatimVerified && active.citation.contextBefore && (
                <p
                  style={{
                    margin: 0,
                    fontSize: "0.875rem",
                    lineHeight: 1.56,
                    color: "var(--ink-muted)",
                    paddingLeft: 12,
                    borderLeft: "2px solid var(--border-subtle)",
                  }}
                >
                  {formatContextBefore(active.citation.contextBefore)}
                </p>
              )}

              {verbatimVerified ? (
                <blockquote className="verbatim-quote-box">
                  “{active.citation.verbatimQuote}”
                </blockquote>
              ) : (
                <div className="lattice-summary-box">
                  {formatPlainSummaryText(active.citation.verbatimQuote)}
                </div>
              )}

              {verbatimVerified && active.citation.contextAfter && (
                <p
                  style={{
                    margin: 0,
                    fontSize: "0.875rem",
                    lineHeight: 1.56,
                    color: "var(--ink-muted)",
                    paddingLeft: 12,
                    borderLeft: "2px solid var(--border-subtle)",
                  }}
                >
                  {formatContextAfter(active.citation.contextAfter)}
                </p>
              )}
            </section>

            {/* Optional Invalidation Condition */}
            {active.citation.invalidationCondition && (
              <p className="editorial-meta" style={{ lineHeight: 1.5 }}>
                <strong style={{ color: "var(--ink-secondary)", fontWeight: 500 }}>
                  What could change this:
                </strong>{" "}
                {formatPlainSummaryText(active.citation.invalidationCondition)}
              </p>
            )}

            {/* Collapsible Source Details & Entity Scope (Preserved On Demand — §13) */}
            <details key={active.citation.citationId} className="editorial-details">
              <summary
                style={{
                  padding: "10px 14px",
                  minHeight: 44,
                  fontSize: "0.8125rem",
                  fontWeight: 500,
                  color: "var(--ink-secondary)",
                }}
              >
                <span>Source details &amp; scope</span>
                <ChevronDown size={15} strokeWidth={1.8} aria-hidden="true" />
              </summary>
              <div
                style={{
                  padding: "0 14px 13px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  borderTop: "1px solid var(--border-subtle)",
                  paddingTop: 10,
                }}
              >
                <p className="editorial-meta" style={{ lineHeight: 1.5 }}>
                  <strong style={{ color: "var(--ink-secondary)", fontWeight: 500 }}>
                    Verification:
                  </strong>{" "}
                  {verbatimVerified
                    ? "Wording matched verbatim to the linked filing and page."
                    : "Summarised from the linked filing. Open the source document to inspect original tables and wording."}
                </p>
                <p className="editorial-meta" style={{ lineHeight: 1.5 }}>
                  <strong style={{ color: "var(--ink-secondary)", fontWeight: 500 }}>
                    Entity scope:
                  </strong>{" "}
                  Covers only listed {active.companyName} (
                  <span className="tabular-nums">
                    {active.nseSymbol}
                    {active.isin ? ` · ${active.isin}` : ""}
                  </span>
                  ) and its consolidated subsidiaries. Foreign parent orders and unlisted sister
                  companies are excluded.
                </p>
                {linkInfo?.archiveNote && active.citation.sourceUrl && (
                  <p className="editorial-meta" style={{ lineHeight: 1.5 }}>
                    {linkInfo.archiveNote}
                  </p>
                )}
              </div>
            </details>
          </div>

          {/* Pinned Footer Actions */}
          <footer
            style={{
              flexShrink: 0,
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              padding: "12px 20px 16px",
              borderTop: "1px solid var(--border-subtle)",
              backgroundColor: "var(--surface-modal)",
            }}
          >
            <button type="button" className="btn-ghost" onClick={handleCopyReference}>
              {copied ? (
                <>
                  <Check
                    size={15}
                    strokeWidth={2}
                    color="var(--delta-positive)"
                    aria-hidden="true"
                  />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy size={15} strokeWidth={1.8} aria-hidden="true" />
                  <span>Copy citation</span>
                </>
              )}
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              {active.citation.sourceUrl && linkInfo ? (
                <a
                  href={active.citation.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  <span>{linkInfo.ctaLabel}</span>
                  <ExternalLink size={15} strokeWidth={1.9} aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => dialogRef.current?.close()}
                >
                  Done
                </button>
              )}
            </div>
          </footer>
        </div>
      )}
    </dialog>
  );
}
