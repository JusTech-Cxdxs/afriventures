import styles from "./ejo.module.css";

/** The platform's hexagon loader, shown while admin pages load, with the platform name under it. */
export function EjoLoader({ name, label = "Loading" }: { name: string; label?: string }) {
  return (
    <div className={styles.loader} role="status" aria-live="polite">
      <div className={styles.stack}>
        <div className={styles.stage}>
          <span className={styles.glow} />
          <span className={styles.dashed} />
          <span className={styles.ring} />
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M12 2 L21 7 V17 L12 22 L3 17 V7 Z" fill="rgba(34,197,94,0.15)" stroke="var(--ejo-accent)" strokeWidth="1.4" />
            <circle className={styles.core} cx="12" cy="12" r="3" fill="var(--ejo-accent)" />
          </svg>
        </div>
        <span className={styles.label}>
          <span className={`${styles.name} ${styles.shimmerSoft}`}>{label}</span>
          <span className={styles.lead}>{name}</span>
        </span>
      </div>
    </div>
  );
}
