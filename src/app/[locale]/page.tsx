import { LogoLine } from "@/components/home/LogoLine";
import { Mark } from "@/components/Marks";
import Image from "next/image";
import { Fragment } from "react";
import { NewsCards } from "@/components/NewsCards";
import { teaser } from "@/lib/article";
import Link from "next/link";
import { CountUp } from "@/components/home/CountUp";
import { Film } from "@/components/home/Film";
import { Opening } from "@/components/home/Opening";
import { Rail } from "@/components/home/Rail";
import { Shot } from "@/components/home/Shot";
import { Showcase } from "@/components/home/Showcase";
import { WorldMap } from "@/components/home/WorldMap";
import { getContent } from "@/content";
import styles from "./home.module.css";

const order = (i: number) => ({ "--i": i }) as React.CSSProperties;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { news, home, film, brands, slider, offices, company, logos } = await getContent((await params).locale);
  const { opening, businesses, companies, map, impact, join } = home;

  const blocks: Record<string, React.ReactNode> = {
    figures: (
      <ul className={`wrap ${styles.figures}`}>
        {home.figures.map((f) => (
          <li key={f.label}>
            <p className={styles.number}>
              <CountUp value={f.value} />
            </p>
            <p>{f.label}</p>
          </li>
        ))}
      </ul>
      ),
    businesses: (
      <section id="businesses" className={styles.band}>
        <div className={`wrap ${styles.head}`} data-reveal>
          <h2>{businesses.title}</h2>
          <p>{businesses.text}</p>
        </div>
        <Rail label={businesses.title} labels={slider} className={styles.trio}>
          {businesses.cards.map((c, i) => (
            <li key={c.href} data-reveal style={order(i)}>
              <Link href={c.href} className={`${styles.card} ${styles.tall}`}>
                <Shot picture={c.picture} sizes="(min-width: 64rem) 50rem, 180vw" />
                <span className={styles.cardText}>
                  <span className={styles.cardTitle}>{c.title}</span>
                  <span>{c.text}</span>
                  <span className={styles.arrow} aria-hidden>
                    →
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </Rail>
      </section>
      ),
    companies: (
      <section id="companies" className={`${styles.band} ${styles.forest}`}>
        <div className={`wrap ${styles.head}`} data-reveal>
          <h2>{companies.title}</h2>
          <p>{companies.text}</p>
          <Link href={companies.link.href} className="more">
            {companies.link.label}
          </Link>
        </div>
        <Rail label={companies.title} labels={slider} className={styles.companies}>
          {companies.cards.map((c, i) => (
            <li key={c.title} data-reveal style={order(Math.min(i, 3))}>
              <div className={styles.card}>
                <span className={styles.photo}>
                  <Shot picture={c.picture} sizes="(min-width: 48rem) 30rem, 100vw" />
                </span>
                <span className={styles.cardText}>
                  <span className={styles.cardTitle}>{c.title}</span>
                  <span>{c.text}</span>
                </span>
              </div>
            </li>
          ))}
        </Rail>
      </section>
      ),
    brands: (
      <section id="brands" className={styles.band}>
        <div className="wrap" data-reveal>
          <div className={styles.head}>
            <h2>{home.brands.title}</h2>
            <p>{home.brands.text}</p>
          </div>
          <Showcase brands={brands} label={home.brands.title} />
        </div>
        <h3 className="visually-hidden">{home.brands.partnersTitle}</h3>
        <LogoLine label={home.brands.partnersTitle}>
          {logos.partners.filter((p) => !p.hidden).map((p) => (
            <li key={p.name}><Mark {...p} /></li>
          ))}
        </LogoLine>
      </section>
      ),
    map: (
      <section id="where-we-work" className={`${styles.band} ${styles.night}`}>
        <div className={`wrap ${styles.head}`} data-reveal>
          <h2>{map.title}</h2>
          <p>{map.text}</p>
        </div>
        <WorldMap map={map} offices={offices} email={company.email} />
      </section>
      ),
    film: (
      <section id="film">
        <Film film={film} picture={home.film.picture}>
          <div className="wrap" data-reveal>
            <p className={styles.kicker}>{home.film.eyebrow}</p>
            <h2>{home.film.title}</h2>
            <p className={styles.filmText}>{home.film.text}</p>
            <Link href={home.film.more.href} className={`more ${styles.lightMore}`}>
              {home.film.more.label}
            </Link>
          </div>
        </Film>
      </section>
      ),
    impact: (
      <section id="impact" className={styles.impact}>
        <div className={styles.impactPicture}>
          <Shot picture={impact.picture} sizes="(max-aspect-ratio: 1/1) 330vw, 100vw" quality={90} />
        </div>
        <div className="wrap" data-reveal>
          <p className={styles.kicker}>{impact.eyebrow}</p>
          <h2 className={styles.proof}>{impact.figure.value}</h2>
          <p className={styles.proofText}>{impact.figure.text}</p>
          <ul className={styles.pillars}>
            {impact.pillars.map((p) => (
              <li key={p.title}>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ul>
          <Link href={impact.more.href} className={`more ${styles.lightMore}`}>
            {impact.more.label}
          </Link>
        </div>
      </section>
      ),
    news: news.articles.length ? (
        <section id="news" className={`section ${styles.news}`}>
          <div className="wrap">
            <div className={styles.newsHead} data-reveal>
              <div>
                <h2>{news.title}</h2>
                <p className="lead">{news.homeText}</p>
              </div>
              <Link href="/news" className="more">
                {news.all}
              </Link>
            </div>
            <NewsCards articles={news.articles.slice(0, 3).map(teaser)} read={news.read} level="h3" row />
          </div>
        </section>
      ) : null,
    join: (
      <section id="work-with-us" className={`${styles.band} ${styles.joinBand}`}>
        <div className={`wrap ${styles.join}`}>
          <div className={styles.careers} data-reveal>
            <Shot picture={join.picture} sizes="(min-width: 64rem) 50rem, 200vw" />
            <div>
              <h2>{join.title}</h2>
              <p>{join.text}</p>
              <Link href={join.link.href} className="button button-light">
                {join.link.label}
              </Link>
            </div>
          </div>
          <div data-reveal>
            <h2>{join.routesTitle}</h2>
            <ul className={styles.routes}>
              {join.routes.map((r) => (
                <li key={r.href}>
                  <Link href={r.href}>
                    <span>
                      <strong>{r.who}</strong>
                      {r.text}
                    </span>
                    <span aria-hidden>→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      ),
  };

  return (
    <>
      <Opening opening={opening} />

      {home.layout.map((b) => (
        <Fragment key={b.id}>{blocks[b.id]}</Fragment>
      ))}
    </>
  );
}
