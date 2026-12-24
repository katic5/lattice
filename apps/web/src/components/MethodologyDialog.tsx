import { useEffect, useId, useRef } from "react";
import { BookOpen, Database, Scale, ShieldCheck, X } from "lucide-react";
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

  // Imperative showModal / close sync with top-layer dialog lifecycle
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Native close event + mandatory Safari light-dismiss fallback (when closedBy is unsupported)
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
            <p className="eyebrow eyebrow--accent">Methodology &amp; Disclosures</p>
            <h2 id={titleId} className="editorial-h2" style={{ marginTop: 4 }}>
              How Lattice Organises Corporate Filings
            </h2>
          </div>
          <button
            type="button"
            className="editorial-dialog__close"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close methodology dialog"
          >
            <X size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </header>

        <div className="editorial-dialog__body">
          {/* 1. Three Orthogonal Dimensions */}
          <section aria-labelledby="meth-axes-heading" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Scale size={16} strokeWidth={1.8} color="var(--accent-primary)" aria-hidden="true" />
              <h3 id="meth-axes-heading" className="editorial-h3">
                Three Separate Dimensions — Never One Blended Score
              </h3>
            </div>
            <p className="editorial-prose">
              Collapsing verified revenue, early MoUs, and corporate filings into a single synthetic number hides what matters most. Lattice always separates participation into three independent, human-auditable dimensions:
            </p>

            <div className="inset-well" style={{ display: "flex", flexDirection: "column", gap: 12, padding: 14 }}>
              <div>
                <p className="eyebrow" style={{ marginBottom: 6 }}>1. Evidence Certainty — How clearly filings confirm participation</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(["AUDITED_STATUTORY", "FILING_DISCLOSED", "EARLY_DISCLOSURE", "EXITED_DIVESTED"] as const).map((key) => (
                    <span key={key} className={`axis-pill axis-pill--compact ${EVIDENCE_CERTAINTY_META[key].pillClass}`}>
                      {EVIDENCE_CERTAINTY_META[key].label}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="eyebrow" style={{ marginBottom: 6 }}>2. Financial Materiality — Scale relative to the consolidated business</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(["PRIMARY", "MEANINGFUL", "MINOR", "UNDISCLOSED_BELOW_THRESHOLD"] as const).map((key) => (
                    <span key={key} className={`axis-pill axis-pill--compact ${FINANCIAL_MATERIALITY_META[key].pillClass}`}>
                      {FINANCIAL_MATERIALITY_META[key].label}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="eyebrow" style={{ marginBottom: 6 }}>3. Commercial Maturity — Operational stage along the lifecycle</p>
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

          {/* 2. Variable Evidence-Driven Membership & Exits */}
          <section aria-labelledby="meth-membership-heading" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <BookOpen size={16} strokeWidth={1.8} color="var(--accent-primary)" aria-hidden="true" />
              <h3 id="meth-membership-heading" className="editorial-h3">
                Variable Membership &amp; Corporate-Action Discipline
              </h3>
            </div>
            <p className="editorial-prose">
              Theme rosters vary naturally with primary disclosure evidence—some themes hold 4–6 verified NSE 500 businesses while broad industrial themes hold 12 or more. Lattice never pads narrow themes to an arbitrary fixed count, caps inline evidence at 2 verifiable primary filings, and moves completed divestitures or demergers (such as ABB India&apos;s March 1, 2026 Robotics slump sale or Siemens&apos; Energy demerger into ENRIN) into an explicit archival disclosure log.
            </p>
            <p className="editorial-prose">
              <strong>Working-Hypothesis Status:</strong> Ordering rubrics and adjacent value-chain proximity links are treated as working hypotheses refined against primary corporate filings and independent domain review (as of {formatShortDate(atlas?.asOfDate ?? "2026-12-24")}).
            </p>
          </section>

          {/* 3. Replaceable EOD Market Data */}
          <section aria-labelledby="meth-market-heading" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Database size={16} strokeWidth={1.8} color="var(--accent-primary)" aria-hidden="true" />
              <h3 id="meth-market-heading" className="editorial-h3">
                Secondary EOD Quotes &amp; Replaceable NSE Data Port
              </h3>
            </div>
            <p className="editorial-prose">
              Stock prices and daily fluctuations are intentionally secondary orientation metadata—never charts, never alerts, and never inputs into theme classification. In Stage 1 personal mode, end-of-day closing prices come from a replaceable{" "}
              <code>MarketDataProvider</code> adapter ({quotes?.source ?? "Official NSE Bhavcopy MCP (Non-Commercial Personal Use)"}
              {quotes?.tradeDate ? ` · trade date ${formatShortDate(quotes.tradeDate)}` : ""}). Under NSE India Terms of Use, NSE MCP quotes are strictly for personal, non-commercial informational use and are never used for AI/ML model training or redistribution.
            </p>
          </section>

          {/* 4. Non-Advisory / SEBI Notice */}
          <section
            aria-labelledby="meth-sebi-heading"
            style={{
              backgroundColor: "var(--pastel-transition-subtle)",
              border: "1px solid var(--pastel-transition-border)",
              borderRadius: "var(--radius-md)",
              padding: 14,
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <ShieldCheck size={16} strokeWidth={1.8} color="var(--pastel-transition-ink)" aria-hidden="true" />
              <h3
                id="meth-sebi-heading"
                style={{
                  margin: 0,
                  fontSize: "0.88rem",
                  fontWeight: 600,
                  color: "var(--pastel-transition-ink)",
                }}
              >
                Educational Research Atlas — Not Investment Advice
              </h3>
            </div>
            <p style={{ margin: 0, fontSize: "0.82rem", lineHeight: 1.55, color: "var(--pastel-transition-ink)" }}>
              Lattice is an independent, non-commercial educational tool for reading public BSE/NSE corporate disclosures. Neither Lattice nor its author is registered with SEBI as an Investment Adviser (IA) or Research Analyst (RA). Nothing shown here is a security recommendation, valuation opinion, or offer to transact. Always inspect the original primary filings directly.
            </p>
          </section>

          <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 4 }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => dialogRef.current?.close()}
            >
              Return to Atlas
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
