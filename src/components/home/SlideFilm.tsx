"use client";
import { useEffect, useRef, useState } from "react";
import type { Slide } from "@/content/types";
import styles from "./Opening.module.css";

type Props = {
  film: NonNullable<Slide["film"]>;
  upright: boolean;
  /** Its slide is the one on show */
  active: boolean;
  /** Time to start fetching it */
  load: boolean;
  /** The opening is out of sight */
  away: boolean;
  onPlaying: (seconds: number) => void;
  onEnded: () => void;
  /** The phone would not start it (low power mode): the picture stays */
  onRefused: () => void;
};

/** A slide's silent film, over its still picture: the lighter file first, played once each time. */
export function SlideFilm({ film, upright, active, load, away, onPlaying, onEnded, onRefused }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [running, setRunning] = useState(false);
  const light = upright ? film.light?.phone : film.light?.wide;
  const usual = upright ? film.phone : film.wide;

  const play = () => {
    const el = video.current!;
    // Set in code as well: browsers only start a film by itself when it is muted.
    el.muted = true;
    el.play().catch((error: Error) => error.name === "NotAllowedError" && onRefused());
  };

  useEffect(() => {
    if (load) video.current?.load();
  }, [load, usual]);

  // Each time its slide comes, the film starts from the beginning.
  useEffect(() => {
    const el = video.current!;
    if (!active) return el.pause();
    el.currentTime = 0;
    setRunning(false);
  }, [active]);

  useEffect(() => {
    const el = video.current!;
    if (!active || !load) return;
    if (away) return el.pause();
    if (!el.ended) play();
    // A phone that refused is asked again at the visitor's first touch.
    const again = () => el.paused && !el.ended && play();
    window.addEventListener("touchend", again, { once: true });
    window.addEventListener("click", again, { once: true });
    return () => {
      window.removeEventListener("touchend", again);
      window.removeEventListener("click", again);
    };
  }, [active, load, away, usual]);

  return (
    <video
      ref={video}
      className={styles.film}
      data-running={running || undefined}
      muted
      playsInline
      preload={load ? "auto" : "none"}
      disablePictureInPicture
      aria-hidden
      onPlaying={(e) => {
        setRunning(true);
        onPlaying(e.currentTarget.duration);
      }}
      onEnded={onEnded}
    >
      {load ? (
        <>
          {light ? <source src={light} type='video/mp4; codecs="hvc1"' /> : null}
          <source src={usual} type="video/mp4" />
        </>
      ) : null}
    </video>
  );
}
