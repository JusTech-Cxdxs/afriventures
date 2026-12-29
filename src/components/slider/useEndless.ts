"use client";
import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * A sideways row without an end. The cards are turned round like a wheel, so that there is always one
 * before and one after the card on show: moving on never runs back to the start. A row whose cards all
 * fit is left as it is.
 */
export function useEndless(track: RefObject<HTMLElement | null>, count: number) {
  // Which card stands first in the page, and whether the row is wider than its box.
  const [first, setFirst] = useState(0);
  const [turning, setTurning] = useState(false);
  const [at, setAt] = useState(0);
  const shift = useRef(0);
  const order = Array.from({ length: count }, (_, i) => (i + first) % count);

  const step = () => {
    const [a, b] = (track.current?.children ?? []) as unknown as HTMLElement[];
    return a && b ? b.offsetLeft - a.offsetLeft : 0;
  };

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const look = () => {
      const [a, b] = el.children as unknown as HTMLElement[];
      // Turning needs one card to spare on each side of those in view.
      const wide = Boolean(b) && (b.offsetLeft - a.offsetLeft) * (count - 1) >= el.clientWidth - 4;
      setTurning(wide && count > 1);
    };
    look();
    const size = new ResizeObserver(look);
    size.observe(el);
    return () => size.disconnect();
  }, [count]);

  // When turning begins the last card goes to the front, and the first stays in view.
  useLayoutEffect(() => {
    shift.current = 0;
    if (turning) {
      shift.current = -1;
      setFirst(count - 1);
    } else {
      setFirst(0);
    }
  }, [turning, count]);

  // Cards have moved from one end to the other: the row is moved as far, unseen.
  useLayoutEffect(() => {
    const el = track.current;
    if (!el || !shift.current) return;
    const to = el.scrollLeft - shift.current * step();
    shift.current = 0;
    el.scrollTo({ left: to, behavior: "instant" });
  }, [first]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout>;
    let touching = false;
    const place = () => (step() ? Math.round(el.scrollLeft / step()) : 0);
    const settle = () => {
      if (touching) return;
      const by = place() - 1;
      if (turning && by && Math.abs(el.scrollLeft - place() * step()) < 2) {
        shift.current = by;
        setFirst((f) => (f + by + count) % count);
      }
    };
    const scroll = () => {
      const n = turning ? place() : el.scrollLeft >= el.scrollWidth - el.clientWidth - 4 && el.scrollLeft > 0 ? count - 1 : place();
      setAt((((n + first) % count) + count) % count);
      clearTimeout(timer);
      timer = setTimeout(settle, 140);
    };
    const down = () => (touching = true);
    const up = () => {
      touching = false;
      clearTimeout(timer);
      timer = setTimeout(settle, 140);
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
  }, [turning, first, count]);

  const scrollTo = useCallback((place: number) => {
    const gentle = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.current?.scrollTo({ left: place * step(), behavior: gentle ? "smooth" : "instant" });
  }, []);
  /** One card on (1) or back (-1). */
  const move = useCallback((way: number) => scrollTo(Math.round((track.current?.scrollLeft ?? 0) / (step() || 1)) + way), [scrollTo]);
  /** To a particular card. */
  const show = useCallback((card: number) => scrollTo((card - first + count) % count), [first, count, scrollTo]);

  return { order, at, turning, move, show };
}
