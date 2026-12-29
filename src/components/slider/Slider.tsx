"use client";
import Image from "next/image";
import { Children, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import type { Picture, SliderLabels } from "@/content/types";
import styles from "./Slider.module.css";

type Props = {
  /** What the slider shows, for screen readers */
  label: string;
  labels: SliderLabels;
  /** Photographs, one per slide. Leave out to slide any other content (cards). */
  slides?: Picture[];
  children?: ReactNode;
  variant?: "hero" | "block" | "card" | "cards" | "wide";
  /** Moves by itself. Only one such slider may be on a screen. */
  auto?: boolean;
  /** The first picture is the largest thing on the page: fetch it at once */
  priority?: boolean;
  /** A caption that only repeats this is left out */
  title?: string;
  sizes?: string;
};

const SECONDS = 6;

/**
 * The one slider of the site: swipe, arrows, dots, keyboard and captions.
 * Only the first photograph is fetched with the page; the others arrive as they are needed.
 */
export function Slider({ label, labels, slides, children, variant = "block", auto, priority, title, sizes = "100vw" }: Props) {
  const cards = Children.toArray(children);
  const count = slides?.length ?? cards.length;
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [reach, setReach] = useState(0);
  const [seen, setSeen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [still, setStill] = useState(true);
  const [pages, setPages] = useState(true);

  const goTo = useCallback(
    (to: number) => {
      const el = track.current;
      const slide = el?.children[(to + count) % count] as HTMLElement | undefined;
      if (!el || !slide) return;
      if (to < 0) setReach(count - 1);
      const gentle = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollTo({ left: slide.offsetLeft - (el.children[0] as HTMLElement).offsetLeft, behavior: gentle ? "smooth" : "instant" });
    },
    [count],
  );

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    // A row whose cards all fit needs no arrows or dots.
    const size = new ResizeObserver(() => setPages(el.scrollWidth - el.clientWidth > 4));
    watch.observe(el);
    size.observe(el);
    return () => {
      watch.disconnect();
      size.disconnect();
    };
  }, []);

  // The next picture is fetched shortly before it can be asked for.
  useEffect(() => {
    if (!seen) return;
    const wait = setTimeout(() => setReach((r) => Math.max(r, index + 1)), 2500);
    return () => clearTimeout(wait);
  }, [seen, index]);

  const moving = auto && !still && !paused && !held && seen && count > 1;
  useEffect(() => {
    if (!moving) return;
    const next = setTimeout(() => goTo(index + 1), SECONDS * 1000);
    return () => clearTimeout(next);
  }, [moving, index, goTo]);

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const first = (el.children[0] as HTMLElement).offsetLeft;
    const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 4;
    let nearest = 0;
    let gap = Infinity;
    [...el.children].forEach((c, i) => {
      const d = Math.abs((c as HTMLElement).offsetLeft - first - el.scrollLeft);
      if (d < gap) [nearest, gap] = [i, d];
    });
    const now = atEnd && el.scrollLeft > 0 ? count - 1 : nearest;
    setIndex(now);
    setReach((r) => Math.max(r, now + 1));
  };

  const hold = () => {
    setHeld(true);
    setReach((r) => Math.max(r, index + 1));
  };
  const multiple = count > 1 && pages;
  const name = (i: number) => labels.position.replace("{n}", String(i + 1)).replace("{total}", String(count));

  return (
    <div
      className={`${styles.slider} ${styles[variant]}`}
      role="group"
      aria-roledescription={labels.carousel}
      aria-label={label}
      onPointerEnter={(e) => e.pointerType === "mouse" && hold()}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
      onPointerDown={hold}
      onFocus={hold}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
    >
      <div
        ref={track}
        className={styles.track}
        onScroll={onScroll}
        tabIndex={multiple ? 0 : undefined}
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          goTo(index + (e.key === "ArrowRight" ? 1 : -1));
        }}
      >
        {slides
          ? slides.map((s, i) => (
              <figure key={s.src} className={styles.slide} data-current={i === index || undefined}>
                <div className={`waits ${styles.frame} ${s.whole ? styles.whole : ""}`}>
                  {i <= reach ? (
                    <Image
                      src={s.src}
                      alt={s.alt}
                      fill
                      sizes={sizes}
                      quality={90}
                      preload={priority && i === 0}
                      fetchPriority={priority && i === 0 ? "high" : undefined}
                      loading={priority && i === 0 ? undefined : "lazy"}
                      style={{ objectPosition: s.focus }}
                    />
                  ) : null}
                </div>
                {s.caption && s.caption.toLowerCase() !== title?.toLowerCase() ? <figcaption>{s.caption}</figcaption> : <figcaption aria-hidden />}
              </figure>
            ))
          : cards.map((child, i) => (
              <div key={i} className={styles.slide}>
                {child}
              </div>
            ))}
      </div>

      {multiple ? (
        <div className={styles.controls}>
          <div className={styles.dots} data-moving={moving || undefined}>
            {Array.from({ length: count }, (_, i) => (
              <button key={i} type="button" aria-label={name(i)} aria-current={i === index || undefined} onClick={() => goTo(i)}>
                <span />
              </button>
            ))}
          </div>
          <p className={styles.counter} aria-live={moving ? "off" : "polite"}>
            {index + 1} / {count}
          </p>
          {auto && !still ? (
            <button type="button" className={styles.round} onClick={() => setPaused((p) => !p)} aria-label={paused ? labels.play : labels.pause}>
              <span className={paused ? styles.playIcon : styles.pauseIcon} aria-hidden />
            </button>
          ) : null}
          <button type="button" className={styles.round} onClick={() => goTo(index - 1)} aria-label={labels.previous}>
            <span className={styles.back} aria-hidden />
          </button>
          <button type="button" className={styles.round} onClick={() => goTo(index === count - 1 ? 0 : index + 1)} aria-label={labels.next}>
            <span className={styles.forward} aria-hidden />
          </button>
        </div>
      ) : null}
    </div>
  );
}
