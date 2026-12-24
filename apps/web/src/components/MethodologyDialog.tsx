import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import {
  COMMERCIAL_MATURITY_META,
  EVIDENCE_CERTAINTY_META,
  FINANCIAL_MATERIALITY_META,
} from "../data/types";
import { formatShortDate, useLattice } from "../data/store";

interface MethodologyDialogProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export function MethodologyDialog({ isOpen, onClose }: MethodologyDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { quotes, atlas } = useLattice();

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

    dialog.addEventListener("click", handleBackdropClick);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("click", handleBackdropClick);
    };
  }, [onClose]);

  const closedByProps = { closedby: "any" } as Record<string, string>;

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
              How Companies Are Organised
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
          <section aria-labelledby="about-facts-heading" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <h3 id="about-facts-heading" className="editorial-h3">
              Three Separate Facts — Never One Blended Score
            </h3>
            <p className="editorial-prose">
              A single score hides the difference between an established business line and an early pilot. Every company inside a theme is described with three plain, independent facts:
            </p>

            <div className="inset-well" style={{ display: "flex", flexDirection: "column", gap: 12, padding: 14 }}>
              <div>
                <p className="editorial-meta" style={{ fontWeight: 600, color: "var(--ink-primary)", marginBottom: 6 }}>
                  1. Source quality — How directly filings confirm participation
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(["AUDITED_STATUTORY", "FILING_DISCLOSED", "EARLY_DISCLOSURE", "EXITED_DIVESTED"] as const).map((key) => (
                    <span key={key} className={`axis-pill axis-pill--compact ${EVIDENCE_CERTAINTY_META[key].pillClass}`}>
                      {EVIDENCE_CERTAINTY_META[key].label}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="editorial-meta" style={{ fontWeight: 600, color: "var(--ink-primary)", marginBottom: 6 }}>
                  2. Share of business — How large the line is relative to the company
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(["PRIMARY", "MEANINGFUL", "MINOR", "UNDISCLOSED_BELOW_THRESHOLD"] as const).map((key) => (
                    <span key={key} className={`axis-pill axis-pill--compact ${FINANCIAL_MATERIALITY_META[key].pillClass}`}>
                      {FINANCIAL_MATERIALITY_META[key].label}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="editorial-meta" style={{ fontWeight: 600, color: "var(--ink-primary)", marginBottom: 6 }}>
                  3. Operating stage — Where the business sits commercially
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(["AT_SCALE", "SCALING_ORDER_BOOK", "PILOT_MOU_RD", "DIVESTED_WINDING_DOWN"] as const).map((key) => (
                    <span key={key} className={`axis-pill axis-pill--compact ${COMMERCIAL_MATURITY_META[key].pillClass}`}>
                      {COMMERCIAL_MATURITY_META[key].label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 2. Variable Theme Lists & Exits */}
          <section aria-labelledby="about-variable-heading" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <h3 id="about-variable-heading" className="editorial-h3">
              Evidence-Driven Lists &amp; Corporate Exits
            </h3>
            <p className="editorial-prose">
              Themes hold only the listed Indian businesses with verifiable public disclosures—ranging from four to a dozen or more companies—rather than padded fixed lists. When a company sells or demerges a division (such as ABB India&apos;s March 2026 Robotics sale or Siemens&apos; Energy demerger into ENRIN), it moves cleanly to <em>Recently exited</em> rather than remaining active. Ordering and related-theme links are continuously refined against filings (updated {formatShortDate(atlas?.asOfDate ?? "2026-12-24")}).
            </p>
          </section>

          {/* 3. End-of-Day Prices & Educational Notice */}
          <section aria-labelledby="about-prices-heading" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <h3 id="about-prices-heading" className="editorial-h3">
              Prices &amp; Non-Advisory Notice
            </h3>
            <p className="editorial-prose">
              End-of-day stock prices are secondary reference data sourced via {quotes?.source ?? "NSE India end-of-day feeds (personal non-commercial use)"}
              {quotes?.tradeDate ? ` (${formatShortDate(quotes.tradeDate)})` : ""} and are never used for model training or ranking.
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
              Lattice is an independent educational research atlas for reading public BSE/NSE disclosures. Neither Lattice nor its author is SEBI-registered as an Investment Adviser or Research Analyst. Nothing here is investment advice; always verify original filings directly.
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
