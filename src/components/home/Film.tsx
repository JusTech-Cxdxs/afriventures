"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Picture, SiteContent } from "@/content/types";
import { BrandScene, GLOBE_PICTURE } from "@/components/BrandScene";
import styles from "./Film.module.css";

/** Any "watch the video" link on the page can open the corporate video. */
export const OPEN_FILM = "open-film";

/** The corporate video on a full-width picture. Nothing of it is fetched until someone taps play. */
export function Film({ film, picture, children }: { film: SiteContent["film"]; picture: Picture; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  // Called straight from the tap, so that the browser lets the sound start.
  const open = () => {
    const el = video.current!;
    if (!el.getAttribute("src")) el.src = film.url;
    dialog.current!.showModal();
    el.play().catch(() => {});
  };

  useEffect(() => {
    window.addEventListener(OPEN_FILM, open);
    return () => window.removeEventListener(OPEN_FILM, open);
  });

  return (
    <div className={styles.frame} data-globe={picture.src === GLOBE_PICTURE || undefined}>
      <button type="button" className={styles.cover} onClick={open} aria-label={`${film.playLabel}, ${film.length}`}>
        <span className={styles.stage}>
          {picture.src === GLOBE_PICTURE ? (
            <BrandScene alt={picture.alt} sizes="(max-width: 48rem) 140vw, 100vw" />
          ) : (
            <Image src={picture.src} alt={picture.alt} fill sizes="(max-aspect-ratio: 1/1) 340vw, 100vw" quality={90} />
          )}
        </span>
        <span className={styles.control} aria-hidden>
          <span className={styles.play} />
          <span className={styles.label}>
            {film.title} · {film.length}
          </span>
        </span>
      </button>
      <div className={styles.intro}>{children}</div>
      <dialog ref={dialog} className={styles.theatre} aria-label={film.title} onClose={() => video.current?.pause()} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        <button type="button" className={styles.close} onClick={() => dialog.current!.close()} aria-label={film.closeLabel}>
          ✕
        </button>
        <video ref={video} poster={film.poster.src} controls playsInline preload="none" />
      </dialog>
    </div>
  );
}
