// The parts an article is made of, and what may be stored in them. Used by the site and the admin.
import type { Picture } from "@/content/types";

export type Shot = { src: string; alt: string; caption: string };
export type Block =
  | { type: "paragraph"; html: string }
  | { type: "heading"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "quote"; html: string; by: string }
  | ({ type: "picture" } & Shot)
  | { type: "gallery"; pictures: Shot[] }
  | { type: "film"; src: string; poster: string; caption: string }
  | { type: "button"; label: string; href: string };

export type Article = {
  slug: string;
  title: string;
  category: string;
  author: string;
  /** The day shown, as 2026-10-20; empty where no date is confirmed */
  date: string;
  summary: string;
  picture: Picture;
  blocks: Block[];
  seoTitle: string;
  seoDescription: string;
};

export const goodLink = (href: string) => /^(\/(?!\/)|https?:\/\/|mailto:|tel:|#)/i.test(href);
export const goodMedia = (src: string) => /^\/(images|brands|opening|logos|uploads)\/[\w./-]+$/.test(src) && !src.includes("..");
/** A film may also be a file kept elsewhere. */
export const goodFilm = (src: string) => goodMedia(src) || /^https:\/\/[^\s"'<>]+$/.test(src);

const escape = (s: string) => s.replace(/&(?!(amp|lt|gt|quot|#39|nbsp);)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Bold, italic, links and line breaks; everything else that arrives is dropped, its words kept. */
export function clean(html: string): string {
  const open: string[] = [];
  let out = "";
  for (const part of String(html).replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|xml)\b[\s\S]*?<\/\1>/gi, "").match(/<[^<>]*>|[^<]+|</g) ?? []) {
    const tag = /^<(\/)?\s*([a-z0-9:]+)([^<>]*)>$/i.exec(part);
    if (!tag) {
      out += escape(part);
      continue;
    }
    const [, closing, raw, rest] = tag;
    const name = ({ strong: "b", em: "i", b: "b", i: "i", a: "a", br: "br" } as Record<string, string>)[raw.toLowerCase()];
    if (!name) continue;
    if (name === "br") out += "<br>";
    else if (closing) {
      const at = open.lastIndexOf(name);
      if (at < 0) continue;
      // Close whatever was opened inside it first, so the result is always well formed.
      while (open.length > at) out += `</${open.pop()}>`;
    } else if (name === "a") {
      const href = (/\bhref\s*=\s*"([^"]*)"|\bhref\s*=\s*'([^']*)'/i.exec(rest)?.slice(1).find((h) => h !== undefined) ?? "").replace(/&amp;/g, "&").trim();
      if (!goodLink(href) || open.includes("a")) continue;
      open.push("a");
      out += `<a href="${escape(href)}"${/^https?:/i.test(href) ? ' target="_blank" rel="noopener"' : ""}>`;
    } else {
      open.push(name);
      out += `<${name}>`;
    }
  }
  while (open.length) out += `</${open.pop()}>`;
  return out;
}

export const plain = (html: string) => html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

export function words(a: Pick<Article, "blocks">) {
  return a.blocks
    .map((b) => (b.type === "paragraph" || b.type === "quote" ? plain(b.html) : b.type === "heading" ? b.text : b.type === "list" ? b.items.map(plain).join(" ") : b.type === "picture" ? b.caption : ""))
    .join(" ")
    .trim();
}

export const minutes = (a: Article) => Math.max(1, Math.round(`${a.summary} ${words(a)}`.split(/\s+/).length / 200));

export const day = (iso: string, locale = "en-GB") => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`)) : "");

/** Keeps only what an article may hold, whatever was sent. */
export function tidy(input: unknown): Article {
  const o = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  const line = (v: unknown, max = 300) => text(v, max).replace(/\s+/g, " ").trim();
  const src = (v: unknown) => (goodMedia(text(v, 300)) ? text(v, 300) : "");
  const shot = (v: Record<string, unknown>): Shot => ({ src: src(v.src), alt: line(v.alt), caption: line(v.caption) });
  const list = (v: unknown) => (Array.isArray(v) ? v.slice(0, 200) : []);
  const picture = (o.picture ?? {}) as Record<string, unknown>;
  const blocks = list(o.blocks).flatMap((b: Record<string, unknown>): Block[] => {
    switch (b?.type) {
      case "paragraph": return [{ type: "paragraph", html: clean(text(b.html, 8000)) }];
      case "heading": return [{ type: "heading", text: line(b.text) }];
      case "list": return [{ type: "list", ordered: b.ordered === true, items: list(b.items).map((i) => clean(text(i, 2000))).filter(Boolean) }];
      case "quote": return [{ type: "quote", html: clean(text(b.html, 3000)), by: line(b.by) }];
      case "picture": return [{ type: "picture", ...shot(b) }];
      case "gallery": return [{ type: "gallery", pictures: list(b.pictures).map((p) => shot((p ?? {}) as Record<string, unknown>)).filter((p) => p.src) }];
      case "film": return [{ type: "film", src: goodFilm(text(b.src, 500)) ? text(b.src, 500) : "", poster: src(b.poster), caption: line(b.caption) }];
      case "button": return [{ type: "button", label: line(b.label, 80), href: goodLink(text(b.href, 500)) ? text(b.href, 500) : "" }];
      default: return [];
    }
  });
  return {
    slug: line(o.slug, 80).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    title: line(o.title, 200),
    category: line(o.category, 60),
    author: line(o.author, 100),
    date: /^\d{4}-\d{2}-\d{2}$/.test(text(o.date, 10)) ? text(o.date, 10) : "",
    summary: line(o.summary, 500),
    picture: { src: src(picture.src), alt: line(picture.alt), ...(typeof picture.focus === "string" ? { focus: line(picture.focus, 30) } : {}) },
    blocks,
    seoTitle: line(o.seoTitle, 70),
    seoDescription: line(o.seoDescription, 200),
  };
}

/** What a card shows of an article. */
export type Teaser = Pick<Article, "slug" | "title" | "category" | "date" | "summary" | "picture">;
export const teaser = ({ slug, title, category, date, summary, picture }: Article): Teaser => ({ slug, title, category, date, summary, picture });
