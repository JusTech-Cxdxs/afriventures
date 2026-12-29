"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Brand, SiteContent } from "@/content/types";
import styles from "./BrandStrip.module.css";

/** The vehicle brands, drifting slowly past. It can be paused, and stands still with reduced motion. */
export function BrandStrip({ brands, labels }: { brands: Brand[]; labels: SiteContent["home"]["brandStrip"] }) {
  const [paused, setPaused] = useState(false);
  // The second copy only makes the loop seamless; keyboards and screen readers get the first.
  const row = (copy: boolean) => (
    <ul className={copy ? styles.copy : undefined} aria-hidden={copy || undefined}>
      {brands.map((b) => (
        <li key={b.id}>
          <Link href={`/mobility-solutions#${b.id}`} tabIndex={copy ? -1 : undefined}>
            <span className={styles.picture}>
              <Image src={b.picture.src} alt="" fill sizes="20rem" />
            </span>
            {b.name}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <div className={styles.strip}>
      <div className={styles.top}>
        <p className="eyebrow">{labels.title}</p>
        <button type="button" onClick={() => setPaused((p) => !p)}>
          {paused ? labels.play : labels.pause}
        </button>
      </div>
      <div className={styles.window}>
        <div className={styles.track} data-paused={paused || undefined}>
          {row(false)}
          {row(true)}
        </div>
      </div>
    </div>
  );
}
