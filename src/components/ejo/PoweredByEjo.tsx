/**
 * The platform credit: the hexagon mark, its core gently pulsing and a dashed orbit turning slowly
 * around it, beside the shimmering name. In the admin only.
 */
import { type PlatformInfo, poweredByLead } from "@/lib/platform";
import styles from "./ejo.module.css";

export function PoweredByEjo({ info: p, tone = "default", size = "md" }: { info: PlatformInfo; tone?: "default" | "onDark"; size?: "md" | "lg" }) {
  const dark = tone === "onDark";
  const px = size === "lg" ? 30 : 22;
  return (
    <a href={p.website} target="_blank" rel="noopener noreferrer" className={`${styles.brand} ${dark ? styles.onDark : ""} ${size === "lg" ? styles.large : ""}`} aria-label={`${p.poweredBy}, by ${p.maker}`} title={p.maker} data-ejo>
      <svg width={px} height={px} viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle className={styles.orbit} cx="12" cy="12" r="11" stroke="var(--ejo-accent)" strokeOpacity={dark ? 0.6 : 0.45} strokeWidth="1" strokeDasharray="3 3" />
        <path d="M12 4 L19 8 V16 L12 20 L5 16 V8 Z" stroke="var(--ejo-accent)" strokeWidth="1.5" fill="var(--ejo-accent)" fillOpacity="0.14" />
        <circle className={styles.core} cx="12" cy="12" r="2.6" fill="var(--ejo-accent)" />
      </svg>
      <span className={styles.words}>
        <span className={styles.lead}>{poweredByLead(p)}</span>
        <span className={`${styles.name} ${dark ? styles.shimmer : styles.shimmerSoft}`}>{p.name}</span>
      </span>
    </a>
  );
}
