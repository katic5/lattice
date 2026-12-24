import { useState } from "react";
import { ArrowRight, Bookmark, Check, Trash2 } from "lucide-react";
import type { TrailsViewProps } from "../data/types";
import {
  formatDayDelta,
  formatInrPrice,
  formatShortDate,
  useLattice,
} from "../data/store";
import { BreadcrumbTrail } from "../components/BreadcrumbTrail";

function shortThemeTitle(name: string): string {
  const first = name.split(/\s*[,&–—:]\s*/)[0]?.trim() || name;
  return first.length <= 26 ? first : `${first.slice(0, 24).trimEnd()}…`;
}

export function TrailsView(_props: TrailsViewProps) {
  const {
    atlas,
    trail,
    savedTrails,
    savedNotes,
    bookmarkedThemeIds,
    getTheme,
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

  const [customTitle, setCustomTitle] = useState("");
  const [showTitleInput, setShowTitleInput] = useState(false);
  const [justSavedTrail, setJustSavedTrail] = useState(false);

  const bookmarkedThemes = bookmarkedThemeIds
    .map((id) => getTheme(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const isEmpty =
    trail.length === 0 &&
    savedTrails.length === 0 &&
    savedNotes.length === 0 &&
    bookmarkedThemes.length === 0;

  const firstLaunchThemeId =
    atlas?.themes.find((t) => t.themeId === "thm_robotics")?.themeId ??
    atlas?.themes[0]?.themeId ??
    "thm_robotics";

  const handleSaveTrail = () => {
    const saved = saveCurrentTrail(customTitle || undefined);
    if (saved) {
      setCustomTitle("");
      setShowTitleInput(false);
      setJustSavedTrail(true);
      window.setTimeout(() => setJustSavedTrail(false), 2400);
    }
  };

  return (
    <div className="reading-column" style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <h1 className="editorial-h1">Trails &amp; Notes</h1>

      {isEmpty ? (
        <section
          className="folio-card"
          style={{
            padding: "28px 22px",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 14,
          }}
        >
          <div>
            <h2 className="editorial-h2">No saved notes or trails yet</h2>
            <p className="editorial-prose" style={{ marginTop: 6, maxWidth: "48ch" }}>
              Every theme you open builds a reversible trail here. Save any company note to record
              your own reflection alongside the theme where you found it.
            </p>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() =>
                navigate({ view: "home", archetypeFilter: "ALL" }, { recordTrail: false })
              }
            >
              <span>Browse themes</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() =>
                navigate({ view: "value-chain", themeId: firstLaunchThemeId }, { recordTrail: true })
              }
            >
              <span>Trace Robotics value chain</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* 1. Active Session Trail (Single Flat Section — Zero Nested Boxes) */}
          {trail.length > 0 && (
            <section
              aria-labelledby="current-trail-heading"
              className="folio-card"
              style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 12 }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <h2 id="current-trail-heading" className="eyebrow">
                  Current trail · {trail.length} {trail.length === 1 ? "stop" : "stops"}
                </h2>
                <button
                  type="button"
                  className="text-link-btn text-link-btn--compact"
                  style={{ fontSize: "0.8125rem", color: "var(--ink-muted)" }}
                  onClick={clearTrail}
                >
                  Clear
                </button>
              </div>

              <BreadcrumbTrail
                steps={trail}
                activeThemeId={trail[trail.length - 1]?.themeId}
                onSelectStep={(tid) => rewindTrailTo(tid)}
                embedded
              />

              {showTitleInput && (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <label htmlFor="trail-title-input" className="sr-only">
                    Optional title for saved trail
                  </label>
                  <input
                    id="trail-title-input"
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="Optional trail title"
                    style={{
                      flex: "1 1 200px",
                      minHeight: 44,
                      padding: "8px 12px",
                      borderRadius: "var(--radius-sm)",
                      border: "1px solid var(--border-strong)",
                      backgroundColor: "var(--surface-modal)",
                      fontSize: "0.9rem",
                      color: "var(--ink-primary)",
                    }}
                  />
                  <button type="button" className="btn-primary" onClick={handleSaveTrail}>
                    Save
                  </button>
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                  paddingTop: 4,
                  borderTop: "1px solid var(--border-subtle)",
                }}
              >
                <button
                  type="button"
                  className="text-link-btn"
                  style={{ fontSize: "0.875rem" }}
                  onClick={() =>
                    navigate(
                      { view: "value-chain", themeId: trail[trail.length - 1].themeId },
                      { recordTrail: false }
                    )
                  }
                >
                  <span>Trace value chain</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className="btn-ghost"
                  style={{ fontSize: "0.84rem" }}
                  onClick={() =>
                    showTitleInput ? handleSaveTrail() : setShowTitleInput(true)
                  }
                >
                  {justSavedTrail ? (
                    <Check size={15} strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Bookmark size={15} strokeWidth={1.8} aria-hidden="true" />
                  )}
                  <span>{justSavedTrail ? "Saved" : "Save trail"}</span>
                </button>
              </div>
            </section>
          )}

          {/* 2. Saved Reading Notes */}
          {savedNotes.length > 0 && (
            <section aria-labelledby="saved-notes-heading" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <h2 id="saved-notes-heading" className="eyebrow">
                Saved notes ({savedNotes.length})
              </h2>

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

                  return (
                    <article
                      key={note.id}
                      className="folio-card"
                      style={{
                        padding: "16px 18px",
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                      }}
                    >
                      {/* Top Header: Title + Discovery Context + Quiet Price + Top-Right Delete */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          justifyContent: "space-between",
                          gap: 12,
                        }}
                      >
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <h3 className="editorial-h2" style={{ fontSize: "1.18rem" }}>
                            {note.companyName || note.themeName || "Saved note"}
                          </h3>
                          <p className="editorial-meta" style={{ marginTop: 3 }}>
                            Found via {note.discoveryPath.slice(-2).map(shortThemeTitle).join(" → ")} ·{" "}
                            {formatShortDate(note.savedAtIso)}
                          </p>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                          {quote && (
                            <div className="quote-meta">
                              <span className="quote-price">{formatInrPrice(quote.closeInr)}</span>
                              <span className={`quote-delta ${deltaClass}`}>
                                {formatDayDelta(quote.dayChangePct)}
                              </span>
                            </div>
                          )}
                          <button
                            type="button"
                            className="icon-action-btn"
                            onClick={() => deleteNote(note.id)}
                            aria-label={`Delete note for ${note.companyName || note.themeName}`}
                            style={{ minWidth: 40, minHeight: 40, padding: 0 }}
                          >
                            <Trash2 size={16} strokeWidth={1.8} aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {/* Generous 3-Row Reflection Textarea */}
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        <label htmlFor={`note-text-${note.id}`} className="editorial-meta">
                          Personal reflection
                        </label>
                        <textarea
                          id={`note-text-${note.id}`}
                          rows={3}
                          value={note.noteText}
                          onChange={(e) => updateNoteText(note.id, e.target.value)}
                          placeholder="Write your own question, filing takeaway, or business note…"
                          style={{
                            width: "100%",
                            resize: "vertical",
                            minHeight: 86,
                            padding: "10px 12px",
                            borderRadius: "var(--radius-sm)",
                            border: "1px solid var(--border-subtle)",
                            backgroundColor: "var(--surface-inset)",
                            fontSize: "0.906rem",
                            lineHeight: 1.5,
                            color: "var(--ink-primary)",
                          }}
                        />
                      </div>

                      {/* Clean Single-Row Footer Links */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 12,
                          flexWrap: "wrap",
                          paddingTop: 4,
                          borderTop: "1px solid var(--border-subtle)",
                        }}
                      >
                        {note.themeId && note.nseSymbol ? (
                          <button
                            type="button"
                            className="text-link-btn text-link-btn--compact"
                            style={{ fontSize: "0.875rem" }}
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
                            <span>Open in {shortThemeTitle(note.themeName ?? "Theme")}</span>
                            <ArrowRight size={14} aria-hidden="true" />
                          </button>
                        ) : note.themeId ? (
                          <button
                            type="button"
                            className="text-link-btn text-link-btn--compact"
                            style={{ fontSize: "0.875rem" }}
                            onClick={() =>
                              navigate({ view: "theme", themeId: note.themeId! }, { recordTrail: true })
                            }
                          >
                            <span>Open theme</span>
                            <ArrowRight size={14} aria-hidden="true" />
                          </button>
                        ) : (
                          <span />
                        )}

                        {note.nseSymbol && (
                          <button
                            type="button"
                            className="text-link-btn text-link-btn--compact"
                            style={{
                              fontSize: "0.875rem",
                              color: note.themeId ? "var(--ink-secondary)" : "var(--accent-primary)",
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
                            <span>Full profile</span>
                            <ArrowRight size={14} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* 3. Saved Trails */}
          {savedTrails.length > 0 && (
            <section aria-labelledby="saved-trails-heading" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <h2 id="saved-trails-heading" className="eyebrow">
                Saved trails ({savedTrails.length})
              </h2>

              <div className="roster-sheet">
                {savedTrails.map((item, idx) => {
                  const lastStop = item.steps[item.steps.length - 1];
                  return (
                    <article
                      key={item.id}
                      style={{
                        padding: "14px 16px",
                        borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
                        <div>
                          <h3 className="editorial-h3" style={{ fontWeight: 600 }}>
                            {item.title}
                          </h3>
                          <p className="editorial-meta" style={{ marginTop: 2 }}>
                            {formatShortDate(item.savedAtIso)} · {item.steps.length}{" "}
                            {item.steps.length === 1 ? "stop" : "stops"}
                          </p>
                        </div>

                        <button
                          type="button"
                          className="icon-action-btn"
                          onClick={() => deleteSavedTrail(item.id)}
                          aria-label={`Delete saved trail ${item.title}`}
                          style={{ minWidth: 40, minHeight: 40, padding: 0 }}
                        >
                          <Trash2 size={16} strokeWidth={1.8} aria-hidden="true" />
                        </button>
                      </div>

                      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
                        {item.steps.map((step, sIdx) => (
                          <span
                            key={`${item.id}-${step.themeId}-${sIdx}`}
                            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                          >
                            {sIdx > 0 && (
                              <ArrowRight size={12} color="var(--ink-tertiary)" aria-hidden="true" />
                            )}
                            <button
                              type="button"
                              className="text-link-btn text-link-btn--compact"
                              style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}
                              onClick={() =>
                                navigate({ view: "theme", themeId: step.themeId }, { recordTrail: true })
                              }
                            >
                              {shortThemeTitle(step.themeName)}
                            </button>
                          </span>
                        ))}
                      </div>

                      {lastStop && (
                        <div>
                          <button
                            type="button"
                            className="text-link-btn text-link-btn--compact"
                            style={{ fontSize: "0.84rem" }}
                            onClick={() =>
                              navigate(
                                { view: "value-chain", themeId: lastStop.themeId },
                                { recordTrail: true }
                              )
                            }
                          >
                            <span>Resume value chain</span>
                            <ArrowRight size={14} aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* 4. Bookmarked Themes */}
          {bookmarkedThemes.length > 0 && (
            <section aria-labelledby="bookmarked-themes-heading" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <h2 id="bookmarked-themes-heading" className="eyebrow">
                Bookmarked themes ({bookmarkedThemes.length})
              </h2>

              <div className="roster-sheet">
                {bookmarkedThemes.map((theme, idx) => (
                  <div
                    key={theme.themeId}
                    style={{
                      padding: "13px 16px",
                      borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        navigate({ view: "theme", themeId: theme.themeId }, { recordTrail: true })
                      }
                      style={{ textAlign: "left", minWidth: 0, flex: 1, minHeight: 44 }}
                    >
                      <h3 className="editorial-h3" style={{ fontWeight: 600 }}>
                        {theme.name}
                      </h3>
                      <p className="editorial-meta" style={{ marginTop: 2 }}>
                        {theme.activeMembers.length} companies ·{" "}
                        {theme.shortThesis || theme.oneLineThesis}
                      </p>
                    </button>

                    <button
                      type="button"
                      className="icon-action-btn"
                      onClick={() => toggleBookmarkTheme(theme.themeId)}
                      aria-label={`Remove ${theme.name} bookmark`}
                      style={{ minWidth: 40, minHeight: 40, padding: 0 }}
                    >
                      <Trash2 size={16} strokeWidth={1.8} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
