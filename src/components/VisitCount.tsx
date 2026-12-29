"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Counts a page view, and only for a visitor who has accepted. */
export function VisitCount() {
  const path = usePathname();
  useEffect(() => {
    if (localStorage.getItem("consent") !== "accepted") return;
    // Where the visit came from is noted on the first page only.
    const from = sessionStorage.getItem("counted") ? "" : document.referrer;
    sessionStorage.setItem("counted", "1");
    navigator.sendBeacon("/api/visit", JSON.stringify({ path, from }));
  }, [path]);
  return null;
}
