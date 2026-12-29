import { BrandLogo } from "@/components/BrandLogo";
import Image from "next/image";
import { NewsCards } from "@/components/NewsCards";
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
  const { news, home, film, brands, slider, offices, company } = await getContent((await params).locale);
  const { opening, businesses, companies, map, impact, join } = home;

  return (
    <>
      <Opening opening={opening} />

      {/* 2. Figures, on glass, over the foot of the opening */}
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

      {/* 3. The three businesses */}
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

      {/* 4. Our companies */}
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

      {/* 5. Vehicle brands, then the moving line of names */}
      <section id="brands" className={styles.band}>
        <div className="wrap" data-reveal>
          <div className={styles.head}>
            <h2>{home.brands.title}</h2>
            <p>{home.brands.text}</p>
          </div>
          <Showcase brands={brands} label={home.brands.title} />
        </div>
        <h3 className="visually-hidden">{home.brands.partnersTitle}</h3>
        <div className={styles.marquee}>
          <div>
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1}>
                {home.brands.partners.map((p) => (
                  <li key={p.name}><BrandLogo id={p.logo} name={p.name} /></li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Where we work */}
      <section id="where-we-work" className={`${styles.band} ${styles.night}`}>
        <div className={`wrap ${styles.head}`} data-reveal>
          <h2>{map.title}</h2>
          <p>{map.text}</p>
        </div>
        <WorldMap map={map} offices={offices} email={company.email} />
      </section>

      {/* 7. Film and heritage */}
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

      {/* 8. Impact */}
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

      {/* 9. Careers and work with us */}
      {news.articles.length ? (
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
            <NewsCards news={{ ...news, articles: news.articles.slice(0, 3) }} level="h3" />
          </div>
        </section>
      ) : null}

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
    </>
  );
}
