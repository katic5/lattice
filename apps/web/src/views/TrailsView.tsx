import { useEffect, useState } from "react";
import { ArrowRight, Bookmark, Check, Trash2 } from "lucide-react";
import { THEME_KIND_META, type ThemeCard, type TrailsViewProps } from "../data/types";
import {
  formatDayDelta,
  formatInrPrice,
  formatShortDate,
  isBlender3dAsset,
  normalizeIndianCurrencyDisplay,
  resolveAssetUrl,
  useLattice,
} from "../data/store";
import { BreadcrumbTrail } from "../components/BreadcrumbTrail";
import { CompanyLogo } from "../components/CompanyLogo";

/** Clean readable title without arbitrary mid-word ellipsis truncation. */
function cleanThemeLabel(name: string, shortName?: string | null): string {
  if (shortName && shortName.trim().length > 0) return shortName.trim();
  const trimmed = name.trim();
  return trimmed.split(/\s*[–—:]\s*/)[0]?.trim() || trimmed;
}

function formatDisplayText(text: string): string {
  return normalizeIndianCurrencyDisplay(text)
    .replace(/\bOB\b/g, "order book")
    .replace(/\bEBLR\b/g, "repo-linked lending rate")
    .replace(/\bMTM\b/g, "mark-to-market")
    .replace(/\bHFCs\b/g, "housing finance companies")
    .replace(/\bHFC\b/g, "housing finance company")
    .replace(/\bEOP\b/g, "period-end");
}

/** Technical editorial ink miniature for bookmarked business/scenario themes; omitted for abstract typography topics. */
function BookmarkedThemeThumb({ theme }: { readonly theme: ThemeCard }) {
  const { getThemeSketch } = useLattice();
  const sketch = getThemeSketch(theme);
  const resolvedPrimary = sketch.src ? resolveAssetUrl(sketch.src) : "";
  const resolvedFallback = sketch.fallbackSrc ? resolveAssetUrl(sketch.fallbackSrc) : undefined;
  const initialSrc =
    resolvedPrimary && !isBlender3dAsset(resolvedPrimary)
      ? resolvedPrimary
      : resolvedFallback || resolvedPrimary;
  const [src, setSrc] = useState(initialSrc);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setSrc(initialSrc);
    setFailed(false);
  }, [initialSrc, theme.themeId]);

  if (
    sketch.mode === "typography" ||
    !src ||
    failed ||
    theme.themeKind === "FINANCIAL_CHARACTERISTIC"
  ) {
    return null;
  }

  const isLegacy3d = isBlender3dAsset(src);

  return (
    <div
      style={{
        width: 52,
        height: 40,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <img
        src={src}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className={isLegacy3d ? "illustration-3d" : "illustration-editorial"}
        onError={() => {
          if (resolvedFallback && src !== resolvedFallback) {
            setSrc(resolvedFallback);
          } else {
            setFailed(true);
          }
        }}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          mixBlendMode: isLegacy3d ? "normal" : "multiply",
        }}
      />
    </div>
  );
}

export function TrailsView(_props: TrailsViewProps) {
  const {
    atlas,
    trail,
    savedTrails,
    savedNotes,
    bookmarkedThemeIds,
    getTheme,
    getThemeCompanyCountSummary,
    getCompanyLogoPath,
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
    atlas?.themes.find((t) => t.themeId === "thm_urbanisation")?.themeId ??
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

          <div className="filter-wrap-row">
            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate({ view: "home" }, { recordTrail: false })}
            >
              <span>Explore the economy</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() =>
                navigate({ view: "value-chain", themeId: firstLaunchThemeId }, { recordTrail: true })
              }
            >
              <span>Start a value-chain trail</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* 1. Active Session Trail */}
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
                      {
                        recordTrail: false,
                        returnContext: {
                          scrollY: typeof window !== "undefined" ? window.scrollY : 0,
                        },
                      }
                    )
                  }
                >
                  <span>Trace supply chain</span>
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

          {/* 2. Saved Reading Notes (with CompanyLogo on every saved company note) */}
          {savedNotes.length > 0 && (
            <section
              aria-labelledby="saved-notes-heading"
              style={{ display: "flex", flexDirection: "column", gap: 10 }}
            >
              <h2 id="saved-notes-heading" className="eyebrow">
                Saved notes ({savedNotes.length})
              </h2>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {savedNotes.map((note) => {
                  const quote = note.nseSymbol ? getQuote(note.nseSymbol) : null;
                  const noteTheme = note.themeId ? getTheme(note.themeId) : undefined;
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
                      <div
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          justifyContent: "space-between",
                          gap: 12,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 11,
                            minWidth: 0,
                            flex: 1,
                          }}
                        >
                          {note.nseSymbol && (
                            <CompanyLogo
                              symbol={note.nseSymbol}
                              name={note.companyName || note.nseSymbol}
                              size="sm"
                              logoPath={getCompanyLogoPath(note.nseSymbol)}
                            />
                          )}
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "baseline",
                                gap: 8,
                                flexWrap: "wrap",
                              }}
                            >
                              <h3 className="editorial-h2" style={{ fontSize: "1.15rem" }}>
                                {note.companyName || note.themeName || "Saved note"}
                              </h3>
                              {note.nseSymbol && (
                                <span className="editorial-meta">{note.nseSymbol}</span>
                              )}
                            </div>
                            <p className="editorial-meta no-truncate-prose" style={{ marginTop: 2 }}>
                              Found via{" "}
                              {note.discoveryPath
                                .slice(-2)
                                .map((step) => cleanThemeLabel(step))
                                .join(" → ")}{" "}
                              · {formatShortDate(note.savedAtIso)}
                            </p>
                          </div>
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
                            style={{ minWidth: 44, minHeight: 44, padding: 0 }}
                          >
                            <Trash2 size={16} strokeWidth={1.8} aria-hidden="true" />
                          </button>
                        </div>
                      </div>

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
                            fontSize: "0.90625rem",
                            lineHeight: 1.5,
                            color: "var(--ink-primary)",
                          }}
                        />
                      </div>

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
                                {
                                  recordTrail: true,
                                  viaSymbol: note.nseSymbol,
                                  fromOrigin: "trails",
                                  fromLabel: "Trails & Notes",
                                  returnContext: {
                                    scrollY: typeof window !== "undefined" ? window.scrollY : 0,
                                  },
                                }
                              )
                            }
                          >
                            <span>
                              Open in{" "}
                              {cleanThemeLabel(note.themeName ?? "Theme", noteTheme?.shortName)}
                            </span>
                            <ArrowRight size={14} aria-hidden="true" />
                          </button>
                        ) : note.themeId ? (
                          <button
                            type="button"
                            className="text-link-btn text-link-btn--compact"
                            style={{ fontSize: "0.875rem" }}
                            onClick={() =>
                              navigate(
                                { view: "theme", themeId: note.themeId! },
                                {
                                  recordTrail: true,
                                  fromOrigin: "trails",
                                  fromLabel: "Trails & Notes",
                                  returnContext: {
                                    scrollY: typeof window !== "undefined" ? window.scrollY : 0,
                                  },
                                }
                              )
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
                              color: note.themeId
                                ? "var(--ink-secondary)"
                                : "var(--accent-primary)",
                            }}
                            onClick={() =>
                              navigate(
                                {
                                  view: "company",
                                  symbol: note.nseSymbol!,
                                  fromOrigin: "trails",
                                  fromLabel: "Trails & Notes",
                                  fromThemeId: note.themeId,
                                },
                                {
                                  recordTrail: false,
                                  fromOrigin: "trails",
                                  fromLabel: "Trails & Notes",
                                  returnContext: {
                                    selectedCompanySymbol: note.nseSymbol,
                                    scrollY: typeof window !== "undefined" ? window.scrollY : 0,
                                  },
                                }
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
            <section
              aria-labelledby="saved-trails-heading"
              style={{ display: "flex", flexDirection: "column", gap: 10 }}
            >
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
                          style={{ minWidth: 44, minHeight: 44, padding: 0 }}
                        >
                          <Trash2 size={16} strokeWidth={1.8} aria-hidden="true" />
                        </button>
                      </div>

                      <div
                        style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}
                      >
                        {item.steps.map((step, sIdx) => {
                          const stepTheme = getTheme(step.themeId);
                          return (
                            <span
                              key={`${item.id}-${step.themeId}-${sIdx}`}
                              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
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
                                className="text-link-btn text-link-btn--compact"
                                style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}
                                onClick={() =>
                                  navigate(
                                    { view: "theme", themeId: step.themeId },
                                    {
                                      recordTrail: true,
                                      returnContext: {
                                        scrollY: typeof window !== "undefined" ? window.scrollY : 0,
                                      },
                                    }
                                  )
                                }
                              >
                                {cleanThemeLabel(step.themeName, stepTheme?.shortName)}
                              </button>
                            </span>
                          );
                        })}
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
                                {
                                  recordTrail: true,
                                  returnContext: {
                                    scrollY: typeof window !== "undefined" ? window.scrollY : 0,
                                  },
                                }
                              )
                            }
                          >
                            <span>Resume supply chain</span>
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
            <section
              aria-labelledby="bookmarked-themes-heading"
              style={{ display: "flex", flexDirection: "column", gap: 10 }}
            >
              <h2 id="bookmarked-themes-heading" className="eyebrow">
                Bookmarked themes ({bookmarkedThemes.length})
              </h2>

              <div className="roster-sheet">
                {bookmarkedThemes.map((theme, idx) => {
                  const kindMeta = THEME_KIND_META[theme.themeKind];
                  const countSummary = getThemeCompanyCountSummary(theme.themeId);
                  return (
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
                          navigate(
                            { view: "theme", themeId: theme.themeId },
                            {
                              recordTrail: true,
                              fromOrigin: "trails",
                              fromLabel: "Trails & Notes",
                              returnContext: {
                                scrollY: typeof window !== "undefined" ? window.scrollY : 0,
                              },
                            }
                          )
                        }
                        style={{
                          textAlign: "left",
                          minWidth: 0,
                          flex: 1,
                          minHeight: 44,
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                        }}
                      >
                        <BookmarkedThemeThumb theme={theme} />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              flexWrap: "wrap",
                            }}
                          >
                            <h3 className="editorial-h3" style={{ fontWeight: 600 }}>
                              {theme.name}
                            </h3>
                            {theme.themeKind !== "BUSINESS_ACTIVITY" && (
                              <span
                                className={kindMeta.badgeClass}
                                style={{ fontSize: "0.72rem", padding: "1px 7px" }}
                              >
                                {kindMeta.shortLabel}
                              </span>
                            )}
                          </div>
                          <p className="editorial-meta no-truncate-prose" style={{ marginTop: 2 }}>
                            {countSummary.headerLabel} ·{" "}
                            {formatDisplayText(theme.shortThesis || theme.oneLineThesis)}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        className="icon-action-btn"
                        onClick={() => toggleBookmarkTheme(theme.themeId)}
                        aria-label={`Remove ${theme.name} bookmark`}
                        style={{ minWidth: 44, minHeight: 44, padding: 0 }}
                      >
                        <Trash2 size={16} strokeWidth={1.8} aria-hidden="true" />
                      </button>
                    </div>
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
