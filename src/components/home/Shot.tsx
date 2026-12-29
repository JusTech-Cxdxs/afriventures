import Image from "next/image";
import type { Picture } from "@/content/types";
import styles from "./Shot.module.css";

/** A picture filling its frame, cropped around its focus point. */
export function Shot({ picture, sizes, quality = 85 }: { picture: Picture; sizes: string; quality?: 85 | 90 }) {
  return (
    <span className={styles.shot}>
      <Image src={picture.src} alt={picture.alt} fill sizes={sizes} quality={quality} className={styles.picture} style={{ objectPosition: picture.focus }} />
    </span>
  );
}
