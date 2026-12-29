import Image from "next/image";
import Link from "next/link";
import type { SliderLabels } from "@/content/types";
import { type Block, clean } from "@/lib/article";
import { ArticleGallery } from "./ArticleTools";
import styles from "./News.module.css";

/** An article's body. Its few inline marks are cleaned again here, whatever was stored. */
export function Blocks({ blocks, title, labels }: { blocks: Block[]; title: string; labels: SliderLabels }) {
  const inline = (html: string) => ({ dangerouslySetInnerHTML: { __html: clean(html) } });
  return (
    <div className={styles.story}>
      {blocks.map((b, i) => {
        switch (b.type) {
          case "paragraph": return <p key={i} {...inline(b.html)} />;
          case "heading": return <h2 key={i}>{b.text}</h2>;
          case "list": {
            const List = b.ordered ? "ol" : "ul";
            return <List key={i}>{b.items.map((item, n) => <li key={n} {...inline(item)} />)}</List>;
          }
          case "quote":
            return (
              <figure key={i} className={styles.quote}>
                <blockquote {...inline(b.html)} />
                {b.by ? <figcaption>{b.by}</figcaption> : null}
              </figure>
            );
          case "picture":
            return b.src ? (
              <figure key={i}>
                <Image src={b.src} alt={b.alt} width={1600} height={1067} sizes="(min-width: 48rem) 46rem, 100vw" quality={90} />
                {b.caption ? <figcaption>{b.caption}</figcaption> : null}
              </figure>
            ) : null;
          case "gallery": return b.pictures.length ? <ArticleGallery key={i} title={title} pictures={b.pictures} labels={labels} /> : null;
          case "film":
            return b.src ? (
              <figure key={i}>
                <video src={b.src} poster={b.poster || undefined} controls playsInline preload="metadata" />
                {b.caption ? <figcaption>{b.caption}</figcaption> : null}
              </figure>
            ) : null;
          case "button":
            return b.label && b.href ? (
              <p key={i}>
                <Link href={b.href} className="button">{b.label}</Link>
              </p>
            ) : null;
        }
      })}
    </div>
  );
}
