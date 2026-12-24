import { useState } from "react";
import { type SplitFrameFolioCardProps } from "../data/types";

/**
 * Phase 4 — Compact Editorial Theme Index Card with Hand-Drawn Ink Spot Sketch.
 * Eliminates oversized 260px photos and pill clutter so 6–9 themes read clearly
 * above the fold on desktop while maintaining 14.5–15px body legibility and >=44px targets.
 */
export function SplitFrameFolioCard({
  theme,
  archetype,
  activeCountOverride,
  onSelect,
}: SplitFrameFolioCardProps) {
  const [sketchFailed, setSketchFailed] = useState(false);

  const isTransition =
    theme.pastelFamilyId === "transition" ||
    theme.archetypeId === "ARCH_ECONOMIC_DISRUPTION";

  const totalActive = theme.activeMembers.length;
  const shownActive = activeCountOverride ?? totalActive;
  const exitedCount = theme.exitedOrDivested.length;

  const isFilteredSubset =
    activeCountOverride !== undefined && activeCountOverride !== totalActive;

  const countLabel = isFilteredSubset
    ? `${shownActive} of ${totalActive}`
    : exitedCount > 0
      ? `${totalActive} active · ${exitedCount} exited`
      : `${totalActive} ${totalActive === 1 ? "company" : "companies"}`;

  const previewNames = theme.activeMembers.slice(0, 4).map((m) => m.companyName);
  const remainingCount = Math.max(0, totalActive - previewNames.length);
  const summaryLine = theme.shortThesis?.trim() || theme.oneLineThesis;

  const archetypeLabel = isTransition
    ? "Transition Watch"
    : archetype?.name ?? "Theme";

  const cardClass = isTransition
    ? "folio-card folio-card--interactive transition-watch-card"
    : "folio-card folio-card--interactive";

  return (
    <button
      type="button"
      onClick={() => onSelect(theme.themeId)}
      className={cardClass}
      style={{
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        height: "100%",
        textAlign: "left",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 12,
        padding: "16px 18px 14px",
      }}
      aria-label={`${theme.name} — ${archetypeLabel}, ${countLabel}`}
    >
      {/* Top Header: Category + Title alongside Seamless Multiply Ink Sketch */}
      <div style={{ width: "100%", minWidth: 0, display: "flex", flexDirection: "column", gap: 8 }}>
        <div
          style={{
            width: "100%",
            minWidth: 0,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ flex: "1 1 auto", minWidth: 0 }}>
            {/* Quiet Single-Line Category + Variable Count (Zero Pill Clutter) */}
            <div
              className="tabular-nums"
              style={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "2px 6px",
                fontSize: "0.8125rem",
                lineHeight: 1.35,
                color: isTransition
                  ? "var(--pastel-transition-ink)"
                  : "var(--ink-muted)",
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  backgroundColor: `var(--pastel-${theme.pastelFamilyId}-accent)`,
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontWeight: 500,
                  color: `var(--pastel-${theme.pastelFamilyId}-ink)`,
                }}
              >
                {archetypeLabel}
              </span>
              <span aria-hidden="true" style={{ color: "var(--ink-tertiary)" }}>
                ·
              </span>
              <span>{countLabel}</span>
            </div>

            {/* Newsreader Display Title */}
            <h2
              className="font-editorial"
              style={{
                margin: "5px 0 0",
                fontWeight: 600,
                fontSize: "1.175rem",
                lineHeight: 1.22,
                color: "var(--ink-primary)",
                textWrap: "balance",
              }}
            >
              {theme.name}
            </h2>
          </div>

          {/* Seamless Hand-Drawn Technical Ink Spot Sketch (mix-blend-mode: multiply) */}
          {theme.sketchImage && !sketchFailed && (
            <img
              src={theme.sketchImage}
              alt=""
              aria-hidden="true"
              className="ink-sketch ink-sketch--card"
              loading="lazy"
              decoding="async"
              onError={() => setSketchFailed(true)}
              style={{ width: 68, height: 68 }}
            />
          )}
        </div>

        {/* Full-Width Concise Plain-English Thesis (Zero Mid-Thought Truncation) */}
        <p
          style={{
            margin: 0,
            fontSize: "0.906rem",
            lineHeight: 1.46,
            color: isTransition
              ? "var(--pastel-transition-ink)"
              : "var(--ink-secondary)",
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {summaryLine}
        </p>
      </div>

      {/* Bottom: 3–4 Representative Company Names Inline */}
      <div
        style={{
          width: "100%",
          minWidth: 0,
          paddingTop: 10,
          borderTop: isTransition
            ? "1px solid var(--pastel-transition-border)"
            : "1px solid var(--border-subtle)",
          fontSize: "0.8125rem",
          lineHeight: 1.4,
          color: "var(--ink-muted)",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {previewNames.length > 0 ? (
          <>
            {previewNames.join(" · ")}
            {remainingCount > 0 ? ` +${remainingCount}` : ""}
          </>
        ) : (
          "Primary-filing indexed companies"
        )}
      </div>
    </button>
  );
}
