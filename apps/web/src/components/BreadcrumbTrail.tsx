import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { BreadcrumbTrailProps } from "../data/types";

function cleanTrailLabel(name: string): string {
  const trimmed = name.trim();
  if (trimmed.length <= 30) return trimmed;
  const primary = trimmed.split(/\s*[–—:]\s*/)[0]?.trim();
  if (primary && primary.length >= 6 && primary.length <= 30) {
    return primary;
  }
  return trimmed;
}

export function BreadcrumbTrail({
  steps,
  activeThemeId,
  embedded = false,
  onSelectStep,
}: BreadcrumbTrailProps) {
  const [showAll, setShowAll] = useState(false);

  if (steps.length === 0) {
    return null;
  }

  // Keep long trails compact and 100% unclipped on 360px/390px screens
  const maxVisible = 3;
  const shouldCondense = !showAll && steps.length > maxVisible;
  const hiddenCount = shouldCondense ? steps.length - maxVisible : 0;
  const visibleSteps = shouldCondense ? steps.slice(-maxVisible) : steps;

  return (
    <nav
      aria-label="Exploration path"
      style={
        embedded
          ? undefined
          : {
              paddingBottom: 10,
              borderBottom: "1px solid var(--border-subtle)",
            }
      }
    >
      <ol
        style={{
          listStyle: "none",
          margin: 0,
          padding: 0,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "4px 6px",
        }}
      >
        {hiddenCount > 0 && (
          <li style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <button
              type="button"
              onClick={() => setShowAll(true)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: 36,
                padding: "4px 10px",
                borderRadius: "var(--radius-pill)",
                backgroundColor: "var(--surface-inset)",
                color: "var(--ink-muted)",
                fontSize: "0.8125rem",
                fontWeight: 500,
              }}
            >
              +{hiddenCount} earlier
            </button>
            <ArrowRight
              size={13}
              strokeWidth={1.75}
              color="var(--ink-tertiary)"
              aria-hidden="true"
            />
          </li>
        )}

        {visibleSteps.map((step, index) => {
          const isActive = activeThemeId
            ? step.themeId === activeThemeId
            : index === visibleSteps.length - 1;
          const label = cleanTrailLabel(step.themeName);

          return (
            <li
              key={`${step.themeId}-${index}`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              {index > 0 && (
                <ArrowRight
                  size={13}
                  strokeWidth={1.75}
                  color="var(--ink-tertiary)"
                  aria-hidden="true"
                  style={{ flexShrink: 0 }}
                />
              )}

              <button
                type="button"
                onClick={() => onSelectStep(step.themeId)}
                aria-current={isActive ? "step" : undefined}
                title={step.themeName}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  minHeight: 38,
                  padding: "4px 10px",
                  borderRadius: "var(--radius-pill)",
                  backgroundColor: isActive ? "var(--accent-wash)" : "transparent",
                  color: isActive ? "var(--accent-primary)" : "var(--ink-muted)",
                  fontSize: "0.84rem",
                  fontWeight: isActive ? 600 : 500,
                  textAlign: "left",
                  lineHeight: 1.3,
                  transition: "background-color 140ms ease, color 140ms ease",
                }}
              >
                {label}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
