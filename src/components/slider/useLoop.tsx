"use client";
import { cloneElement, type ReactElement, type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * A sideways row of cards without an end. Where the cards do not all fit, copies of them are set
 * before and after, at least a screen of them on each side, so that there is never a hole in either
 * direction. When the row comes to rest on a copy it is moved, unseen, to the card itself.
 * A row that fits, or that the page lays out as a grid, is left alone.
 */
export function useLoop(list: RefObject<HTMLElement | null>, items: ReactElement<Record<string, unknown>>[], { first = 0, onAt }: { first?: number; onAt?: (i: number) => void } = {}) {
  const count = items.length;
  const [copies, setCopies] = useState(0);
  const [at, setAt] = useState(first);
  const now = useRef(first);
  const target = useRef<number | null>(null);
  const tell = useRef(onAt);
  tell.current = onAt;

  const step = () => {
    const [a, b] = (list.current?.children ?? []) as unknown as HTMLElement[];
    return a && b ? b.offsetLeft - a.offsetLeft : 0;
  };
  const place = () => (step() ? Math.round(list.current!.scrollLeft / step()) : 0);
  const wrap = (i: number) => ((i % count) + count) % count;
  const real = (p: number) => copies * count + wrap(p);
  const jump = (p: number) => list.current!.scrollTo({ left: p * step(), behavior: "instant" });
  const glide = (p: number) => {
    target.current = p;
    const gentle = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.current!.scrollTo({ left: p * step(), behavior: gentle ? "smooth" : "instant" });
  };

  // How many copies each side needs, again whenever the row changes size.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const look = () => {
      const s = step();
      if (!s || getComputedStyle(el).display === "grid" && getComputedStyle(el).overflowX === "visible") return setCopies(0);
      const style = getComputedStyle(el);
      const room = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const needed = count * s - (parseFloat(style.columnGap) || 0);
      setCopies(needed <= room + 1 ? 0 : Math.max(1, Math.ceil(el.clientWidth / (count * s))));
    };
    look();
    const size = new ResizeObserver(() => {
      look();
      jump(place());
    });
    size.observe(el);
    return () => size.disconnect();
  }, [count]);

  // The copies have been laid: the card on show is put at the page's left line.
  useLayoutEffect(() => {
    const el = list.current;
    if (!el || !step()) return;
    // A link to something inside a card shows that card.
    const hash = decodeURIComponent(location.hash.slice(1));
    const asked = hash ? [...el.children].filter((c) => !c.hasAttribute("data-copy")).findIndex((c) => c.id === hash || c.querySelector(`[id="${CSS.escape(hash)}"]`)) : -1;
    if (asked >= 0) now.current = asked;
    target.current = null;
    jump(copies * count + now.current);
  }, [copies]);

  // Copies are for the eye and the finger only: not read out, not reached by keyboard, no second ids.
  useEffect(() => {
    const el = list.current;
    if (!el || !copies) return;
    const hush = () => {
      for (const c of el.querySelectorAll("[data-copy] [id], [data-copy][id]")) c.removeAttribute("id");
      for (const c of el.querySelectorAll('[data-copy] :is(a, button, input, select, textarea, [tabindex]):not([tabindex="-1"])')) c.setAttribute("tabindex", "-1");
    };
    hush();
    const watch = new MutationObserver(hush);
    watch.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ["tabindex", "id"] });
    return () => watch.disconnect();
  }, [copies]);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout>;
    let touching = false;
    const settle = () => {
      if (touching || !step() || Math.abs(el.scrollLeft - place() * step()) > 12) return;
      target.current = null;
      if (copies && place() !== real(place())) jump(real(place()));
      tell.current?.(now.current);
    };
    const later = () => {
      clearTimeout(timer);
      timer = setTimeout(settle, 140);
    };
    const scroll = () => {
      // Without copies, a row drawn to its far end shows its last card.
      const end = !copies && el.scrollLeft > 0 && el.scrollLeft >= el.scrollWidth - el.clientWidth - 2;
      now.current = end ? count - 1 : wrap(place());
      setAt(now.current);
      later();
    };
    const down = () => (touching = true);
    const up = () => {
      touching = false;
      later();
    };
    el.addEventListener("scroll", scroll, { passive: true });
    el.addEventListener("touchstart", down, { passive: true });
    el.addEventListener("touchend", up);
    el.addEventListener("touchcancel", up);
    return () => {
      clearTimeout(timer);
      el.removeEventListener("scroll", scroll);
      el.removeEventListener("touchstart", down);
      el.removeEventListener("touchend", up);
      el.removeEventListener("touchcancel", up);
    };
  }, [copies, count]);

  /** One card on (1) or back (-1). */
  const move = (way: number) => {
    const el = list.current;
    if (!el || !step()) return;
    let from = target.current ?? place();
    if (copies && from !== real(from)) {
      const shift = real(from) - from;
      el.scrollTo({ left: el.scrollLeft + shift * step(), behavior: "instant" });
      from += shift;
    }
    glide(from + way);
  };
  /** To a particular card. */
  const show = (i: number) => list.current && glide(copies * count + i);

  const set = (name: string) =>
    items.map((item) => cloneElement(item, { key: `${name}:${item.key}`, "data-copy": "", "aria-hidden": true }));
  const laid = copies
    ? [...Array.from({ length: copies }, (_, i) => set(`before${i}`)).flat(), ...items, ...Array.from({ length: copies }, (_, i) => set(`after${i}`)).flat()]
    : items;

  return { laid, at, looping: copies > 0, move, show };
}
