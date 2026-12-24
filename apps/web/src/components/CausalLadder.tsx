import { ArrowRight } from "lucide-react";
import {
  THEME_KIND_META,
  type CausalLadderProps,
  type ThemeCard,
  type ValueChainEdge,
} from "../data/types";
import { useLattice } from "../data/store";

interface EdgeRowItem {
  readonly edge: ValueChainEdge;
  readonly targetTheme: ThemeCard;
}

function summarizeCompanies(theme: ThemeCard, limit = 3): string {
  if (theme.activeMembers.length === 0) return "";
  const names = theme.activeMembers.slice(0, limit).map((m) => m.companyName);
  const remainder = theme.activeMembers.length - names.length;
  return remainder > 0 ? `${names.join(" · ")} +${remainder}` : names.join(" · ");
}

function CausalGroup({
  title,
  items,
  onNavigateTheme,
}: {
  readonly title: string;
  readonly items: readonly EdgeRowItem[];
  readonly onNavigateTheme: (targetThemeId: string, viaEdgeVerb: string) => void;
}) {
  if (items.length === 0) return null;

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <h2 className="eyebrow">{title}</h2>

      <div className="roster-sheet">
        {items.map(({ edge, targetTheme }, idx) => {
          const companiesLine = summarizeCompanies(targetTheme, 3);
          const count = targetTheme.activeMembers.length;
          const kindMeta = THEME_KIND_META[targetTheme.themeKind];

          return (
            <button
              key={`${title}-${targetTheme.themeId}-${edge.edgeType}`}
              type="button"
              onClick={() => onNavigateTheme(targetTheme.themeId, edge.relationshipVerb)}
              style={{
                width: "100%",
                textAlign: "left",
                padding: "14px 16px",
                minHeight: 60,
                borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: 14,
                transition: "background-color 140ms ease",
              }}
            >
              <div style={{ minWidth: 0, flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <h3 className="editorial-h3" style={{ fontWeight: 600 }}>
                    {targetTheme.name}
                  </h3>
                  {targetTheme.themeKind !== "BUSINESS_ACTIVITY" && kindMeta && (
                    <span className={kindMeta.badgeClass} style={{ fontSize: "0.75rem", padding: "1px 8px" }}>
                      {kindMeta.shortLabel}
                    </span>
                  )}
                </div>

                <p
                  style={{
                    margin: 0,
                    fontSize: "0.90625rem",
                    lineHeight: 1.48,
                    color: "var(--ink-secondary)",
                  }}
                >
                  {edge.relationshipVerb.charAt(0).toUpperCase() + edge.relationshipVerb.slice(1)}
                </p>

                {companiesLine && (
                  <p className="editorial-meta" style={{ marginTop: 2 }}>
                    {companiesLine}
                  </p>
                )}
              </div>

              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  flexShrink: 0,
                  paddingTop: 3,
                }}
              >
                {count > 0 && (
                  <span
                    className="editorial-meta tabular-nums"
                    style={{ whiteSpace: "nowrap" }}
                  >
                    {count} {count === 1 ? "company" : "companies"}
                  </span>
                )}
                <ArrowRight
                  size={15}
                  strokeWidth={1.8}
                  color="var(--accent-primary)"
                  aria-hidden="true"
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function CausalLadder({
  centerTheme,
  upstreamEdges,
  substituteEdges,
  downstreamEdges,
  onNavigateTheme,
  onOpenCenterTheme,
}: CausalLadderProps) {
  const { getFamily, getSubthemes, getTheme, navigate } = useLattice();
  const family = centerTheme.familyId ? getFamily(centerTheme.familyId) : undefined;
  const subthemes = getSubthemes(centerTheme.themeId);
  const parentTheme = centerTheme.parentThemeId ? getTheme(centerTheme.parentThemeId) : undefined;
  const kindMeta = THEME_KIND_META[centerTheme.themeKind] ?? THEME_KIND_META.BUSINESS_ACTIVITY;
  const activeCount = centerTheme.activeMembers.length;
  const exitedCount = centerTheme.exitedOrDivested.length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {/* Clean Current Theme Focus Band */}
      <article
        className={`folio-card ${kindMeta.cardClass}`}
        style={{
          padding: "16px 18px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div style={{ minWidth: 0, flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className={kindMeta.badgeClass}>{kindMeta.label}</span>
            <span className="editorial-meta">
              {family ? `${family.name} · ` : ""}
              {activeCount} {activeCount === 1 ? "company" : "companies"}
              {exitedCount > 0 ? ` · ${exitedCount} exited` : ""}
            </span>
          </div>

          <h1 className="editorial-h1">{centerTheme.name}</h1>

          {centerTheme.question && (
            <p
              style={{
                margin: 0,
                fontSize: "0.9375rem",
                fontWeight: 500,
                color: "var(--ink-primary)",
                lineHeight: 1.45,
              }}
            >
              {centerTheme.question}
            </p>
          )}

          <p className="editorial-prose">
            {centerTheme.shortThesis || centerTheme.oneLineThesis}
          </p>

          <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", marginTop: 2 }}>
            <button
              type="button"
              className="text-link-btn"
              style={{ fontSize: "0.9rem" }}
              onClick={onOpenCenterTheme}
            >
              <span>
                {activeCount > 0 ? `View all ${activeCount} companies` : "Open theme"}
              </span>
              <ArrowRight size={15} strokeWidth={1.9} aria-hidden="true" />
            </button>

            {parentTheme && (
              <button
                type="button"
                className="text-link-btn"
                style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}
                onClick={() =>
                  navigate({ view: "value-chain", themeId: parentTheme.themeId }, { recordTrail: true })
                }
              >
                <span>Part of {parentTheme.name}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {centerTheme.sketchImage && (
          <img
            src={centerTheme.sketchImage}
            alt={centerTheme.sketchAlt || ""}
            className="ink-sketch ink-sketch--header"
            loading="eager"
          />
        )}
      </article>

      {/* Macro Scenario Conditions (For "What could change" C-series themes) */}
      {centerTheme.macroDetails && (
        <section
          aria-label="How this scenario works"
          className="folio-card theme-kind-macro"
          style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 8 }}
        >
          <p className="editorial-prose" style={{ fontSize: "0.9rem" }}>
            <strong style={{ color: "var(--ink-primary)" }}>Shift:</strong>{" "}
            {centerTheme.macroDetails.shock} — {centerTheme.macroDetails.transmissionPath}
          </p>
          <p className="editorial-meta">
            <strong style={{ color: "var(--ink-secondary)" }}>Counterforce:</strong>{" "}
            {centerTheme.macroDetails.counterforce}
          </p>
          <p className="editorial-meta">
            <strong style={{ color: "var(--ink-secondary)" }}>Where this breaks:</strong>{" "}
            {centerTheme.macroDetails.failureCondition}
          </p>
        </section>
      )}

      {/* Subthemes List (e.g. Urbanisation's 12 Navigable Subthemes) */}
      {subthemes.length > 0 && (
        <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h2 className="eyebrow">
            Systems inside {centerTheme.name} ({subthemes.length})
          </h2>

          <div className="roster-sheet">
            {subthemes.map((sub, idx) => {
              const companiesLine = summarizeCompanies(sub, 3);
              const count = sub.activeMembers.length;
              return (
                <button
                  key={sub.themeId}
                  type="button"
                  onClick={() =>
                    navigate({ view: "theme", themeId: sub.themeId }, { recordTrail: true })
                  }
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "14px 16px",
                    minHeight: 58,
                    borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 14,
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>
                    <h3 className="editorial-h3" style={{ fontWeight: 600 }}>
                      {sub.name}
                    </h3>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "0.90625rem",
                        lineHeight: 1.48,
                        color: "var(--ink-secondary)",
                      }}
                    >
                      {sub.shortThesis || sub.oneLineThesis}
                    </p>
                    {companiesLine && (
                      <p className="editorial-meta" style={{ marginTop: 2 }}>
                        {companiesLine}
                      </p>
                    )}
                  </div>

                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      flexShrink: 0,
                      paddingTop: 3,
                    }}
                  >
                    {count > 0 && (
                      <span className="editorial-meta tabular-nums" style={{ whiteSpace: "nowrap" }}>
                        {count} {count === 1 ? "company" : "companies"}
                      </span>
                    )}
                    <ArrowRight size={15} color="var(--accent-primary)" aria-hidden="true" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Scannable Plain-English Causal Reading Lists */}
      <CausalGroup
        title="Upstream — inputs, components & shared capabilities"
        items={upstreamEdges}
        onNavigateTheme={onNavigateTheme}
      />

      <CausalGroup
        title="Supply alternatives & structural shifts"
        items={substituteEdges}
        onNavigateTheme={onNavigateTheme}
      />

      <CausalGroup
        title="Downstream — buyers & adjacent demand"
        items={downstreamEdges}
        onNavigateTheme={onNavigateTheme}
      />
    </div>
  );
}
