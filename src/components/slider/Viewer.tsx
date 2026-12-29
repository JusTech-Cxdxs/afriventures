"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Picture, SliderLabels } from "@/content/types";
import styles from "./Viewer.module.css";

type Props = { title: string; pictures: Picture[]; labels: SliderLabels; open: number | null; change: (to: number | null) => void };

/**
 * One picture over the whole screen, never cut. Buttons, swipe, keyboard arrows and Escape move and
 * close it; so do a tap beside the picture and the phone's own back button.
 */
export function Viewer({ title, pictures, labels, open, change }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const from = useRef<[number, number] | null>(null);
  const swiped = useRef(false);
  // The last picture shown stays in place while the viewer closes.
  const [last, setLast] = useState(0);
  const count = pictures.length;
  const at = open ?? last;
  const shown = open !== null;

  const go = (to: number) => change((to + count) % count);

  useEffect(() => {
    if (open !== null) setLast(open);
  }, [open]);

  // Opening adds a step to the history, so that "back" closes the viewer and stays on the page.
  useEffect(() => {
    if (!shown) return;
    dialog.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    window.history.pushState({ viewer: true }, "");
    const back = () => change(null);
    window.addEventListener("popstate", back);
    return () => {
      window.removeEventListener("popstate", back);
      document.documentElement.style.overflow = "";
      dialog.current?.close();
      if (window.history.state?.viewer) window.history.back();
    };
  }, [shown, change]);

  useEffect(() => {
    const row = strip.current;
    const small = row?.children[at] as HTMLElement | undefined;
    if (row && small) row.scrollTo({ left: small.offsetLeft - row.clientWidth / 2 + small.clientWidth / 2 });
  }, [at, shown]);

  /** Whether a point lies on the picture itself, which sits inside a larger box. */
  const onPicture = (box: HTMLElement, x: number, y: number) => {
    const img = box.querySelector("img");
    if (!img?.naturalWidth) return true;
    const r = img.getBoundingClientRect();
    const scale = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
    return Math.abs(x - r.left - r.width / 2) <= (img.naturalWidth * scale) / 2 && Math.abs(y - r.top - r.height / 2) <= (img.naturalHeight * scale) / 2;
  };

  const picture = pictures[at];
  return (
    <dialog
      ref={dialog}
      className={styles.viewer}
      aria-label={title}
      onClose={() => change(null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(at + 1);
        if (e.key === "ArrowLeft") go(at - 1);
      }}
    >
      {shown ? (
        <>
          <p className={styles.count} aria-live="polite">
            {at + 1} / {count}
          </p>
          <button type="button" className={`${styles.round} ${styles.close}`} onClick={() => change(null)} aria-label={labels.close} autoFocus>
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>

          <div
            className={`waits ${styles.stage}`}
            onPointerDown={(e) => {
              from.current = [e.clientX, e.clientY];
              swiped.current = false;
            }}
            onPointerUp={(e) => {
              const start = from.current;
              from.current = null;
              if (!start || count < 2) return;
              const dx = e.clientX - start[0];
              if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - start[1])) {
                swiped.current = true;
                go(at + (dx < 0 ? 1 : -1));
              }
            }}
            onClick={(e) => !swiped.current && !onPicture(e.currentTarget, e.clientX, e.clientY) && change(null)}
          >
            <Image key={picture.src} src={picture.src} alt={picture.alt} fill sizes="100vw" quality={90} draggable={false} />
          </div>

          {picture.caption ? <p className={styles.caption}>{picture.caption}</p> : <span className={styles.caption} />}

          {count > 1 ? (
            <>
              <button type="button" className={`${styles.round} ${styles.previous}`} onClick={() => go(at - 1)} aria-label={labels.previous}>
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button type="button" className={`${styles.round} ${styles.next}`} onClick={() => go(at + 1)} aria-label={labels.next}>
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <div ref={strip} className={styles.strip}>
                {pictures.map((p, i) => (
                  <button key={p.src} type="button" aria-label={labels.position.replace("{n}", String(i + 1)).replace("{total}", String(count))} aria-current={i === at || undefined} onClick={() => change(i)}>
                    <Image src={p.src} alt="" fill sizes="6rem" quality={85} />
                  </button>
                ))}
              </div>
            </>
          ) : null}
        </>
      ) : null}
    </dialog>
  );
}
