"use client";
import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { OPEN_FILM } from "./Film";
import { Moving } from "./Moving";
import { SlideFilm } from "./SlideFilm";
import type { SiteContent, Slide } from "@/content/types";
import styles from "./Opening.module.css";

type Props = { opening: SiteContent["home"]["opening"] };

// The same test as the stylesheet: screens taller than they are wide.
const UPRIGHT = "(max-aspect-ratio: 1/1)";
// How long a slide without a playing film stays, and how long the show waits for a film to start.
const STAY = 5500;
// The change begins this long before a film ends, so that it is still moving.
const EARLY = 0.8;
const WAIT = 8000;

function Picture({ slide, first, onReady }: { slide: Slide; first: boolean; onReady?: () => void }) {
  const { picture, phone } = slide;
  if (phone) {
    const shared = { alt: picture.alt, fill: true, sizes: "100vw", quality: 90 } as const;
    const { props: wide } = getImageProps({ ...shared, src: picture.src });
    const { props: upright } = getImageProps({ ...shared, src: phone });
    return (
      <picture>
        <source media={UPRIGHT} srcSet={upright.srcSet} sizes="100vw" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...wide} alt={picture.alt} className={styles.picture} style={{ ...wide.style, objectPosition: picture.focus }} fetchPriority={first ? "high" : "auto"} loading="eager" onLoad={onReady} ref={(img) => void (img?.complete && onReady?.())} />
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
  // Counts every change of slide, so that a slide shown again starts afresh.
  const [turn, setTurn] = useState(0);
  // Pictures are fetched as the show reaches them, one ahead.
  const [reach, setReach] = useState(0);
  const [held, setHeld] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [hidden, setHidden] = useState(false);
  // Whether films may play at all: unknown until the browser has been asked.
  const [films, setFilms] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  // True while the welcome screen covers the page: the show waits behind it.
  const [covered, setCovered] = useState(true);
  const [film, setFilm] = useState<{ turn: number; state: "playing" | "refused" | "moving" | "ended"; seconds: number } | null>(null);
  // Slides whose film is shown as a moving picture, and the showing each one belongs to.
  const [stood, setStood] = useState<Record<number, number>>({});
  const root = useRef<HTMLElement>(null);
  const touch = useRef<number | null>(null);
  const keyboard = useRef(false);
  // The phone versions on screens taller than they are wide.
  const [upright, setUpright] = useState(false);

  useEffect(() => {
    const tall = matchMedia(UPRIGHT);
    const look = () => setUpright(tall.matches);
    look();
    tall.addEventListener("change", look);
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    setFilms(!saving && !matchMedia("(prefers-reduced-motion: reduce)").matches);
    return () => tall.removeEventListener("change", look);
  }, []);

  useEffect(() => {
    const lift = () => setCovered(false);
    if (!("covered" in document.documentElement.dataset)) return lift();
    window.addEventListener("welcome:lift", lift, { once: true });
    return () => window.removeEventListener("welcome:lift", lift);
  }, []);

  const go = (n: number) => {
    const to = ((n % total) + total) % total;
    // A picture once shown stays, so that the next one can fade in over it.
    setReach((r) => Math.max(r, at, to));
    setAt(to);
    // The slide that is leaving keeps its moving picture while it fades; the one coming starts afresh.
    setStood((s) => (to !== at && s[at] !== undefined ? { [at]: s[at] } : {}));
    setTurn((t) => t + 1);
  };

  useEffect(() => {
    const ahead = () => setReach((r) => Math.max(r, Math.min(total - 1, at + 1)));
    const wait = setTimeout(ahead, at === 0 ? 2500 : 300);
    return () => clearTimeout(wait);
  }, [at, total]);

  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting), { threshold: 0.25 });
    watch.observe(root.current!);
    const look = () => setHidden(document.hidden);
    // Focus holds the show only for someone who is using the keyboard.
    const key = () => (keyboard.current = true);
    const pointer = () => (keyboard.current = false);
    const release = (e: PointerEvent) => e.pointerType !== "mouse" && setHeld(false);
    document.addEventListener("visibilitychange", look);
    window.addEventListener("keydown", key, true);
    window.addEventListener("pointerdown", pointer, true);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      watch.disconnect();
      document.removeEventListener("visibilitychange", look);
      window.removeEventListener("keydown", key, true);
      window.removeEventListener("pointerdown", pointer, true);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, []);

  const away = offscreen || hidden;
  const still = held || away || covered;
  const now = film?.turn === turn ? film : null;
  // A refused film gives way to the moving picture on phones and other upright screens.
  const standIn = upright && Boolean(slides[at].film?.moving);
  const hasFilm = films === true && Boolean(slides[at].film) && (now?.state !== "refused" || standIn);
  // What the show is waiting for, and for how long at most.
  const phase = !hasFilm ? "picture" : !now || now.state === "refused" ? "waiting" : now.state;
  const length = phase === "picture" ? STAY : phase === "waiting" ? WAIT : phase === "playing" ? now!.seconds * 1000 + 4000 : phase === "moving" ? (now!.seconds - EARLY) * 1000 : 0;

  // A timer moves the show on (never an animation: a phone may have those switched off). Time already
  // spent is kept while the show is held.
  const left = useRef({ key: "", time: 0 });
  useEffect(() => {
    const key = `${turn} ${phase}`;
    if (left.current.key !== key) left.current = { key, time: length };
    if (still || films === null) return;
    const started = Date.now();
    const next = setTimeout(() => go(at + 1), left.current.time);
    return () => {
      clearTimeout(next);
      left.current.time = Math.max(0, left.current.time - (Date.now() - started));
    };
  }, [turn, phase, still, films]);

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
      onFocus={() => keyboard.current && setHeld(true)}
      onBlur={() => setHeld(false)}
      onPointerDown={(e) => {
        if (e.pointerType === "mouse") return;
        touch.current = e.clientX;
        setHeld(true);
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
            {i <= reach || i === at ? <Picture slide={s} first={i === 0} onReady={i === 0 ? () => setReady(true) : undefined} /> : null}
            {s.film && films ? (
              <SlideFilm
                key={upright ? "tall" : "wide"}
                film={s.film}
                upright={upright}
                active={i === at}
                // The first film follows the first picture; the next is fetched while the first is on show.
                load={ready && (i === at || i <= reach || (at === 0 && i === 1 && film?.state === "playing"))}
                away={away || covered}
                stoodIn={i === at && stood[i] === turn}
                onPlaying={(seconds) => setFilm({ turn, state: "playing", seconds })}
                onEnded={() => setFilm({ turn, state: "ended", seconds: 0 })}
                onRefused={() => {
                  if (now?.state === "moving") return;
                  setFilm({ turn, state: "refused", seconds: 0 });
                  if (standIn) setStood((all) => ({ ...all, [i]: turn }));
                }}
              />
            ) : null}
            {films && upright && s.film?.moving && stood[i] !== undefined ? (
              <Moving
                key={stood[i]}
                avif={s.film.moving.avif}
                webp={s.film.moving.webp}
                onShown={() => stood[i] === turn && setFilm({ turn, state: "moving", seconds: Number(s.film!.moving!.seconds) || STAY / 1000 })}
              />
            ) : null}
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

        <div data-keep-clear className={styles.controls}>
          <ol className={styles.lines}>
            {slides.map((s, i) => (
              <li key={s.title} data-done={i < at || undefined} data-on={i === at || undefined}>
                <span>
                  {/* The line shows the time: the timer above is what moves the show on. */}
                  {i === at && phase !== "waiting" && films !== null ? (
                    <i key={`${turn} ${phase === "picture"}`} data-full={phase === "ended" || undefined} style={{ animationDuration: `${phase === "picture" ? STAY / 1000 : now?.seconds ? now.seconds - EARLY : 8}s` }} />
                  ) : (
                    <i />
                  )}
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
