"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./Loop.module.css";

type Props = {
  src: string;
  /** False while its slide or tab is not the one on show */
  active?: boolean;
  /** When given, the film plays once and then calls this, in place of looping */
  onEnded?: () => void;
  className?: string;
  /** "whole" keeps a very wide film in its own shape, never enlarged to fill */
  fit?: "cover" | "whole";
};

/**
 * A silent film laid over a picture. It starts by itself, has no buttons, and runs only while it is
 * on screen. The picture underneath stays until it is really playing, and stays for good when the
 * visitor asks for reduced motion or to save data, or the phone refuses to start it.
 */
export function Loop({ src, active = true, onEnded, className = "", fit = "cover" }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [seen, setSeen] = useState(false);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saving || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The page and its first picture come first.
    const start = () => setAllowed(true);
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!allowed || !el) return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.25 });
    watch.observe(el);
    return () => watch.disconnect();
  }, [allowed]);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (seen && active) {
      if (!el.getAttribute("src")) el.src = src;
      // Set in code as well: browsers only start a film by itself when it is muted.
      el.muted = true;
      el.play().catch(() => {});
    } else el.pause();
  }, [seen, active, src]);

  if (!allowed) return null;
  return (
    <video
      ref={video}
      className={`${styles.film} ${fit === "whole" ? styles.whole : ""} ${className}`}
      data-running={running || undefined}
      muted
      loop={!onEnded}
      playsInline
      preload="none"
      disablePictureInPicture
      aria-hidden
      onPlaying={() => setRunning(true)}
      onEnded={onEnded}
    />
  );
}
