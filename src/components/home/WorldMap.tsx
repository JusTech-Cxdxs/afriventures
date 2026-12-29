"use client";
import { useEffect, useRef, useState } from "react";
import type { Country, SiteContent } from "@/content/types";
import { land, points, shapes, viewBox } from "./map-shapes";
import styles from "./WorldMap.module.css";

const HOME = "NG";
const [, , W, H] = viewBox.split(" ").map(Number);
// The countries named on the map on wide screens, and the side of its point each name sits on.
const NAMED: Record<string, "left" | "right" | "above" | "below"> = { NG: "left", CI: "below", KE: "right", ZA: "right", AE: "above", IN: "below", CN: "above", IM: "right" };

/** A gentle curve from Nigeria to another country, and how long after the start it should begin. */
function route(code: string) {
  const [x1, y1] = points[HOME];
  const [x2, y2] = points[code];
  const length = Math.hypot(x2 - x1, y2 - y1);
  const d = `M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - length * 0.22} ${x2} ${y2}`;
  return { d, delay: (length / 700) * 1.1 };
}

/** The country's own outline, small, for its card. */
function Outline({ code }: { code: string }) {
  const d = shapes[code];
  if (!d) return <svg viewBox="0 0 10 10" aria-hidden><circle cx="5" cy="5" r="3" /></svg>;
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  const xs = n.filter((_, i) => i % 2 === 0);
  const ys = n.filter((_, i) => i % 2 === 1);
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return (
    <svg viewBox={`${x} ${y} ${Math.max(...xs) - x} ${Math.max(...ys) - y}`} aria-hidden>
      <path d={d} />
    </svg>
  );
}

const vars = (seconds: number, more?: Record<string, string>) => ({ "--delay": `${seconds.toFixed(2)}s`, ...more }) as React.CSSProperties;
const place = (code: string) => ({ left: `${(points[code][0] / W) * 100}%`, top: `${(points[code][1] / H) * 100}%` });

type Props = { map: SiteContent["home"]["map"]; offices: SiteContent["offices"]; email: string };

/** Our companies in a country, each a link to write to it. */
function Companies({ list }: { list: SiteContent["offices"]["countries"][number]["companies"] }) {
  return list.map((x) => (
    <li key={x.name} className={styles.company}>
      <a href={`mailto:${x.email}`} title={x.email}>
        {x.name}
      </a>
    </li>
  ));
}

export function WorldMap({ map, offices, email }: Props) {
  const companies = (code: string) => offices.countries.find((o) => o.code === code)?.companies ?? [];
  const [chosen, setChosen] = useState(HOME);
  const [group, setGroup] = useState<Country["role"]>("origin");
  const [draw, setDraw] = useState<"complete" | "waiting" | "drawing">("complete");
  const [live, setLive] = useState(false);
  const [tap, setTap] = useState(0);
  const [all, setAll] = useState<Country | null>(null);
  const figure = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLUListElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const settle = useRef(0);
  const picked = useRef(0);
  const groups = [...new Set(map.countries.map((c) => c.role))];
  const listed = map.countries.filter((c) => c.role === group);
  const current = map.countries.find((c) => c.code === chosen)!;

  // The map draws itself outward from Nigeria, once, and moves only while it is on screen.
  useEffect(() => {
    const node = figure.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setDraw("waiting");
    const watch = new IntersectionObserver(
      ([e]) => {
        setLive(e.isIntersecting);
        if (e.intersectionRatio >= 0.45) setDraw("drawing");
      },
      { threshold: [0, 0.45] },
    );
    watch.observe(node);
    return () => watch.disconnect();
  }, []);

  const bring = (code: string, smooth = true) => {
    picked.current = Date.now();
    const row = cards.current!;
    const card = row.querySelector<HTMLElement>(`[data-code="${code}"]`);
    if (card) row.scrollTo({ left: card.offsetLeft - row.offsetLeft - parseFloat(getComputedStyle(row).paddingLeft), behavior: smooth ? "smooth" : "instant" });
  };

  /** Chooses a country and brings its card to the front of the row. */
  const pick = (code: string) => {
    setChosen(code);
    setTap((n) => n + 1);
    const role = map.countries.find((c) => c.code === code)!.role;
    if (role === group) return bring(code);
    setGroup(role);
    requestAnimationFrame(() => bring(code, false));
  };

  const tab = (role: Country["role"]) => {
    setGroup(role);
    setChosen(map.countries.find((c) => c.role === role)!.code);
    picked.current = Date.now();
    cards.current!.scrollTo({ left: 0 });
  };

  /** Swiping the row lights up the country now at its front. */
  const swiped = () => {
    clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const row = cards.current!;
      if (Date.now() - picked.current < 900) return;
      const front = row.scrollLeft + row.offsetLeft + parseFloat(getComputedStyle(row).paddingLeft);
      const near = [...row.children].reduce((a, b) => (Math.abs((b as HTMLElement).offsetLeft - front) < Math.abs((a as HTMLElement).offsetLeft - front) ? b : a));
      setChosen(near.getAttribute("data-code")!);
    }, 140);
  };

  const open = (c: Country) => {
    pick(c.code);
    setAll(c);
    panel.current!.showModal();
  };

  const shape = (c: Country) => {
    const common = {
      className: styles.country,
      "data-role": c.role,
      "data-lit": c.role === group || undefined,
      "data-chosen": c.code === chosen || undefined,
      style: vars(c.code === HOME ? 0 : route(c.code).delay + 0.7),
      onClick: () => pick(c.code),
    };
    return shapes[c.code] ? <path key={c.code} d={shapes[c.code]} {...common} /> : <circle key={c.code} cx={points[c.code][0]} cy={points[c.code][1]} r={6} {...common} />;
  };

  return (
    <div className={styles.layout}>
      {/* The drawing repeats the list of countries below it, which is what keyboards and screen readers use. */}
      <div ref={figure} className={styles.figure} data-draw={draw} data-live={live || undefined}>
        <div className={styles.stage}>
          {/* A faint globe that turns behind the map. */}
          <svg viewBox="-100 -100 200 200" className={styles.globe} aria-hidden focusable="false">
            <circle r="96" />
            {[-64, -32, 0, 32, 64].map((y) => (
              <path key={y} className={styles.parallel} d={`M${-Math.sqrt(96 * 96 - y * y).toFixed(1)} ${y}H${Math.sqrt(96 * 96 - y * y).toFixed(1)}`} />
            ))}
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <ellipse key={i} rx="96" ry="96" className={styles.meridian} style={vars(-i * 8)} />
            ))}
          </svg>
          <svg viewBox={viewBox} className={styles.map} aria-hidden focusable="false">
            <path d={land} className={styles.land} />
            {map.countries.map(shape)}
            {map.countries
              .filter((c) => c.code !== HOME)
              .map((c, i) => {
                const r = route(c.code);
                const [x, y] = points[c.code];
                return (
                  <g key={c.code} data-role={c.role} data-lit={c.role === group || undefined}>
                    <path d={r.d} pathLength={1} className={styles.route} style={vars(r.delay, { "--breathe": `${((i * 1.7) % 9).toFixed(1)}s` })} />
                    <path d={r.d} pathLength={1} className={styles.light} style={vars(2.4 + i * 0.55)} />
                    <circle cx={x} cy={y} r={9} className={styles.pulse} style={vars(2.4 + i * 0.35)} />
                    <circle cx={x} cy={y} r={4} className={styles.dot} style={vars(r.delay + 0.9)} />
                    {c.role === "insurance" ? <circle cx={x} cy={y} r={11} className={styles.halo} /> : null}
                  </g>
                );
              })}
            {chosen !== HOME ? <path key={`${chosen} ${tap}`} d={route(chosen).d} pathLength={1} className={styles.beam} data-role={current.role} /> : null}
            {tap ? <circle key={`flash ${tap}`} cx={points[chosen][0]} cy={points[chosen][1]} r={12} className={styles.flash} data-role={current.role} /> : null}
            <circle cx={points[HOME][0]} cy={points[HOME][1]} r={16} className={`${styles.pulse} ${styles.centre}`} />
            <circle cx={points[HOME][0]} cy={points[HOME][1]} r={15} className={styles.ring} />
            <circle cx={points[HOME][0]} cy={points[HOME][1]} r={5} className={styles.origin} />
          </svg>
          <div className={styles.names} role="group" aria-label={map.choose}>
            {map.countries
              .filter((c) => NAMED[c.code] || c.code === chosen)
              .map((c) => (
                <button key={c.code} type="button" aria-pressed={c.code === chosen} onClick={() => pick(c.code)} data-role={c.role} data-chosen={c.code === chosen || undefined} data-side={NAMED[c.code] ?? "above"} data-top={points[c.code][1] < H * 0.12 || undefined} data-edge={points[c.code][0] > W * 0.72 ? "right" : points[c.code][0] < W * 0.28 ? "left" : undefined} style={place(c.code)}>
                  <span>{c.name}</span>
                </button>
              ))}
          </div>
        </div>
      </div>

      <div className={styles.tabs} role="tablist" aria-label={map.choose}>
        {groups.map((r) => (
          <button key={r} type="button" role="tab" id={`group-${r}`} aria-selected={r === group} aria-controls="country-cards" data-role={r} onClick={() => tab(r)}>
            {map.legend[r]}
            <b>{map.countries.filter((c) => c.role === r).length}</b>
          </button>
        ))}
      </div>

      <ul ref={cards} id="country-cards" role="tabpanel" aria-labelledby={`group-${group}`} className={styles.cards} onScroll={swiped}>
        {listed.map((c) => (
          <li key={c.code} data-code={c.code} data-role={c.role} data-chosen={c.code === chosen || undefined}>
            <button type="button" className={styles.choose} aria-pressed={c.code === chosen} onClick={() => pick(c.code)}>
              <span className={styles.outline}>
                <Outline code={c.code} />
              </span>
              <span className={styles.role}>{map.legend[c.role]}</span>
              <span className={styles.name}>{c.name}</span>
            </button>
            <ul>
              {c.facts.slice(0, 3).map((f) => (
                <li key={f}>{f}</li>
              ))}
              {c.facts.length ? null : <Companies list={companies(c.code).slice(0, 3)} />}
            </ul>
            {(c.facts.length ? c.facts.length > 3 || companies(c.code).length : companies(c.code).length > 3) ? (
              <button type="button" className={styles.more} onClick={() => open(c)}>
                {map.seeAll} ({c.facts.length + companies(c.code).length})
              </button>
            ) : null}
            {/* Where we have no company of our own name, the group's address answers. */}
            {companies(c.code).length ? null : (
              <a className={styles.more} href={`mailto:${email}`}>
                {email}
              </a>
            )}
          </li>
        ))}
      </ul>

      <dialog ref={panel} className={styles.panel} aria-labelledby="panel-country" onClick={(e) => e.target === panel.current && panel.current.close()}>
        {all ? (
          <div data-role={all.role}>
            <p className={styles.role}>{map.legend[all.role]}</p>
            <h3 id="panel-country">{all.name}</h3>
            <ul>
              {all.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
              <Companies list={companies(all.code)} />
            </ul>
            <button type="button" onClick={() => panel.current!.close()}>
              {map.close}
            </button>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
