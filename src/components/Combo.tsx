"use client";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { marked, plainly, rank } from "@/lib/finder";
import styles from "./Combo.module.css";

export type Choice = {
  value: string;
  label: string;
  also?: string[];
  /** Stays under every other match: "Niger" typed on the way to "Nigeria" must not put it first. */
  last?: boolean;
};

type Props = {
  options: Choice[];
  /** The words above the field. */
  label?: React.ReactNode;
  /** The name it is sent under with its form. */
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** A choice must be made before the form is sent. */
  required?: boolean;
  /** Shown while nothing is chosen. */
  placeholder?: string;
  /** Words that are not in the list may be kept too. */
  free?: boolean;
  disabled?: boolean;
  /** Always one of the choices: nothing to clear. */
  fixed?: boolean;
  /** Choosing does something at once, so only a row picked on purpose counts. */
  acts?: boolean;
  maxLength?: number;
  "aria-label"?: string;
  words?: { none: string; clear: string; open: string };
};

const WORDS = { none: "No match", clear: "Clear", open: "Show the list" };

/** A field that opens a list and narrows it as one types. The one dropdown of the website and the admin. */
export function Combo({ options, label: title, name, value, defaultValue, onChange, required, placeholder, free, disabled, fixed, acts, maxLength, words = WORDS, ...rest }: Props) {
  const [inner, setInner] = useState(defaultValue ?? value ?? "");
  const chosen = value ?? inner;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLSpanElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  const current = options.find((o) => o.value === chosen);
  // The empty choice of a required field is only its placeholder.
  const offered = required ? options.filter((o) => o.value !== "") : options;
  const found = query
    ? offered.map((o, i) => ({ o, i, r: rank(query, o.label, o.also) })).filter((x) => x.r !== null).sort((a, b) => Number(a.o.last ?? false) - Number(b.o.last ?? false) || a.r! - b.r! || a.i - b.i).map((x) => x.o)
    : offered;
  const picked = current && !(required && current.value === "") ? current.label : free ? chosen : "";

  // New data from the server puts the field where it now stands.
  const [given, setGiven] = useState(defaultValue);
  if (given !== defaultValue) {
    setGiven(defaultValue);
    setInner(defaultValue ?? "");
  }

  const set = (next: string) => {
    if (next === chosen) return;
    // Heard by the warning about unsaved changes, as typing is.
    box.current?.dispatchEvent(new Event("input", { bubbles: true }));
    setInner(next);
    onChange?.(next);
  };
  const show = () => {
    if (disabled || open) return;
    setQuery(null);
    setActive(Math.max(0, offered.findIndex((o) => o.value === chosen)));
    setOpen(true);
  };
  const hide = useCallback(() => {
    setOpen(false);
    setQuery(null);
  }, []);
  const take = (o: Choice) => {
    set(o.value);
    hide();
  };

  /** Under the field, or over it when there is more room there; never past the edge of the screen. */
  const place = useCallback(() => {
    const at = box.current?.getBoundingClientRect();
    const el = list.current;
    if (!at || !el) return;
    // The part of the page left visible by the keyboard of a phone.
    const view = window.visualViewport;
    const top = view?.offsetTop ?? 0;
    const bottom = top + (view?.height ?? window.innerHeight);
    const wide = document.documentElement.clientWidth;
    const under = bottom - at.bottom - 8;
    const over = at.top - top - 8;
    const up = under < 220 && over > under;
    const width = Math.min(Math.max(at.width, 224), wide - 16);
    el.style.width = `${width}px`;
    el.style.left = `${Math.max(8, Math.min(at.left, wide - width - 8))}px`;
    el.style.maxHeight = `${Math.max(132, Math.min(336, up ? over : under))}px`;
    el.style.top = up ? "auto" : `${at.bottom + 4}px`;
    el.style.bottom = up ? `${window.innerHeight - at.top + 4}px` : "auto";
  }, []);

  useLayoutEffect(() => {
    const el = list.current;
    if (!open || !el) return;
    // The top layer: no card, dialog or moving block can cut the list off.
    if (el.showPopover && !el.matches(":popover-open")) el.showPopover();
    place();
  }, [open, place, found.length]);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node) && !list.current?.contains(e.target as Node)) hide();
    };
    const view = window.visualViewport;
    addEventListener("pointerdown", outside, true);
    addEventListener("scroll", place, true);
    addEventListener("resize", place);
    view?.addEventListener("resize", place);
    view?.addEventListener("scroll", place);
    return () => {
      removeEventListener("pointerdown", outside, true);
      removeEventListener("scroll", place, true);
      removeEventListener("resize", place);
      view?.removeEventListener("resize", place);
      view?.removeEventListener("scroll", place);
    };
  }, [open, place, hide]);

  // The row the arrows are on stays in sight.
  useEffect(() => {
    if (!open) return;
    const el = list.current;
    const row = el?.querySelector<HTMLElement>("[data-active]");
    if (!el || !row) return;
    if (row.offsetTop < el.scrollTop) el.scrollTop = row.offsetTop;
    else if (row.offsetTop + row.offsetHeight > el.scrollTop + el.clientHeight) el.scrollTop = row.offsetTop + row.offsetHeight - el.clientHeight;
  }, [open, active, query]);

  // A form that is put back to its beginning puts this back too.
  useEffect(() => {
    const form = input.current?.form;
    if (!form) return;
    const reset = () => setInner(defaultValue ?? "");
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, [defaultValue]);

  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return show();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((a) => (found.length ? (a + step + found.length) % found.length : 0));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (found[active]) take(found[active]);
      else hide();
    } else if (e.key === "Escape" && open) {
      // Only the list closes, not a window around it.
      e.preventDefault();
      e.stopPropagation();
      hide();
    } else if (e.key === "Tab" && open) {
      if (!acts && query && found[active]) set(found[active].value);
      hide();
    }
  };

  const shown = query ?? picked;
  const clear = !required && !fixed && !disabled && chosen !== "" && (free || Boolean(current));
  const field = (
    <span className={styles.combo} ref={box} data-open={open || undefined} data-clear={clear || undefined}>
      <input
        ref={input}
        id={`${id}field`}
        className={styles.input}
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}list`}
        aria-autocomplete="list"
        aria-activedescendant={open && found[active] ? `${id}${active}` : undefined}
        aria-label={rest["aria-label"]}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="done"
        maxLength={maxLength}
        disabled={disabled}
        required={required}
        value={shown}
        placeholder={open ? picked || placeholder : placeholder ?? options.find((o) => o.value === "")?.label}
        onClick={show}
        onFocus={(e) => e.target.select()}
        onKeyDown={keys}
        onChange={(e) => {
          const typed = e.target.value;
          setOpen(true);
          setQuery(typed);
          setActive(0);
          // A browser filling the form in, or a whole name typed, is a choice already.
          const exact = offered.find((o) => plainly(o.label) === plainly(typed));
          if (free) set(typed);
          else if (exact && !acts) set(exact.value);
          else if (!typed && !fixed) set("");
        }}
        onBlur={() => {
          // Leaving with half a word typed keeps what was chosen before.
          if (!list.current?.matches(":hover")) hide();
        }}
      />
      {clear ? (
        <button
          type="button"
          className={styles.clear}
          aria-label={words.clear}
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            e.preventDefault();
            set("");
            setQuery(null);
            input.current?.focus();
          }}
        >
          ×
        </button>
      ) : null}
      <span className={styles.arrow} aria-hidden />
      {name ? <input type="hidden" name={name} value={chosen} disabled={disabled} /> : null}
      {open ? (
        <ul ref={list} id={`${id}list`} role="listbox" popover="manual" className={styles.list} onMouseDown={(e) => e.preventDefault()} onClick={(e) => e.preventDefault()}>
          {found.map((o, i) => {
            const [a, b, c] = marked(query ?? "", o.label);
            return (
              <li key={o.value} data-value={o.value} id={`${id}${i}`} role="option" aria-selected={o.value === chosen} data-active={i === active || undefined} onPointerMove={() => setActive(i)} onClick={() => take(o)}>
                {a}
                {b ? <mark>{b}</mark> : null}
                {c}
              </li>
            );
          })}
          {found.length ? null : <li className={styles.none} role="status">{words.none}</li>}
        </ul>
      ) : null}
    </span>
  );
  if (!title) return field;
  return (
    <div className={styles.field} data-field>
      <label htmlFor={`${id}field`}>{title}</label>
      {field}
    </div>
  );
}
