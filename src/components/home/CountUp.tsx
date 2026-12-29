"use client";
import { useEffect, useRef } from "react";

/** A figure that counts up once when it scrolls into view. The real value is what the page is built with. */
export function CountUp({ value }: { value: string }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = el.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const digits = value.match(/[\d,]+/)?.[0];
    if (!digits) return;
    const target = Number(digits.replaceAll(",", ""));
    let frame = 0;
    const show = (n: number) => (node.textContent = value.replace(digits, n.toLocaleString("en-GB")));
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / 1400);
          show(Math.round(target * (1 - (1 - t) ** 3)));
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    seen.observe(node);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      node.textContent = value;
    };
  }, [value]);
  return (
    <>
      <span className="visually-hidden">{value}</span>
      <span ref={el} aria-hidden>
        {value}
      </span>
    </>
  );
}
