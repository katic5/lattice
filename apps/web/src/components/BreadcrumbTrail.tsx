import { useEffect, useRef } from "react";
import { ArrowRight, Route } from "lucide-react";
import type { BreadcrumbTrailProps } from "../data/types";

function shortenTrailLabel(name: string): string {
  const trimmed = name.trim();
  const primary = trimmed.split(/\s*[,&–—:]\s*/)[0]?.trim();
  if (primary && primary.length >= 6 && primary.length <= 24) {
    return primary;
  }
  if (trimmed.length <= 24) return trimmed;
  return `${trimmed.slice(0, 22).trimEnd()}…`;
}

export function BreadcrumbTrail({
  steps,
  activeThemeId,
  onSelectStep,
  embedded = false,
}: BreadcrumbTrailProps & { readonly embedded?: boolean }) {
  const activeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const el = activeBtnRef.current;
    if (!el) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({
      inline: "nearest",
      block: "nearest",
      behavior: prefersReduced ? "auto" : "smooth",
    });
  }, [activeThemeId, steps.length]);

  if (steps.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="Reversible exploration breadcrumb trail"
      style={
        embedded
          ? undefined
          : {
              backgroundColor: "var(--surface-inset)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-md)",
              padding: "9px 11px",
            }
      }
    >
      {!embedded && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            marginBottom: 6,
            paddingInline: 2,
          }}
        >
          <span
            className="eyebrow"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              fontSize: "0.68rem",
              color: "var(--ink-muted)",
              minWidth: 0,
            }}
          >
            <Route
              size={12}
              strokeWidth={2}
              color="var(--accent-primary)"
              style={{ flexShrink: 0 }}
              aria-hidden="true"
            />
            <span>Exploration Trail · Tap to rewind</span>
          </span>
          <span
            className="tabular-nums"
            style={{
              fontSize: "0.7rem",
              color: "var(--ink-tertiary)",
              fontWeight: 500,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            {steps.length} {steps.length === 1 ? "stop" : "stops"}
          </span>
        </div>
      )}

      <ol
        className="scroll-rail"
        style={{
          listStyle: "none",
          margin: 0,
          padding: "2px 0",
          gap: 6,
        }}
      >
        {steps.map((step, index) => {
          const isActive = activeThemeId
            ? step.themeId === activeThemeId
            : index === steps.length - 1;
          const shortLabel = shortenTrailLabel(step.themeName);

          return (
            <li
              key={`${step.themeId}-${index}`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                flexShrink: 0,
              }}
            >
              {index > 0 && (
                <ArrowRight
                  size={13}
                  strokeWidth={1.8}
                  color="var(--ink-tertiary)"
                  aria-hidden="true"
                  style={{ flexShrink: 0 }}
                />
              )}

              <button
                ref={isActive ? activeBtnRef : undefined}
                type="button"
                onClick={() => onSelectStep(step.themeId)}
                aria-current={isActive ? "step" : undefined}
                title={
                  step.viaEdgeVerb
                    ? `${step.themeName} — ${step.viaEdgeVerb}`
                    : step.themeName
                }
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  minHeight: 34,
                  padding: "4px 11px",
                  borderRadius: "var(--radius-pill)",
                  border: isActive
                    ? "1px solid var(--accent-border)"
                    : "1px solid var(--border-subtle)",
                  backgroundColor: isActive
                    ? "var(--accent-wash)"
                    : "var(--surface-card)",
                  color: isActive ? "var(--accent-primary)" : "var(--ink-secondary)",
                  fontSize: "0.79rem",
                  fontWeight: isActive ? 600 : 500,
                  whiteSpace: "nowrap",
                  transition: "background-color 140ms ease, border-color 140ms ease, color 140ms ease",
                }}
              >
                <span
                  className="tabular-nums"
                  style={{
                    fontSize: "0.68rem",
                    fontWeight: 600,
                    opacity: isActive ? 0.9 : 0.65,
                  }}
                >
                  {index + 1}
                </span>
                <span>{shortLabel}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
