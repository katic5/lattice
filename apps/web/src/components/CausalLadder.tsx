import { ArrowDown, ArrowRight, ArrowUp, Compass, Zap } from "lucide-react";
import {
  VALUE_CHAIN_EDGE_META,
  type CausalLadderProps,
  type ThemeCard,
  type ValueChainEdge,
} from "../data/types";
import { getCompanyMonogram, useLattice } from "../data/store";

interface EdgeCardItem {
  readonly edge: ValueChainEdge;
  readonly targetTheme: ThemeCard;
}

function summarizeCompanies(theme: ThemeCard, limit = 3): string {
  if (theme.activeMembers.length === 0) {
    return "Mapped in 30-theme NSE 500 ontology";
  }
  const names = theme.activeMembers.slice(0, limit).map((m) => m.companyName);
  const remainder = theme.activeMembers.length - names.length;
  return remainder > 0 ? `${names.join(" · ")} +${remainder}` : names.join(" · ");
}

function formatVariableCount(theme: ThemeCard): string {
  const active = theme.activeMembers.length;
  if (active === 0) return "Ontology node";
  return `${active} ${active === 1 ? "business" : "businesses"}`;
}

function ConnectorStem({
  direction,
  verb,
}: {
  readonly direction: "down" | "up" | "shift";
  readonly verb: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "2px 0",
        position: "relative",
      }}
      aria-hidden="true"
    >
      <div
        style={{
          width: 1,
          height: 14,
          backgroundColor: "var(--border-strong)",
        }}
      />
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "4px 12px",
          borderRadius: "var(--radius-pill)",
          backgroundColor: "var(--surface-canvas)",
          border: "1px solid var(--border-subtle)",
          color: "var(--ink-muted)",
          fontSize: "0.75rem",
          fontWeight: 500,
          lineHeight: 1.35,
          maxWidth: "94%",
          textAlign: "center",
        }}
      >
        {direction === "up" && (
          <ArrowUp size={12} strokeWidth={2} color="var(--accent-primary)" style={{ flexShrink: 0 }} />
        )}
        {direction === "down" && (
          <ArrowDown size={12} strokeWidth={2} color="var(--accent-primary)" style={{ flexShrink: 0 }} />
        )}
        {direction === "shift" && (
          <Zap size={12} strokeWidth={2} color="var(--pastel-transition-accent)" style={{ flexShrink: 0 }} />
        )}
        <span>{verb}</span>
      </div>
      <div
        style={{
          width: 1,
          height: 14,
          backgroundColor: "var(--border-strong)",
        }}
      />
    </div>
  );
}

function ConnectedThemeNode({
  item,
  onSelect,
}: {
  readonly item: EdgeCardItem;
  readonly onSelect: (themeId: string, verb: string) => void;
}) {
  const { edge, targetTheme } = item;
  const edgeMeta = VALUE_CHAIN_EDGE_META[edge.edgeType];
  const pastel = targetTheme.pastelFamilyId;

  return (
    <button
      type="button"
      className={`folio-card folio-card--interactive pastel-surface-${pastel}`}
      onClick={() => onSelect(targetTheme.themeId, edge.relationshipVerb)}
      style={{
        width: "100%",
        textAlign: "left",
        padding: "13px 14px",
        borderRadius: "var(--radius-md)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 8,
        minHeight: 118,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 6,
            flexWrap: "wrap",
          }}
        >
          <span
            className={`pastel-pill pastel-${pastel}`}
            style={{ fontSize: "0.7rem", padding: "2px 8px" }}
          >
            <span aria-hidden="true">{edgeMeta?.badgeSymbol ?? "↔"}</span>
            <span>{edgeMeta?.label ?? "Value Chain"}</span>
          </span>

          <span
            className="tabular-nums"
            style={{
              fontSize: "0.73rem",
              fontWeight: 500,
              color: "var(--ink-muted)",
            }}
          >
            {formatVariableCount(targetTheme)}
          </span>
        </div>

        <h3
          className="editorial-h3"
          style={{
            fontSize: "1.02rem",
            fontWeight: 600,
            color: "var(--ink-primary)",
            lineHeight: 1.25,
          }}
        >
          {targetTheme.name}
        </h3>

        <p
          style={{
            margin: 0,
            fontSize: "0.8rem",
            lineHeight: 1.45,
            color: "var(--ink-secondary)",
          }}
        >
          {edge.relationshipVerb}
        </p>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          paddingTop: 6,
          borderTop: "1px solid color-mix(in oklab, var(--border-subtle) 85%, transparent)",
        }}
      >
        <span
          style={{
            fontSize: "0.73rem",
            color: "var(--ink-muted)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            minWidth: 0,
          }}
        >
          {summarizeCompanies(targetTheme, 2)}
        </span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 3,
            fontSize: "0.74rem",
            fontWeight: 600,
            color: "var(--accent-primary)",
            flexShrink: 0,
          }}
        >
          <span>Trace</span>
          <ArrowRight size={12} strokeWidth={2} aria-hidden="true" />
        </span>
      </div>
    </button>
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
  const centerActiveCount = centerTheme.activeMembers.length;
  const centerExitedCount = centerTheme.exitedOrDivested.length;

  const primaryUpstreamVerb =
    upstreamEdges.length === 1
      ? upstreamEdges[0].edge.relationshipVerb
      : upstreamEdges.length > 1
        ? `supplies hardware, silicon & shared capabilities into ${centerTheme.name.split("&")[0].trim()}`
        : "";

  const primarySubstituteVerb =
    substituteEdges.length === 1
      ? substituteEdges[0].edge.relationshipVerb
      : "de-risks supply bottlenecks & navigates structural shifts";

  const primaryDownstreamVerb =
    downstreamEdges.length === 1
      ? downstreamEdges[0].edge.relationshipVerb
      : `deploys & scales systems from ${centerTheme.name.split("&")[0].trim()}`;

  return (
    <section aria-label={`Causal value-chain ladder centred on ${centerTheme.name}`}>
      {/* ZONE A: UPSTREAM & SHARED CAPABILITIES */}
      {upstreamEdges.length > 0 && (
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              marginBottom: 8,
              paddingInline: 2,
            }}
          >
            <p className="eyebrow" style={{ minWidth: 0 }}>
              Upstream · Inputs, Silicon &amp; Shared Capabilities
            </p>
            <span
              className="tabular-nums"
              style={{
                fontSize: "0.72rem",
                color: "var(--ink-tertiary)",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              {upstreamEdges.length} {upstreamEdges.length === 1 ? "node" : "nodes"}
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                upstreamEdges.length === 1
                  ? "minmax(0, 1fr)"
                  : "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 10,
            }}
          >
            {upstreamEdges.map((item) => (
              <ConnectedThemeNode
                key={`up-${item.targetTheme.themeId}-${item.edge.edgeType}`}
                item={item}
                onSelect={onNavigateTheme}
              />
            ))}
          </div>

          <ConnectorStem direction="down" verb={primaryUpstreamVerb} />
        </div>
      )}

      {/* ZONE B: ACTIVE ANCHOR CARD */}
      <article
        className="folio-card"
        style={{
          border: "1.5px solid var(--accent-primary)",
          backgroundColor: "var(--surface-card)",
          padding: "18px 18px 16px",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            flexWrap: "wrap",
            marginBottom: 8,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className={`pastel-pill pastel-${centerTheme.pastelFamilyId}`}>
              {centerArchetype?.name ?? "Theme"}
            </span>
            <span
              className="eyebrow eyebrow--accent"
              style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
            >
              <Compass size={12} strokeWidth={2} aria-hidden="true" />
              <span>Anchor Focus</span>
            </span>
          </div>

          <span
            className="tabular-nums"
            style={{ fontSize: "0.76rem", fontWeight: 500, color: "var(--ink-muted)" }}
          >
            {centerActiveCount} active
            {centerExitedCount > 0 ? ` · ${centerExitedCount} exited` : ""}
          </span>
        </div>

        <h2 className="editorial-h2" style={{ fontSize: "1.34rem", marginBottom: 6 }}>
          {centerTheme.name}
        </h2>

        <p className="editorial-prose" style={{ fontSize: "0.86rem", marginBottom: 14 }}>
          {centerTheme.oneLineThesis}
        </p>

        {centerTheme.activeMembers.length > 0 && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 6,
              marginBottom: 14,
            }}
          >
            {centerTheme.activeMembers.slice(0, 4).map((member) => (
              <span
                key={member.nseSymbol}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "3px 9px 3px 4px",
                  borderRadius: "var(--radius-pill)",
                  backgroundColor: "var(--surface-inset)",
                  border: "1px solid var(--border-subtle)",
                  fontSize: "0.75rem",
                  color: "var(--ink-secondary)",
                }}
              >
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.62rem",
                    fontWeight: 600,
                    backgroundColor: "var(--surface-card)",
                    color: "var(--ink-primary)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  {getCompanyMonogram(member.companyName, member.nseSymbol)}
                </span>
                <span>{member.companyName}</span>
              </span>
            ))}
            {centerTheme.activeMembers.length > 4 && (
              <span
                className="tabular-nums"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "3px 8px",
                  fontSize: "0.74rem",
                  color: "var(--ink-muted)",
                }}
              >
                +{centerTheme.activeMembers.length - 4} more
              </span>
            )}
          </div>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
            paddingTop: 12,
            borderTop: "1px solid var(--border-subtle)",
          }}
        >
          <span style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>
            Inspect every 3-axis classification &amp; primary filing
          </span>
          <button
            type="button"
            className="btn-primary"
            style={{ minHeight: 38, padding: "0 15px", fontSize: "0.82rem" }}
            onClick={onOpenCenterTheme}
          >
            <span>Open Theme Folio</span>
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </article>

      {/* ZONE C: SUBSTITUTES, DE-RISKING & STRUCTURAL SHIFTS */}
      {substituteEdges.length > 0 && (
        <div>
          <ConnectorStem direction="shift" verb={primarySubstituteVerb} />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              marginBottom: 8,
              paddingInline: 2,
            }}
          >
            <p className="eyebrow" style={{ minWidth: 0 }}>
              Substitutes, De-Risking &amp; Structural Shifts
            </p>
            <span
              className="tabular-nums"
              style={{
                fontSize: "0.72rem",
                color: "var(--ink-tertiary)",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              {substituteEdges.length} {substituteEdges.length === 1 ? "path" : "paths"}
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                substituteEdges.length === 1
                  ? "minmax(0, 1fr)"
                  : "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 10,
            }}
          >
            {substituteEdges.map((item) => (
              <ConnectedThemeNode
                key={`sub-${item.targetTheme.themeId}-${item.edge.edgeType}`}
                item={item}
                onSelect={onNavigateTheme}
              />
            ))}
          </div>
        </div>
      )}

      {/* ZONE D: DOWNSTREAM & ADJACENT ECOSYSTEMS */}
      {downstreamEdges.length > 0 && (
        <div>
          <ConnectorStem direction="down" verb={primaryDownstreamVerb} />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              marginBottom: 8,
              paddingInline: 2,
            }}
          >
            <p className="eyebrow" style={{ minWidth: 0 }}>
              Downstream Demand &amp; Macro Co-Beneficiaries
            </p>
            <span
              className="tabular-nums"
              style={{
                fontSize: "0.72rem",
                color: "var(--ink-tertiary)",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              {downstreamEdges.length} {downstreamEdges.length === 1 ? "node" : "nodes"}
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                downstreamEdges.length === 1
                  ? "minmax(0, 1fr)"
                  : "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 10,
            }}
          >
            {downstreamEdges.map((item) => (
              <ConnectedThemeNode
                key={`down-${item.targetTheme.themeId}-${item.edge.edgeType}`}
                item={item}
                onSelect={onNavigateTheme}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
