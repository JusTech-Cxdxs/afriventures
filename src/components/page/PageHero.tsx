"use client";
import Image from "next/image";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Picture, SliderLabels } from "@/content/types";
import { Moving } from "@/components/home/Moving";
import { SlideFilm } from "@/components/home/SlideFilm";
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
  // Films: whether they may play, the version for upright screens, and how this showing is going.
  const [films, setFilms] = useState(false);
  const [upright, setUpright] = useState(false);
  const [covered, setCovered] = useState(true);
  const [state, setState] = useState<{ turn: number; is: "playing" | "moving" | "ended" | "refused"; seconds: number } | null>(null);
  const [turn, setTurn] = useState(0);
  const now = state?.turn === turn ? state : null;
  const film = films ? pictures[at]?.film : undefined;

  const go = (to: number) => {
    const next = (to + count) % count;
    setReach((r) => Math.max(r, next));
    setAt(next);
    setTurn((t) => t + 1);
  };

  useEffect(() => {
    if (count < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watch = new IntersectionObserver(([e]) => setAuto(e.isIntersecting), { threshold: 0.3 });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, [count]);

  useEffect(() => {
    const tall = matchMedia("(max-aspect-ratio: 1/1)");
    const look = () => setUpright(tall.matches);
    look();
    tall.addEventListener("change", look);
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    setFilms(!saving && !matchMedia("(prefers-reduced-motion: reduce)").matches);
    const lift = () => setCovered(false);
    if ("covered" in document.documentElement.dataset) window.addEventListener("welcome:lift", lift, { once: true });
    else lift();
    return () => {
      tall.removeEventListener("change", look);
      window.removeEventListener("welcome:lift", lift);
    };
  }, []);

  const moving = auto && !held && !covered;
  useEffect(() => {
    if (!moving) return;
    const fetch = setTimeout(() => setReach((r) => Math.max(r, (at + 1) % count)), 2500);
    // A film that plays sets its own time; if it will not start, the slide goes on as a picture does.
    const wait = !film || now?.is === "refused" ? 5500 : now?.is === "moving" ? (now.seconds - 0.8) * 1000 : now?.is === "ended" ? 0 : now?.is === "playing" ? (now.seconds + 4) * 1000 : 8000;
    const next = setTimeout(() => go(at + 1), wait);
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
                {p.film && films ? (
                  <SlideFilm
                    key={upright ? "tall" : "wide"}
                    film={p.film}
                    upright={upright}
                    active={i === at}
                    load={i === at || i <= reach}
                    away={!moving && !held}
                    stoodIn={i === at && now?.is === "moving"}
                    onPlaying={(seconds) => setState({ turn, is: "playing", seconds })}
                    onEnded={() => setState({ turn, is: "ended", seconds: 0 })}
                    onRefused={() => setState((s) => (s?.turn === turn && s.is === "moving" ? s : { turn, is: "refused", seconds: 0 }))}
                  />
                ) : null}
                {i === at && films && upright && p.film?.moving && (now?.is === "refused" || now?.is === "moving") ? (
                  <Moving key={turn} avif={p.film.moving.avif} webp={p.film.moving.webp} onShown={() => setState({ turn, is: "moving", seconds: Number(p.film!.moving!.seconds) || 6 })} />
                ) : null}
              </div>
            ) : null,
          )}
        </div>
      ) : null}
      <div className={`wrap ${styles.words}`}>
        {children}
        {count > 1 && labels ? (
          <div data-keep-clear className={styles.controls} role="group" aria-label={label}>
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
