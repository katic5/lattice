import { ArrowRight } from "lucide-react";
import type { CausalLadderProps, ThemeCard, ValueChainEdge } from "../data/types";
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
                <h3 className="editorial-h3" style={{ fontWeight: 600 }}>
                  {targetTheme.name}
                </h3>

                <p
                  style={{
                    margin: 0,
                    fontSize: "0.906rem",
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
  const { getArchetype } = useLattice();
  const centerArchetype = getArchetype(centerTheme.archetypeId);
  const activeCount = centerTheme.activeMembers.length;
  const exitedCount = centerTheme.exitedOrDivested.length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {/* Clean Current Theme Focus Band */}
      <article
        className="folio-card"
        style={{
          padding: "16px 18px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div style={{ minWidth: 0, flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
          <p className="editorial-meta">
            {centerArchetype?.name ?? "Theme"} · {activeCount}{" "}
            {activeCount === 1 ? "company" : "companies"}
            {exitedCount > 0 ? ` · ${exitedCount} exited` : ""}
          </p>

          <h1 className="editorial-h1">{centerTheme.name}</h1>

          <p className="editorial-prose">
            {centerTheme.shortThesis || centerTheme.oneLineThesis}
          </p>

          <div style={{ marginTop: 2 }}>
            <button
              type="button"
              className="text-link-btn"
              style={{ fontSize: "0.9rem" }}
              onClick={onOpenCenterTheme}
            >
              <span>View all {activeCount} companies</span>
              <ArrowRight size={15} strokeWidth={1.9} aria-hidden="true" />
            </button>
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
