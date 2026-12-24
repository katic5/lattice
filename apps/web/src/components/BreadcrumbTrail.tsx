import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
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
  embedded = false,
  onSelectStep,
}: BreadcrumbTrailProps) {
  const listRef = useRef<HTMLOListElement | null>(null);
  const activeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const el = activeBtnRef.current;
    const list = listRef.current;
    if (!el || !list) return;
    const isLast =
      steps.length > 0 &&
      (!activeThemeId || steps[steps.length - 1].themeId === activeThemeId);
    if (isLast) {
      list.scrollLeft = list.scrollWidth;
      const frame = window.requestAnimationFrame(() => {
        list.scrollLeft = list.scrollWidth;
      });
      return () => window.cancelAnimationFrame(frame);
    }
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: prefersReduced ? "auto" : "smooth",
    });
  }, [activeThemeId, steps]);

  if (steps.length === 0) {
    return null;
  }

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
        ref={listRef}
        className="scroll-rail scroll-rail--fade"
        style={{
          listStyle: "none",
          margin: 0,
          paddingTop: 0,
          paddingBottom: 2,
          paddingLeft: 0,
          gap: 6,
        }}
      >
        {steps.map((step, index) => {
          const isActive = activeThemeId
            ? step.themeId === activeThemeId
            : index === steps.length - 1;
          const label = shortenTrailLabel(step.themeName);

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
                  strokeWidth={1.75}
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
                title={step.themeName}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  minHeight: 40,
                  padding: "4px 10px",
                  borderRadius: "var(--radius-pill)",
                  backgroundColor: isActive ? "var(--accent-wash)" : "transparent",
                  color: isActive ? "var(--accent-primary)" : "var(--ink-muted)",
                  fontSize: "0.84rem",
                  fontWeight: isActive ? 600 : 500,
                  whiteSpace: "nowrap",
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
