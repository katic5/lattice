import { useState } from "react";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  Compass,
  GitBranch,
  NotebookPen,
  Route,
  Search,
  Trash2,
} from "lucide-react";
import type { TrailsViewProps } from "../data/types";
import {
  formatDayDelta,
  formatInrPrice,
  formatShortDate,
  getCompanyMonogram,
  useLattice,
} from "../data/store";
import { BreadcrumbTrail } from "../components/BreadcrumbTrail";

export function TrailsView(_props: TrailsViewProps) {
  const {
    atlas,
    trail,
    savedTrails,
    savedNotes,
    bookmarkedThemeIds,
    getTheme,
    getArchetype,
    getQuote,
    navigate,
    rewindTrailTo,
    clearTrail,
    saveCurrentTrail,
    deleteSavedTrail,
    toggleBookmarkTheme,
    updateNoteText,
    deleteNote,
  } = useLattice();

  const [customTrailTitle, setCustomTrailTitle] = useState("");
  const [showSaveTitleInput, setShowSaveTitleInput] = useState(false);
  const [justSavedTrail, setJustSavedTrail] = useState(false);

  const bookmarkedThemes = bookmarkedThemeIds
    .map((id) => getTheme(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const isNotebookEmpty =
    trail.length === 0 &&
    savedTrails.length === 0 &&
    savedNotes.length === 0 &&
    bookmarkedThemes.length === 0;

  const firstLaunchThemeId =
    atlas?.themes.find((t) => t.themeId === "thm_robotics")?.themeId ??
    atlas?.themes[0]?.themeId ??
    "thm_robotics";

  const handleSaveActiveTrail = () => {
    const saved = saveCurrentTrail(customTrailTitle || undefined);
    if (saved) {
      setCustomTrailTitle("");
      setShowSaveTitleInput(false);
      setJustSavedTrail(true);
      window.setTimeout(() => setJustSavedTrail(false), 2400);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {/* Editorial Header */}
      <header style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <p className="eyebrow eyebrow--accent">Personal Research Notebook</p>
        <h1 className="editorial-h1">Trails &amp; Reading Notes</h1>
        <p className="editorial-prose" style={{ fontSize: "0.87rem" }}>
          Saved privately in your browser. Return to multi-hop value-chain paths, bookmarked
          folios, and contextual notes stamped with where you discovered each business.
        </p>

        {!isNotebookEmpty && (
          <div
            className="tabular-nums"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              marginTop: 4,
              fontSize: "0.76rem",
              color: "var(--ink-muted)",
            }}
          >
            <span className="universe-pill">
              {savedTrails.length} saved {savedTrails.length === 1 ? "trail" : "trails"}
            </span>
            <span className="universe-pill">
              {savedNotes.length} reading {savedNotes.length === 1 ? "note" : "notes"}
            </span>
            <span className="universe-pill">
              {bookmarkedThemes.length} bookmarked {bookmarkedThemes.length === 1 ? "folio" : "folios"}
            </span>
          </div>
        )}
      </header>

      {/* CALM EMPTY STATE — Guides First-Time Reader Into Value-Chain Exploration */}
      {isNotebookEmpty ? (
        <section
          className="folio-card"
          style={{
            padding: "30px 22px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 14,
          }}
        >
          <span
            style={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              backgroundColor: "var(--accent-wash)",
              border: "1px solid var(--accent-border)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--accent-primary)",
            }}
          >
            <Compass size={22} strokeWidth={1.75} aria-hidden="true" />
          </span>

          <div style={{ maxWidth: "44ch" }}>
            <h2 className="editorial-h2">Your research notebook is open and quiet</h2>
            <p className="editorial-prose" style={{ marginTop: 8 }}>
              Every supply-chain hop you trace across Lattice builds a reversible exploration trail.
              Whenever a business or primary filing surprises you, tap <strong>Save Note</strong>{" "}
              to capture it here with its exact discovery context.
            </p>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 10,
              marginTop: 4,
            }}
          >
            <button
              type="button"
              className="btn-primary"
              onClick={() =>
                navigate({ view: "value-chain", themeId: firstLaunchThemeId }, { recordTrail: true })
              }
            >
              <GitBranch size={15} strokeWidth={1.9} aria-hidden="true" />
              <span>Follow Your First Thread</span>
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={() =>
                navigate({ view: "home", archetypeFilter: "ALL" }, { recordTrail: false })
              }
            >
              <BookOpen size={15} strokeWidth={1.8} aria-hidden="true" />
              <span>Browse Economy Atlas</span>
            </button>

            <button
              type="button"
              className="btn-ghost"
              onClick={() => navigate({ view: "search" }, { recordTrail: false })}
            >
              <Search size={14} strokeWidth={1.8} aria-hidden="true" />
              <span>Ask Search a Question</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* 1. ACTIVE SESSION EXPLORATION TRAIL */}
          {trail.length > 0 && (
            <section
              aria-labelledby="active-trail-heading"
              className="folio-card"
              style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <Route size={14} strokeWidth={2} color="var(--accent-primary)" aria-hidden="true" />
                  <h2 id="active-trail-heading" className="eyebrow eyebrow--accent">
                    Current Exploration Trail
                  </h2>
                  <span
                    className="tabular-nums"
                    style={{ fontSize: "0.72rem", color: "var(--ink-tertiary)", whiteSpace: "nowrap" }}
                  >
                    · {trail.length} {trail.length === 1 ? "stop" : "stops"}
                  </span>
                </div>
                <button
                  type="button"
                  className="text-link-btn"
                  style={{ fontSize: "0.76rem", color: "var(--ink-muted)", minHeight: 26 }}
                  onClick={clearTrail}
                >
                  Clear active trail
                </button>
              </div>

              <BreadcrumbTrail
                steps={trail}
                activeThemeId={trail[trail.length - 1]?.themeId}
                onSelectStep={(tid) => rewindTrailTo(tid)}
                embedded
              />

              {showSaveTitleInput && (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <label htmlFor="trail-title-input" className="sr-only">
                    Optional title for this discovery trail
                  </label>
                  <input
                    id="trail-title-input"
                    type="text"
                    value={customTrailTitle}
                    onChange={(e) => setCustomTrailTitle(e.target.value)}
                    placeholder="Optional trail title (e.g. Actuators to AI Data-Centre Power)"
                    style={{
                      flex: "1 1 200px",
                      minHeight: 38,
                      padding: "6px 12px",
                      borderRadius: "var(--radius-sm)",
                      border: "1px solid var(--border-strong)",
                      backgroundColor: "var(--surface-modal)",
                      fontSize: "0.84rem",
                      color: "var(--ink-primary)",
                    }}
                  />
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ minHeight: 38, padding: "0 14px", fontSize: "0.82rem" }}
                    onClick={handleSaveActiveTrail}
                  >
                    Save
                  </button>
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  className="btn-primary"
                  style={{ minHeight: 38, padding: "0 15px", fontSize: "0.82rem" }}
                  onClick={() =>
                    navigate(
                      { view: "value-chain", themeId: trail[trail.length - 1].themeId },
                      { recordTrail: false }
                    )
                  }
                >
                  <GitBranch size={14} strokeWidth={1.9} aria-hidden="true" />
                  <span>Resume in Value Chain</span>
                </button>

                <button
                  type="button"
                  className="btn-secondary"
                  style={{ minHeight: 38, padding: "0 13px", fontSize: "0.81rem" }}
                  onClick={() =>
                    showSaveTitleInput ? handleSaveActiveTrail() : setShowSaveTitleInput(true)
                  }
                >
                  {justSavedTrail ? (
                    <Check size={14} strokeWidth={2.2} aria-hidden="true" />
                  ) : (
                    <Bookmark size={14} strokeWidth={1.9} aria-hidden="true" />
                  )}
                  <span>{justSavedTrail ? "Saved Trail" : "Save Trail"}</span>
                </button>
              </div>
            </section>
          )}

          {/* 2. SAVED DISCOVERY TRAILS */}
          {savedTrails.length > 0 && (
            <section
              aria-labelledby="saved-trails-heading"
              style={{ display: "flex", flexDirection: "column", gap: 10 }}
            >
              <h2 id="saved-trails-heading" className="eyebrow">
                Saved Discovery Trails ({savedTrails.length})
              </h2>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {savedTrails.map((item) => {
                  const lastStop = item.steps[item.steps.length - 1];
                  return (
                    <article
                      key={item.id}
                      className="folio-card"
                      style={{
                        padding: "14px 16px",
                        display: "flex",
                        flexDirection: "column",
                        gap: 10,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          justifyContent: "space-between",
                          gap: 10,
                        }}
                      >
                        <div>
                          <h3 className="editorial-h3" style={{ fontWeight: 600 }}>
                            {item.title}
                          </h3>
                          <p
                            style={{
                              margin: "2px 0 0",
                              fontSize: "0.74rem",
                              color: "var(--ink-muted)",
                            }}
                          >
                            Saved {formatShortDate(item.savedAtIso)} · {item.steps.length}{" "}
                            {item.steps.length === 1 ? "stop" : "stops"}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => deleteSavedTrail(item.id)}
                          aria-label={`Delete saved trail ${item.title}`}
                          className="btn-ghost"
                          style={{ minHeight: 34, padding: "0 8px", color: "var(--ink-muted)" }}
                        >
                          <Trash2 size={15} strokeWidth={1.8} aria-hidden="true" />
                        </button>
                      </div>

                      {/* Clickable Hop Pills */}
                      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
                        {item.steps.map((step, sIdx) => {
                          const resolved = getTheme(step.themeId);
                          return (
                            <span
                              key={`${item.id}-${step.themeId}-${sIdx}`}
                              style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
                            >
                              {sIdx > 0 && (
                                <ArrowRight
                                  size={12}
                                  color="var(--ink-tertiary)"
                                  aria-hidden="true"
                                />
                              )}
                              <button
                                type="button"
                                className={
                                  resolved
                                    ? `pastel-pill pastel-${resolved.pastelFamilyId}`
                                    : "universe-pill"
                                }
                                onClick={() =>
                                  navigate(
                                    { view: "theme", themeId: step.themeId },
                                    { recordTrail: true }
                                  )
                                }
                                style={{ minHeight: 28, fontSize: "0.74rem" }}
                              >
                                {step.themeName.split("&")[0].trim()}
                              </button>
                            </span>
                          );
                        })}
                      </div>

                      {lastStop && (
                        <div
                          style={{
                            paddingTop: 8,
                            borderTop: "1px solid var(--border-subtle)",
                            display: "flex",
                            justifyContent: "flex-end",
                          }}
                        >
                          <button
                            type="button"
                            className="text-link-btn"
                            style={{ fontSize: "0.8rem", minHeight: 28 }}
                            onClick={() =>
                              navigate(
                                { view: "value-chain", themeId: lastStop.themeId },
                                { recordTrail: true }
                              )
                            }
                          >
                            <span>Resume Trail from {lastStop.themeName.split("&")[0].trim()}</span>
                            <ArrowRight size={13} aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* 3. SAVED READING NOTES (With Contextual Return + Editable Reflection Box) */}
          {savedNotes.length > 0 && (
            <section
              aria-labelledby="saved-notes-heading"
              style={{ display: "flex", flexDirection: "column", gap: 10 }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <NotebookPen size={14} strokeWidth={1.9} color="var(--accent-primary)" aria-hidden="true" />
                <h2 id="saved-notes-heading" className="eyebrow eyebrow--accent">
                  Saved Company &amp; Filing Notes ({savedNotes.length})
                </h2>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {savedNotes.map((note) => {
                  const quote = note.nseSymbol ? getQuote(note.nseSymbol) : null;
                  const deltaClass =
                    quote?.dayChangePct == null
                      ? "quote-delta--flat"
                      : quote.dayChangePct > 0
                        ? "quote-delta--positive"
                        : quote.dayChangePct < 0
                          ? "quote-delta--negative"
                          : "quote-delta--flat";

                  const themeObj = note.themeId ? getTheme(note.themeId) : undefined;

                  return (
                    <article
                      key={note.id}
                      className="folio-card"
                      style={{
                        padding: "15px 16px",
                        display: "flex",
                        flexDirection: "column",
                        gap: 11,
                      }}
                    >
                      {/* Provenance Stamp + Top-Right Delete Action */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          justifyContent: "space-between",
                          gap: 8,
                        }}
                      >
                        <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                          <span
                            style={{
                              fontSize: "0.73rem",
                              color: "var(--accent-primary)",
                              fontWeight: 500,
                              lineHeight: 1.35,
                            }}
                          >
                            Found via {note.discoveryPath.slice(-3).join(" → ")}
                          </span>
                          <span style={{ fontSize: "0.71rem", color: "var(--ink-tertiary)" }}>
                            Saved {formatShortDate(note.savedAtIso)}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="btn-ghost"
                          onClick={() => deleteNote(note.id)}
                          aria-label={`Remove saved note for ${note.companyName || note.themeName}`}
                          style={{
                            minHeight: 32,
                            minWidth: 32,
                            padding: "0 6px",
                            color: "var(--ink-muted)",
                            flexShrink: 0,
                          }}
                        >
                          <Trash2 size={14} strokeWidth={1.8} aria-hidden="true" />
                        </button>
                      </div>

                      {/* Entity Row + Secondary Quote */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 10,
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
                          {note.nseSymbol && (
                            <span className="monogram-badge">
                              {getCompanyMonogram(
                                note.companyName || note.nseSymbol,
                                note.nseSymbol
                              )}
                            </span>
                          )}
                          <div style={{ minWidth: 0 }}>
                            <h3 className="editorial-h3" style={{ fontWeight: 600, fontSize: "1.06rem" }}>
                              {note.companyName || note.themeName || "Saved Entry"}
                            </h3>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                                flexWrap: "wrap",
                                marginTop: 2,
                              }}
                            >
                              {note.nseSymbol && (
                                <span style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>
                                  {note.nseSymbol} · NSE
                                </span>
                              )}
                              {themeObj && (
                                <span
                                  className={`pastel-pill pastel-${themeObj.pastelFamilyId}`}
                                  style={{ fontSize: "0.69rem", padding: "1px 8px" }}
                                >
                                  {themeObj.name.split("&")[0].trim()}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {quote && (
                          <div className="quote-meta">
                            <span className="quote-price">{formatInrPrice(quote.closeInr)}</span>
                            <span className={`quote-delta ${deltaClass}`}>
                              {formatDayDelta(quote.dayChangePct)}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Personal Reflection Textarea (Persists Automatically to localStorage) */}
                      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                        <label
                          htmlFor={`note-text-${note.id}`}
                          className="eyebrow"
                          style={{ fontSize: "0.67rem", color: "var(--ink-muted)" }}
                        >
                          Personal reflection
                        </label>
                        <textarea
                          id={`note-text-${note.id}`}
                          rows={3}
                          value={note.noteText}
                          onChange={(e) => updateNoteText(note.id, e.target.value)}
                          placeholder="Jot down your own question, filing takeaway, or value-chain observation…"
                          style={{
                            width: "100%",
                            resize: "vertical",
                            minHeight: 84,
                            padding: "9px 11px",
                            borderRadius: "var(--radius-sm)",
                            border: "1px solid var(--border-subtle)",
                            backgroundColor: "var(--surface-inset)",
                            fontSize: "0.84rem",
                            lineHeight: 1.5,
                            color: "var(--ink-primary)",
                          }}
                        />
                      </div>

                      {/* 1-Tap Return to Contextual Citation Drawer or Business Map */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 12,
                          flexWrap: "wrap",
                          paddingTop: 6,
                          borderTop: "1px solid var(--border-subtle)",
                        }}
                      >
                        {note.themeId && note.nseSymbol && (
                          <button
                            type="button"
                            className="text-link-btn"
                            style={{ fontSize: "0.8rem", minHeight: 28 }}
                            onClick={() =>
                              navigate(
                                {
                                  view: "theme",
                                  themeId: note.themeId!,
                                  expandSymbol: note.nseSymbol,
                                },
                                { recordTrail: true, viaSymbol: note.nseSymbol }
                              )
                            }
                          >
                            <span>
                              Open in {note.themeName?.split(/\s*[,&–—:]\s*/)[0].trim() ?? "Theme"}
                            </span>
                            <ArrowRight size={13} aria-hidden="true" />
                          </button>
                        )}

                        {note.nseSymbol && (
                          <button
                            type="button"
                            className="text-link-btn"
                            style={{
                              fontSize: "0.79rem",
                              color: note.themeId ? "var(--ink-secondary)" : "var(--accent-primary)",
                              minHeight: 28,
                            }}
                            onClick={() =>
                              navigate(
                                {
                                  view: "company",
                                  symbol: note.nseSymbol!,
                                  fromThemeId: note.themeId,
                                },
                                { recordTrail: false }
                              )
                            }
                          >
                            <span>Full Business Map</span>
                            <ArrowRight size={13} aria-hidden="true" />
                          </button>
                        )}

                        {!note.nseSymbol && note.themeId && (
                          <button
                            type="button"
                            className="text-link-btn"
                            style={{ fontSize: "0.8rem", minHeight: 28 }}
                            onClick={() =>
                              navigate({ view: "theme", themeId: note.themeId! }, { recordTrail: true })
                            }
                          >
                            <span>Open Theme Folio</span>
                            <ArrowRight size={13} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* 4. BOOKMARKED THEME FOLIOS */}
          {bookmarkedThemes.length > 0 && (
            <section
              aria-labelledby="bookmarked-themes-heading"
              style={{ display: "flex", flexDirection: "column", gap: 10 }}
            >
              <h2 id="bookmarked-themes-heading" className="eyebrow">
                Bookmarked Theme Folios ({bookmarkedThemes.length})
              </h2>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
                  gap: 10,
                }}
              >
                {bookmarkedThemes.map((theme) => {
                  const arch = getArchetype(theme.archetypeId);
                  return (
                    <article
                      key={theme.themeId}
                      className="folio-card"
                      style={{
                        padding: "14px 15px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 10,
                      }}
                    >
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 8,
                          }}
                        >
                          <span
                            className={`pastel-pill pastel-${theme.pastelFamilyId}`}
                            style={{ fontSize: "0.7rem", padding: "2px 8px" }}
                          >
                            {arch?.name ?? "Theme"}
                          </span>
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => toggleBookmarkTheme(theme.themeId)}
                            aria-label={`Remove ${theme.name} bookmark`}
                            style={{ minHeight: 28, padding: "0 6px", color: "var(--ink-muted)" }}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        </div>

                        <h3 className="editorial-h3" style={{ fontWeight: 600 }}>
                          {theme.name}
                        </h3>

                        <p
                          style={{
                            margin: 0,
                            fontSize: "0.79rem",
                            color: "var(--ink-secondary)",
                            lineHeight: 1.45,
                          }}
                        >
                          {theme.oneLineThesis}
                        </p>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          paddingTop: 8,
                          borderTop: "1px solid var(--border-subtle)",
                        }}
                      >
                        <span
                          className="tabular-nums"
                          style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}
                        >
                          {theme.activeMembers.length} active
                        </span>
                        <button
                          type="button"
                          className="text-link-btn"
                          style={{ fontSize: "0.79rem", minHeight: 26 }}
                          onClick={() =>
                            navigate({ view: "theme", themeId: theme.themeId }, { recordTrail: true })
                          }
                        >
                          <span>Open Folio</span>
                          <ArrowRight size={13} aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
