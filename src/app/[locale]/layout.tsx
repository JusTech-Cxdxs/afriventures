import { notFound } from "next/navigation";
import type { Metadata, Viewport } from "next";
import { draftMode } from "next/headers";
import { AssistantButton } from "@/components/assistant/AssistantButton";
import { CookieNotice } from "@/components/Cookies";
import { assistant } from "@/server/assistant/settings";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Reveal } from "@/components/Reveal";
import { NavProgress } from "@/components/loading/NavProgress";
import { Welcome } from "@/components/loading/Welcome";
import { VisitCount } from "@/components/VisitCount";
import { getContent, locales } from "@/content";
import { siteUrl } from "@/lib/site-url";
import { applyTheme } from "@/lib/theme";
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
    // An iPhone must not make a link of the placeholder number by itself; real numbers are links already.
    formatDetection: { telephone: false },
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
  const helper = await assistant();
  return (
    <html lang={locale === "en" ? "en-GB" : locale} className={`${display.variable} ${text.variable}`} data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(${applyTheme.toString()})()` }} />
      </head>
      <body id="top">
        {content.welcome.show ? <Welcome name={content.company.name} tagline={content.company.tagline} seconds={Number(content.welcome.seconds) || 3} /> : null}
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
        />
        <main id="main">{children}</main>
        <Footer company={content.company} footer={content.footer} cookieLabel={content.cookies.settings} />
        <CookieNotice cookies={content.cookies} />
        {helper.on && process.env.DATABASE_URL ? (
          <AssistantButton
            name={helper.name}
            greeting={helper.greeting.replaceAll("{name}", helper.name)}
            suggestions={helper.suggestions}
            // Company pages are named as the menu names them; their headings are whole sentences.
            pages={{
              ...Object.fromEntries(content.businessPages.map((p) => [`/${p.slug}`, p.title])),
              ...Object.fromEntries([content.header.about, content.header.esg, content.header.careers].map((l) => [l.href, l.label])),
            }}
            words={content.chat}
            company={{ name: content.company.name, email: content.company.email }}
          />
        ) : null}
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
