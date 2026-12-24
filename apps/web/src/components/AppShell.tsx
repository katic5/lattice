import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Compass,
  EyeOff,
  Info,
  Route,
  Search,
} from "lucide-react";
import { CAP_TIER_LABELS, type CapTier, type PrimaryTab } from "../data/types";
import { formatShortDate, useLattice } from "../data/store";

interface AppShellProps {
  readonly children: React.ReactNode;
}

const CAP_TIERS: readonly CapTier[] = ["ALL", "LARGE", "MID", "SMALL"];

const NAV_ITEMS: readonly {
  readonly id: PrimaryTab;
  readonly label: string;
  readonly icon: typeof Compass;
}[] = [
  { id: "atlas", label: "Atlas", icon: Compass },
  { id: "search", label: "Search", icon: Search },
  { id: "trails", label: "Trails", icon: Bookmark },
];

export function AppShell({ children }: AppShellProps) {
  const {
    route,
    activeTab,
    capTier,
    setCapTier,
    monochromeQuotes,
    toggleMonochromeQuotes,
    trail,
    savedNotes,
    savedTrails,
    bookmarkedThemeIds,
    quotes,
    navigate,
    rewindTrailTo,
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

      {/* Top Editorial Masthead */}
      <header className="app-header">
        <div className="app-header__inner">
          <button
            type="button"
            className="app-brand"
            onClick={() => navigate({ view: "home", archetypeFilter: "ALL" }, { recordTrail: false })}
            aria-label="Lattice home — India NSE 500 Thematic Atlas"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 64 64"
              aria-hidden="true"
              style={{ flexShrink: 0 }}
            >
              <g stroke="#1E4466" strokeWidth="3.2" strokeLinecap="round">
                <line x1="14" y1="20" x2="50" y2="20" />
                <line x1="14" y1="44" x2="50" y2="44" />
                <line x1="20" y1="12" x2="20" y2="52" />
                <line x1="44" y1="12" x2="44" y2="52" />
                <line x1="20" y1="44" x2="44" y2="20" strokeOpacity="0.4" />
              </g>
              <circle cx="20" cy="20" r="4.5" fill="#1E4466" />
              <circle cx="44" cy="20" r="4.5" fill="#2B624C" />
              <circle cx="20" cy="44" r="4.5" fill="#8A5412" />
              <circle cx="44" cy="44" r="4.5" fill="#1E4466" />
            </svg>
            <span className="app-brand__wordmark">Lattice</span>
            <span className="universe-pill">NSE 500</span>
          </button>

          {/* Desktop Quiet Navigation (visible >= 1080px) */}
          <nav className="desktop-nav" aria-label="Primary navigation">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className="desktop-nav__btn"
                aria-current={activeTab === id ? "page" : undefined}
                onClick={() => handleSelectTab(id)}
              >
                <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
                <span>{label}</span>
                {id === "trails" && savedTotalCount > 0 && (
                  <span
                    className="tabular-nums"
                    style={{
                      fontSize: "0.7rem",
                      padding: "0 6px",
                      borderRadius: "var(--radius-pill)",
                      backgroundColor:
                        activeTab === "trails" ? "var(--accent-wash)" : "var(--surface-hover)",
                      color: activeTab === "trails" ? "var(--accent-primary)" : "var(--ink-muted)",
                    }}
                  >
                    {savedTotalCount}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Right Controls: Cap Tier (tablet/desktop) + Quiet Prices + Methodology */}
          <div className="app-header__controls">
            <div
              className="segmented-control header-cap-desktop"
              role="group"
              aria-label="NSE 500 cap-tier filter"
            >
              {CAP_TIERS.map((tier) => (
                <button
                  key={tier}
                  type="button"
                  className="segmented-control__btn"
                  aria-pressed={capTier === tier}
                  onClick={() => setCapTier(tier)}
                >
                  {CAP_TIER_LABELS[tier]}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="icon-action-btn"
              aria-pressed={monochromeQuotes}
              onClick={toggleMonochromeQuotes}
              title={
                monochromeQuotes
                  ? "Quiet Prices active (monochrome quotes). Tap to restore muted sage/terracotta moves."
                  : "Enable Quiet Prices mode (make daily price moves completely monochrome stone gray)"
              }
              aria-label="Toggle Quiet Prices monochrome mode"
            >
              <EyeOff size={15} strokeWidth={1.8} aria-hidden="true" />
              <span className="quiet-toggle-label">
                {monochromeQuotes ? "Quiet On" : "Quiet"}
              </span>
            </button>

            <button
              type="button"
              className="icon-action-btn"
              onClick={openMethodology}
              title="3-Axis Classification Methodology, Data Source & Non-Advisory Disclosures"
              aria-label="Open methodology and disclosures"
            >
              <Info size={15} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Editorial Workspace (Single Column on Mobile, Reading Desk + Context Rail on Desktop) */}
      <div className="app-workspace">
        <main id="main-content" className="app-main" tabIndex={-1}>
          {/* Airy mobile-only cap-tier strip (zero header crowding on 360px-390px viewports) */}
          {(route.view === "home" || route.view === "theme" || route.view === "search") && (
            <div className="mobile-cap-bar">
              <span className="eyebrow">Cap-tier slice</span>
              <div className="segmented-control" role="group" aria-label="NSE 500 cap-tier filter">
                {CAP_TIERS.map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    className="segmented-control__btn"
                    aria-pressed={capTier === tier}
                    onClick={() => setCapTier(tier)}
                  >
                    {CAP_TIER_LABELS[tier]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {children}

          {/* Calm Editorial Footer */}
          <footer className="app-footer">
            <p style={{ margin: 0 }}>
              {quotes?.attributionText ??
                "EOD closing prices via replaceable NSE Bhavcopy feed (personal non-commercial use; prices secondary)."}{" "}
              {quotes?.tradeDate ? `Latest EOD: ${formatShortDate(quotes.tradeDate)}.` : ""}{" "}
              Informational &amp; educational research atlas only — not SEBI-registered investment advice.
            </p>
            <div className="app-footer__links">
              <button type="button" className="text-link-btn" onClick={openMethodology}>
                <Info size={13} strokeWidth={1.9} aria-hidden="true" />
                <span>3-Axis Methodology &amp; Disclosures</span>
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                className="text-link-btn"
                onClick={toggleMonochromeQuotes}
              >
                <EyeOff size={13} strokeWidth={1.9} aria-hidden="true" />
                <span>
                  {monochromeQuotes ? "Restore muted price deltas" : "Switch to Quiet monochrome prices"}
                </span>
              </button>
            </div>
          </footer>
        </main>

        {/* Desktop Sticky Editorial Desk Rail (>= 1080px) */}
        <aside className="desk-rail" aria-label="Reading desk context">
          {/* 1. Live Exploration Trail */}
          <section className="rail-card" aria-labelledby="rail-trail-heading">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Route size={14} strokeWidth={1.9} color="var(--accent-primary)" aria-hidden="true" />
                <h2 id="rail-trail-heading" className="eyebrow eyebrow--accent">
                  Your Exploration Trail
                </h2>
              </div>
              {trail.length > 0 && (
                <span className="tabular-nums" style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>
                  {trail.length} {trail.length === 1 ? "stop" : "stops"}
                </span>
              )}
            </div>

            {trail.length > 0 ? (
              <>
                <ol className="rail-trail-list">
                  {trail.slice(-5).map((step, idx, arr) => {
                    const isLatest = idx === arr.length - 1;
                    return (
                      <li
                        key={step.themeId}
                        className={`rail-trail-item ${isLatest ? "rail-trail-item--active" : ""}`}
                      >
                        <button
                          type="button"
                          className="rail-trail-btn"
                          onClick={() => rewindTrailTo(step.themeId)}
                        >
                          {step.themeName}
                        </button>
                      </li>
                    );
                  })}
                </ol>
                <div
                  style={{
                    marginTop: 12,
                    paddingTop: 10,
                    borderTop: "1px solid var(--border-subtle)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <button
                    type="button"
                    className="text-link-btn"
                    style={{ fontSize: "0.8rem" }}
                    onClick={() =>
                      navigate(
                        { view: "value-chain", themeId: trail[trail.length - 1].themeId },
                        { recordTrail: false }
                      )
                    }
                  >
                    <span>Follow value chain</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="text-link-btn"
                    style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}
                    onClick={() => navigate({ view: "trails" }, { recordTrail: false })}
                  >
                    Notebook
                  </button>
                </div>
              </>
            ) : (
              <p className="editorial-prose" style={{ marginTop: 10, fontSize: "0.82rem" }}>
                Open any theme folio or follow a physical supply-chain bridge. Each stop builds a reversible research trail here.
              </p>
            )}
          </section>

          {/* 2. Reading Desk Preferences & EOD Provenance */}
          <section className="rail-card rail-card--inset" aria-labelledby="rail-prefs-heading">
            <h2 id="rail-prefs-heading" className="eyebrow" style={{ marginBottom: 10 }}>
              Reading Desk
            </h2>

            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div>
                <div style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--ink-primary)" }}>
                  Quiet Prices
                </div>
                <p style={{ margin: "2px 0 0", fontSize: "0.78rem", lineHeight: 1.45, color: "var(--ink-muted)" }}>
                  Render daily moves in calm stone gray so business disclosures hold full focus.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={monochromeQuotes}
                aria-label="Toggle Quiet Prices monochrome mode"
                onClick={toggleMonochromeQuotes}
                style={{
                  position: "relative",
                  width: 42,
                  height: 24,
                  flexShrink: 0,
                  marginTop: 2,
                  borderRadius: "var(--radius-pill)",
                  backgroundColor: monochromeQuotes ? "var(--accent-primary)" : "var(--border-strong)",
                  transition: "background-color 160ms ease",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    top: 3,
                    left: monochromeQuotes ? 21 : 3,
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    backgroundColor: "var(--surface-card)",
                    boxShadow: "0 1px 2px rgba(28,31,36,0.18)",
                    transition: "left 160ms ease",
                  }}
                />
              </button>
            </div>

            <div
              style={{
                marginTop: 12,
                paddingTop: 12,
                borderTop: "1px solid var(--border-subtle)",
                display: "flex",
                flexDirection: "column",
                gap: 6,
                fontSize: "0.77rem",
                color: "var(--ink-muted)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <span>Quote cadence</span>
                <span className="tabular-nums" style={{ color: "var(--ink-secondary)", fontWeight: 500 }}>
                  {quotes?.tradeDate ? `EOD · ${formatShortDate(quotes.tradeDate)}` : "EOD Secondary"}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <span>Classification</span>
                <span style={{ color: "var(--ink-secondary)", fontWeight: 500 }}>3 Separate Axes</span>
              </div>
              <button
                type="button"
                className="text-link-btn"
                style={{ fontSize: "0.79rem", marginTop: 4 }}
                onClick={openMethodology}
              >
                <BookOpen size={13} strokeWidth={1.8} aria-hidden="true" />
                <span>Read methodology &amp; disclosures</span>
              </button>
            </div>
          </section>

          {/* 3. Saved Reading Notes Snapshot */}
          {savedNotes.length > 0 && (
            <section className="rail-card" aria-labelledby="rail-notes-heading">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <h2 id="rail-notes-heading" className="eyebrow">
                  Saved Notes ({savedNotes.length})
                </h2>
                <button
                  type="button"
                  className="text-link-btn"
                  style={{ fontSize: "0.78rem", minHeight: 24 }}
                  onClick={() => navigate({ view: "trails" }, { recordTrail: false })}
                >
                  View all →
                </button>
              </div>
              <ul
                style={{
                  listStyle: "none",
                  margin: "10px 0 0",
                  padding: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                {savedNotes.slice(0, 2).map((note) => (
                  <li
                    key={note.id}
                    style={{
                      padding: "8px 10px",
                      borderRadius: "var(--radius-sm)",
                      backgroundColor: "var(--surface-inset)",
                      border: "1px solid var(--border-subtle)",
                    }}
                  >
                    <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--ink-primary)" }}>
                      {note.companyName || note.themeName}
                    </div>
                    <div style={{ fontSize: "0.74rem", color: "var(--ink-muted)", marginTop: 2 }}>
                      {note.discoveryPath.slice(-2).join(" → ")}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>

      {/* Mobile Frosted Bottom Capsule Dock (< 1080px) */}
      <div className={`mobile-dock-wrap ${dockYielded ? "is-yielded" : ""}`}>
        <nav className="mobile-dock" aria-label="Primary mobile navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className="mobile-dock__item"
              aria-current={activeTab === id ? "page" : undefined}
              onClick={() => handleSelectTab(id)}
            >
              <Icon size={19} strokeWidth={activeTab === id ? 2 : 1.75} aria-hidden="true" />
              <span>{label}</span>
              {id === "trails" && savedTotalCount > 0 && (
                <span className="dock-count-dot tabular-nums" aria-label={`${savedTotalCount} saved items`}>
                  {savedTotalCount > 9 ? "9+" : savedTotalCount}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
