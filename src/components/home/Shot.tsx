import Image from "next/image";
import type { Picture } from "@/content/types";
import styles from "./Shot.module.css";

/** A picture filling its frame. One with a sign or logo near its edges is shown whole over a soft copy of itself. */
export function Shot({ picture, sizes }: { picture: Picture; sizes: string }) {
  return (
    <span className={styles.shot} data-whole={picture.whole || undefined}>
      {picture.whole ? <Image src={picture.src} alt="" fill sizes="10vw" className={styles.haze} /> : null}
      <Image src={picture.src} alt={picture.alt} fill sizes={sizes} className={styles.picture} style={{ objectPosition: picture.focus }} />
    </span>
  );
}
