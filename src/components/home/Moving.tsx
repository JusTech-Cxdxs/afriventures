"use client";
import { useEffect, useState } from "react";
import styles from "./Opening.module.css";

// Each file is fetched once, and only when a film has been refused.
const files = new Map<string, Promise<Blob>>();
const fetched = (src: string) => {
  let file = files.get(src);
  if (!file) {
    file = fetch(src).then((r) => (r.ok ? r.blob() : Promise.reject(new Error(src))));
    file.catch(() => files.delete(src));
    files.set(src, file);
  }
  return file;
};

const readable = async (blob: Blob) => {
  const url = URL.createObjectURL(blob);
  const image = new window.Image();
  image.src = url;
  return image.decode().then(() => true, () => false).finally(() => URL.revokeObjectURL(url));
};

/** The film as a moving picture, for a phone that will not start a video before it is touched. */
export function Moving({ avif, webp, onShown }: { avif: string; webp: string; onShown: () => void }) {
  const [src, setSrc] = useState("");

  useEffect(() => {
    let url = "";
    let gone = false;
    (async () => {
      let file = await fetched(avif);
      if (!(await readable(file))) file = await fetched(webp);
      if (gone) return;
      // A new address each time, so that the moving picture begins at its first frame.
      url = URL.createObjectURL(file);
      setSrc(url);
    })().catch(() => {}); // the still picture stays
    return () => {
      gone = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [avif, webp]);

  return src ? (
    <picture>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" aria-hidden className={styles.film} data-running data-moving onLoad={onShown} />
    </picture>
  ) : null;
}
