"use client";
import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { Loop } from "@/components/Loop";
import { OPEN_FILM } from "./Film";
import type { SiteContent, Slide } from "@/content/types";
import styles from "./Opening.module.css";

type Props = { opening: SiteContent["home"]["opening"] };

// The same test as the stylesheet: screens taller than they are wide.
const UPRIGHT = "(max-aspect-ratio: 1/1)";

function Picture({ slide, first }: { slide: Slide; first: boolean }) {
  const { picture, phone } = slide;
  if (phone) {
    const shared = { alt: picture.alt, fill: true, sizes: "100vw", quality: 90 } as const;
    const { props: wide } = getImageProps({ ...shared, src: picture.src });
    const { props: upright } = getImageProps({ ...shared, src: phone });
    return (
      <picture>
        <source media={UPRIGHT} srcSet={upright.srcSet} sizes="100vw" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...wide} alt={picture.alt} className={styles.picture} style={{ ...wide.style, objectPosition: picture.focus }} fetchPriority={first ? "high" : "auto"} loading="eager" />
      </picture>
    );
  }
  // A picture is cropped to cover its frame, so it needs more pixels than the frame is wide.
  const sizes = picture.whole ? "(max-aspect-ratio: 1/1) 150vw, 100vw" : "(max-aspect-ratio: 1/1) 230vw, 100vw";
  return <Image src={picture.src} alt={picture.alt} fill sizes={sizes} quality={90} className={styles.picture} data-whole={picture.whole || undefined} style={{ "--focus": picture.focus ?? "50% 50%" } as React.CSSProperties} />;
}

export function Opening({ opening }: Props) {
  const { slides, controls } = opening;
  const total = slides.length;
  const [at, setAt] = useState(0);
  // Pictures are fetched as the show reaches them, one ahead.
  const [reach, setReach] = useState(0);
  const [held, setHeld] = useState(false);
  const [away, setAway] = useState(false);
  const root = useRef<HTMLElement>(null);
  const touch = useRef<number | null>(null);
  // The phone version of the film on screens taller than they are wide.
  const [upright, setUpright] = useState(false);
  useEffect(() => {
    const tall = matchMedia(UPRIGHT);
    const look = () => setUpright(tall.matches);
    look();
    tall.addEventListener("change", look);
    return () => tall.removeEventListener("change", look);
  }, []);

  const go = (n: number) => {
    const to = ((n % total) + total) % total;
    // A picture once shown stays, so that the next one can fade in over it.
    setReach((r) => Math.max(r, at, to));
    setAt(to);
  };

  useEffect(() => {
    const ahead = () => setReach((r) => Math.max(r, Math.min(total - 1, at + 1)));
    const wait = setTimeout(ahead, at === 0 ? 2500 : 300);
    return () => clearTimeout(wait);
  }, [at, total]);

  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setAway(!e.isIntersecting), { threshold: 0.25 });
    watch.observe(root.current!);
    const hidden = () => setAway(document.hidden);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      watch.disconnect();
      document.removeEventListener("visibilitychange", hidden);
    };
  }, []);

  const still = held || away;
  const slide = slides[at];

  return (
    <section
      ref={root}
      className={styles.opening}
      data-opening
      data-place={slide.place}
      data-still={still || undefined}
      aria-roledescription="carousel"
      aria-label={opening.label}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
      onBlur={() => setHeld(false)}
      onPointerDown={(e) => {
        if (e.pointerType === "mouse") return;
        touch.current = e.clientX;
        setHeld(true);
      }}
      onPointerCancel={(e) => e.pointerType !== "mouse" && setHeld(false)}
      onPointerUp={(e) => {
        if (e.pointerType !== "mouse") setHeld(false);
        const from = touch.current;
        touch.current = null;
        if (from !== null && Math.abs(e.clientX - from) > 45) go(at + (e.clientX < from ? 1 : -1));
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(at + 1);
        if (e.key === "ArrowLeft") go(at - 1);
      }}
    >
      {slides.map((s, i) => (
        <div key={s.title} className={styles.slide} data-on={i === at || undefined} data-place={s.place} aria-hidden={i !== at}>
          <div className={styles.frame}>
            {i <= reach || i === at ? <Picture slide={s} first={i === 0} /> : null}
            {s.film ? <Loop src={upright ? s.film.phone : s.film.wide} active={i === at} key={upright ? "tall" : "wide"} className={styles.film} /> : null}
          </div>
        </div>
      ))}
      <div className={styles.shade} aria-hidden />

      <div className={`wrap ${styles.over}`}>
        {/* All the words share one place, so the tallest sets the height and nothing jumps between slides. */}
        <div className={styles.stack}>
          {slides.map((s, i) => {
            const Heading = i === 0 ? "h1" : "h2";
            return (
              <div key={s.title} className={styles.words} data-place={s.place} data-on={i === at || undefined} role="group" aria-roledescription="slide" aria-label={controls.slide.replace("{n}", String(i + 1)).replace("{total}", String(total))}>
                <p className={styles.eyebrow}>{s.eyebrow}</p>
                <Heading className={styles.title}>{s.title}</Heading>
                <p className={styles.text}>{s.text}</p>
                <div className={styles.actions}>
                  <a href={s.cta.href} className="button button-light">
                    {s.cta.label}
                  </a>
                  <a
                    href={s.second.href}
                    className="button button-glass"
                    onClick={(e) => {
                      if (s.second.href !== "#film") return;
                      e.preventDefault();
                      window.dispatchEvent(new Event(OPEN_FILM));
                    }}
                  >
                    {s.second.label}
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        <div className={styles.controls}>
          <ol className={styles.lines}>
            {slides.map((s, i) => (
              <li key={s.title} data-done={i < at || undefined} data-on={i === at || undefined}>
                <span>
                  {/* The line fills as the slide is read; when it is full, the next slide comes. */}
                  {i === at ? <i onAnimationEnd={() => go(at + 1)} /> : <i />}
                </span>
                <button type="button" aria-current={i === at || undefined} aria-label={`${controls.slide.replace("{n}", String(i + 1)).replace("{total}", String(total))}: ${s.title}`} onClick={() => go(i)} />
              </li>
            ))}
          </ol>
          <button type="button" className={styles.round} onClick={() => go(at - 1)} aria-label={controls.previous}>
            <span className={styles.prev} aria-hidden />
          </button>
          <button type="button" className={styles.round} onClick={() => go(at + 1)} aria-label={controls.next}>
            <span className={styles.next} aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
}
