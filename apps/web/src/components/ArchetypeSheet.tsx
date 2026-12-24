import { useEffect, useId, useMemo, useRef } from "react";
import { Check, Layers, X } from "lucide-react";
import {
  type ArchetypeDefinition,
  type ArchetypeSheetProps,
  type PastelFamilyId,
  type ThemeArchetypeId,
} from "../data/types";

const FAMILY_ORDER: readonly {
  readonly familyId: PastelFamilyId;
  readonly bandTitle: string;
  readonly swatchVar: string;
  readonly borderVar: string;
}[] = [
  {
    familyId: "sand",
    bandTitle: "Real-Economy Structure",
    swatchVar: "var(--pastel-sand-bg)",
    borderVar: "var(--pastel-sand-border)",
  },
  {
    familyId: "periwinkle",
    bandTitle: "Technology & Bottlenecks",
    swatchVar: "var(--pastel-periwinkle-bg)",
    borderVar: "var(--pastel-periwinkle-border)",
  },
  {
    familyId: "sage",
    bandTitle: "Policy, Geopolitics & Climate",
    swatchVar: "var(--pastel-sage-bg)",
    borderVar: "var(--pastel-sage-border)",
  },
  {
    familyId: "clay",
    bandTitle: "Macro, Infrastructure & Commodities",
    swatchVar: "var(--pastel-clay-bg)",
    borderVar: "var(--pastel-clay-border)",
  },
  {
    familyId: "lavender",
    bandTitle: "Society, Consumer & Financial DNA",
    swatchVar: "var(--pastel-lavender-bg)",
    borderVar: "var(--pastel-lavender-border)",
  },
  {
    familyId: "transition",
    bandTitle: "Structural Transition Watch",
    swatchVar: "var(--pastel-transition-bg)",
    borderVar: "var(--pastel-transition-border)",
  },
];

/**
 * Native <dialog> sheet presenting all 16 Theme Archetypes cleanly grouped
 * across Lattice's 6 mineral & botanical pastel families.
 */
export function ArchetypeSheet({
  isOpen,
  archetypes,
  selectedArchetype,
  themeCountByArchetype,
  onSelect,
  onClose,
}: ArchetypeSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose();
    };
    dialog.addEventListener("close", handleClose);

    const supportsClosedBy = "closedBy" in HTMLDialogElement.prototype;
    const handleBackdropClick = (event: MouseEvent) => {
      if (supportsClosedBy || event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) {
        dialog.close();
      }
    };

    dialog.addEventListener("click", handleBackdropClick);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("click", handleBackdropClick);
    };
  }, [onClose]);

  const groupedByFamily = useMemo(() => {
    const byFamily = new Map<PastelFamilyId, ArchetypeDefinition[]>();
    const sorted = [...archetypes].sort((a, b) => a.order - b.order);
    for (const arch of sorted) {
      const list = byFamily.get(arch.pastelFamilyId) ?? [];
      list.push(arch);
      byFamily.set(arch.pastelFamilyId, list);
    }
    return FAMILY_ORDER.map((family) => ({
      ...family,
      items: byFamily.get(family.familyId) ?? [],
    })).filter((group) => group.items.length > 0);
  }, [archetypes]);

  const totalThemes = useMemo(
    () => Object.values(themeCountByArchetype).reduce((sum, count) => sum + count, 0),
    [themeCountByArchetype]
  );

  const handleChoose = (archetypeId: ThemeArchetypeId | "ALL") => {
    onSelect(archetypeId);
    dialogRef.current?.close();
  };

  const closedByProps = { closedby: "any" } as Record<string, string>;

  return (
    <dialog
      ref={dialogRef}
      className="editorial-dialog"
      aria-labelledby={titleId}
      {...closedByProps}
    >
      <div className="editorial-dialog__inner">
        <header className="editorial-dialog__header">
          <div>
            <p className="eyebrow eyebrow--accent">The 16 Economic Lenses</p>
            <h2 id={titleId} className="editorial-h2" style={{ marginTop: 4 }}>
              Browse by Theme Archetype
            </h2>
            <p className="editorial-prose" style={{ marginTop: 4, fontSize: "0.82rem" }}>
              Organised across 6 mineral pastel families spanning India&apos;s real economy.
            </p>
          </div>
          <button
            type="button"
            className="editorial-dialog__close"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close archetype directory"
          >
            <X size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </header>

        <div className="editorial-dialog__body">
          {/* Reset / View All Themes */}
          <button
            type="button"
            onClick={() => handleChoose("ALL")}
            style={{
              width: "100%",
              textAlign: "left",
              padding: "12px 14px",
              borderRadius: "var(--radius-md)",
              backgroundColor:
                selectedArchetype === "ALL" ? "var(--accent-wash)" : "var(--surface-card)",
              border: `1px solid ${
                selectedArchetype === "ALL" ? "var(--accent-border)" : "var(--border-subtle)"
              }`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              minHeight: 50,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Layers
                size={16}
                strokeWidth={1.8}
                color={
                  selectedArchetype === "ALL" ? "var(--accent-primary)" : "var(--ink-secondary)"
                }
                aria-hidden="true"
              />
              <div>
                <div
                  style={{
                    fontSize: "0.88rem",
                    fontWeight: 600,
                    color:
                      selectedArchetype === "ALL"
                        ? "var(--accent-primary)"
                        : "var(--ink-primary)",
                  }}
                >
                  All 16 Archetypes
                </div>
                <div style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>
                  Show every launch theme across the NSE 500 atlas
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
              <span
                className="tabular-nums"
                style={{ fontSize: "0.78rem", fontWeight: 500, color: "var(--ink-muted)" }}
              >
                {totalThemes} {totalThemes === 1 ? "theme" : "themes"}
              </span>
              {selectedArchetype === "ALL" && (
                <Check size={16} strokeWidth={2.2} color="var(--accent-primary)" aria-hidden="true" />
              )}
            </div>
          </button>

          {/* 6 Mineral Pastel Family Bands */}
          {groupedByFamily.map((group) => (
            <section
              key={group.familyId}
              aria-label={group.bandTitle}
              style={{ display: "flex", flexDirection: "column", gap: 8 }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: "50%",
                    backgroundColor: group.swatchVar,
                    border: `1px solid ${group.borderVar}`,
                    flexShrink: 0,
                  }}
                />
                <h3 className="eyebrow" style={{ color: "var(--ink-secondary)" }}>
                  {group.bandTitle}
                </h3>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {group.items.map((arch) => {
                  const count = themeCountByArchetype[arch.archetypeId] ?? 0;
                  const isSelected = selectedArchetype === arch.archetypeId;
                  const isTransition = arch.pastelFamilyId === "transition";

                  return (
                    <button
                      key={arch.archetypeId}
                      type="button"
                      onClick={() => handleChoose(arch.archetypeId)}
                      className={
                        isSelected
                          ? `pastel-surface-${arch.pastelFamilyId}`
                          : undefined
                      }
                      style={{
                        width: "100%",
                        textAlign: "left",
                        padding: "11px 13px",
                        borderRadius: "var(--radius-md)",
                        backgroundColor: isSelected
                          ? undefined
                          : isTransition
                            ? "var(--pastel-transition-subtle)"
                            : "var(--surface-card)",
                        border: `1px solid ${
                          isSelected
                            ? "var(--accent-primary)"
                            : isTransition
                              ? "var(--pastel-transition-border)"
                              : "var(--border-subtle)"
                        }`,
                        display: "flex",
                        flexDirection: "column",
                        gap: 5,
                        opacity: count === 0 && !isSelected ? 0.8 : 1,
                        transition: "border-color 140ms ease, background-color 140ms ease",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          flexWrap: "wrap",
                          gap: "6px 8px",
                          width: "100%",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, flex: "1 1 180px" }}>
                          <span
                            className="tabular-nums"
                            style={{
                              fontSize: "0.72rem",
                              fontWeight: 600,
                              color: "var(--ink-tertiary)",
                              minWidth: 18,
                              flexShrink: 0,
                            }}
                          >
                            {String(arch.order).padStart(2, "0")}
                          </span>
                          <span
                            className={`pastel-pill pastel-${arch.pastelFamilyId}`}
                            style={{ whiteSpace: "normal", textAlign: "left", maxWidth: "100%" }}
                          >
                            {arch.name}
                          </span>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            flexShrink: 0,
                          }}
                        >
                          <span
                            className="tabular-nums"
                            style={{
                              fontSize: "0.75rem",
                              fontWeight: count > 0 ? 500 : 400,
                              color: count > 0 ? "var(--ink-secondary)" : "var(--ink-tertiary)",
                            }}
                          >
                            {count > 0
                              ? `${count} ${count === 1 ? "theme" : "themes"}`
                              : "Planned"}
                          </span>
                          {isSelected && (
                            <Check
                              size={15}
                              strokeWidth={2.2}
                              color="var(--accent-primary)"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      </div>

                      <p
                        style={{
                          margin: "0 0 0 26px",
                          fontSize: "0.78rem",
                          lineHeight: 1.48,
                          color: "var(--ink-muted)",
                        }}
                      >
                        {arch.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </dialog>
  );
}
