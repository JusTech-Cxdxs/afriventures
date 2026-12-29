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
  /** The moving picture is standing in for it on this showing */
  stoodIn: boolean;
  onPlaying: (seconds: number) => void;
  onEnded: () => void;
  /** The phone would not start it (low power mode): the picture stays */
  onRefused: () => void;
};

/** A slide's silent film, over its still picture: the lighter file first, played once each time. */
export function SlideFilm({ film, upright, active, load, away, stoodIn, onPlaying, onEnded, onRefused }: Props) {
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
    if (!active) {
      // It goes on moving while its slide fades away.
      const later = setTimeout(() => el.pause(), 1100);
      return () => clearTimeout(later);
    }
    el.currentTime = 0;
    setRunning(false);
  }, [active]);

  useEffect(() => {
    const el = video.current!;
    // React sets these as properties only: they belong in the page as well.
    el.setAttribute("muted", "");
    if (!load) return;
    let timer: ReturnType<typeof setTimeout>;
    const touch = () => {
      // What is already showing is not started again. The touch only frees the film for later.
      if (!active || stoodIn) {
        el.muted = true;
        el.play().catch(() => {});
        el.pause();
      } else if (el.paused && !el.ended && !away) timer = setTimeout(play);
    };
    window.addEventListener("touchend", touch, { once: true });
    window.addEventListener("click", touch, { once: true });
    if (active && !stoodIn) {
      if (away) el.pause();
      else if (!el.ended) play();
    }
    return () => {
      clearTimeout(timer);
      window.removeEventListener("touchend", touch);
      window.removeEventListener("click", touch);
    };
  }, [active, load, away, usual, stoodIn]);

  return (
    <video
      ref={video}
      className={styles.film}
      data-running={running || undefined}
      autoPlay={active && !away && !stoodIn}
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
      // The show moves on a moment before the end, while the film is still in movement.
      onTimeUpdate={(e) => {
        const el = e.currentTarget;
        if (active && el.duration - el.currentTime <= 0.85) onEnded();
      }}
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
