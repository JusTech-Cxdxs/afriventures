"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./Rail.module.css";

/** A row of cards that slides sideways, with the next one peeking in. */
export function Rail({ label, labels, className, children }: { label: string; labels: { previous: string; next: string }; className?: string; children: React.ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: true });

  useEffect(() => {
    const el = list.current!;
    const look = () => setEnds({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    look();
    el.addEventListener("scroll", look, { passive: true });
    const size = new ResizeObserver(look);
    size.observe(el);
    return () => {
      el.removeEventListener("scroll", look);
      size.disconnect();
    };
  }, []);

  const move = (way: number) => list.current!.scrollBy({ left: way * list.current!.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div className={styles.rail}>
      <ul ref={list} className={`${styles.list} ${className ?? ""}`} aria-label={label}>
        {children}
      </ul>
      {ends.start && ends.end ? null : (
        <div className={`wrap ${styles.arrows}`}>
          <button type="button" onClick={() => move(-1)} disabled={ends.start} aria-label={labels.previous}>
            ←
          </button>
          <button type="button" onClick={() => move(1)} disabled={ends.end} aria-label={labels.next}>
            →
          </button>
        </div>
      )}
    </div>
  );
}
