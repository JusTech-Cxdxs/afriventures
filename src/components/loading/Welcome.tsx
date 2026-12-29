"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Leaf } from "./Leaf";
import styles from "./Welcome.module.css";

const SHORT = 1.5;
const AGAIN = 10 * 60 * 1000;

/**
 * The leaf, the name and the tagline on the first page of a visit and on every refresh; a short form
 * on coming back to the homepage, at most once in ten minutes. A tap, click or key lifts it. The page
 * loads behind it, and the styles take it away by themselves too, so it can never stay.
 */
export function Welcome({ name, tagline, seconds }: { name: string; tagline: string; seconds: number }) {
  const [shown, setShown] = useState<{ turn: number; seconds: number } | null>({ turn: 0, seconds: Math.min(8, Math.max(1, seconds)) });
  const [ready, setReady] = useState(false);
  const path = usePathname();
  const last = useRef(path);

  useEffect(() => {
    const from = last.current;
    last.current = path;
    if (from === path || path !== "/") return;
    let at = 0;
    try {
      at = Number(sessionStorage.getItem("welcomed-at"));
    } catch {}
    if (Date.now() - at < AGAIN) return;
    setReady(false);
    setShown((s) => ({ turn: (s?.turn ?? 0) + 1, seconds: SHORT }));
    document.documentElement.dataset.covered = "";
  }, [path]);

  useEffect(() => {
    if (!shown) return;
    const root = document.documentElement;
    root.dataset.covered = "";
    try {
      sessionStorage.setItem("welcomed-at", String(Date.now()));
    } catch {}
    const lift = () => {
      setReady(true);
      delete root.dataset.covered;
      window.dispatchEvent(new Event("welcome:lift"));
    };
    // Without motion the still mark shows for one second.
    const stay = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : shown.seconds;
    const timer = setTimeout(lift, stay * 1000);
    const early = () => {
      clearTimeout(timer);
      lift();
    };
    window.addEventListener("pointerdown", early, { once: true });
    window.addEventListener("keydown", early, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", early);
      window.removeEventListener("keydown", early);
    };
  }, [shown?.turn]);

  if (!shown) return null;
  return (
    <div key={shown.turn} className={styles.welcome} style={{ "--t": `${shown.seconds}s` } as React.CSSProperties} data-ready={ready || undefined} onTransitionEnd={(e) => e.target === e.currentTarget && ready && setShown(null)} aria-hidden>
      <svg viewBox="-100 -100 200 200" className={styles.globe}>
        <circle r="96" />
        {[-64, -32, 0, 32, 64].map((y) => (
          <path key={y} d={`M${-Math.sqrt(96 * 96 - y * y).toFixed(1)} ${y}H${Math.sqrt(96 * 96 - y * y).toFixed(1)}`} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <ellipse key={i} rx="96" ry="96" style={{ animationDelay: `${-i * 2}s` }} />
        ))}
      </svg>
      <div className={styles.mark}>
        <Leaf className={styles.leaf} />
        <p className={styles.name}>{name}</p>
        <p className={styles.tagline}>{tagline}</p>
        <span className={styles.shine} />
      </div>
    </div>
  );
}
