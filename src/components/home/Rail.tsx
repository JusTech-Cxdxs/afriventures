"use client";
import { Children, useRef } from "react";
import { useEndless } from "@/components/slider/useEndless";
import styles from "./Rail.module.css";

/** A row of cards that slides sideways, with the next one peeking in. */
export function Rail({ label, labels, className, children }: { label: string; labels: { previous: string; next: string }; className?: string; children: React.ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const items = Children.toArray(children);
  const { order, turning, move } = useEndless(list, items.length);

  return (
    <div className={styles.rail}>
      <ul ref={list} className={`${styles.list} ${className ?? ""}`} aria-label={label}>
        {order.map((i) => items[i])}
      </ul>
      {!turning ? null : (
        <div className={`wrap ${styles.arrows}`}>
          <button type="button" onClick={() => move(-1)} aria-label={labels.previous}>
            ←
          </button>
          <button type="button" onClick={() => move(1)} aria-label={labels.next}>
            →
          </button>
        </div>
      )}
    </div>
  );
}
