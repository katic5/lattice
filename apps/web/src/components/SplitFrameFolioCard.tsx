import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { type SplitFrameFolioCardProps } from "../data/types";

/**
 * Pattern 1 — Light-First Split-Frame Editorial Folio Card.
 * Unobstructed daylight theme plate framed cleanly above warm Soft Ivory paper
 * typography — strictly zero dark scrims and zero text overlaid on photography.
 */
export function SplitFrameFolioCard({
  theme,
  archetype,
  variant = "compact",
  activeCountOverride,
  onSelect,
}: SplitFrameFolioCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const isTransition =
    theme.pastelFamilyId === "transition" ||
    theme.archetypeId === "ARCH_ECONOMIC_DISRUPTION";

  const totalActive = theme.activeMembers.length;
  const shownActive = activeCountOverride ?? totalActive;
  const exitedCount = theme.exitedOrDivested.length;

  const isFilteredSubset =
    activeCountOverride !== undefined && activeCountOverride !== totalActive;

  const countLabel = isFilteredSubset
    ? `${shownActive} of ${totalActive} active`
    : exitedCount > 0
      ? `${totalActive} active`
      : `${totalActive} ${totalActive === 1 ? "business" : "businesses"}`;

  const previewNames = theme.activeMembers
    .slice(0, variant === "compact" ? 2 : 3)
    .map((m) => m.companyName);
  const remainingCount = Math.max(0, totalActive - previewNames.length);

  const aspectRatio =
    variant === "full" ? "21 / 10" : variant === "featured" ? "16 / 10" : "16 / 10";

  const cardClass = isTransition
    ? "folio-card folio-card--interactive transition-watch-card"
    : "folio-card folio-card--interactive";

  const titleFontSize =
    variant === "featured"
      ? "1.28rem"
      : variant === "full"
        ? "1.24rem"
        : "1.1rem";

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
        padding: 0,
      }}
      aria-label={`${theme.name} — ${archetype?.name ?? "Theme"}, ${countLabel}`}
    >
      {/* Top Frame: Pure Unobstructed Daylight Photography (ZERO Text / ZERO Dark Scrim) */}
      <div
        className={`editorial-plate-frame pastel-surface-${theme.pastelFamilyId}`}
        style={{
          aspectRatio,
          borderBottom: isTransition
            ? "1px solid var(--pastel-transition-border)"
            : "1px solid var(--border-subtle)",
          flexShrink: 0,
        }}
      >
        {theme.heroImage && !imgFailed ? (
          <img
            src={theme.heroImage}
            alt={theme.heroAlt || `${theme.name} editorial daylight plate`}
            loading={variant === "featured" ? "eager" : "lazy"}
            decoding="async"
            onError={() => setImgFailed(true)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        ) : (
          <div
            aria-hidden="true"
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background:
                "repeating-linear-gradient(135deg, transparent 0 18px, rgba(28,31,36,0.025) 18px 19px)",
            }}
          >
            <span
              className={`pastel-pill pastel-${theme.pastelFamilyId}`}
              style={{ opacity: 0.7 }}
            >
              {archetype?.name ?? "Editorial Plate"}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Frame: Warm Soft Ivory Typography Folio */}
      <div
        style={{
          flex: "1 1 auto",
          width: "100%",
          minWidth: 0,
          maxWidth: "100%",
          display: "flex",
          flexDirection: "column",
          padding: variant === "compact" ? "14px 15px 15px" : "15px 16px 16px",
        }}
      >
        {/* Eyebrow Metadata: Pastel Archetype Pill + Honest Variable Count */}
        <div
          style={{
            width: "100%",
            minWidth: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "6px 8px",
          }}
        >
          <span className={`pastel-pill pastel-${theme.pastelFamilyId}`}>
            {isTransition
              ? "Transition Watch"
              : archetype?.name ?? "Economic Theme"}
          </span>

          <div
            className="tabular-nums"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: "0.75rem",
              fontWeight: 500,
              color: isTransition
                ? "var(--pastel-transition-ink)"
                : "var(--ink-muted)",
            }}
          >
            <span>{countLabel}</span>
            {exitedCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  style={{
                    padding: "1px 7px",
                    borderRadius: "var(--radius-pill)",
                    backgroundColor: "var(--axis-maturity-divested-bg)",
                    border: "1px solid var(--axis-maturity-divested-border)",
                    color: "var(--axis-maturity-divested-ink)",
                    fontSize: "0.72rem",
                  }}
                >
                  {exitedCount} exited
                </span>
              </>
            )}
          </div>
        </div>

        {/* Display Serif Title */}
        <h3
          className="font-editorial"
          style={{
            margin: "10px 0 0",
            fontWeight: 600,
            fontSize: titleFontSize,
            lineHeight: 1.22,
            color: "var(--ink-primary)",
            textWrap: "balance",
          }}
        >
          {theme.name}
        </h3>

        {/* Concise Economic Thesis */}
        <p
          style={{
            margin: "7px 0 0",
            fontSize: variant === "compact" ? "0.82rem" : "0.86rem",
            lineHeight: 1.52,
            color: isTransition
              ? "var(--pastel-transition-ink)"
              : "var(--ink-secondary)",
            display: "-webkit-box",
            WebkitLineClamp: variant === "full" ? 3 : 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {theme.oneLineThesis}
        </p>

        {/* Subtle Bottom Teaser: Key Businesses + Quiet Explore Cue */}
        <div
          style={{
            marginTop: "auto",
            paddingTop: 12,
            width: "100%",
            minWidth: 0,
          }}
        >
          <div
            style={{
              width: "100%",
              minWidth: 0,
              paddingTop: 10,
              borderTop: isTransition
                ? "1px solid var(--pastel-transition-border)"
                : "1px solid var(--border-subtle)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <span
              style={{
                flex: "1 1 auto",
                fontSize: "0.76rem",
                lineHeight: 1.35,
                color: "var(--ink-muted)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                minWidth: 0,
              }}
            >
              {previewNames.length > 0 ? (
                <>
                  {previewNames.join(" · ")}
                  {remainingCount > 0 ? ` +${remainingCount}` : ""}
                </>
              ) : (
                "Evidence-indexed NSE 500 folio"
              )}
            </span>

            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                fontSize: "0.76rem",
                fontWeight: 500,
                color: isTransition
                  ? "var(--pastel-transition-accent)"
                  : "var(--accent-primary)",
                flexShrink: 0,
              }}
            >
              <span>{variant === "compact" ? "Open" : "Explore"}</span>
              <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}
