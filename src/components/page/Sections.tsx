import Image from "next/image";
import Link from "next/link";
import { Rail } from "@/components/home/Rail";
import { Icon } from "@/components/Icon";
import { Slider } from "@/components/slider/Slider";
import type { Brand, Item, Section, SiteContent } from "@/content/types";
import { Loop } from "@/components/Loop";
import { Words } from "./Words";
import { Certifications, Marks } from "@/components/Marks";
import { BrandScene } from "@/components/BrandScene";
import styles from "./Sections.module.css";

type Context = { brands: Brand[]; labels: SiteContent["businessLabels"]; slider: SiteContent["slider"]; logos: SiteContent["logos"] };

/** The pictures beside a section's words: a single large one, or a slider when there are more. */
function Pictures({ section, slider, variant = "block", sizes }: { section: Section; slider: Context["slider"]; variant?: "block" | "wide"; sizes: string }) {
  if (!section.pictures) return null;
  return <Slider label={section.title} labels={slider} slides={section.pictures} variant={variant} sizes={sizes} />;
}

function Card({ item, slider, logos, sizes }: { item: Item; slider: Context["slider"]; logos: Context["logos"]; sizes: string }) {
  return (
    <article id={item.id} className={item.pictures ? styles.card : `${styles.card} ${styles.plain}`}>
      {item.pictures ? <Slider label={item.title} labels={slider} slides={item.pictures} sizes={sizes} variant="card" title={item.title} /> : null}
      <div>
        <h3>{item.title}</h3>
        {item.text ? <p>{item.text}</p> : null}
        <Marks names={item.logos} logos={logos} label={item.title} />
        {item.link ? (
          <Link href={item.link.href} className="more">
            {item.link.label}
          </Link>
        ) : null}
      </div>
    </article>
  );
}

/** An icon for each thing the company stands on, in the order they are listed. */
const STAND = ["clock", "esg", "people", "building"] as const;

const splitSizes = "(min-width: 60rem) 46rem, 100vw";

/** One section of a content page, in the layout its content asks for. `flip` mirrors every other split. */
export function ContentSection({ section, flip, context }: { section: Section; flip: boolean; context: Context }) {
  const { brands, labels, slider } = context;
  const { id, title, layout } = section;

  switch (layout) {
    case "journey":
      return (
        <section id={id} className={`${styles.section} ${styles.journey}`}>
          <div className="wrap">
            {id === "heritage" ? (
              <div className={styles.scene} data-reveal>
                <BrandScene alt="Afri Ventures" sizes="(min-width: 80rem) 80rem, 140vw" />
              </div>
            ) : null}
            <h2 data-reveal>{title}</h2>
            <ol style={{ ["--steps" as string]: section.steps?.length }}>
              {section.steps?.map((s, i) => (
                <li key={s.title} data-reveal style={{ transitionDelay: `${i * 110}ms` }}>
                  <span aria-hidden>{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      );

    case "figure":
      return (
        <section id={id} className={`${styles.section} ${styles.pale}`}>
          <div className={`wrap ${section.pictures ? styles.figureRow : styles.figureRowPlain}`}>
            <div data-reveal>
              <h2>{title}</h2>
              <p className={styles.figure}>
                <strong>{section.figure?.value}</strong>
                {section.figure?.text}
              </p>
              {section.pictures ? <Words section={section} /> : null}
              {section.pictures ? <Marks names={section.logos} logos={context.logos} label={title} /> : null}
            </div>
            {section.pictures ? (
              <div data-reveal>
                <Pictures section={section} slider={slider} sizes={splitSizes} />
              </div>
            ) : (
              <div data-reveal>
                <Words section={{ ...section, list: undefined }} />
                {section.list ? (
                  <>
                    <h3>{section.list.title}</h3>
                    <ul className={styles.supported}>
                      {section.list.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </>
                ) : null}
                <Marks names={section.logos} logos={context.logos} label={title} />
              </div>
            )}
            <Certifications names={section.certificates} logos={context.logos} label={labels.certificates} />
          </div>
        </section>
      );

    case "wide":
      return (
        <section id={id} className={`${styles.section} ${styles.wide}`}>
          <div className={`wrap ${styles.wideWords}`} data-reveal>
            <h2>{title}</h2>
            <div>
              <Words section={section} />
              <Marks names={section.logos} logos={context.logos} label={title} />
            </div>
          </div>
          <div data-reveal>
            <Pictures section={section} slider={slider} variant="wide" sizes="(max-aspect-ratio: 1/1) 180vw, 100vw" />
          </div>
        </section>
      );

    case "split":
      return (
        <section id={id} className={styles.section}>
          <div className={`wrap ${styles.split}`} data-flip={flip || undefined}>
            <div data-reveal>
              <h2>{title}</h2>
              <Words section={section} />
              <Marks names={section.logos} logos={context.logos} label={title} />
            </div>
            <div data-reveal>
              <Pictures section={section} slider={slider} sizes={splitSizes} />
            </div>
          </div>
        </section>
      );

    case "duo":
      return (
        <section id={id} className={styles.section}>
          <div className="wrap">
            <h2 data-reveal>{title}</h2>
            <div className={section.items?.length === 3 ? `${styles.duo} ${styles.trio}` : styles.duo}>
              {section.items?.map((i) => (
                <div key={i.id} data-reveal>
                  <Card item={i} slider={slider} logos={context.logos} sizes="(min-width: 48rem) 48rem, 160vw" />
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case "cards":
      return (
        <section id={id} className={`${styles.section} ${styles.pale}`}>
          <div className="wrap" data-reveal>
            <h2>{title}</h2>
          </div>
          <div data-reveal>
            <Rail label={title} labels={slider}>
              {section.items?.map((i) => (
                <li key={i.id}>
                  <Card item={i} slider={slider} logos={context.logos} sizes="40rem" />
                </li>
              ))}
            </Rail>
          </div>
        </section>
      );

    case "brands":
      return (
        <section id={id} className={`${styles.section} ${styles.deep}`}>
          <div className="wrap" data-reveal>
            <h2>{title}</h2>
          </div>
          <div data-reveal>
            <Rail label={title} labels={slider}>
              {brands.map((b) => (
                <li key={b.id}>
                <article id={b.id} className={styles.brand}>
                  <div className={styles.media}>
                    <Image src={b.picture.src} alt={b.picture.alt} fill sizes="(min-width: 48rem) 40rem, 120vw" quality={90} />
                    {b.film ? <Loop src={b.film} fit={b.wide ? "whole" : "cover"} /> : null}
                  </div>
                  <h3>{b.name}</h3>
                  <p>{b.text}</p>
                  <a href={b.link.href} className="more" target="_blank" rel="noopener">
                    {b.link.label}
                  </a>
                </article>
                </li>
              ))}
            </Rail>
          </div>
          <div className="wrap">
            <Marks names={section.logos} logos={context.logos} label={title} />
          </div>
        </section>
      );

    case "rows":
      return (
        <section id={id} className={`${styles.section} ${styles.pale}`}>
          <div className="wrap" data-reveal>
            <h2>{title}</h2>
            <Words section={section} />
            <div className={styles.rows}>
              {section.items?.map((i) => (
                <details key={i.id} id={i.id}>
                  <summary>
                    <h3>{i.title}</h3>
                  </summary>
                  <p>{i.text}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      );

    case "quiet":
      // With items, they stand as a set of small cards under the words.
      if (section.items?.length)
        return (
          <section id={id} className={styles.section}>
            <div className="wrap" data-reveal>
              <h2>{title}</h2>
              <Words section={section} />
              <ul className={styles.values} data-count={section.items.length}>
                {section.items.map((i) => (
                  <li key={i.id}>
                    <h3>{i.title}</h3>
                    {i.text ? <p>{i.text}</p> : null}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      // With both a list and certifications, they stand as two clear groups.
      if (section.list && section.certificates?.length)
        return (
          <section id={id} className={styles.section}>
            <div className={`wrap ${styles.standing}`}>
              <div data-reveal>
                <h2>{title}</h2>
                {section.text?.map((t) => <p key={t}>{t}</p>)}
              </div>
              <div data-reveal>
                <h3>{section.list.title}</h3>
                <ul className={styles.stand}>
                  {section.list.items.map((item, i) => (
                    <li key={item}>
                      <Icon name={STAND[i % STAND.length]} size={28} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div data-reveal>
                <h3>{labels.certificates}</h3>
                <Certifications names={section.certificates} logos={context.logos} label={labels.certificates} />
              </div>
              <Marks names={section.logos} logos={context.logos} label={title} />
            </div>
          </section>
        );
      return (
        <section id={id} className={styles.section}>
          <div className={`wrap ${styles.quiet}`} data-reveal>
            <h2>{title}</h2>
            <Words section={section} />
            <Marks names={section.logos} logos={context.logos} label={title} />
            <Certifications names={section.certificates} logos={context.logos} label={labels.certificates} />
          </div>
        </section>
      );
  }
}
