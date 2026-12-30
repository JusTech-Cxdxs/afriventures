"use client";
import { useId, useRef } from "react";

/** The less used actions of a table row, behind one button. It opens in the top layer, so no table cuts it off. */
export function RowMenu({ label, children }: { label: string; children: React.ReactNode }) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={button} type="button" popoverTarget={id} aria-label={label} className="row-more">
        More<span aria-hidden>▾</span>
      </button>
      <div
        id={id}
        popover="auto"
        className="row-menu"
        onToggle={(e) => {
          const menu = e.currentTarget;
          const at = button.current!.getBoundingClientRect();
          if ((e.nativeEvent as ToggleEvent).newState !== "open") return;
          menu.style.left = `${Math.max(8, Math.min(at.left, document.documentElement.clientWidth - menu.offsetWidth - 8))}px`;
          menu.style.top = `${at.bottom + menu.offsetHeight + 8 > window.innerHeight ? at.top - menu.offsetHeight - 4 : at.bottom + 4}px`;
        }}
      >
        {children}
      </div>
    </>
  );
}
