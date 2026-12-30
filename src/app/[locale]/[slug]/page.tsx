import { Breadcrumb } from "@/components/Breadcrumb";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JumpRow } from "@/components/page/JumpRow";
import { Jobs } from "@/components/page/Jobs";
import { LegalArticle } from "@/components/page/LegalArticle";
import { PageHero } from "@/components/page/PageHero";
import { ContentSection } from "@/components/page/Sections";
import { Gallery } from "@/components/slider/Gallery";
import { builtIn, getContent } from "@/content";
import type { ContentPage } from "@/content/types";
import styles from "./slug.module.css";
import { assistant } from "@/server/assistant/settings";
import { cvMonths } from "@/server/settings";

type Props = { params: Promise<{ locale: string; slug: string }> };

async function find({ params }: Props) {
  const { locale, slug } = await params;
  const content = await getContent(locale);
  const page = [...content.businessPages, ...content.companyPages].find((p) => p.slug === slug);
  const legal = content.legalPages.find((p) => p.slug === slug);
  if (!page && !legal) notFound();
  return { content, page, legal };
}

export const generateStaticParams = () => {
  const { businessPages, companyPages, legalPages } = builtIn("en");
  return [...businessPages, ...companyPages, ...legalPages].map((p) => ({ slug: p.slug }));
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { page, legal } = await find(props);
  if (!page) return { title: legal?.title, description: legal?.description };
  return {
    title: page.title,
    description: page.description,
    openGraph: { title: page.title, description: page.description, images: [page.hero[0].src] },
  };
}

/** The entries of the bar under the heading: the places a menu link can lead to. */
const places = (page: ContentPage) =>
  page.sections.flatMap<{ id: string; title: string }>((s) => {
    if (s.layout === "journey") return [];
    if (s.layout === "duo" || s.items?.every((i) => i.link)) return s.items ?? [];
    return [s];
  });

/** Every photograph on a page, once, for the gallery at its foot. */
const photographs = (page: ContentPage) => {
  const all = [...page.hero, ...page.sections.flatMap((s) => [...(s.pictures ?? []), ...(s.items?.flatMap((i) => i.pictures ?? []) ?? [])])];
  return [...new Map(all.map((p) => [p.src, p])).values()];
};

export default async function Page(props: Props) {
  const { content, page, legal } = await find(props);
  const { header } = content;
  const crumbs = { label: header.breadcrumb, trail: [header.start] };
  if (!page) {
    // The time CVs are kept is a setting of the admin; the privacy notice states it.
    const months = String(await cvMonths());
    const { name, keepDays } = await assistant();
    const filled = { ...legal!, sections: legal!.sections.map((s) => ({ ...s, text: s.text.map((t) => t.replaceAll("{months}", months).replaceAll("{assistant}", name).replaceAll("{days}", String(keepDays))) })) };
    return <LegalArticle page={filled} others={content.footer.legal} crumbs={crumbs} />;
  }
  const labels = content.businessLabels;
  const business = content.businessPages.includes(page);
  const context = { logos: content.logos, brands: content.brands, labels, slider: content.slider };
  const splits = page.sections.filter((s) => s.layout === "split");

  return (
    <>
      <PageHero pictures={page.hero} labels={content.slider} label={page.title}>
        {/* About and ESG have long headings: the menu name is used for them. */}
        <Breadcrumb {...crumbs} current={[header.about, header.esg, header.careers].find((l) => l.href === `/${page.slug}`)?.label ?? page.title} />
        <p className="eyebrow">{page.family}</p>
        <h1>{page.title}</h1>
        <p className="lead">{page.intro}</p>
      </PageHero>

      <nav className={styles.jump} aria-label={labels.onThisPage}>
        <JumpRow className={styles.row}>
          {places(page).map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`}>{s.title}</a>
            </li>
          ))}
        </JumpRow>
      </nav>

      {page.sections.map((s) => (
        <ContentSection key={s.id} section={s} flip={splits.indexOf(s) % 2 === 1} context={context} />
      ))}

      {business ? <Gallery title={labels.gallery} pictures={photographs(page)} labels={content.slider} /> : null}

      {page.slug === "careers" ? <Jobs jobs={content.jobs} /> : null}

      {page.where ? (
        <section className={`section ${styles.where}`}>
          <div className="wrap" data-reveal>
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
      ) : null}

      <section className={styles.contact}>
        <div className="wrap" data-reveal>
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

      {business ? (
        <nav className={`wrap ${styles.others}`} aria-label={labels.others}>
          <p className="eyebrow">{labels.others}</p>
          <ul>
            {content.businessPages
              .filter((p) => p.slug !== page.slug)
              .map((p) => (
                <li key={p.slug}>
                  <Link href={`/${p.slug}`}>
                    <Image src={p.hero[0].src} alt="" fill sizes="(min-width: 60rem) 24rem, 50vw" quality={85} style={{ objectPosition: p.hero[0].focus }} />
                    <span>{p.title}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </nav>
      ) : null}
    </>
  );
}
