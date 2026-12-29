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
  // Where the row must stand once the cards have turned, and a step to take from there.
  const pending = useRef<{ place: number; then: number } | null>(null);
  const order = Array.from({ length: count }, (_, i) => (i + first) % count);
  // With three or more, one card waits on each side; with two, the next one waits ahead.
  const rest = count > 2 ? 1 : 0;

  const step = () => {
    const [a, b] = (track.current?.children ?? []) as unknown as HTMLElement[];
    return a && b ? b.offsetLeft - a.offsetLeft : 0;
  };
  const place = () => (step() ? Math.round((track.current?.scrollLeft ?? 0) / step()) : 0);
  const scrollTo = useCallback((to: number) => {
    const gentle = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.current?.scrollTo({ left: to * step(), behavior: gentle ? "smooth" : "instant" });
  }, []);

  /** Turns the cards so that the one now on show stands at `to`. */
  const turn = (to: number, then = 0) => {
    const by = place() - to;
    if (!by) return then ? scrollTo(to + then) : undefined;
    pending.current = { place: to, then };
    setFirst((f) => (f + by + count) % count);
  };

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const look = () => {
      const [a, b] = el.children as unknown as HTMLElement[];
      // Only a row wider than its box turns. Where less than a card lies beyond the edge, room is
      // added at the end, so that the row can still move on by a whole card.
      const spare = el.style.paddingRight ? parseFloat(el.style.paddingRight) - parseFloat(el.dataset.pad ?? "0") : 0;
      const over = el.scrollWidth - el.clientWidth - spare;
      const wide = Boolean(b) && over > 4;
      el.style.paddingRight = "";
      if (!wide) return setTurning(false);
      const step = b.offsetLeft - a.offsetLeft;
      if (over < step) {
        el.dataset.pad = String(parseFloat(getComputedStyle(el).paddingRight) || 0);
        el.style.paddingRight = `${Number(el.dataset.pad) + step - over}px`;
      }
      setTurning(true);
    };
    look();
    const size = new ResizeObserver(look);
    size.observe(el);
    return () => size.disconnect();
  }, [count]);

  // When turning begins the last card goes to the front, and the first stays in view.
  useLayoutEffect(() => {
    const to = turning ? (count - rest) % count : 0;
    pending.current = { place: turning ? rest : 0, then: 0 };
    setFirst(to);
  }, [turning, count]);

  // The cards have turned: the row is put where the card on show now stands, unseen.
  useLayoutEffect(() => {
    const el = track.current;
    const wanted = pending.current;
    if (!el || !wanted) return;
    pending.current = null;
    el.scrollTo({ left: wanted.place * step(), behavior: "instant" });
    if (wanted.then) requestAnimationFrame(() => scrollTo(wanted.place + wanted.then));
  }, [first]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout>;
    let touching = false;
    // After a swipe the cards turn again, ready for the next one.
    const settle = () => {
      if (!touching && turning && Math.abs(el.scrollLeft - place() * step()) < 12 && place() !== rest) turn(rest);
    };
    const later = () => {
      clearTimeout(timer);
      timer = setTimeout(settle, 160);
    };
    const scroll = () => {
      const end = !turning && el.scrollLeft >= el.scrollWidth - el.clientWidth - 4 && el.scrollLeft > 0;
      setAt(((end ? count - 1 : place()) + first) % count);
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
  }, [turning, first, count]);

  /** One card on (1) or back (-1), always in that direction. */
  const move = (way: number) => {
    const el = track.current;
    if (!el) return;
    const from = place();
    const most = step() ? Math.round((el.scrollWidth - el.clientWidth) / step()) : 0;
    if (turning && (from + way < 0 || from + way > most)) turn(way > 0 ? 0 : most, way);
    else scrollTo(from + way);
  };
  /** To a particular card. */
  const show = (card: number) => {
    const to = (card - first + count) % count;
    const el = track.current;
    const most = el && step() ? Math.round((el.scrollWidth - el.clientWidth) / step()) : 0;
    if (turning && to > most) {
      // It stands beyond the end: bring it round first.
      pending.current = { place: 0, then: 0 };
      setFirst(card);
    } else scrollTo(to);
  };

  return { order, at, turning, move, show };
}
