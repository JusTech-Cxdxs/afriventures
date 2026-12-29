"use client";
import { useEffect, useState } from "react";
import { Leaf } from "./Leaf";
import styles from "./Welcome.module.css";

/** Lifts as soon as the page is ready. The styles take it away by themselves too, so it can never stay. */
export function Welcome({ name, tagline }: { name: string; tagline: string }) {
  const [ready, setReady] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const done = () => setReady(true);
    if (document.readyState === "complete") done();
    else window.addEventListener("load", done, { once: true });
    return () => window.removeEventListener("load", done);
  }, []);

  if (gone) return null;
  return (
    <div className={styles.welcome} data-ready={ready || undefined} onTransitionEnd={(e) => e.target === e.currentTarget && ready && setGone(true)} aria-hidden>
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
