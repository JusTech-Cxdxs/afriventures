import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { BrandShowcase } from "@/components/business/BrandShowcase";
import { getContent } from "@/content";
import type { Section } from "@/content/types";
import styles from "./business.module.css";

type Props = { params: Promise<{ locale: string; business: string }> };

async function find({ params }: Props) {
  const { locale, business } = await params;
  const content = getContent(locale);
  const page = content.businessPages.find((p) => p.slug === business);
  if (!page) notFound();
  return { content, page };
}

export const generateStaticParams = () => getContent("en").businessPages.map((p) => ({ business: p.slug }));

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { page } = await find(props);
  return {
    title: page.title,
    description: page.description,
    openGraph: { title: page.title, description: page.description, images: [page.picture.src] },
  };
}

function Words({ section }: { section: Section }) {
  return (
    <>
      {section.text?.map((t) => <p key={t}>{t}</p>)}
      {section.list ? (
        <>
          <h3>{section.list.title}</h3>
          <ul className={styles.list}>
            {section.list.items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </>
      ) : null}
      {section.enquire ? (
        <Link href={section.enquire.href} className="more">
          {section.enquire.label}
        </Link>
      ) : null}
    </>
  );
}

export default async function Business(props: Props) {
  const { content, page } = await find(props);
  const labels = content.businessLabels;
  const cards = page.layout === "cards";

  return (
    <>
      <header className={styles.hero}>
        <div className={`wrap ${styles.heroText}`}>
          <p className="eyebrow">{page.family}</p>
          <h1>{page.title}</h1>
          <p className="lead">{page.intro}</p>
        </div>
        <div className={styles.heroPhoto}>
          <Image src={page.picture.src} alt={page.picture.alt} fill preload fetchPriority="high" sizes="100vw" />
        </div>
      </header>

      <nav className={styles.jump} aria-label={labels.onThisPage}>
        <ul className="wrap">
          {page.sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`}>{s.title}</a>
            </li>
          ))}
        </ul>
      </nav>

      {cards ? (
        <div className="section">
          <ul className={`wrap ${styles.cards}`}>
            {page.sections.map((s) => (
              <li key={s.id} id={s.id} className={s.pictures ? styles.card : `${styles.card} ${styles.plain}`}>
                {s.pictures ? (
                  <div className={styles.photo}>
                    <Image src={s.pictures[0].src} alt={s.pictures[0].alt} fill sizes="(min-width: 60rem) 26rem, (min-width: 40rem) 50vw, 100vw" />
                  </div>
                ) : null}
                <div>
                  <h2>{s.title}</h2>
                  <Words section={s} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        page.sections.map((s) => (
          <Fragment key={s.id}>
            <section id={s.id} className={styles.row}>
              <div className={`wrap ${s.pictures ? styles.split : styles.textOnly}`} data-reveal>
                <div className={styles.words}>
                  <h2>{s.title}</h2>
                  <div>
                    <Words section={s} />
                  </div>
                </div>
                {s.pictures ? (
                  <div className={styles.gallery}>
                    {s.pictures.map((p, i) => (
                      <div key={p.src} className={styles.photo}>
                        <Image src={p.src} alt={p.alt} fill sizes={i === 0 ? "(min-width: 60rem) 46rem, 100vw" : "(min-width: 60rem) 23rem, 50vw"} />
                      </div>
                    ))}
                  </div>
                ) : null}
                {s.certificates ? (
                  <ul className={styles.certificates} aria-label={labels.certificates}>
                    {s.certificates.map((c) => (
                      <li key={c.name}>
                        <strong>{c.name}</strong>
                        {c.note}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </section>
            {s.id === "passenger-vehicles" ? (
              <BrandShowcase title={labels.brands} brands={content.brands} labels={{ pause: labels.pause, play: labels.play }} />
            ) : null}
          </Fragment>
        ))
      )}

      <section className={`section ${styles.where}`}>
        <div className="wrap">
          <h2>{labels.where}</h2>
          <dl>
            {page.where.map((w) => (
              <div key={w.place}>
                <dt>{w.place}</dt>
                <dd>{w.what}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={styles.contact}>
        <div className="wrap">
          <div>
            <h2>{page.contact.title}</h2>
            <p>{page.contact.text}</p>
          </div>
          <div>
            <Link href={page.contact.link.href} className={`button ${styles.onGreen}`}>
              {page.contact.link.label}
            </Link>
            <p>
              {labels.email} <a href={`mailto:${content.company.email}`}>{content.company.email}</a>
            </p>
          </div>
        </div>
      </section>

      <nav className={`wrap ${styles.others}`} aria-label={labels.others}>
        <p className="eyebrow">{labels.others}</p>
        <ul>
          {content.businessPages
            .filter((p) => p.slug !== page.slug)
            .map((p) => (
              <li key={p.slug}>
                <Link href={`/${p.slug}`} className="more">
                  {p.title}
                </Link>
              </li>
            ))}
        </ul>
      </nav>
    </>
  );
}
