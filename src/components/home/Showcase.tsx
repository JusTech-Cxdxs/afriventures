"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BrandFilm } from "@/components/page/BrandFilm";
import type { Brand } from "@/content/types";
import styles from "./Showcase.module.css";

/** The vehicle brands: round tabs, one large picture or silent film, and a soft change between them. */
export function Showcase({ brands, labels, label }: { brands: Brand[]; labels: { pause: string; play: string }; label: string }) {
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState<number[]>([0]);
  const tabs = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);
  const brand = brands[at];

  const go = (n: number) => {
    const next = (n + brands.length) % brands.length;
    setAt(next);
    setSeen((s) => (s.includes(next) ? s : [...s, next]));
  };

  useEffect(() => {
    const row = tabs.current!;
    const tab = row.children[at] as HTMLElement;
    row.scrollTo({ left: tab.offsetLeft - row.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  }, [at]);

  return (
    <div className={styles.showcase}>
      <div
        ref={tabs}
        className={styles.tabs}
        role="tablist"
        aria-label={label}
        onKeyDown={(e) => {
          const way = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!way) return;
          go(at + way);
          (e.currentTarget.children[(at + way + brands.length) % brands.length] as HTMLElement).focus();
        }}
      >
        {brands.map((b, i) => (
          <button key={b.id} type="button" role="tab" id={`tab-${b.id}`} aria-selected={i === at} aria-controls="brand-panel" tabIndex={i === at ? 0 : -1} onClick={() => go(i)}>
            {b.name}
          </button>
        ))}
      </div>

      <div id="brand-panel" role="tabpanel" aria-labelledby={`tab-${brand.id}`} className={styles.panel}>
        <div
          className={styles.stage}
          onPointerDown={(e) => {
            if (e.pointerType !== "mouse") touch.current = e.clientX;
          }}
          onPointerUp={(e) => {
            const from = touch.current;
            touch.current = null;
            if (from !== null && Math.abs(e.clientX - from) > 45) go(at + (e.clientX < from ? 1 : -1));
          }}
        >
          {brands.map((b, i) =>
            seen.includes(i) ? (
              <div key={b.id} className={styles.view} data-on={i === at || undefined}>
                <Image src={b.picture.src} alt={b.picture.alt} fill sizes="(min-width: 64rem) 60rem, 130vw" quality={90} />
                {i === at && b.film ? <BrandFilm src={b.film} name={b.name} labels={labels} /> : null}
              </div>
            ) : null,
          )}
        </div>
        <div key={brand.id} className={styles.words}>
          <h3>{brand.name}</h3>
          <p>{brand.text}</p>
          <a href={brand.link.href} className="more" target="_blank" rel="noopener noreferrer">
            {brand.link.label}
          </a>
        </div>
      </div>
    </div>
  );
}
