"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Viewer } from "@/components/slider/Viewer";
import type { SiteContent, SliderLabels } from "@/content/types";
import type { Shot } from "@/lib/article";
import styles from "./News.module.css";

/** A line under the header showing how far one has read; also counts the reading, without cookies. */
export function ReadingProgress({ slug }: { slug: string }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    navigator.sendBeacon?.("/api/view", JSON.stringify({ slug }));
    const follow = () => {
      const story = document.querySelector("article");
      if (!story || !bar.current) return;
      const { top, height } = story.getBoundingClientRect();
      bar.current.style.transform = `scaleX(${Math.min(1, Math.max(0, -top / Math.max(1, height - innerHeight)))})`;
    };
    follow();
    addEventListener("scroll", follow, { passive: true });
    addEventListener("resize", follow);
    return () => {
      removeEventListener("scroll", follow);
      removeEventListener("resize", follow);
    };
  }, [slug]);
  return <div className={styles.progress} ref={bar} aria-hidden />;
}

const marks = {
  WhatsApp: "M3.5 20.5 5 16a8.5 8.5 0 1 1 3.2 3.1ZM9 8.5c-.5 2.5 3.5 6.8 6.5 6.5l.8-1.6-2.3-1.1-.9 1c-1.3-.4-2.6-1.8-3-3l1-.9-1.1-2.3Z",
  LinkedIn: "M6.5 10v8M6.5 6.2v.1M11 18v-8M11 13.5c0-2 1.3-3.5 3.2-3.5s3.3 1.5 3.3 4v4",
  X: "m4 4 12 16h4L8 4ZM4 20l6.5-7M20 4l-6.5 7",
  email: "M3 6h18v12H3zM3 7l9 7 9-7",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
};
const Mark = ({ name }: { name: keyof typeof marks }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={marks[name]} />
  </svg>
);

/** Plain links to each service: no script of theirs is ever loaded. */
export function Share({ title, url, labels }: { title: string; url: string; labels: Pick<SiteContent["news"], "share" | "copy" | "copied"> }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    ["WhatsApp", `https://wa.me/?text=${t}%20${u}`],
    ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
    ["X", `https://twitter.com/intent/tweet?text=${t}&url=${u}`],
    ["email", `mailto:?subject=${t}&body=${u}`],
  ] as const;
  return (
    <div className={styles.share}>
      <span>{labels.share}</span>
      {links.map(([name, href]) => (
        <a key={name} href={href} target="_blank" rel="noopener" aria-label={`${labels.share}: ${name}`}>
          <Mark name={name} />
        </a>
      ))}
      <button
        type="button"
        aria-label={labels.copy}
        onClick={async () => {
          await navigator.clipboard.writeText(url).catch(() => prompt(labels.copy, url));
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
        }}
      >
        <Mark name="copy" />
      </button>
      <span role="status">{copied ? labels.copied : ""}</span>
    </div>
  );
}

/** Pictures side by side; any of them opens over the whole screen. */
export function ArticleGallery({ title, pictures, labels }: { title: string; pictures: Shot[]; labels: SliderLabels }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <ul className={styles.gallery}>
        {pictures.map((p, i) => (
          <li key={p.src + i}>
            <button type="button" className="waits" onClick={() => setOpen(i)} aria-label={`${labels.open}: ${p.caption || p.alt}`} aria-haspopup="dialog">
              <Image src={p.src} alt="" fill sizes="(min-width: 40rem) 15rem, 50vw" quality={85} />
            </button>
          </li>
        ))}
      </ul>
      <Viewer title={title} pictures={pictures} labels={labels} open={open} change={setOpen} />
    </>
  );
}
