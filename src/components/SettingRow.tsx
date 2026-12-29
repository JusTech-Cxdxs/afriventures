"use client";
import { type ReactNode, useId, useState } from "react";
import { Icon } from "./Icon";
import styles from "./SettingRow.module.css";

/** A setting in the phone menu: its name, what is chosen now, and the choices on a tap. */
export function SettingRow({ label, value, translate, children }: { label: string; value: string; translate?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={translate === false ? `${styles.row} notranslate` : styles.row} translate={translate === false ? "no" : undefined}>
      <button type="button" className={styles.head} aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <span>{label}</span>
        <span className={styles.value}>{value}</span>
        <Icon name="chevron" size={18} />
      </button>
      <ul id={id} className={styles.choices} hidden={!open}>
        {children}
      </ul>
    </div>
  );
}
