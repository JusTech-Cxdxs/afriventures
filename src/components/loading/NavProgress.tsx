"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LoadingLeaf } from "./Leaf";
import styles from "./NavProgress.module.css";

/** Between pages: a thin line at the top at once, and the small leaf if the page is slow to come. */
export function NavProgress() {
  const path = usePathname();
  const [going, setGoing] = useState(false);

  useEffect(() => setGoing(false), [path]);

  useEffect(() => {
    let limit = 0;
    const click = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest?.("a");
      if (!link || link.target === "_blank" || link.hasAttribute("download") || link.origin !== location.origin) return;
      // A place on the same page is not a journey.
      if (link.pathname === location.pathname || link.pathname.startsWith("/admin")) return;
      setGoing(true);
      clearTimeout(limit);
      limit = window.setTimeout(() => setGoing(false), 10000);
    };
    // On the way down, before the link's own handling.
    document.addEventListener("click", click, true);
    return () => {
      clearTimeout(limit);
      document.removeEventListener("click", click, true);
    };
  }, []);

  if (!going) return null;
  return (
    <>
      <span className={styles.line} aria-hidden />
      <span className={styles.leaf}>
        <LoadingLeaf />
      </span>
    </>
  );
}
