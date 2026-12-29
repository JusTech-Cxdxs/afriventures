"use client";
import { useEffect, useRef, useState } from "react";
import type { Country, SiteContent } from "@/content/types";
import { land, points, shapes, viewBox } from "./map-shapes";
import styles from "./WorldMap.module.css";

const HOME = "NG";

/** A gentle curve from Nigeria to another country, and how long after the start it should begin. */
function route(code: string) {
  const [x1, y1] = points[HOME];
  const [x2, y2] = points[code];
  const length = Math.hypot(x2 - x1, y2 - y1);
  const d = `M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - length * 0.22} ${x2} ${y2}`;
  return { d, delay: (length / 700) * 1.1 };
}

const at = (seconds: number) => ({ "--delay": `${seconds.toFixed(2)}s` }) as React.CSSProperties;

export function WorldMap({ map }: { map: SiteContent["home"]["map"] }) {
  const [chosen, setChosen] = useState(HOME);
  const [draw, setDraw] = useState<"complete" | "waiting" | "drawing">("complete");
  const figure = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLUListElement>(null);
  const settle = useRef(0);
  const picked = useRef(0);
  const roles = [...new Set(map.countries.map((c) => c.role))];

  // The map draws itself outward from Nigeria, once. With reduced motion it is simply complete.
  useEffect(() => {
    const node = figure.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setDraw("waiting");
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        setDraw("drawing");
      },
      { threshold: 0.55 },
    );
    seen.observe(node);
    return () => seen.disconnect();
  }, []);

  /** Chooses a country and brings its card to the front of the row. */
  const pick = (code: string) => {
    setChosen(code);
    picked.current = Date.now();
    const row = cards.current!;
    const card = row.querySelector<HTMLElement>(`[data-code="${code}"]`)!.parentElement!;
    row.scrollTo({ left: card.offsetLeft - row.offsetLeft - parseFloat(getComputedStyle(row).paddingLeft), behavior: "smooth" });
  };

  /** Swiping the row lights up the country now at its front. */
  const swiped = () => {
    clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const row = cards.current!;
      if (Date.now() - picked.current < 900) return;
      const front = row.scrollLeft + row.offsetLeft + parseFloat(getComputedStyle(row).paddingLeft);
      const near = [...row.children].reduce((a, b) => (Math.abs((b as HTMLElement).offsetLeft - front) < Math.abs((a as HTMLElement).offsetLeft - front) ? b : a));
      setChosen(near.firstElementChild!.getAttribute("data-code")!);
    }, 140);
  };

  const shape = (c: Country) => {
    const common = {
      className: styles.country,
      "data-role": c.role,
      "data-chosen": c.code === chosen || undefined,
      style: at(c.code === HOME ? 0 : route(c.code).delay + 0.7),
      onClick: () => pick(c.code),
    };
    return shapes[c.code] ? <path key={c.code} d={shapes[c.code]} {...common} /> : <circle key={c.code} cx={points[c.code][0]} cy={points[c.code][1]} r={6} {...common} />;
  };

  return (
    <div className={styles.layout}>
      {/* The drawing repeats the list of countries beside it, which is what keyboards and screen readers use. */}
      <div ref={figure} className={styles.figure} data-draw={draw}>
        <svg viewBox={viewBox} aria-hidden focusable="false">
          <path d={land} className={styles.land} />
          {map.countries.map(shape)}
          {map.countries
            .filter((c) => c.code !== HOME)
            .map((c) => {
              const r = route(c.code);
              return (
                <g key={c.code}>
                  <path d={r.d} pathLength={1} className={styles.route} style={at(r.delay)} />
                  <circle cx={points[c.code][0]} cy={points[c.code][1]} r={4} className={styles.dot} style={at(r.delay + 0.9)} />
                </g>
              );
            })}
          <circle cx={points[HOME][0]} cy={points[HOME][1]} r={8} className={styles.origin} />
        </svg>
        <ul className={styles.legend}>
          {roles.map((r) => (
            <li key={r} data-role={r}>
              {map.legend[r]}
            </li>
          ))}
        </ul>
      </div>

      <p className="visually-hidden" id="choose-country">
        {map.choose}
      </p>
      <ul ref={cards} className={styles.cards} aria-labelledby="choose-country" onScroll={swiped}>
        {map.countries.map((c) => (
          <li key={c.code}>
            <button type="button" data-code={c.code} aria-pressed={c.code === chosen} onClick={() => pick(c.code)}>
              <span className={styles.role} data-role={c.role}>
                {map.legend[c.role]}
              </span>
              <span className={styles.name}>{c.name}</span>
              {c.facts.map((f) => (
                <span key={f} className={styles.fact}>
                  {f}
                </span>
              ))}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
