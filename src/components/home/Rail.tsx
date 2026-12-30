"use client";
import { Children, type ReactElement, useRef } from "react";
import { useLoop } from "@/components/slider/useLoop";
import styles from "./Rail.module.css";

/**
 * A row of cards. On a desktop three or four cards fill the page as an even grid; more than that, or a
 * narrower screen, and the row goes round, with the next card running off the edge.
 */
export function Rail({ label, labels, className, children }: { label: string; labels: { previous: string; next: string }; className?: string; children: React.ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const items = Children.toArray(children) as ReactElement<Record<string, unknown>>[];
  const { laid, looping, move } = useLoop(list, items);

  return (
    <div className={styles.rail} data-few={items.length <= 4 || undefined}>
      <ul ref={list} data-row className={`${styles.list} ${className ?? ""}`} aria-label={label}>
        {laid}
      </ul>
      {!looping ? null : (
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
