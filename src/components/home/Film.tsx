"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/content/types";
import styles from "./Film.module.css";

/** The corporate film. Nothing of the video is fetched until someone presses play. */
export function Film({ film }: { film: SiteContent["film"] }) {
  const [playing, setPlaying] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (playing) video.current?.focus();
  }, [playing]);

  return (
    <div className={styles.frame}>
      {playing ? (
        <video ref={video} src={film.url} poster={film.poster.src} controls autoPlay playsInline tabIndex={0} aria-label={film.title} />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={`${film.playLabel}, ${film.length}`}>
          <Image src={film.poster.src} alt={film.poster.alt} fill sizes="100vw" />
          <span className={styles.control} aria-hidden>
            <span className={styles.play} />
            <span className={styles.label}>
              {film.title} · {film.length}
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
