import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import type {
  AdjacentThemeLink,
  SupplyChainNodeLink,
  ThemeCard,
  ThemeConnectionsGraphProps,
  ValueChainEdgeType,
} from "../data/types";
import {
  isBlender3dAsset,
  isEditorialInkAsset,
  normalizeIndianCurrencyDisplay,
  useLattice,
} from "../data/store";

export type { ThemeConnectionsGraphProps };

interface DisplaySensitivityCard {
  readonly id: string;
  readonly targetThemeId: string | null;
  readonly title: string;
  readonly summary: string;
  readonly exploreLabel: string;
}

const STYLE_ID = "lattice-theme-connections-graph-v5-css";

const COMPONENT_CSS = `
.ltcg4-root {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  min-width: 0;
}

.ltcg4-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.ltcg4-node-card {
  width: 100%;
  min-height: 64px;
  text-align: left;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background-color: var(--surface-secondary);
  border: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  gap: 12px;
  transition: background-color 140ms ease, border-color 150ms ease;
}

.ltcg4-node-card:hover {
  background-color: var(--surface-editorial-highlight);
  border-color: var(--border-strong);
}

.ltcg4-thumb {
  width: 52px;
  height: 40px;
  flex-shrink: 0;
  object-fit: contain;
  user-select: none;
  pointer-events: none;
}

.ltcg4-thumb--ink {
  mix-blend-mode: multiply;
  filter: contrast(1.03);
}

.ltcg4-thumb--3d {
  mix-blend-mode: normal;
  filter: none;
}

.ltcg4-node-body {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.ltcg4-role-kicker {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--accent-primary);
  line-height: 1.3;
}

.ltcg4-node-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--ink-primary);
  line-height: 1.3;
}

.ltcg4-node-copy {
  font-size: 0.84rem;
  color: var(--ink-secondary);
  line-height: 1.46;
}

.ltcg4-current-card {
  background-color: var(--surface-editorial-highlight);
  border: 1.5px solid var(--accent-border);
  border-radius: var(--radius-md);
  padding: 16px 15px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
}

.ltcg4-current-media {
  width: 116px;
  height: 86px;
  object-fit: contain;
  user-select: none;
  pointer-events: none;
}

.ltcg4-current-title {
  margin: 0;
  font-family: var(--font-editorial-display);
  font-optical-sizing: auto;
  font-size: 1.15rem;
  font-weight: 600;
  line-height: 1.24;
  letter-spacing: -0.015em;
  color: var(--ink-primary);
  text-wrap: balance;
}

.ltcg4-current-role {
  margin: 0;
  font-size: 0.84rem;
  color: var(--ink-secondary);
  line-height: 1.45;
}

.ltcg4-sens-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 18px;
  border-radius: var(--radius-md);
  background-color: var(--surface-editorial-highlight);
  border: 1px solid var(--border-sandstone);
}

.ltcg4-sens-cta {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 4px;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--accent-primary);
}

.ltcg4-section-heading {
  margin: 0;
  font-family: var(--font-editorial-display);
  font-weight: 600;
  font-size: 1.08rem;
  line-height: 1.25;
  color: var(--ink-primary);
}

.ltcg4-sens-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--ink-primary);
  line-height: 1.3;
}

.ltcg4-sens-copy {
  margin: 0;
  font-size: 0.84rem;
  color: var(--ink-secondary);
  line-height: 1.48;
}

.ltcg4-related-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ltcg4-related-list {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px;
}

@media (min-width: 680px) {
  .ltcg4-related-list--2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .ltcg4-related-list--3 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1020px) {
  .ltcg4-related-list--3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.ltcg4-toggle-wrap {
  display: flex;
  justify-content: center;
}
`;

/** Broad demographic/macro umbrella themes that must never appear as supply-chain buyers/suppliers. */
const UMBRELLA_TREND_IDS: ReadonlySet<string> = new Set([
  "thm_urbanisation",
  "thm_china_plus_one",
]);

/** Only concrete product/component/service supply-chain edge types allowed inside Upstream/Downstream. */
const PURE_SUPPLY_EDGE_TYPES: ReadonlySet<ValueChainEdgeType> = new Set([
  "UPSTREAM_SUPPLIER",
  "DOWNSTREAM_CUSTOMER",
  "INDUSTRY_DEPENDENCY",
  "ENABLES_DOWNSTREAM",
  "ACTUAL_SUPPLIER",
  "ACTUAL_CUSTOMER",
  "UPSTREAM_SUPPLIES",
  "DOWNSTREAM_BUYS",
]);

const COMPETITOR_EDGE_TYPES: ReadonlySet<ValueChainEdgeType> = new Set([
  "SUBSTITUTE",
  "COMPETING_TECHNOLOGY",
  "SUBSTITUTES",
  "COMPETES_WITH",
  "DISRUPTS_LEGACY",
]);

const GENERIC_EDGE_PATTERN =
  /^(connects operationally with|operates alongside|shares ecosystem with|related to|depends on .+ across growing cities|contributes directly to)\b/i;

function ensureStylesInjected(): void {
  if (typeof document === "undefined") return;
  if (document.getElementById(STYLE_ID)) return;
  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = COMPONENT_CSS;
  document.head.appendChild(el);
}

function expandProminentJargon(text: string): string {
  if (!text) return text;
  return text
    .replace(/\bwholesale\s+HFCs\b/g, "wholesale housing lenders")
    .replace(/\bHFCs\b/g, "housing finance companies")
    .replace(/\bHFC\b/g, "housing finance company")
    .replace(/\bEBLR\s+loan\s+benchmarks?\b/g, "external-benchmark lending rates")
    .replace(/\bEBLR\s+loans?\b/g, "benchmark-linked loans")
    .replace(/\bEBLR\b/g, "external-benchmark")
    .replace(/\bQAAUM\b/g, "quarterly average assets under management")
    .replace(/\bMTM\b/g, "mark-to-market")
    .replace(/\bEOP\b/g, "period-end")
    .replace(/\bOB\b/g, "order book");
}

/** Defense-in-depth cleaner removing any leaked internal implementation phrasing (§11, §14). */
function cleanEditorialCopy(raw?: string | null): string | null {
  if (!raw) return null;
  const stripped = expandProminentJargon(normalizeIndianCurrencyDisplay(raw))
    .replace(/\s*It supplies no component or service\.?/gi, "")
    .replace(/\s*Supplies no component or service\.?/gi, "")
    .replace(/\s*\(never a downstream customer relationship\)/gi, "")
    .replace(/\s*·\s*separate from the chain/gi, "")
    .replace(/\s*separate from the chain\.?/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  if (stripped.length < 4 || GENERIC_EDGE_PATTERN.test(stripped)) return null;
  return stripped.charAt(0).toUpperCase() + stripped.slice(1);
}

function ThemeMediaThumb({
  theme,
  className,
}: {
  readonly theme: ThemeCard;
  readonly className: string;
}) {
  const { getThemeSketch } = useLattice();
  const sketch = getThemeSketch(theme);
  const [src, setSrc] = useState<string>(sketch.src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setSrc(sketch.src);
    setFailed(false);
  }, [theme.themeId, sketch.src]);

  if (sketch.mode === "typography" || !src || failed) {
    return null;
  }

  const useInkMultiply = isEditorialInkAsset(src) || !isBlender3dAsset(src);

  return (
    <img
      src={src}
      alt={sketch.alt || ""}
      className={`${className} ${useInkMultiply ? "ltcg4-thumb--ink" : "ltcg4-thumb--3d illustration-3d"}`}
      loading="lazy"
      onError={() => {
        if (sketch.fallbackSrc && src !== sketch.fallbackSrc) {
          setSrc(sketch.fallbackSrc);
        } else {
          setFailed(true);
        }
      }}
    />
  );
}

function SupplyChainCard({
  item,
  onSelect,
}: {
  readonly item: SupplyChainNodeLink;
  readonly onSelect: (themeId: string, viaEdgeVerb: string) => void;
}) {
  const transfer = cleanEditorialCopy(item.transferNote);
  const showRoleKicker =
    item.roleLabel &&
    item.roleLabel.trim().toLowerCase() !== item.targetTheme.name.trim().toLowerCase();

  return (
    <button
      type="button"
      className="ltcg4-node-card"
      onClick={() => onSelect(item.targetThemeId, transfer || item.roleLabel)}
    >
      <ThemeMediaThumb theme={item.targetTheme} className="ltcg4-thumb" />
      <span className="ltcg4-node-body">
        {showRoleKicker && <span className="ltcg4-role-kicker">{item.roleLabel}</span>}
        <span className="ltcg4-node-title">{item.targetTheme.name}</span>
        {transfer && <span className="ltcg4-node-copy">{transfer}</span>}
      </span>
      <ArrowRight
        size={15}
        strokeWidth={1.8}
        color="var(--accent-primary)"
        style={{ flexShrink: 0, opacity: 0.72 }}
        aria-hidden="true"
      />
    </button>
  );
}

function SensitivityCard({
  entry,
  onSelectTheme,
}: {
  readonly entry: DisplaySensitivityCard;
  readonly onSelectTheme: (themeId: string, viaEdgeVerb: string) => void;
}) {
  const content = (
    <>
      <span className="ltcg4-sens-title">{entry.title}</span>
      {entry.summary && <p className="ltcg4-sens-copy">{entry.summary}</p>}
      {entry.targetThemeId && (
        <span className="ltcg4-sens-cta">
          <span>{entry.exploreLabel.replace(/\s*→\s*$/, "")}</span>
          <ArrowRight size={13} strokeWidth={1.9} aria-hidden="true" />
        </span>
      )}
    </>
  );

  if (entry.targetThemeId) {
    const targetId = entry.targetThemeId;
    return (
      <button
        type="button"
        className="sensitivity-card"
        onClick={() => onSelectTheme(targetId, entry.title)}
      >
        {content}
      </button>
    );
  }

  return <div className="sensitivity-card">{content}</div>;
}

function PlainRelatedThemeCard({
  item,
  onSelect,
}: {
  readonly item: AdjacentThemeLink;
  readonly onSelect: (themeId: string, viaEdgeVerb: string) => void;
}) {
  const note = cleanEditorialCopy(item.explanation);

  return (
    <button
      type="button"
      className="ltcg4-node-card"
      onClick={() => onSelect(item.targetThemeId, note || item.targetTheme.name)}
    >
      <ThemeMediaThumb theme={item.targetTheme} className="ltcg4-thumb" />
      <span className="ltcg4-node-body">
        <span className="ltcg4-node-title">{item.targetTheme.name}</span>
        {note && <span className="ltcg4-node-copy">{note}</span>}
      </span>
      <ArrowRight
        size={15}
        strokeWidth={1.8}
        color="var(--accent-primary)"
        style={{ flexShrink: 0, opacity: 0.72 }}
        aria-hidden="true"
      />
    </button>
  );
}

/**
 * Purified Supply Chain, Economic Sensitivities & Related Businesses Graph (§11, §14).
 * - Clean `Upstream` → `Current theme` → `Downstream` flow omitting empty columns completely.
 * - Separate `Economic sensitivities` section free of supply-chain arrows and leaked instructions.
 * - Clean grouped typography (`Competitors & alternatives` / `Related businesses`) with zero sentence-length pills.
 */
export function ThemeConnectionsGraph({
  theme,
  onNavigateTheme,
  defaultLimit = 6,
  showHeader = true,
  className,
}: ThemeConnectionsGraphProps) {
  ensureStylesInjected();

  const { getSupplyChainGraph, getThemeEconomicSensitivities, navigate } = useLattice();
  const [expandedChain, setExpandedChain] = useState(false);

  useEffect(() => {
    setExpandedChain(false);
  }, [theme.themeId]);

  const rawGraph = getSupplyChainGraph(theme.themeId);
  const themeSensitivities = getThemeEconomicSensitivities(theme.themeId);

  const { upstreamAll, downstreamAll, sensitivities, competitorLinks, relatedLinks } = useMemo(() => {
    const canHavePhysicalChain =
      theme.themeKind === "BUSINESS_ACTIVITY" && !UMBRELLA_TREND_IDS.has(theme.themeId);

    const isPureSupplyLink = (link: SupplyChainNodeLink): boolean => {
      if (!canHavePhysicalChain) return false;
      if (link.targetTheme.themeKind !== "BUSINESS_ACTIVITY") return false;
      if (UMBRELLA_TREND_IDS.has(link.targetThemeId)) return false;
      if (!PURE_SUPPLY_EDGE_TYPES.has(link.edgeType)) return false;
      if (link.targetThemeId === theme.themeId) return false;
      return true;
    };

    const up = rawGraph.upstream.filter(isPureSupplyLink);
    const down = rawGraph.downstream.filter(isPureSupplyLink);

    const adjClean = rawGraph.adjacentThemes.filter((a) => a.targetThemeId !== theme.themeId);
    const competitors = adjClean.filter((a) => COMPETITOR_EDGE_TYPES.has(a.edgeType));
    const related = adjClean.filter((a) => !COMPETITOR_EDGE_TYPES.has(a.edgeType));

    const sensMap = new Map<string, DisplaySensitivityCard>();
    for (const s of themeSensitivities) {
      const targetId = s.targetTheme?.themeId ?? s.scenarioId ?? s.targetThemeId ?? null;
      const key = targetId || s.id;
      if (sensMap.has(key)) continue;
      const cleanSummary = cleanEditorialCopy(s.summary) || "";
      sensMap.set(key, {
        id: s.id,
        targetThemeId: targetId,
        title: s.title,
        summary: cleanSummary,
        exploreLabel: (s.exploreLabel || "Explore scenario").replace(/\s*→\s*$/, ""),
      });
    }
    for (const entry of rawGraph.economicSensitivities) {
      const targetId = entry.targetTheme?.themeId ?? entry.targetThemeId ?? entry.themeId ?? null;
      const key = targetId || entry.id;
      if (sensMap.has(key)) continue;
      const cleanSummary = [
        cleanEditorialCopy(entry.explanation),
        cleanEditorialCopy(entry.note),
      ]
        .filter(Boolean)
        .join(" ");
      sensMap.set(key, {
        id: entry.id,
        targetThemeId: entry.targetTheme ? targetId : null,
        title: entry.title,
        summary: cleanSummary,
        exploreLabel:
          entry.kind === "FINANCIAL_CHARACTERISTIC" ? "Explore characteristic" : "Explore scenario",
      });
    }

    return {
      upstreamAll: up,
      downstreamAll: down,
      sensitivities: Array.from(sensMap.values()),
      competitorLinks: competitors,
      relatedLinks: related,
    };
  }, [theme.themeId, theme.themeKind, rawGraph, themeSensitivities]);

  const perSideLimit = Math.max(2, Math.ceil(defaultLimit / 2));
  const upstreamVisible = expandedChain ? upstreamAll : upstreamAll.slice(0, perSideLimit);
  const downstreamVisible = expandedChain ? downstreamAll : downstreamAll.slice(0, perSideLimit);

  const hiddenChainCount =
    Math.max(0, upstreamAll.length - upstreamVisible.length) +
    Math.max(0, downstreamAll.length - downstreamVisible.length);

  const handleSelect = useCallback(
    (targetThemeId: string, viaEdgeVerb: string) => {
      if (onNavigateTheme) {
        onNavigateTheme(targetThemeId, viaEdgeVerb);
      } else {
        navigate(
          {
            view: "theme",
            themeId: targetThemeId,
            fromThemeId: theme.themeId,
          },
          { recordTrail: true, viaEdgeVerb }
        );
      }
    },
    [onNavigateTheme, navigate, theme.themeId]
  );

  const hasUpstream = upstreamVisible.length > 0;
  const hasDownstream = downstreamVisible.length > 0;
  const hasSupplyChain = hasUpstream || hasDownstream;
  const hasSensitivities = sensitivities.length > 0;
  const hasCompetitors = competitorLinks.length > 0;
  const hasRelated = relatedLinks.length > 0;

  if (!hasSupplyChain && !hasSensitivities && !hasCompetitors && !hasRelated) {
    return null;
  }

  const flowColsClass =
    hasUpstream && hasDownstream
      ? "supply-chain-flow--cols-3"
      : "supply-chain-flow--cols-2";

  const currentRoleSummary = expandProminentJargon(
    normalizeIndianCurrencyDisplay(theme.shortThesis?.trim() || theme.oneLineThesis || "")
  );

  const listClassForCount = (count: number) =>
    count === 1
      ? "ltcg4-related-list"
      : count === 2
        ? "ltcg4-related-list ltcg4-related-list--2"
        : "ltcg4-related-list ltcg4-related-list--3";

  return (
    <section
      className={className ? `ltcg4-root supply-chain-section ${className}` : "ltcg4-root supply-chain-section"}
      aria-labelledby={`connections-heading-${theme.themeId}`}
    >
      {showHeader && (
        <div className="ltcg4-head">
          <h2 id={`connections-heading-${theme.themeId}`} className="editorial-h2">
            {hasSupplyChain
              ? "Supply chain & connections"
              : "Economic sensitivities & related businesses"}
          </h2>
        </div>
      )}

      {/* 1. Purified Supply Chain (empty columns omitted completely) */}
      {hasSupplyChain && (
        <div data-section-kind="connections" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div className={`supply-chain-flow ${flowColsClass}`}>
            {hasUpstream && (
              <>
                <div className="supply-chain-col">
                  <h3 className="supply-chain-col__heading">Upstream</h3>
                  {upstreamVisible.map((item) => (
                    <SupplyChainCard
                      key={`up-${item.targetThemeId}`}
                      item={item}
                      onSelect={handleSelect}
                    />
                  ))}
                </div>

                <div className="supply-chain-arrow" aria-hidden="true">
                  →
                </div>
              </>
            )}

            <div className="supply-chain-col">
              <h3 className="supply-chain-col__heading" style={{ textAlign: "center" }}>
                Current theme
              </h3>
              <div className="ltcg4-current-card" aria-current="location">
                <ThemeMediaThumb theme={theme} className="ltcg4-current-media" />
                <h4 className="ltcg4-current-title">{theme.name}</h4>
                {currentRoleSummary && (
                  <p className="ltcg4-current-role">{currentRoleSummary}</p>
                )}
              </div>
            </div>

            {hasDownstream && (
              <>
                <div className="supply-chain-arrow" aria-hidden="true">
                  →
                </div>

                <div className="supply-chain-col">
                  <h3 className="supply-chain-col__heading">Downstream</h3>
                  {downstreamVisible.map((item) => (
                    <SupplyChainCard
                      key={`down-${item.targetThemeId}`}
                      item={item}
                      onSelect={handleSelect}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          <p className="supply-chain-footnote">
            {rawGraph.illustrativeFootnote ||
              "Illustrative industry roles. A named supply contract requires separate evidence."}
          </p>

          {(hiddenChainCount > 0 || expandedChain) &&
            (upstreamAll.length > perSideLimit || downstreamAll.length > perSideLimit) && (
              <div className="ltcg4-toggle-wrap">
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ minHeight: 40, padding: "0 16px", fontSize: "0.84rem" }}
                  aria-expanded={expandedChain}
                  onClick={() => setExpandedChain((prev) => !prev)}
                >
                  {expandedChain ? (
                    <>
                      <span>Show fewer supply-chain links</span>
                      <ChevronUp size={15} strokeWidth={1.9} aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      <span>Show more supply-chain links (+{hiddenChainCount})</span>
                      <ChevronDown size={15} strokeWidth={1.9} aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            )}
        </div>
      )}

      {/* 2. Economic Sensitivities (Warm highlight, zero supply-chain arrows, clean §14 heading) */}
      {hasSensitivities && (
        <div
          data-section-kind="sensitivities"
          className="ltcg4-sens-section"
          role="region"
          aria-label="Economic sensitivities"
        >
          <h3 className="ltcg4-section-heading">Economic sensitivities</h3>
          <div className="sensitivities-band__grid">
            {sensitivities.map((entry) => (
              <SensitivityCard
                key={entry.id}
                entry={entry}
                onSelectTheme={handleSelect}
              />
            ))}
          </div>
        </div>
      )}

      {/* 3 & 4. Competitors & Related Businesses (Plain typography under clear headings, zero sentence pills) */}
      {(hasCompetitors || hasRelated) && (
        <div data-section-kind="related" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {hasCompetitors && (
            <div className="ltcg4-related-group">
              <h3 className="ltcg4-section-heading">Competitors &amp; alternatives</h3>
              <div className={listClassForCount(competitorLinks.length)}>
                {competitorLinks.map((item) => (
                  <PlainRelatedThemeCard
                    key={`comp-${item.targetThemeId}-${item.edgeType}`}
                    item={item}
                    onSelect={handleSelect}
                  />
                ))}
              </div>
            </div>
          )}

          {hasRelated && (
            <div className="ltcg4-related-group">
              <h3 className="ltcg4-section-heading">Related businesses</h3>
              <div className={listClassForCount(relatedLinks.length)}>
                {relatedLinks.map((item) => (
                  <PlainRelatedThemeCard
                    key={`rel-${item.targetThemeId}-${item.edgeType}`}
                    item={item}
                    onSelect={handleSelect}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
