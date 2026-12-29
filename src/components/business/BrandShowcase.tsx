import Image from "next/image";
import type { Brand } from "@/content/types";
import { BrandFilm } from "./BrandFilm";
import styles from "./BrandShowcase.module.css";

/** Each vehicle brand with its picture, its short film and the way to its own website. */
export function BrandShowcase({ title, brands, labels }: { title: string; brands: Brand[]; labels: { pause: string; play: string } }) {
  return (
    <section id="brands" className={styles.showcase}>
      <div className="wrap">
        <h2>{title}</h2>
        <ul>
          {brands.map((b) => (
            <li key={b.id} id={b.id}>
              <div className={styles.media}>
                <Image src={b.picture.src} alt={b.picture.alt} fill sizes="(min-width: 60rem) 40rem, 100vw" />
                {b.film ? <BrandFilm src={b.film} name={b.name} labels={labels} /> : null}
              </div>
              <h3>{b.name}</h3>
              <p>{b.text}</p>
              <a href={b.link.href} className="more" target="_blank" rel="noopener">
                {b.link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
