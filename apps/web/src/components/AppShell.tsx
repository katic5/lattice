import React, { useEffect, useRef, useState } from "react";
import { Info } from "lucide-react";
import type { PrimaryTab } from "../data/types";
import { formatShortDate, useLattice } from "../data/store";

interface AppShellProps {
  readonly children: React.ReactNode;
}

interface NavIconProps {
  readonly active: boolean;
  readonly size?: number;
}

/**
 * Exact 3-panel accordion-folded Map icon from wireframe_01_home.png:
 * Filled Deep Prussian panels with crisp paper fold seams when active;
 * clean 1.7px stroke outline when inactive.
 */
function AtlasMapIcon({ active, size = 20 }: NavIconProps) {
  if (active) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M3 6.2 8.4 4.2v13.6L3 19.8V6.2Z" fill="currentColor" />
        <path d="M9.6 4.2 14.4 6.2v13.6L9.6 17.8V4.2Z" fill="currentColor" />
        <path d="M15.6 6.2 21 4.2v13.6l-5.4 2V6.2Z" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.25 6.25 9 4.25l6 2 5.75-2v13.5L15 19.75l-6-2-5.75 2V6.25Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M9 4.25v13.5M15 6.25v13.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

/**
 * Clean thin magnifying glass icon matching wireframe_01_home.png.
 */
function SearchLensIcon({ active, size = 20 }: NavIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle
        cx="10.75"
        cy="10.75"
        r="6.25"
        stroke="currentColor"
        strokeWidth={active ? "2.05" : "1.75"}
      />
      <path
        d="M15.4 15.4 20.25 20.25"
        stroke="currentColor"
        strokeWidth={active ? "2.15" : "1.75"}
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Exact winding S-curve trail path with circular hollow endpoint nodes from wireframe_01_home.png.
 */
function TrailsPathIcon({ active, size = 20 }: NavIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle
        cx="6.25"
        cy="6.5"
        r="2.1"
        stroke="currentColor"
        strokeWidth={active ? "2" : "1.7"}
        fill={active ? "currentColor" : "none"}
      />
      <path
        d="M8.45 6.5H15.8c2.15 0 2.15 5.5 0 5.5H8.2c-2.15 0-2.15 5.5 0 5.5h7.35"
        stroke="currentColor"
        strokeWidth={active ? "2" : "1.7"}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="17.75"
        cy="17.5"
        r="2.1"
        stroke="currentColor"
        strokeWidth={active ? "2" : "1.7"}
        fill={active ? "currentColor" : "none"}
      />
    </svg>
  );
}

const NAV_ITEMS: readonly {
  readonly id: PrimaryTab;
  readonly label: string;
  readonly Icon: React.ComponentType<NavIconProps>;
}[] = [
  { id: "atlas", label: "Atlas", Icon: AtlasMapIcon },
  { id: "search", label: "Search", Icon: SearchLensIcon },
  { id: "trails", label: "Trails", Icon: TrailsPathIcon },
];

export function AppShell({ children }: AppShellProps) {
  const {
    route,
    activeTab,
    savedNotes,
    savedTrails,
    bookmarkedThemeIds,
    quotes,
    navigate,
    openMethodology,
  } = useLattice();

  const [dockYielded, setDockYielded] = useState(false);
  const lastScrollY = useRef(0);

  const isDeepReadingView =
    route.view === "theme" || route.view === "value-chain" || route.view === "company";

  // Calm mobile bottom-dock auto-yield on downward scroll inside deep reading screens
  useEffect(() => {
    if (!isDeepReadingView) {
      setDockYielded(false);
      return;
    }

    const onScroll = () => {
      const currentY = window.scrollY;
      if (currentY < 72) {
        setDockYielded(false);
      } else if (currentY > lastScrollY.current + 14) {
        setDockYielded(true);
      } else if (currentY < lastScrollY.current - 10) {
        setDockYielded(false);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isDeepReadingView]);

  const savedTotalCount = savedNotes.length + savedTrails.length + bookmarkedThemeIds.length;

  const handleSelectTab = (tab: PrimaryTab) => {
    if (tab === "atlas") {
      navigate({ view: "home", archetypeFilter: "ALL" }, { recordTrail: false });
    } else if (tab === "search") {
      navigate({ view: "search" }, { recordTrail: false });
    } else {
      navigate({ view: "trails" }, { recordTrail: false });
    }
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="sr-only">
        Skip to main content
      </a>

      {/* Single Serene 54px Top Bar: Lattice · Atlas  Search  Trails · (i) */}
      <header className="app-header">
        <div className="app-header__inner">
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <button
              type="button"
              className="app-brand"
              onClick={() => navigate({ view: "home", archetypeFilter: "ALL" }, { recordTrail: false })}
              aria-label="Lattice home"
            >
              <svg
                width="21"
                height="21"
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
                style={{ flexShrink: 0 }}
              >
                <rect
                  x="12"
                  y="12"
                  width="40"
                  height="40"
                  stroke="#0A3956"
                  strokeWidth="3.6"
                  strokeLinejoin="round"
                />
                <line
                  x1="12"
                  y1="52"
                  x2="52"
                  y2="12"
                  stroke="#0A3956"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
                <circle cx="12" cy="12" r="6.4" fill="#0A3956" />
                <circle cx="12" cy="52" r="6.4" fill="#0A3956" />
                <circle cx="52" cy="52" r="6.4" fill="#0A3956" />
                <circle cx="52" cy="12" r="6.4" fill="#A77C2D" />
              </svg>
              <span className="app-brand__wordmark">Lattice</span>
            </button>

            <nav className="desktop-nav" aria-label="Primary navigation">
              {NAV_ITEMS.map(({ id, label, Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    className="desktop-nav__btn"
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => handleSelectTab(id)}
                  >
                    <Icon active={isActive} size={16} />
                    <span>{label}</span>
                    {id === "trails" && savedTotalCount > 0 && (
                      <span
                        className="tabular-nums"
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--ink-muted)",
                        }}
                      >
                        ({savedTotalCount})
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="app-header__controls">
            <button
              type="button"
              className="icon-action-btn"
              onClick={openMethodology}
              title="About Lattice, sources, and disclosures"
              aria-label="About Lattice and sources"
            >
              <Info size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Width Editorial Workspace (Zero Permanent Sidebar) */}
      <div className="app-workspace">
        <main id="main-content" className="app-main" tabIndex={-1}>
          {children}

          <footer className="app-footer">
            <span>
              Public BSE/NSE filings · Delayed end-of-day prices
              {quotes?.tradeDate ? ` (${formatShortDate(quotes.tradeDate)})` : ""} · Educational
              research only, not investment advice.
            </span>
            <button
              type="button"
              className="text-link-btn text-link-btn--compact"
              onClick={openMethodology}
            >
              About &amp; sources
            </button>
          </footer>
        </main>
      </div>

      {/* Mobile Frosted Paper Capsule Dock (< 720px) — Exact wireframe_01_home.png active dot */}
      <div className={`mobile-dock-wrap ${dockYielded ? "is-yielded" : ""}`}>
        <nav className="mobile-dock" aria-label="Primary mobile navigation">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                className="mobile-dock__item"
                aria-current={isActive ? "page" : undefined}
                onClick={() => handleSelectTab(id)}
              >
                <Icon active={isActive} size={20} />
                <span className="tabular-nums">
                  {id === "trails" && savedTotalCount > 0 ? `${label} (${savedTotalCount})` : label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
