import { useEffect, useId, useMemo, useRef, useState } from "react";
import type {
  MarketIndexDataKind,
  MarketIndexSnapshot,
  MarketIndexSparklinePoint,
  NiftyIndicatorProps,
} from "../data/types";
import { useLattice } from "../data/store";

export type {
  MarketIndexDataKind,
  MarketIndexSnapshot,
  MarketIndexSparklinePoint,
  NiftyIndicatorProps,
};

const MINERAL_GREEN = "#1F6B48";
const BRICK_RED = "#A23B32";
const NEUTRAL_INK = "#5A606A";

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const INDEX_NUMBER_FMT = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const SCOPED_STYLE_ID = "lattice-nifty-indicator-styles";

const SCOPED_STYLES = `
.nifty-indicator-root {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  max-width: 100%;
}

.nifty-indicator.nifty-indicator__trigger {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 40px;
  padding: 4px 10px;
  border-radius: var(--radius-sm, 10px);
  border: 1px solid var(--border-subtle, #E6E8EB);
  background-color: var(--surface-card, #FFFFFF);
  color: var(--ink-primary, #1C1F24);
  text-align: left;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.nifty-indicator.nifty-indicator__trigger:hover {
  background-color: var(--surface-hover, #F8F9FA);
  border-color: var(--border-strong, #D2D6DC);
}

.nifty-indicator.nifty-indicator__trigger:focus-visible {
  outline: 2px solid var(--border-focus, #1E4466);
  outline-offset: 2px;
}

.nifty-indicator__stack {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1px;
  min-width: 0;
}

.nifty-indicator__meta-row {
  display: flex;
  align-items: center;
  gap: 5px;
  line-height: 1.1;
  white-space: nowrap;
}

.nifty-indicator__symbol {
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink-muted, #5A606A);
}

.nifty-indicator__freshness {
  font-size: 0.66rem;
  font-weight: 500;
  color: var(--ink-tertiary, #5F646D);
}

.nifty-indicator__value-row {
  display: flex;
  align-items: center;
  gap: 6px;
  line-height: 1.2;
  white-space: nowrap;
}

.nifty-indicator__value {
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--ink-primary, #1C1F24);
  font-variant-numeric: tabular-nums;
}

.nifty-indicator__delta {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.76rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.nifty-indicator__dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  flex-shrink: 0;
}

.nifty-indicator__sparkline {
  display: block;
  flex-shrink: 0;
  overflow: visible;
}

.nifty-indicator__popover {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 60;
  width: min(336px, calc(100vw - 24px));
  padding: 15px 18px;
  border-radius: 14px;
  border: 1px solid var(--border-subtle, #E6E8EB);
  background-color: var(--surface-card, #FFFFFF);
  box-shadow: 0 14px 36px -14px rgba(28, 31, 36, 0.14), 0 2px 6px rgba(28, 31, 36, 0.05);
  color: var(--ink-primary, #1C1F24);
}

.nifty-indicator__popover-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.nifty-indicator__status-pill {
  font-size: 0.72rem;
  font-weight: 500;
  color: var(--ink-secondary, #3D434D);
  background-color: var(--surface-editorial-highlight, #F7F4EE);
  border: 1px solid var(--border-subtle, #E6E8EB);
  border-radius: 999px;
  padding: 2px 8px;
  white-space: nowrap;
}

.nifty-indicator__popover-price {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.nifty-indicator__popover-value {
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.nifty-indicator__popover-chart {
  padding: 8px 10px;
  margin-bottom: 10px;
  border-radius: 10px;
  background-color: var(--surface-secondary, #F8F9FA);
  border: 1px solid var(--border-subtle, #E6E8EB);
}

.nifty-indicator__popover-chart-caption {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  font-size: 0.72rem;
  color: var(--ink-muted, #5A606A);
  font-variant-numeric: tabular-nums;
}

.nifty-indicator__ohlc {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 18px;
  padding: 10px 0;
  border-top: 1px solid var(--border-subtle, #E6E8EB);
  border-bottom: 1px solid var(--border-subtle, #E6E8EB);
  margin-bottom: 10px;
}

.nifty-indicator__ohlc-item {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
  font-size: 0.78rem;
  white-space: nowrap;
}

.nifty-indicator__ohlc-label {
  color: var(--ink-muted, #5A606A);
  white-space: nowrap;
  flex-shrink: 0;
}

.nifty-indicator__ohlc-val {
  font-weight: 600;
  color: var(--ink-primary, #1C1F24);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  flex-shrink: 0;
}

.nifty-indicator__popover-svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

.nifty-indicator__provenance {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  font-size: 0.75rem;
  line-height: 1.42;
  color: var(--ink-muted, #5A606A);
}

@media (max-width: 639px) {
  .nifty-indicator.nifty-indicator__trigger {
    gap: 6px;
    padding: 3px 8px;
    min-height: 38px;
  }

  .nifty-indicator__popover {
    right: -44px;
    width: min(328px, calc(100vw - 24px));
  }

  .nifty-indicator__sparkline {
    display: none;
  }

  .nifty-indicator__value {
    font-size: 0.8rem;
  }

  .nifty-indicator__delta {
    font-size: 0.71rem;
    gap: 3px;
  }

  .nifty-indicator__symbol,
  .nifty-indicator__freshness {
    font-size: 0.62rem;
  }
}

@media (max-width: 375px) {
  .nifty-indicator.nifty-indicator__trigger {
    padding: 3px 6px;
  }

  .nifty-indicator__value {
    font-size: 0.75rem;
  }

  .nifty-indicator__delta {
    font-size: 0.67rem;
  }
}
`;

function ensureScopedStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(SCOPED_STYLE_ID)) return;
  const styleEl = document.createElement("style");
  styleEl.id = SCOPED_STYLE_ID;
  styleEl.textContent = SCOPED_STYLES;
  document.head.appendChild(styleEl);
}

function formatIndexNumber(value: number): string {
  return INDEX_NUMBER_FMT.format(value);
}

function formatSignedPct(value: number): string {
  const abs = Math.abs(value).toFixed(2);
  if (value > 0) return `+${abs}%`;
  if (value < 0) return `−${abs}%`;
  return `${abs}%`;
}

function formatDayMonth(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const monthIdx = Number.parseInt(match[2], 10) - 1;
  const day = Number.parseInt(match[3], 10);
  const month = SHORT_MONTHS[monthIdx];
  if (!month || !Number.isFinite(day)) return isoDate;
  return `${day} ${month}`;
}

function formatFullDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const monthIdx = Number.parseInt(match[2], 10) - 1;
  const day = Number.parseInt(match[3], 10);
  const month = SHORT_MONTHS[monthIdx];
  if (!month || !Number.isFinite(day)) return isoDate;
  return `${day} ${month} ${match[1]}`;
}

function formatCompactFreshness(indexData: MarketIndexSnapshot): string {
  const shortDate = formatDayMonth(indexData.asOfDate);
  if (indexData.dataKind === "DELAYED_INTRADAY") {
    return indexData.asOfTime ? `Delayed · ${indexData.asOfTime}` : shortDate;
  }
  return shortDate;
}

function formatPopoverStatus(indexData: MarketIndexSnapshot): string {
  const shortDate = formatDayMonth(indexData.asOfDate);
  if (indexData.dataKind === "DELAYED_INTRADAY") {
    return "Market open · Delayed 1–3 min";
  }
  return `Market closed · ${shortDate}`;
}

function formatSparklineCaption(caption: string | undefined, count: number): string {
  if (caption && caption.trim().length > 0) {
    const cleaned = caption
      .replace(/\bEOD\s+close\b/gi, "closing")
      .replace(/\bEOD\b/gi, "")
      .replace(/\s{2,}/g, " ")
      .trim();
    if (cleaned.length > 0) return cleaned;
  }
  return `${count}-session closing trend`;
}

function getValidSparklinePoints(
  sparkline?: readonly MarketIndexSparklinePoint[]
): readonly MarketIndexSparklinePoint[] {
  if (!Array.isArray(sparkline)) return [];
  const valid = sparkline.filter(
    (pt) =>
      pt &&
      typeof pt.label === "string" &&
      pt.label.trim().length > 0 &&
      typeof pt.value === "number" &&
      Number.isFinite(pt.value) &&
      pt.value > 0
  );
  return valid.length >= 5 ? valid : [];
}

interface SparklineSvgProps {
  readonly points: readonly MarketIndexSparklinePoint[];
  readonly strokeColor: string;
  readonly width: number;
  readonly height: number;
  readonly className?: string;
}

function VerifiedSparklineSvg({
  points,
  strokeColor,
  width,
  height,
  className,
}: SparklineSvgProps) {
  const geometry = useMemo(() => {
    const padX = 2.5;
    const padY = 2.5;
    const innerW = Math.max(1, width - padX * 2);
    const innerH = Math.max(1, height - padY * 2);

    let minVal = points[0].value;
    let maxVal = points[0].value;
    for (const pt of points) {
      if (pt.value < minVal) minVal = pt.value;
      if (pt.value > maxVal) maxVal = pt.value;
    }

    const span = maxVal - minVal;
    const coords = points.map((pt, idx) => {
      const x = padX + (idx / (points.length - 1)) * innerW;
      const y =
        span > 0
          ? padY + ((maxVal - pt.value) / span) * innerH
          : padY + innerH / 2;
      return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
    });

    const linePath = coords
      .map((c, idx) => `${idx === 0 ? "M" : "L"}${c.x},${c.y}`)
      .join(" ");

    const last = coords[coords.length - 1];
    const first = coords[0];
    const baselineY = Number((height - 1).toFixed(2));
    const areaPath = `${linePath} L${last.x},${baselineY} L${first.x},${baselineY} Z`;

    return { linePath, areaPath, last };
  }, [points, width, height]);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d={geometry.areaPath} fill={strokeColor} fillOpacity="0.09" />
      <path
        d={geometry.linePath}
        stroke={strokeColor}
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={geometry.last.x} cy={geometry.last.y} r="2" fill={strokeColor} />
    </svg>
  );
}

function isValidSnapshot(data: MarketIndexSnapshot | null | undefined): data is MarketIndexSnapshot {
  if (!data || typeof data !== "object") return false;
  return (
    typeof data.symbol === "string" &&
    data.symbol.trim().length > 0 &&
    typeof data.value === "number" &&
    Number.isFinite(data.value) &&
    data.value > 0 &&
    typeof data.change === "number" &&
    Number.isFinite(data.change) &&
    typeof data.changePct === "number" &&
    Number.isFinite(data.changePct) &&
    typeof data.asOfDate === "string" &&
    data.asOfDate.trim().length > 0
  );
}

/**
 * Compact, serene editorial NIFTY 50 header market indicator (§2A).
 *
 * - Renders only verified official index snapshots (never fabricates prices or ticks).
 * - Displays micro-label, crisp date, tabular-nums value, subtle mineral green (#1F6B48) or
 *   brick red (#A23B32) dot + signed % change, verified >=5pt SVG sparkline, and a clean
 *   click-to-expand detail popover with OHLC stats and session timestamp.
 * - Returns null gracefully while loading or when unavailable.
 */
export function NiftyIndicator({
  marketIndex: marketIndexProp,
  monochrome: monochromeProp,
  className,
}: NiftyIndicatorProps = {}) {
  const lattice = useLattice();
  const marketIndex =
    marketIndexProp !== undefined ? marketIndexProp : lattice.marketIndex;
  const monochrome = monochromeProp ?? lattice.monochromeQuotes;

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const popoverId = useId();

  useEffect(() => {
    ensureScopedStyles();
  }, []);

  // Automatically close popover on route transitions (programmatic navigate, hashchange, or Back/Forward)
  useEffect(() => {
    setIsOpen(false);
  }, [lattice.route]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    const handleNavigation = () => {
      setIsOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown, { passive: true });
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("hashchange", handleNavigation);
    window.addEventListener("popstate", handleNavigation);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("hashchange", handleNavigation);
      window.removeEventListener("popstate", handleNavigation);
    };
  }, [isOpen]);

  if (!isValidSnapshot(marketIndex)) {
    return null;
  }

  const directionColor = monochrome
    ? NEUTRAL_INK
    : marketIndex.change > 0
      ? MINERAL_GREEN
      : marketIndex.change < 0
        ? BRICK_RED
        : NEUTRAL_INK;

  const formattedValue = formatIndexNumber(marketIndex.value);
  const formattedPctChange = formatSignedPct(marketIndex.changePct);
  const compactFreshness = formatCompactFreshness(marketIndex);
  const popoverStatus = formatPopoverStatus(marketIndex);
  const fullDate = formatFullDate(marketIndex.asOfDate);
  const stockCloseDate = lattice.quotes?.tradeDate
    ? formatFullDate(lattice.quotes.tradeDate)
    : null;
  const validSparkline = getValidSparklinePoints(marketIndex.sparkline);
  const hasSparkline = validSparkline.length >= 5;

  const sparklineRange = hasSparkline
    ? {
        firstLabel: validSparkline[0].label,
        lastLabel: validSparkline[validSparkline.length - 1].label,
        min: Math.min(...validSparkline.map((pt) => pt.value)),
        max: Math.max(...validSparkline.map((pt) => pt.value)),
      }
    : null;

  const freshnessSummary = stockCloseDate
    ? `Index close: ${fullDate} · Constituent stock prices: ${stockCloseDate}`
    : `Index close: ${fullDate}`;
  const tooltipSummary = `${marketIndex.symbol}: ${formattedValue} (${formattedPctChange}) — ${freshnessSummary}`;

  const ohlcItems = [
    Number.isFinite(marketIndex.previousClose)
      ? { label: "Prev close", value: formatIndexNumber(marketIndex.previousClose) }
      : null,
    typeof marketIndex.open === "number" && Number.isFinite(marketIndex.open)
      ? { label: "Open", value: formatIndexNumber(marketIndex.open) }
      : null,
    typeof marketIndex.high === "number" && Number.isFinite(marketIndex.high)
      ? { label: "High", value: formatIndexNumber(marketIndex.high) }
      : null,
    typeof marketIndex.low === "number" && Number.isFinite(marketIndex.low)
      ? { label: "Low", value: formatIndexNumber(marketIndex.low) }
      : null,
  ].filter((item): item is { label: string; value: string } => item !== null);

  return (
    <div
      ref={containerRef}
      className={className ? `nifty-indicator-root ${className}` : "nifty-indicator-root"}
      data-testid="nifty-indicator"
      data-data-kind={marketIndex.dataKind}
    >
      <button
        type="button"
        className="nifty-indicator nifty-indicator__trigger"
        aria-expanded={isOpen}
        aria-controls={popoverId}
        aria-label={`${marketIndex.symbol} ${formattedValue}, ${formattedPctChange}, ${freshnessSummary}. Toggle market details.`}
        title={tooltipSummary}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="nifty-indicator__stack">
          <span className="nifty-indicator__meta-row">
            <span className="nifty-indicator__symbol">{marketIndex.symbol}</span>
            <span aria-hidden="true" style={{ color: "var(--border-strong, #CFC7B8)" }}>
              ·
            </span>
            <span className="nifty-indicator__freshness">{compactFreshness}</span>
          </span>

          <span className="nifty-indicator__value-row">
            <span className="nifty-indicator__value">{formattedValue}</span>
            <span className="nifty-indicator__delta" style={{ color: directionColor }}>
              <span
                className="nifty-indicator__dot"
                style={{ backgroundColor: directionColor }}
                aria-hidden="true"
              />
              <span>{formattedPctChange}</span>
            </span>
          </span>
        </span>

        {hasSparkline && (
          <VerifiedSparklineSvg
            points={validSparkline}
            strokeColor={directionColor}
            width={46}
            height={20}
            className="nifty-indicator__sparkline"
          />
        )}
      </button>

      {isOpen && (
        <div
          id={popoverId}
          role="region"
          aria-label={`${marketIndex.symbol} market details`}
          className="nifty-indicator__popover"
        >
          <div className="nifty-indicator__popover-head">
            <span className="nifty-indicator__symbol">{marketIndex.symbol}</span>
            <span className="nifty-indicator__status-pill">{popoverStatus}</span>
          </div>

          <div className="nifty-indicator__popover-price">
            <span className="nifty-indicator__popover-value">{formattedValue}</span>
            <span className="nifty-indicator__delta" style={{ color: directionColor }}>
              <span
                className="nifty-indicator__dot"
                style={{ backgroundColor: directionColor }}
                aria-hidden="true"
              />
              <span>{formattedPctChange}</span>
            </span>
          </div>

          {hasSparkline && sparklineRange && (
            <div className="nifty-indicator__popover-chart">
              <VerifiedSparklineSvg
                points={validSparkline}
                strokeColor={directionColor}
                width={280}
                height={44}
                className="nifty-indicator__popover-svg"
              />
              <div className="nifty-indicator__popover-chart-caption">
                <span>
                  {formatSparklineCaption(marketIndex.sparklineCaption, validSparkline.length)}
                </span>
                <span>
                  {sparklineRange.firstLabel} – {sparklineRange.lastLabel}
                </span>
              </div>
            </div>
          )}

          {ohlcItems.length > 0 && (
            <div className="nifty-indicator__ohlc">
              {ohlcItems.map((item) => (
                <div key={item.label} className="nifty-indicator__ohlc-item">
                  <span className="nifty-indicator__ohlc-label">{item.label}</span>
                  <span className="nifty-indicator__ohlc-val">{item.value}</span>
                </div>
              ))}
            </div>
          )}

          <div className="nifty-indicator__provenance">
            <span>
              Index close: <strong>{fullDate}</strong>
              {marketIndex.asOfTime ? ` · ${marketIndex.asOfTime}` : ""}
            </span>
            {stockCloseDate && (
              <span>
                Constituent stock prices: <strong>{stockCloseDate}</strong>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default NiftyIndicator;
