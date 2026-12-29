"use client";
import { useEffect } from "react";

/** Set by any editor while something typed has not been saved. */
let dirty = false;
export const setDirty = (value: boolean) => void (dirty = value);

const ASK = "Leave without saving your changes?";

/** Warns before unsaved changes are lost: closing the tab, or following a link. */
export function Unsaved() {
  useEffect(() => {
    const closing = (e: BeforeUnloadEvent) => dirty && e.preventDefault();
    const link = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (!dirty || !a || a.target === "_blank" || a.getAttribute("href")?.startsWith("#")) return;
      if (confirm(ASK)) dirty = false;
      else {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    // A plain form that is typed into counts too, until it is sent.
    const typed = (e: Event) => (e.target as Element).closest?.("form[data-guard]") && (dirty = true);
    const sent = () => (dirty = false);
    addEventListener("beforeunload", closing);
    addEventListener("click", link, true);
    addEventListener("input", typed);
    addEventListener("submit", sent, true);
    return () => {
      removeEventListener("beforeunload", closing);
      removeEventListener("click", link, true);
      removeEventListener("input", typed);
      removeEventListener("submit", sent, true);
    };
  }, []);
  return null;
}
