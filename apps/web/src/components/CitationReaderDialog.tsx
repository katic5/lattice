import { useEffect, useId, useRef, useState } from "react";
import { Check, CheckCircle2, Copy, ExternalLink, FileText, X } from "lucide-react";
import { type CitationModalPayload, type CitationReaderDialogProps } from "../data/types";
import { formatMonthYear, formatShortDate, formatSourceTypeLabel } from "../data/store";

/**
 * Primary-Source Citation Verification Reader (<dialog>).
 * Presents verbatim primary-filing passages on warm Reader Paper with sunlit
 * parchment highlighting, surrounding context, entity-scope provenance, and source link.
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
      citation.filingDate ? `Filing date: ${citation.filingDate}` : "",
      citation.pageRef ? `Reference: ${citation.pageRef}` : "",
      `“${citation.verbatimQuote}”`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(refText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const renderRoleBadge = (role?: string | null) => {
    if (!role) return null;
    const norm = role.toUpperCase();
    if (norm === "LEGACY_EXPOSURE") {
      return <span className="pastel-pill pastel-transition">Legacy Exposure</span>;
    }
    if (norm === "ADAPTATION_PIVOT") {
      return <span className="pastel-pill pastel-sage">Disclosed Pivot</span>;
    }
    return null;
  };

  const fallbackNseUrl = active
    ? `https://www.nseindia.com/get-quotes/equity?symbol=${encodeURIComponent(active.nseSymbol)}`
    : "#";

  return (
    <dialog
      ref={dialogRef}
      className="editorial-dialog"
      aria-labelledby={titleId}
      {...closedByProps}
    >
      {active && (
        <div className="editorial-dialog__inner">
          <header className="editorial-dialog__header">
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <p className="eyebrow eyebrow--accent">Primary Source Verification</p>
                {renderRoleBadge(active.citation.citationRole)}
              </div>
              <h2 id={titleId} className="editorial-h2" style={{ marginTop: 6 }}>
                {active.citation.documentTitle}
              </h2>
              <p
                style={{
                  margin: "5px 0 0",
                  fontSize: "0.82rem",
                  color: "var(--ink-muted)",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "4px 8px",
                }}
              >
                <span style={{ fontWeight: 600, color: "var(--ink-secondary)" }}>
                  {active.companyName}
                </span>
                <span className="tabular-nums">{active.nseSymbol} · NSE</span>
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

          <div className="editorial-dialog__body">
            {/* Provenance Metadata Grid */}
            <div
              className="inset-well"
              style={{
                padding: "12px 14px",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
                gap: "10px 14px",
              }}
            >
              <div>
                <div className="eyebrow" style={{ marginBottom: 3 }}>
                  Document Type
                </div>
                <div
                  style={{
                    fontSize: "0.82rem",
                    fontWeight: 500,
                    color: "var(--ink-primary)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                  }}
                >
                  <FileText size={13} strokeWidth={1.8} color="var(--accent-primary)" aria-hidden="true" />
                  <span>{formatSourceTypeLabel(active.citation.sourceType)}</span>
                </div>
              </div>

              <div>
                <div className="eyebrow" style={{ marginBottom: 3 }}>
                  Filing Date
                </div>
                <div
                  className="tabular-nums"
                  style={{ fontSize: "0.82rem", fontWeight: 500, color: "var(--ink-primary)" }}
                >
                  {formatShortDate(active.citation.filingDate) || "Primary Filing"}
                </div>
              </div>

              <div>
                <div className="eyebrow" style={{ marginBottom: 3 }}>
                  Fiscal Period
                </div>
                <div
                  className="tabular-nums"
                  style={{ fontSize: "0.82rem", fontWeight: 500, color: "var(--ink-primary)" }}
                >
                  {active.citation.fiscalPeriodEndDate
                    ? `Ended ${formatMonthYear(active.citation.fiscalPeriodEndDate)}`
                    : "Event Disclosure"}
                </div>
              </div>

              <div>
                <div className="eyebrow" style={{ marginBottom: 3 }}>
                  Section / Page
                </div>
                <div style={{ fontSize: "0.82rem", fontWeight: 500, color: "var(--ink-primary)" }}>
                  {active.citation.pageRef || "Primary Filing"}
                </div>
              </div>
            </div>

            {/* Verification & Verbatim Archival Excerpt */}
            <section
              aria-label="Verified filing excerpt"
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
                <span className="eyebrow">Verbatim Disclosure Excerpt</span>
                {active.citation.verifiedInSource && (
                  <span className="axis-pill axis-pill--compact axis-maturity-scale">
                    <CheckCircle2 size={12} strokeWidth={2} aria-hidden="true" />
                    <span>Verified in primary source</span>
                  </span>
                )}
              </div>

              {active.citation.contextBefore && (
                <p
                  style={{
                    margin: 0,
                    fontSize: "0.82rem",
                    lineHeight: 1.58,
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
                    fontSize: "0.82rem",
                    lineHeight: 1.58,
                    color: "var(--ink-muted)",
                    paddingLeft: 12,
                    borderLeft: "2px solid var(--border-subtle)",
                  }}
                >
                  {active.citation.contextAfter.trim().replace(/[.…]+$/, "")}…
                </p>
              )}
            </section>

            {/* Entity Ownership Scope Assurance */}
            <div
              style={{
                padding: "11px 13px",
                borderRadius: "var(--radius-sm)",
                backgroundColor: "var(--surface-card)",
                border: "1px solid var(--border-subtle)",
                fontSize: "0.78rem",
                lineHeight: 1.52,
                color: "var(--ink-muted)",
              }}
            >
              <strong style={{ color: "var(--ink-secondary)", fontWeight: 600 }}>
                Entity boundary:
              </strong>{" "}
              Indexed strictly to listed NSE entity{" "}
              <span className="tabular-nums" style={{ fontWeight: 500, color: "var(--ink-secondary)" }}>
                {active.nseSymbol}
                {active.isin ? ` (${active.isin})` : ""}
              </span>{" "}
              and its consolidated subsidiaries. Foreign parent orders and unlisted fellow
              subsidiaries are excluded from active membership.
            </div>

            {/* Footer Actions */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                paddingTop: 4,
              }}
            >
              <button
                type="button"
                className="btn-ghost"
                onClick={handleCopyReference}
                style={{ fontSize: "0.8rem" }}
              >
                {copied ? (
                  <>
                    <Check size={14} strokeWidth={2} color="var(--delta-positive)" aria-hidden="true" />
                    <span>Reference copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} strokeWidth={1.8} aria-hidden="true" />
                    <span>Copy citation</span>
                  </>
                )}
              </button>

              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <a
                  href={active.citation.sourceUrl || fallbackNseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={active.citation.sourceUrl ? "btn-primary" : "btn-secondary"}
                  style={{ minHeight: 40, fontSize: "0.82rem" }}
                >
                  <span>
                    {active.citation.sourceUrl ? "Open Original Filing" : "Inspect NSE Filings"}
                  </span>
                  <ExternalLink size={14} strokeWidth={1.9} aria-hidden="true" />
                </a>
                {!active.citation.sourceUrl && (
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ minHeight: 40, fontSize: "0.82rem" }}
                    onClick={() => dialogRef.current?.close()}
                  >
                    Done
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
