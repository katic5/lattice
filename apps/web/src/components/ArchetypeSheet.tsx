import { useEffect, useId, useMemo, useRef } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import {
  type ArchetypeDefinition,
  type ArchetypeSheetProps,
  type PastelFamilyId,
  type ThemeArchetypeId,
} from "../data/types";
import { useLattice } from "../data/store";

const FAMILY_ORDER: readonly {
  readonly familyId: PastelFamilyId;
  readonly bandTitle: string;
  readonly dotColorVar: string;
}[] = [
  {
    familyId: "sand",
    bandTitle: "Industry & Supply Chains",
    dotColorVar: "var(--pastel-sand-accent)",
  },
  {
    familyId: "periwinkle",
    bandTitle: "Technology & Bottlenecks",
    dotColorVar: "var(--pastel-periwinkle-accent)",
  },
  {
    familyId: "sage",
    bandTitle: "Policy, Trade & Climate",
    dotColorVar: "var(--pastel-sage-accent)",
  },
  {
    familyId: "clay",
    bandTitle: "Macro, Infrastructure & Commodities",
    dotColorVar: "var(--pastel-clay-accent)",
  },
  {
    familyId: "lavender",
    bandTitle: "Consumers & Financial Structure",
    dotColorVar: "var(--pastel-lavender-accent)",
  },
  {
    familyId: "transition",
    bandTitle: "Transition Watch",
    dotColorVar: "var(--pastel-transition-accent)",
  },
];

/**
 * Native <dialog> listing all 16 economic lenses grouped into 6 calm editorial
 * families, with legible 13px+ metadata and >=44px tap targets.
 */
export function ArchetypeSheet({
  isOpen,
  archetypes,
  selectedArchetype,
  themeCountByArchetype,
  onSelect,
  onClose,
}: ArchetypeSheetProps) {
  const { navigate } = useLattice();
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
            <h2 id={titleId} className="editorial-h2">
              Browse by Economic Force
            </h2>
            <p className="editorial-meta" style={{ marginTop: 4 }}>
              Filter themes by the underlying force shaping the business.
            </p>
          </div>
          <button
            type="button"
            className="editorial-dialog__close"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close economic forces"
          >
            <X size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </header>

        <div className="editorial-dialog__body">
          {/* Open Full Theme Family Directory (#/themes) */}
          <button
            type="button"
            onClick={() => {
              dialogRef.current?.close();
              navigate({ view: "directory" }, { recordTrail: false });
            }}
            style={{
              width: "100%",
              textAlign: "left",
              padding: "12px 14px",
              minHeight: 48,
              borderRadius: "var(--radius-sm)",
              backgroundColor: "var(--surface-inset)",
              border: "1px solid var(--border-subtle)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              fontSize: "0.9rem",
              fontWeight: 600,
              color: "var(--accent-primary)",
            }}
          >
            <span>Open full theme directory ({totalThemes} themes)</span>
            <ArrowRight size={16} strokeWidth={1.9} aria-hidden="true" />
          </button>
          {/* Show All Themes */}
          <button
            type="button"
            onClick={() => handleChoose("ALL")}
            style={{
              width: "100%",
              textAlign: "left",
              padding: "12px 14px",
              minHeight: 48,
              borderRadius: "var(--radius-sm)",
              backgroundColor:
                selectedArchetype === "ALL" ? "var(--accent-wash)" : "var(--surface-card)",
              border: `1px solid ${
                selectedArchetype === "ALL" ? "var(--accent-border)" : "var(--border-subtle)"
              }`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <span
              style={{
                fontSize: "0.9375rem",
                fontWeight: 600,
                color:
                  selectedArchetype === "ALL" ? "var(--accent-primary)" : "var(--ink-primary)",
              }}
            >
              All themes
            </span>
            <span
              className="tabular-nums"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                fontSize: "0.8125rem",
                color: "var(--ink-muted)",
              }}
            >
              <span>{totalThemes} active</span>
              {selectedArchetype === "ALL" && (
                <Check size={16} strokeWidth={2.2} color="var(--accent-primary)" aria-hidden="true" />
              )}
            </span>
          </button>

          {/* 6 Editorial Groups */}
          {groupedByFamily.map((group) => (
            <section
              key={group.familyId}
              aria-label={group.bandTitle}
              style={{ display: "flex", flexDirection: "column", gap: 6 }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 2 }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    backgroundColor: group.dotColorVar,
                    flexShrink: 0,
                  }}
                />
                <h3
                  style={{
                    margin: 0,
                    fontSize: "0.8125rem",
                    fontWeight: 600,
                    color: "var(--ink-secondary)",
                  }}
                >
                  {group.bandTitle}
                </h3>
              </div>

              <div
                style={{
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border-subtle)",
                  backgroundColor: "var(--surface-card)",
                  overflow: "hidden",
                }}
              >
                {group.items.map((arch, idx) => {
                  const count = themeCountByArchetype[arch.archetypeId] ?? 0;
                  const isSelected = selectedArchetype === arch.archetypeId;

                  return (
                    <button
                      key={arch.archetypeId}
                      type="button"
                      onClick={() => handleChoose(arch.archetypeId)}
                      style={{
                        width: "100%",
                        textAlign: "left",
                        padding: "11px 14px",
                        minHeight: 52,
                        borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                        backgroundColor: isSelected ? "var(--accent-wash)" : "transparent",
                        display: "flex",
                        flexDirection: "column",
                        gap: 3,
                        opacity: count === 0 && !isSelected ? 0.72 : 1,
                      }}
                    >
                      <div
                        style={{
                          width: "100%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 10,
                        }}
                      >
                        <span
                          style={{
                            fontSize: "0.906rem",
                            fontWeight: 600,
                            color: isSelected ? "var(--accent-primary)" : "var(--ink-primary)",
                          }}
                        >
                          {arch.archetypeId === "ARCH_ECONOMIC_DISRUPTION"
                            ? "Transition Watch"
                            : arch.name}
                        </span>

                        <span
                          className="tabular-nums"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            fontSize: "0.8125rem",
                            color: count > 0 ? "var(--ink-secondary)" : "var(--ink-tertiary)",
                            flexShrink: 0,
                          }}
                        >
                          <span>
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
                        </span>
                      </div>

                      <span className="editorial-meta" style={{ lineHeight: 1.42 }}>
                        {arch.description}
                      </span>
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
