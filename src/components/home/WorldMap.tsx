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
  const country = map.countries.find((c) => c.code === chosen) ?? map.countries[0];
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

  const shape = (c: Country) => {
    const common = {
      className: styles.country,
      "data-role": c.role,
      "data-chosen": c.code === chosen || undefined,
      style: at(c.code === HOME ? 0 : route(c.code).delay + 0.7),
      onClick: () => setChosen(c.code),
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

      <div className={styles.side}>
        <div className={styles.detail} aria-live="polite">
          <p className="eyebrow">{map.legend[country.role]}</p>
          <h3>{country.name}</h3>
          {country.facts.length ? (
            <ul>
              {country.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          ) : null}
        </div>
        <p className={styles.choose} id="choose-country">
          {map.choose}
        </p>
        <ul className={styles.list} aria-labelledby="choose-country">
          {map.countries.map((c) => (
            <li key={c.code}>
              <button type="button" aria-pressed={c.code === chosen} data-role={c.role} onClick={() => setChosen(c.code)}>
                {c.name}
                <span className="visually-hidden">, {map.legend[c.role]}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
