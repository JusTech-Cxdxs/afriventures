"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import styles from "./Bell.module.css";

type Note = { id: number; title: string; detail: string };
type Summary = { actions: Note[]; fresh: Note[]; total: number };

/** What needs you, and what is new. Checked while the tab is in use. */
export function Bell() {
  const path = usePathname();
  const [s, setS] = useState<Summary | null>(null);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
    const load = async () => {
      if (document.visibilityState === "hidden") return;
      const response = await fetch("/admin/notifications", { cache: "no-store" }).catch(() => null);
      if (response?.ok) setS(await response.json());
    };
    load();
    const t = setInterval(load, 30_000);
    return () => clearInterval(t);
  }, [path]);

  useEffect(() => {
    const away = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", away);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", away);
    };
  }, []);

  const total = s?.total ?? 0;
  const group = (label: string, list: Note[], urgent?: boolean) =>
    list.length ? (
      <div>
        <p className={`${styles.heading} ${urgent ? styles.urgent : ""}`}>{label} ({list.length})</p>
        {list.map((n) => (
          <Link key={n.id} href={`/admin/enquiries/${n.id}`} className={styles.item}>
            <span className={styles.mark}><Icon name="inbox" size={16} /></span>
            <span>
              <strong>{n.title}</strong>
              <small>{n.detail}</small>
            </span>
          </Link>
        ))}
      </div>
    ) : null;

  return (
    <div ref={box} className={styles.box}>
      <button type="button" className="round" onClick={() => setOpen((o) => !o)} aria-label={`Notifications${total ? `, ${total} new` : ""}`} aria-expanded={open}>
        <Icon name="bell" size={20} />
        {total ? <span className={styles.count}>{total > 99 ? "99+" : total}</span> : null}
      </button>
      {open ? (
        <div className={styles.panel}>
          <div className={styles.head}>
            <p>Notifications</p>
            <small>{!s ? "Loading…" : !total ? "You’re all caught up." : `${total} ${total === 1 ? "item needs" : "items need"} your attention`}</small>
          </div>
          <div className={styles.list}>
            {s && !total ? (
              <div className={styles.none}>
                <strong>All caught up</strong>
                <small>New enquiries and those waiting too long appear here.</small>
              </div>
            ) : null}
            {group("Needs you", s?.actions ?? [], true)}
            {group("New", s?.fresh ?? [])}
          </div>
          <Link href="/admin/enquiries" className={styles.all}>Open all enquiries →</Link>
        </div>
      ) : null}
    </div>
  );
}
