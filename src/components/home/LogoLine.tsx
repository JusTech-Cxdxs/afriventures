"use client";
import { type ReactNode, useEffect, useRef } from "react";
import styles from "./LogoLine.module.css";

const SPEED = 40; // pixels a second

/** A line of logos that moves by itself, waits under the pointer or a finger, and can be swiped. */
export function LogoLine({ label, children }: { label: string; children: ReactNode[] }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const line = box.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let at = line.scrollLeft;
    let before = 0;
    let held = 0; // the time until which the reader has the line
    let frame = requestAnimationFrame(function move(now) {
      const half = line.scrollWidth / 2;
      if (now < held || line.matches(":focus-within")) at = line.scrollLeft;
      else at += (Math.min(now - (before || now), 50) / 1000) * SPEED;
      before = now;
      // The second copy looks the same as the first, so stepping back by one copy cannot be seen.
      const wrapped = at >= half ? at - half : at < 1 && held > now ? at + half - 2 : at;
      if (wrapped !== at || now >= held) line.scrollLeft = at = wrapped;
      frame = requestAnimationFrame(move);
    });
    const hold = (ms: number) => () => (held = performance.now() + ms);
    const events: [string, () => void][] = [
      ["pointerenter", hold(Infinity)],
      ["pointerleave", hold(1500)],
      ["touchstart", hold(Infinity)],
      ["touchend", hold(2500)],
      ["touchcancel", hold(2500)],
    ];
    events.forEach(([name, run]) => line.addEventListener(name, run, { passive: true }));
    return () => {
      cancelAnimationFrame(frame);
      events.forEach(([name, run]) => line.removeEventListener(name, run));
    };
  }, []);

  return (
    <div ref={box} className={styles.line} role="group" aria-label={label} tabIndex={0}>
      <div>
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1} inert={copy === 1}>
            {children}
          </ul>
        ))}
      </div>
    </div>
  );
}
