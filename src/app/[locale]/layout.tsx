import { notFound } from "next/navigation";
import type { Metadata, Viewport } from "next";
import { draftMode } from "next/headers";
import { CookieNotice } from "@/components/Cookies";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Reveal } from "@/components/Reveal";
import { NavProgress } from "@/components/loading/NavProgress";
import { Welcome } from "@/components/loading/Welcome";
import { VisitCount } from "@/components/VisitCount";
import { getContent, locales } from "@/content";
import { siteUrl } from "@/lib/site-url";
import { applyTheme } from "@/lib/theme";
import { markVisit } from "@/lib/welcome";
import { menuPictures } from "@/lib/menu-pictures";
import { display, text } from "../fonts";
import "../globals.css";

type Props = { params: Promise<{ locale: string }> };

// Published changes appear within a minute, also after a restart.
export const revalidate = 60;
export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export const viewport: Viewport = { themeColor: "#ffffff" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { company } = await getContent((await params).locale);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${company.name}: ${company.tagline}`, template: `%s | ${company.name}` },
    description: company.description,
    openGraph: { siteName: company.name, type: "website", images: [{ url: "/brand/share.jpg", width: 1200, height: 630, alt: company.name }] },
    robots: process.env.ALLOW_INDEXING === "1" ? undefined : { index: false, follow: false },
  };
}

export default async function Layout({ children, params }: Props & { children: React.ReactNode }) {
  const { locale } = await params;
  if (!locales.some((l) => l === locale)) notFound();
  const content = await getContent(locale);
  return (
    <html lang={locale === "en" ? "en-GB" : locale} className={`${display.variable} ${text.variable}`} data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(${applyTheme.toString()})();(${markVisit.toString()})()` }} />
      </head>
      <body id="top">
        <Welcome name={content.company.name} tagline={content.company.tagline} />
        <NavProgress />
        <a className="visually-hidden skip" href="#main">
          {content.header.skip}
        </a>
        <Header
          header={content.header}
          menu={content.menu}
          pictures={menuPictures(content)}
          language={content.language}
          search={content.search}
          searchIndex={locale === "en" ? "/search-index" : `/${locale}/search-index`}
          theme={content.theme}
          company={content.company}
        />
        <main id="main">{children}</main>
        <Footer company={content.company} footer={content.footer} cookieLabel={content.cookies.settings} />
        <CookieNotice cookies={content.cookies} />
        <Reveal />
        {process.env.DATABASE_URL ? <VisitCount /> : null}
        {(await draftMode()).isEnabled ? (
          <p className="preview">
            Preview of unpublished changes <a href="/admin/preview">Leave preview</a>
          </p>
        ) : null}
      </body>
    </html>
  );
}
