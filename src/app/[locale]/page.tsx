import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { BrandStrip } from "@/components/home/BrandStrip";
import { CountUp } from "@/components/home/CountUp";
import { Film } from "@/components/home/Film";
import { WorldMap } from "@/components/home/WorldMap";
import { Slider } from "@/components/slider/Slider";
import { getContent } from "@/content";
import styles from "./home.module.css";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { home, film, brands, slider } = getContent((await params).locale);
  const { hero, businesses, partners, map, heritage, esg, paths, careers } = home;

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroPictures}>
          <Slider label={hero.title} labels={slider} slides={hero.pictures} variant="hero" auto priority sizes="(min-width: 60rem) 62vw, 100vw" />
        </div>
        <div className={styles.heroText}>
          <p className="eyebrow">{hero.eyebrow}</p>
          <h1>{hero.title}</h1>
          <p className="lead">{hero.text}</p>
          <div className={styles.actions}>
            <a href={hero.primary.href} className="button">
              {hero.primary.label}
            </a>
            <a href={hero.secondary.href} className="button button-quiet">
              {hero.secondary.label}
            </a>
          </div>
          <ul className={styles.heroLinks}>
            {hero.businesses.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.figures}>
        <ul className="wrap">
          {home.figures.map((f) => (
            <li key={f.label}>
              <p className={styles.number}>
                <CountUp value={f.value} />
              </p>
              <p>{f.label}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="businesses" className="section">
        <div className="wrap">
          <div className={styles.head} data-reveal>
            <h2>{businesses.title}</h2>
            <p className="lead">{businesses.text}</p>
          </div>
          {businesses.blocks.map((b) => (
            <Fragment key={b.id}>
            <article id={b.id} className={styles.business} data-reveal>
              <div className={styles.blockPictures}>
                <Slider label={b.title} labels={slider} slides={b.pictures} sizes="(min-width: 60rem) 46rem, 100vw" />
              </div>
              <div>
                <h3>{b.title}</h3>
                {b.lead ? <p className={styles.blockLead}>{b.lead}</p> : null}
                <p>{b.text}</p>
                <ul className={styles.parts}>
                  {b.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
                <Link href={b.more.href} className="more">
                  {b.more.label}
                </Link>
              </div>
            </article>
            {b.id === "mobility" ? <BrandStrip brands={brands} labels={home.brandStrip} /> : null}
            </Fragment>
          ))}
          <div id="partners" className={styles.partners} data-reveal>
            <h2 className="eyebrow">{partners.title}</h2>
            <ul>
              {partners.names.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="where-we-work" className={`section ${styles.pale}`}>
        <div className="wrap">
          <div className={styles.head}>
            <h2>{map.title}</h2>
            <p className="lead">{map.text}</p>
          </div>
          <WorldMap map={map} />
        </div>
      </section>

      <section id="film" className={`section ${styles.dark}`}>
        <div className={`wrap ${styles.heritage}`}>
          <Film film={film} />
          <div data-reveal>
            <p className="eyebrow">{heritage.eyebrow}</p>
            <h2>{heritage.title}</h2>
            <p>{heritage.text}</p>
            <p className={styles.motto}>{heritage.motto}</p>
            <Link href={heritage.more.href} className="more">
              {heritage.more.label}
            </Link>
          </div>
        </div>
      </section>

      <section id="esg" className="section">
        <div className="wrap">
          <div className={styles.head} data-reveal>
            <p className="eyebrow">{esg.eyebrow}</p>
            <h2>{esg.title}</h2>
            <p className="lead">{esg.text}</p>
          </div>
          <div className={styles.impact} data-reveal>
            <div className={styles.photo}>
              <Image src={esg.picture.src} alt={esg.picture.alt} fill sizes="(min-width: 60rem) 46rem, 100vw" />
            </div>
            <p className={styles.proof}>
              <strong>{esg.figure.value}</strong>
              {esg.figure.text}
            </p>
          </div>
          <div className={styles.pillars} data-reveal>
            {esg.pillars.map((p) => (
              <div key={p.title}>
                <h3>{p.title}</h3>
                <ul>
                  {p.points.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Link href={esg.more.href} className="more">
            {esg.more.label}
          </Link>
        </div>
      </section>

      <section className={`section ${styles.pale}`}>
        <div className="wrap" data-reveal>
          <h2>{paths.title}</h2>
          <ul className={styles.routes}>
            {paths.routes.map((r) => (
              <li key={r.who}>
                <h3>{r.who}</h3>
                <p>{r.text}</p>
                <Link href={r.link.href} className="more">
                  {r.link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.careers}>
        <div className={styles.careersPhoto}>
          <Image src={careers.picture.src} alt={careers.picture.alt} fill sizes="(min-width: 60rem) 60vw, 100vw" />
        </div>
        <div className={styles.careersText} data-reveal>
          <h2>{careers.title}</h2>
          <p className="lead">{careers.text}</p>
          <Link href={careers.link.href} className={`button ${styles.onGreen}`}>
            {careers.link.label}
          </Link>
        </div>
      </section>
    </>
  );
}
