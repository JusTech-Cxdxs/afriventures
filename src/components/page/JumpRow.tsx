"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./JumpRow.module.css";

/** A row of links that can run off the screen: the edge fades and an arrow shows that there is more. */
export function JumpRow({ className, children }: { className: string; children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null);
  const [more, setMore] = useState({ back: false, on: false });

  useEffect(() => {
    const ul = row.current!;
    const look = () => {
      const left = Math.abs(ul.scrollLeft);
      setMore({ back: left > 4, on: left + ul.clientWidth < ul.scrollWidth - 4 });
    };
    look();
    const watch = new ResizeObserver(look);
    watch.observe(ul);
    ul.addEventListener("scroll", look, { passive: true });
    return () => {
      watch.disconnect();
      ul.removeEventListener("scroll", look);
    };
  }, []);

  const move = (way: 1 | -1) => row.current!.scrollBy({ left: way * row.current!.clientWidth * 0.7, behavior: "smooth" });

  return (
    <div className={`wrap ${styles.frame}`}>
      <ul ref={row} className={className} data-back={more.back || undefined} data-on={more.on || undefined}>
        {children}
      </ul>
      {/* For the pointer only: by keyboard every link is reached with Tab and scrolls into view. */}
      {more.back ? <button type="button" className={`${styles.arrow} ${styles.back}`} onClick={() => move(-1)} tabIndex={-1} aria-hidden /> : null}
      {more.on ? <button type="button" className={`${styles.arrow} ${styles.on}`} onClick={() => move(1)} tabIndex={-1} aria-hidden /> : null}
    </div>
  );
}
