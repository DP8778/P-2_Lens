"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import styles from "@/app/[lang]/markets/rohlik/page.module.css";

export default function ResearchChartSelect<T extends string>({
  id,
  options,
  value,
  onChange,
  buttonRef,
}: {
  buttonRef?: RefObject<HTMLButtonElement | null>;
  id: string;
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const internalTriggerRef = useRef<HTMLButtonElement>(null);
  const triggerRef = buttonRef ?? internalTriggerRef;
  const focusOption = (index: number) =>
    rootRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')[index]?.focus();
  const openMenu = () => {
    setOpen(true);
    requestAnimationFrame(() => focusOption(options.findIndex((option) => option.value === value)));
  };
  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);
  return (
    <div className={styles.chartTypeControl} ref={rootRef}>
      <span id={`${id}-label`}>Typ grafu</span>
      <button
        ref={triggerRef}
        type="button"
        className={styles.chartTypeTrigger}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            openMenu();
          }
        }}
      >
        <span id={`${id}-value`}>{options.find((option) => option.value === value)?.label}</span>
        <span className={styles.chartChevron} aria-hidden="true" />
      </button>
      {open && (
        <div
          className={styles.chartTypeMenu}
          id={`${id}-menu`}
          role="menu"
          aria-labelledby={`${id}-label`}
          onKeyDown={(event) => {
            const index = Array.from(
              rootRef.current?.querySelectorAll('[role="menuitemradio"]') ?? [],
            ).indexOf(document.activeElement as Element);
            if (event.key === "Escape") {
              event.stopPropagation();
              setOpen(false);
              triggerRef.current?.focus();
            } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              focusOption(
                (index + (event.key === "ArrowDown" ? 1 : options.length - 1)) % options.length,
              );
            } else if (event.key === "Home" || event.key === "End") {
              event.preventDefault();
              focusOption(event.key === "Home" ? 0 : options.length - 1);
            } else if (event.key === "Tab") setOpen(false);
          }}
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="menuitemradio"
              aria-checked={value === option.value}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
                triggerRef.current?.focus();
              }}
            >
              <span>{option.label}</span>
              <span className={styles.chartOptionCheck} aria-hidden="true">
                ✓
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
