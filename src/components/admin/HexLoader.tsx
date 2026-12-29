import styles from "./HexLoader.module.css";

/** The admin's own loader: a hexagon inside two turning rings, with a soft green glow. Styles only. */
export function HexLoader({ label, credit, small }: { label?: string; credit: string; small?: boolean }) {
  return (
    <div className={small ? `${styles.wrap} ${styles.small}` : styles.wrap} role={label ? "status" : undefined}>
      <span className={styles.hex} aria-hidden>
        <span className={styles.glow} />
        <span className={styles.dashes} />
        <span className={styles.ring} />
        <svg viewBox="0 0 24 24">
          <path d="M12 2 21 7v10l-9 5-9-5V7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </span>
      {label ? <span className={styles.label}>{label}</span> : null}
      {credit ? <span className={styles.credit}>{credit}</span> : null}
    </div>
  );
}
