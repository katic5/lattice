import { useEffect, useMemo, useState } from "react";
import { THEME_KIND_META, type SplitFrameFolioCardProps } from "../data/types";
import { getFallbackSketchForFamily, useLattice } from "../data/store";

/**
 * Phase 5 — Editorial Theme Discovery Card with Prominent Hand-Drawn Ink Sketch.
 * - Larger seamless pen-and-ink illustrations (96px standard / 132px lead card)
 * - Visually distinct left-border cues for What they sell / How cash moves / What could change
 * - Complete company names + "+N" (strictly zero mid-word ellipses)
 * - Asymmetric 2-column "lead" card (e.g. Urbanisation) with quick clickable subtheme links
 */
export function SplitFrameFolioCard({
  theme,
  archetype,
  variant = "compact",
  activeCountOverride,
  onSelect,
}: SplitFrameFolioCardProps) {
  const { getSubthemes, navigate } = useLattice();
  const fallbackSketch = getFallbackSketchForFamily(theme.familyId, theme.themeKind);
  const [sketchSrc, setSketchSrc] = useState<string | null>(theme.sketchImage || fallbackSketch);
  const [sketchFailed, setSketchFailed] = useState(false);

  useEffect(() => {
    setSketchSrc(theme.sketchImage || fallbackSketch);
    setSketchFailed(false);
  }, [theme.sketchImage, fallbackSketch]);

  const isLead = variant === "lead";
  const isTransition =
    theme.pastelFamilyId === "transition" ||
    theme.archetypeId === "ARCH_ECONOMIC_DISRUPTION";

  const kindMeta = THEME_KIND_META[theme.themeKind];
  const subthemes = useMemo(
    () => (theme.subthemeIds && theme.subthemeIds.length > 0 ? getSubthemes(theme.themeId) : []),
    [theme.themeId, theme.subthemeIds, getSubthemes]
  );

  // Deduplicated active count across parent + subthemes (e.g. Urbanisation = 109)
  const totalActive = useMemo(() => {
    if (subthemes.length === 0) return theme.activeMembers.length;
    const seen = new Set<string>();
    for (const m of theme.activeMembers) {
      seen.add(m.companyId || m.isin || m.nseSymbol);
    }
    for (const sub of subthemes) {
      for (const m of sub.activeMembers) {
        seen.add(m.companyId || m.isin || m.nseSymbol);
      }
    }
    return seen.size;
  }, [theme.activeMembers, subthemes]);

  const shownActive = activeCountOverride ?? totalActive;
  const exitedCount = theme.exitedOrDivested.length;
  const subthemeCount = theme.subthemeIds?.length ?? subthemes.length;

  const isFilteredSubset =
    activeCountOverride !== undefined && activeCountOverride !== totalActive;

  const countLabel = isFilteredSubset
    ? `${shownActive} of ${totalActive}`
    : subthemeCount > 0 && totalActive > 0
      ? `${totalActive} companies · ${subthemeCount} subthemes`
      : subthemeCount > 0
        ? `${subthemeCount} subthemes`
        : exitedCount > 0
          ? `${totalActive} active · ${exitedCount} exited`
          : `${totalActive} ${totalActive === 1 ? "company" : "companies"}`;

  // Complete company names cleanly + "+N" (strictly zero mid-word ellipses!)
  const maxPreview = isLead ? 4 : 2;
  const previewNames = theme.activeMembers
    .slice(0, maxPreview)
    .map((m) => m.companyName);
  const remainingCount = Math.max(0, totalActive - previewNames.length);

  const summaryLine = theme.shortThesis?.trim() || theme.oneLineThesis;

  const categoryLabel =
    theme.themeKind !== "BUSINESS_ACTIVITY"
      ? kindMeta.shortLabel
      : isTransition
        ? "Transition Watch"
        : archetype?.name ?? "Theme";

  const cardClass = [
    "folio-card",
    "folio-card--interactive",
    isTransition ? "transition-watch-card" : kindMeta.cardClass,
    isLead ? "home-lead-card" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const handleSketchError = () => {
    if (sketchSrc && sketchSrc !== fallbackSketch) {
      setSketchSrc(fallbackSketch);
    } else {
      setSketchFailed(true);
    }
  };

  // Lead discovery card: uses <article> when showing clickable quick subtheme links (no nested <button>)
  if (isLead) {
    const featuredSubthemes = subthemes.slice(0, 4);
    const extraSubthemeCount = Math.max(0, subthemes.length - featuredSubthemes.length);

    return (
      <article
        className={cardClass}
        style={{
          width: "100%",
          maxWidth: "100%",
          minWidth: 0,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 10,
          padding: "18px 20px 14px",
        }}
      >
        <button
          type="button"
          onClick={() => onSelect(theme.themeId)}
          style={{
            width: "100%",
            textAlign: "left",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 18,
            padding: 0,
          }}
          aria-label={`${theme.name} — ${categoryLabel}, ${countLabel}`}
        >
          <div style={{ flex: "1 1 auto", minWidth: 0 }}>
            <div
              className="tabular-nums"
              style={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "2px 10px",
                fontSize: "0.8125rem",
                lineHeight: 1.35,
                color: "var(--ink-muted)",
              }}
            >
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontWeight: 500,
                  color: `var(--pastel-${theme.pastelFamilyId}-ink)`,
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
                <span>{categoryLabel}</span>
              </span>
              <span>{countLabel}</span>
            </div>

            <h2
              className="font-editorial"
              style={{
                margin: "6px 0 0",
                fontWeight: 600,
                fontSize: "clamp(1.34rem, 1.22rem + 0.45vw, 1.58rem)",
                lineHeight: 1.2,
                color: "var(--ink-primary)",
                textWrap: "balance",
              }}
            >
              {theme.name}
            </h2>

            {theme.question && (
              <p
                className="font-editorial"
                style={{
                  margin: "5px 0 0",
                  fontStyle: "italic",
                  fontSize: "0.97rem",
                  lineHeight: 1.38,
                  color: "var(--accent-primary)",
                }}
              >
                {theme.question}
              </p>
            )}

            <p
              style={{
                margin: "6px 0 0",
                fontSize: "0.9375rem",
                lineHeight: 1.48,
                color: "var(--ink-secondary)",
              }}
            >
              {summaryLine}
            </p>
          </div>

          {sketchSrc && !sketchFailed && (
            <img
              src={sketchSrc}
              alt=""
              aria-hidden="true"
              className="ink-sketch ink-sketch--lead"
              loading="eager"
              decoding="async"
              onError={handleSketchError}
            />
          )}
        </button>

        {/* Bottom: Clickable Quick Subtheme Links (e.g. Urbanisation) OR Complete Company Names */}
        {featuredSubthemes.length > 0 ? (
          <div
            style={{
              width: "100%",
              minWidth: 0,
              paddingTop: 8,
              borderTop: "1px solid var(--border-subtle)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "0 14px",
              fontSize: "0.84rem",
            }}
          >
            {featuredSubthemes.map((sub) => (
              <button
                key={sub.themeId}
                type="button"
                className="text-link-btn"
                style={{ minHeight: 44, fontSize: "0.84rem" }}
                onClick={() =>
                  navigate({
                    view: "theme",
                    themeId: sub.themeId,
                    fromThemeId: theme.themeId,
                  })
                }
              >
                {sub.shortName?.trim() || sub.name}
              </button>
            ))}
            {extraSubthemeCount > 0 && (
              <button
                type="button"
                className="text-link-btn"
                style={{
                  minHeight: 44,
                  fontSize: "0.8125rem",
                  color: "var(--ink-muted)",
                }}
                onClick={() => onSelect(theme.themeId)}
              >
                +{extraSubthemeCount} more
              </button>
            )}
          </div>
        ) : (
          <div
            style={{
              width: "100%",
              minWidth: 0,
              paddingTop: 10,
              borderTop: "1px solid var(--border-subtle)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "2px 12px",
              fontSize: "0.8125rem",
              lineHeight: 1.4,
              color: "var(--ink-muted)",
            }}
          >
            {previewNames.map((name) => (
              <span key={name}>{name}</span>
            ))}
            {remainingCount > 0 && (
              <span
                className="tabular-nums"
                style={{ fontWeight: 500, color: "var(--ink-secondary)" }}
              >
                +{remainingCount}
              </span>
            )}
          </div>
        )}
      </article>
    );
  }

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
        gap: 10,
        padding: "15px 16px 13px",
      }}
      aria-label={`${theme.name} — ${categoryLabel}, ${countLabel}`}
    >
      {/* Top Header: Category + Title beside Prominent 96px Seamless Ink Sketch */}
      <div style={{ width: "100%", minWidth: 0, display: "flex", flexDirection: "column", gap: 8 }}>
        <div
          style={{
            width: "100%",
            minWidth: 0,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ flex: "1 1 auto", minWidth: 0 }}>
            <div
              className="tabular-nums"
              style={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "2px 10px",
                fontSize: "0.8125rem",
                lineHeight: 1.35,
                color: isTransition
                  ? "var(--pastel-transition-ink)"
                  : "var(--ink-muted)",
              }}
            >
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontWeight: 500,
                  color: `var(--pastel-${theme.pastelFamilyId}-ink)`,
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
                <span>{categoryLabel}</span>
              </span>
              <span>{countLabel}</span>
            </div>

            <h2
              className="font-editorial"
              style={{
                margin: "5px 0 0",
                fontWeight: 600,
                fontSize: "1.1875rem",
                lineHeight: 1.22,
                color: "var(--ink-primary)",
                textWrap: "balance",
              }}
            >
              {theme.name}
            </h2>
          </div>

          {sketchSrc && !sketchFailed && (
            <img
              src={sketchSrc}
              alt=""
              aria-hidden="true"
              className="ink-sketch ink-sketch--card"
              loading="lazy"
              decoding="async"
              onError={handleSketchError}
            />
          )}
        </div>

        {/* Full-Width Concise Plain-English Sentence */}
        <p
          style={{
            margin: 0,
            fontSize: "0.906rem",
            lineHeight: 1.46,
            color: isTransition
              ? "var(--pastel-transition-ink)"
              : "var(--ink-secondary)",
          }}
        >
          {summaryLine}
        </p>
      </div>

      {/* Bottom: Complete Company Names + "+N" (Zero Ellipsis & Zero Orphaned Middots) */}
      <div
        style={{
          width: "100%",
          minWidth: 0,
          paddingTop: 9,
          borderTop: isTransition
            ? "1px solid var(--pastel-transition-border)"
            : "1px solid var(--border-subtle)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "2px 10px",
          fontSize: "0.8125rem",
          lineHeight: 1.4,
          color: "var(--ink-muted)",
        }}
      >
        {previewNames.length > 0 ? (
          <>
            {previewNames.map((name) => (
              <span key={name}>{name}</span>
            ))}
            {remainingCount > 0 && (
              <span className="tabular-nums" style={{ fontWeight: 500, color: "var(--ink-secondary)" }}>
                +{remainingCount}
              </span>
            )}
          </>
        ) : (
          <span>Explore companies in this theme</span>
        )}
      </div>
    </button>
  );
}
