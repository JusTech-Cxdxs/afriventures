"use client";
import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import type { SiteContent, Slide } from "@/content/types";
import styles from "./Opening.module.css";

type Props = { opening: SiteContent["home"]["opening"] };

// The same test as the stylesheet: screens taller than they are wide.
const UPRIGHT = "(max-aspect-ratio: 1/1)";

/** The silent film over the first still. It is fetched only after the page is ready. */
function Film({ film, running }: { film: NonNullable<Slide["film"]>; running: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string>();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const saving = net?.saveData || (net?.effectiveType && net.effectiveType !== "4g");
    if (saving || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let wait = 0;
    const start = () => (wait = window.setTimeout(() => setSrc(matchMedia(UPRIGHT).matches ? film.phone : film.wide), 2500));
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      clearTimeout(wait);
    };
  }, [film]);

  useEffect(() => {
    const el = video.current;
    if (!el || !src) return;
    if (running) el.play().catch(() => {});
    else el.pause();
  }, [running, src]);

  if (!src) return null;
  return <video ref={video} className={styles.film} data-shown={shown || undefined} src={src} muted loop playsInline aria-hidden onPlaying={() => setShown(true)} />;
}

function Picture({ slide, first }: { slide: Slide; first: boolean }) {
  const { picture, phone } = slide;
  if (phone) {
    const shared = { alt: picture.alt, fill: true, sizes: "100vw", quality: 75 } as const;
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
  return (
    <>
      {/* On upright screens a picture with a sign is shown whole, over a soft copy of itself. */}
      {picture.whole ? <Image src={picture.src} alt="" fill sizes="10vw" className={styles.haze} /> : null}
      <Image src={picture.src} alt={picture.alt} fill sizes="100vw" className={styles.picture} data-whole={picture.whole || undefined} style={{ "--focus": picture.focus ?? "50% 50%" } as React.CSSProperties} />
    </>
  );
}

export function Opening({ opening }: Props) {
  const { slides, controls } = opening;
  const total = slides.length;
  const [at, setAt] = useState(0);
  // Pictures are fetched as the show reaches them, one ahead.
  const [reach, setReach] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [away, setAway] = useState(false);
  const root = useRef<HTMLElement>(null);
  const touch = useRef<number | null>(null);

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

  const still = paused || held || away;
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
        if (e.pointerType !== "mouse") touch.current = e.clientX;
      }}
      onPointerUp={(e) => {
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
            {s.film ? <Film film={s.film} running={i === at && !paused && !away} /> : null}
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
                  <a href={s.second.href} className="button button-glass">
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
          <button type="button" className={`${styles.round} ${styles.pause}`} onClick={() => setPaused((p) => !p)} aria-label={paused ? controls.play : controls.pause}>
            <span className={paused ? styles.play : styles.bars} aria-hidden />
          </button>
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
