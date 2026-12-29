"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import type { Picture, SliderLabels } from "@/content/types";
import { Slider } from "./Slider";
import styles from "./Gallery.module.css";

/** All of a page's pictures, small; any of them opens the slider over the whole screen. */
export function Gallery({ title, pictures, labels }: { title: string; pictures: Picture[]; labels: SliderLabels }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  const show = (i: number) => {
    setOpen(i);
    dialog.current?.showModal();
  };

  return (
    <section className={`wrap ${styles.gallery}`}>
      <h2>{title}</h2>
      <ul>
        {/* A few pictures take double width, so the phone's three columns and the wider six both end on a full row. */}
        {pictures.map((p, i) => (
          <li key={p.src} data-phone={i < (3 - (pictures.length % 3)) % 3 || undefined} data-wide={i < (6 - (pictures.length % 6)) % 6 || undefined}>
            <button type="button" onClick={() => show(i)} aria-label={`${labels.open}: ${p.caption}`} aria-haspopup="dialog">
              <Image src={p.src} alt="" fill sizes="(min-width: 60rem) 30rem, (min-width: 40rem) 45vw, 60vw" quality={85} />
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} className={styles.viewer} aria-label={title} onClose={() => setOpen(null)}>
        <button type="button" className={styles.close} onClick={() => dialog.current?.close()}>
          {labels.close}
        </button>
        {open === null ? null : <Slider label={title} labels={labels} slides={pictures} variant="full" start={open} />}
      </dialog>
    </section>
  );
}
