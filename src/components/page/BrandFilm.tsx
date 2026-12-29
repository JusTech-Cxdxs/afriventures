"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./BrandFilm.module.css";

/**
 * A short silent film laid over the brand's picture. It is fetched only when it comes on screen,
 * and not at all for visitors who ask for reduced motion or to save data.
 */
export function BrandFilm({ src, name, labels }: { src: string; name: string; labels: { pause: string; play: string } }) {
  const video = useRef<HTMLVideoElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [seen, setSeen] = useState(false);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    setAllowed(!saving && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!allowed || !el) return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 });
    watch.observe(el);
    return () => watch.disconnect();
  }, [allowed]);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (seen && !paused) {
      if (!el.getAttribute("src")) el.src = src;
      el.play().catch(() => setPaused(true));
    } else el.pause();
  }, [seen, paused, src]);

  if (!allowed) return null;
  return (
    <>
      <video ref={video} className={styles.film} data-running={running || undefined} muted loop playsInline preload="none" aria-hidden onPlaying={() => setRunning(true)} />
      <button type="button" className={styles.control} onClick={() => setPaused((p) => !p)} aria-label={`${paused ? labels.play : labels.pause}: ${name}`}>
        <span className={paused ? styles.play : styles.bars} aria-hidden />
      </button>
    </>
  );
}
