import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import {
  COMMERCIAL_MATURITY_META,
  EVIDENCE_CERTAINTY_META,
  FINANCIAL_MATERIALITY_META,
  THEME_KIND_META,
} from "../data/types";
import { formatShortDate, useLattice } from "../data/store";

interface MethodologyDialogProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export function MethodologyDialog({ isOpen, onClose }: MethodologyDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { quotes, atlas, roster, marketIndex } = useLattice();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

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

    const handleHistoryDismiss = () => {
      if (dialog.open) {
        dialog.close();
      }
    };

    dialog.addEventListener("click", handleBackdropClick);
    window.addEventListener("popstate", handleHistoryDismiss);
    window.addEventListener("hashchange", handleHistoryDismiss);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("click", handleBackdropClick);
      window.removeEventListener("popstate", handleHistoryDismiss);
      window.removeEventListener("hashchange", handleHistoryDismiss);
    };
  }, [onClose]);

  const closedByProps = { closedby: "any" } as Record<string, string>;
  const rosterDate = roster?.effectiveDate ?? atlas?.rosterMeta?.effectiveDate ?? "2026-12-23";
  const rosterCount = roster?.issuers.length ?? atlas?.rosterMeta?.totalIssuers ?? 500;

  return (
    <dialog
      ref={dialogRef}
      className="editorial-dialog"
      aria-labelledby={titleId}
      {...closedByProps}
    >
      <div className="editorial-dialog__inner">
        <header className="editorial-dialog__header">
          <div>
            <p className="eyebrow eyebrow--accent">About Lattice</p>
            <h2 id={titleId} className="editorial-h2" style={{ marginTop: 4 }}>
              Methodology, Scope &amp; Sources
            </h2>
          </div>
          <button
            type="button"
            className="editorial-dialog__close"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close about dialog"
          >
            <X size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </header>

        <div className="editorial-dialog__body">
          {/* 1. Three Separate Facts */}
          <section
            aria-labelledby="about-facts-heading"
            style={{ display: "flex", flexDirection: "column", gap: 10 }}
          >
            <h3 id="about-facts-heading" className="editorial-h3">
              Three Separate Facts — Never One Blended Score
            </h3>
            <p className="editorial-prose">
              A single score hides the difference between an established business and an early
              pilot. Every company-theme entry keeps three plain facts separate:
            </p>

            <div
              className="inset-well"
              style={{ display: "flex", flexDirection: "column", gap: 12, padding: 14 }}
            >
              <div>
                <p
                  className="editorial-meta"
                  style={{ fontWeight: 600, color: "var(--ink-primary)", marginBottom: 6 }}
                >
                  1. Source quality — How directly filings confirm participation
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(
                    [
                      "AUDITED_STATUTORY",
                      "FILING_DISCLOSED",
                      "EARLY_DISCLOSURE",
                      "EXITED_DIVESTED",
                    ] as const
                  ).map((key) => (
                    <span
                      key={key}
                      className={`axis-pill axis-pill--compact ${EVIDENCE_CERTAINTY_META[key].pillClass}`}
                    >
                      {EVIDENCE_CERTAINTY_META[key].label}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p
                  className="editorial-meta"
                  style={{ fontWeight: 600, color: "var(--ink-primary)", marginBottom: 6 }}
                >
                  2. Share of business — Size relative to the listed company
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(
                    [
                      "PRIMARY",
                      "MEANINGFUL",
                      "MINOR",
                      "UNDISCLOSED_BELOW_THRESHOLD",
                    ] as const
                  ).map((key) => (
                    <span
                      key={key}
                      className={`axis-pill axis-pill--compact ${FINANCIAL_MATERIALITY_META[key].pillClass}`}
                    >
                      {FINANCIAL_MATERIALITY_META[key].label}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p
                  className="editorial-meta"
                  style={{ fontWeight: 600, color: "var(--ink-primary)", marginBottom: 6 }}
                >
                  3. Operating stage — Commercial maturity today
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(
                    [
                      "AT_SCALE",
                      "SCALING_ORDER_BOOK",
                      "PILOT_MOU_RD",
                      "DIVESTED_WINDING_DOWN",
                    ] as const
                  ).map((key) => (
                    <span
                      key={key}
                      className={`axis-pill axis-pill--compact ${COMMERCIAL_MATURITY_META[key].pillClass}`}
                    >
                      {COMMERCIAL_MATURITY_META[key].label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 2. Economic Hierarchy & Browsing Lenses */}
          <section
            aria-labelledby="about-kinds-heading"
            style={{ display: "flex", flexDirection: "column", gap: 8 }}
          >
            <h3 id="about-kinds-heading" className="editorial-h3">
              How the Atlas Is Structured
            </h3>
            <p className="editorial-prose">
              Economic themes are organised from broad superthemes down to themes, subthemes,
              industry-specific roles, and listed companies. A company or theme can link across
              multiple ecosystems while keeping one canonical record.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {(
                ["BUSINESS_ACTIVITY", "FINANCIAL_CHARACTERISTIC", "MACRO_SCENARIO"] as const
              ).map((k) => (
                <div key={k} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  <div>
                    <span className={THEME_KIND_META[k].badgeClass}>
                      {THEME_KIND_META[k].label}
                    </span>
                  </div>
                  <p className="editorial-meta" style={{ color: "var(--ink-secondary)" }}>
                    {THEME_KIND_META[k].description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Verification, Entity Scope & Relationships */}
          <section
            aria-labelledby="about-honesty-heading"
            style={{ display: "flex", flexDirection: "column", gap: 8 }}
          >
            <h3 id="about-honesty-heading" className="editorial-h3">
              Source Verification, Entity Scope &amp; Relationships
            </h3>
            <p className="editorial-prose">
              Quotation marks and the <strong>Verified excerpt</strong> badge appear strictly when
              text has been programmatically matched verbatim to the linked filing and page.
              Synthesised descriptions carry a quiet <strong>Summary</strong> label without
              quotation marks — open the linked source document to inspect original tables and
              wording.
            </p>
            <p className="editorial-prose">
              Every company entry covers only the listed Indian entity (NSE symbol and ISIN) and its
              consolidated subsidiaries. Foreign parent orders and unlisted sister companies are
              excluded.
            </p>
            <p className="editorial-prose">
              Related-theme diagrams distinguish filing-verified commercial suppliers and customers
              from industry-level dependencies, shared technologies, alternatives, and macroeconomic
              sensitivities. Unexplained weak connections are omitted.
            </p>
            <p className="editorial-prose">
              Coverage spans all <strong>{rosterCount}</strong> constituents of the official NIFTY
              500 snapshot ({formatShortDate(rosterDate)}). Completed divestitures or demergers move
              cleanly to <em>Recently exited</em> so older annual reports never overwrite a sale.
            </p>
          </section>

          {/* 4. Prices & Non-Advisory Notice */}
          <section
            aria-labelledby="about-prices-heading"
            style={{ display: "flex", flexDirection: "column", gap: 8 }}
          >
            <h3 id="about-prices-heading" className="editorial-h3">
              Market Data &amp; Non-Advisory Notice
            </h3>
            <p className="editorial-prose">
              The NIFTY 50 indicator ({marketIndex?.source ?? "Official NSE India index feed"}
              {marketIndex?.asOfDate
                ? ` · Index close ${formatShortDate(marketIndex.asOfDate)}`
                : ""}
              ) and constituent stock prices ({quotes?.source ?? "NSE India closing feeds"}
              {quotes?.tradeDate ? ` · Stock close ${formatShortDate(quotes.tradeDate)}` : ""}) are
              secondary reference figures for personal educational use. Because index snapshots and
              constituent closing feeds update on separate schedules, each date is labelled clearly
              and prices are never simulated or used for ranking.
            </p>
            <p
              className="editorial-meta"
              style={{
                backgroundColor: "var(--pastel-transition-subtle)",
                border: "1px solid var(--pastel-transition-border)",
                borderRadius: "var(--radius-sm)",
                padding: "11px 13px",
                color: "var(--pastel-transition-ink)",
              }}
            >
              Lattice is an independent educational research atlas for reading public BSE and NSE
              disclosures. Neither Lattice nor its author is SEBI-registered as an Investment
              Adviser or Research Analyst. Nothing here is investment advice; always inspect the
              original filings directly.
            </p>
          </section>

          <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 4 }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => dialogRef.current?.close()}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
