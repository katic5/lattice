import { useEffect, useId, useRef, useState } from "react";
import { Check, CheckCircle2, Copy, ExternalLink, FileText, X } from "lucide-react";
import { type CitationModalPayload, type CitationReaderDialogProps } from "../data/types";
import {
  formatMonthYear,
  formatShortDate,
  formatSourceLinkLabel,
  formatSourceTypeLabel,
} from "../data/store";

/**
 * Level 3 — Primary-Source Verification Reader (<dialog>).
 * Shows the full verbatim highlighted passage, surrounding context, filing
 * provenance, and exact verified document URL (never a generic ticker quote page).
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
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("click", handleBackdropClick);
    };
  }, [onClose]);

  const closedByProps = { closedby: "any" } as Record<string, string>;
  const active = payload ?? renderedPayload;

  const handleCopyReference = async () => {
    if (!active) return;
    const { citation, companyName, nseSymbol } = active;
    const refText = [
      `${companyName} (${nseSymbol}) — ${citation.documentTitle}`,
      citation.filingDate ? `Date: ${citation.filingDate}` : "",
      citation.pageRef ? `Section: ${citation.pageRef}` : "",
      citation.sourceUrl ? `Source: ${citation.sourceUrl}` : "",
      `“${citation.verbatimQuote}”`,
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
        <span style={{ fontSize: "0.8125rem", fontWeight: 500, color: "var(--pastel-transition-ink)" }}>
          · Legacy exposure
        </span>
      );
    }
    if (norm === "ADAPTATION_PIVOT") {
      return (
        <span style={{ fontSize: "0.8125rem", fontWeight: 500, color: "var(--pastel-sage-ink)" }}>
          · Disclosed pivot
        </span>
      );
    }
    return null;
  };

  const linkInfo = active
    ? formatSourceLinkLabel(active.citation.sourceLinkKind, active.citation.sourceUrl)
    : null;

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
            {/* Filing Provenance Summary */}
            <div
              className="inset-well"
              style={{
                padding: "12px 14px",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(118px, 1fr))",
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
                  <FileText size={14} strokeWidth={1.8} color="var(--accent-primary)" aria-hidden="true" />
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
                  {active.citation.fiscalPeriodEndDate
                    ? `Ended ${formatMonthYear(active.citation.fiscalPeriodEndDate)}`
                    : "Event filing"}
                </div>
              </div>

              <div>
                <div className="editorial-meta" style={{ marginBottom: 2 }}>
                  Section
                </div>
                <div style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--ink-primary)" }}>
                  {active.citation.pageRef || "Main filing"}
                </div>
              </div>
            </div>

            {/* Highlighted Verbatim Passage */}
            <section
              aria-label="Filing excerpt"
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
                <span className="editorial-meta" style={{ fontWeight: 500, color: "var(--ink-secondary)" }}>
                  Excerpt from filing
                </span>
                {active.citation.verifiedInSource && (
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
                    <span>Verified</span>
                  </span>
                )}
              </div>

              {active.citation.contextBefore && (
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
                  …{active.citation.contextBefore.trim().replace(/^[.…]+/, "")}
                </p>
              )}

              <blockquote className="verbatim-quote-box">
                “{active.citation.verbatimQuote}”
              </blockquote>

              {active.citation.contextAfter && (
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
                  {active.citation.contextAfter.trim().replace(/[.…]+$/, "")}…
                </p>
              )}
            </section>

            {/* Entity Boundary Note */}
            <p className="editorial-meta" style={{ lineHeight: 1.5 }}>
              Scoped strictly to listed {active.companyName} (
              <span className="tabular-nums">
                {active.nseSymbol}
                {active.isin ? ` · ${active.isin}` : ""}
              </span>
              ) and its consolidated subsidiaries. Foreign parent orders and unlisted sister
              companies are excluded.
            </p>

            {linkInfo?.archiveNote && active.citation.sourceUrl && (
              <p
                className="editorial-meta"
                style={{
                  padding: "9px 12px",
                  borderRadius: "var(--radius-sm)",
                  backgroundColor: "var(--surface-card)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                {linkInfo.archiveNote}
              </p>
            )}
          </div>

          {/* Pinned Footer Actions — Always Visible & Tappable on 390x844 Mobile */}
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
            <button
              type="button"
              className="btn-ghost"
              onClick={handleCopyReference}
            >
              {copied ? (
                <>
                  <Check size={15} strokeWidth={2} color="var(--delta-positive)" aria-hidden="true" />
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
