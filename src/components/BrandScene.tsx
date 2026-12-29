import Image from "next/image";
import styles from "./BrandScene.module.css";

export const GLOBE_PICTURE = "/images/film-poster.jpg";

// Left and top in per cent, size in pixels, seconds for one drift.
const DOTS = [
  [44, 23, 6, 19],
  [9, 13, 8, 10],
  [49, 78, 3, 17],
  [30, 8, 3, 15],
  [56, 12, 4, 10],
  [73, 58, 3, 18],
  [18, 32, 8, 9],
  [76, 78, 6, 9],
  [31, 9, 8, 11],
  [40, 57, 4, 17],
  [18, 77, 5, 17],
  [90, 27, 3, 18],
  [76, 85, 4, 14],
  [15, 74, 3, 18],
  [10, 83, 4, 16],
  [90, 72, 6, 14],
  [62, 78, 6, 14],
  [41, 35, 4, 12],
  [13, 77, 5, 17],
  [66, 47, 6, 13],
  [80, 13, 3, 17],
  [56, 25, 5, 11],
];

/**
 * The Afri Ventures picture with the globe, brought to life: the globe's lines of longitude travel round it,
 * specks drift across the sky and a soft light passes over the logo. The picture itself is not altered.
 */
export function BrandScene({ alt, sizes }: { alt: string; sizes: string }) {
  return (
    <span className={styles.scene}>
      <Image src={GLOBE_PICTURE} alt={alt} fill sizes={sizes} quality={90} />
      {/* The globe in the picture is part of a circle: centre (975, 1971), radius 1306 on the 1920 × 1080 frame. */}
      <svg viewBox="0 0 1920 1080" className={styles.globe} aria-hidden>
        {Array.from({ length: 10 }, (_, i) => (
          <ellipse key={i} cx="975" cy="1971" rx="1306" ry="1306" style={{ animationDelay: `${-i * 4}s` }} />
        ))}
        <ellipse className={styles.still} cx="975" cy="1971" rx="1306" ry="1306" />
      </svg>
      <span className={styles.dots} aria-hidden>
        {DOTS.map(([left, top, size, seconds], i) => (
          <i key={i} style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDuration: `${seconds}s`, animationDelay: `${-i}s` }} />
        ))}
      </span>
      <span className={styles.shine} aria-hidden />
    </span>
  );
}
