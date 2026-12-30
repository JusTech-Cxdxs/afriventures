"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Hit = { title: string; text?: string; href: string };
type Group = { label: string; hits: Hit[] };

const OPEN = "admin-search";
export const openSearch = () => window.dispatchEvent(new Event(OPEN));

/** One search box for the dashboard (Ctrl K or ⌘K anywhere). */
export function AdminSearch() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  const [groups, setGroups] = useState<Group[]>([]);
  const [cursor, setCursor] = useState(0);
  const flat = groups.flatMap((g) => g.hits);

  useEffect(() => {
    const show = () => dialog.current && !dialog.current.open && dialog.current.showModal();
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else show();
      }
    };
    window.addEventListener(OPEN, show);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener(OPEN, show);
      window.removeEventListener("keydown", key);
    };
  }, []);

  useEffect(() => {
    setCursor(0);
    if (q.trim().length < 2) return setGroups([]);
    const stop = new AbortController();
    const t = setTimeout(async () => {
      const response = await fetch(`/admin/search?q=${encodeURIComponent(q)}`, { signal: stop.signal, cache: "no-store" }).catch(() => null);
      if (response?.ok) setGroups(await response.json());
    }, 200);
    return () => {
      clearTimeout(t);
      stop.abort();
    };
  }, [q]);

  const go = (href: string) => {
    dialog.current?.close();
    router.push(href);
  };
  let index = -1;
  return (
    <dialog ref={dialog} className="picker search" aria-label="Search" onClick={(e) => e.target === dialog.current && dialog.current.close()}>
      <div>
        <input
          type="search"
          autoFocus
          aria-label="Search"
          placeholder="Search enquiries, news, pages, people…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") setCursor((c) => Math.min(c + 1, flat.length - 1));
            else if (e.key === "ArrowUp") setCursor((c) => Math.max(c - 1, 0));
            else if (e.key === "Enter" && flat[cursor]) go(flat[cursor].href);
            else return;
            e.preventDefault();
          }}
        />
        {q.trim().length >= 2 && !flat.length ? <p className="muted">Nothing matches.</p> : null}
        {groups.map((g) => (
          <div key={g.label}>
            <p className="muted">{g.label}</p>
            {g.hits.map((h) => {
              const i = ++index;
              return (
                <button key={h.href} type="button" className="hit" aria-selected={i === cursor} onClick={() => go(h.href)}>
                  <strong>{h.title}</strong>
                  {h.text ? <span className="muted">{h.text}</span> : null}
                </button>
              );
            })}
          </div>
        ))}
        <p className="muted">↑ ↓ to move, Enter to open, Esc to close</p>
      </div>
    </dialog>
  );
}
