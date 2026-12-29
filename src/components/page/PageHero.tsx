"use client";
import Image from "next/image";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Picture, SliderLabels } from "@/content/types";
import styles from "./PageHero.module.css";

type Props = { pictures?: Picture[]; labels?: SliderLabels; label?: string; children: ReactNode };

/**
 * The opening of every inner page: a picture from edge to edge with the words on it, in the manner of
 * the homepage. Several pictures change softly; they wait while touched, pointed at or out of sight.
 */
export function PageHero({ pictures = [], labels, label, children }: Props) {
  const [at, setAt] = useState(0);
  const [reach, setReach] = useState(0);
  const [held, setHeld] = useState(false);
  const [auto, setAuto] = useState(false);
  const box = useRef<HTMLElement>(null);
  const count = pictures.length;

  const go = (to: number) => {
    const next = (to + count) % count;
    setReach((r) => Math.max(r, next));
    setAt(next);
  };

  useEffect(() => {
    if (count < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watch = new IntersectionObserver(([e]) => setAuto(e.isIntersecting), { threshold: 0.3 });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, [count]);

  const moving = auto && !held;
  useEffect(() => {
    if (!moving) return;
    const fetch = setTimeout(() => setReach((r) => Math.max(r, (at + 1) % count)), 2500);
    const next = setTimeout(() => go(at + 1), 6500);
    return () => {
      clearTimeout(fetch);
      clearTimeout(next);
    };
  });

  const caption = pictures[at]?.caption;
  return (
    <header
      ref={box}
      className={styles.hero}
      data-opening
      data-plain={!count || undefined}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
      onPointerDown={() => setHeld(true)}
      onPointerUp={(e) => e.pointerType !== "mouse" && setHeld(false)}
      onPointerCancel={() => setHeld(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      {count ? (
        <div className={styles.pictures}>
          {pictures.map((p, i) =>
            i <= reach ? (
              <div key={p.src} className={styles.picture} data-on={i === at || undefined} data-whole={p.whole || undefined}>
                <Image src={p.src} alt={i === at ? p.alt : ""} fill sizes="(max-aspect-ratio: 1/1) 180vw, 100vw" quality={90} preload={i === 0} fetchPriority={i === 0 ? "high" : undefined} style={{ objectPosition: p.focus }} />
              </div>
            ) : null,
          )}
        </div>
      ) : null}
      <div className={`wrap ${styles.words}`}>
        {children}
        {count > 1 && labels ? (
          <div className={styles.controls} role="group" aria-label={label}>
            {pictures.map((p, i) => (
              <button key={p.src} type="button" className={styles.line} aria-label={labels.position.replace("{n}", String(i + 1)).replace("{total}", String(count))} aria-current={i === at || undefined} onClick={() => go(i)}>
                <span />
              </button>
            ))}
            {caption ? <p className={styles.caption}>{caption}</p> : null}
            <button type="button" className={styles.round} onClick={() => go(at - 1)} aria-label={labels.previous}>
              ‹
            </button>
            <button type="button" className={styles.round} onClick={() => go(at + 1)} aria-label={labels.next}>
              ›
            </button>
          </div>
        ) : caption ? (
          <p className={styles.caption}>{caption}</p>
        ) : null}
      </div>
    </header>
  );
}
