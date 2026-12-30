import Link from "next/link";
import { Fragment } from "react";

/** A reply as written: paragraphs, short lists, **bold** and links. Only safe addresses become links. */
const PIECE = /\[([^\]\n]{1,90})\]\(([^\s)]+)\)|\*\*([^*\n]{1,140})\*\*|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;

function line(text: string, follow: () => void) {
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const m of text.matchAll(PIECE)) {
    out.push(text.slice(at, m.index));
    const [whole, label, href, bold, mail] = m;
    if (label && /^\/(?![/\\])/.test(href)) out.push(<Link key={m.index} href={href} onClick={follow}>{label}</Link>);
    else if (label && /^(https:\/\/wa\.me\/|mailto:|tel:)/.test(href)) out.push(<a key={m.index} href={href} target="_blank" rel="noopener">{label}</a>);
    else if (label) out.push(label);
    else if (bold) out.push(<strong key={m.index}>{bold}</strong>);
    else out.push(<a key={m.index} href={`mailto:${mail}`}>{mail}</a>);
    at = m.index + whole.length;
  }
  out.push(text.slice(at));
  return out;
}

export function ReplyText({ text, follow }: { text: string; follow: () => void }) {
  return text.split(/\n{2,}/).map((block, b) => {
    const lines = block.split("\n").filter((l) => l.trim());
    const item = /^\s*(?:[-*•]|\d+[.)])\s+/;
    const list = lines.filter((l) => item.test(l));
    const before = lines.filter((l) => !item.test(l));
    return (
      <Fragment key={b}>
        {before.length ? <p>{before.map((l, i) => <Fragment key={i}>{i ? <br /> : null}{line(l, follow)}</Fragment>)}</p> : null}
        {list.length ? <ul>{list.map((l, i) => <li key={i}>{line(l.replace(item, ""), follow)}</li>)}</ul> : null}
      </Fragment>
    );
  });
}
