"use client";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import type { OfficeCompany } from "@/content/types";
import { marked, plainly, rank } from "@/lib/finder";
import type { Office } from "@/lib/office";
import { realNumber } from "@/lib/phone";

type Props = {
  offices: (Office & { companies: OfficeCompany[]; also: string[] })[];
  /** The visitor's country, open to begin with. */
  open: string;
  words: { find: string; nothing: string; write: string; call: string; clear: string };
  /** The general contact, offered when nothing is found. */
  email: string;
  styles: Record<string, string>;
};

const dial = (n: string) => n.replace(/[^+\d]/g, "");
/** A number written the local way is dialled with the country's code. */
const tel = (n: string, code: string) => (n.startsWith("+") || code !== "NG" ? dial(n) : `+234${dial(n).replace(/^0/, "")}`);

function Number({ value, code }: { value: string; code: string }) {
  return realNumber(value) ? <a href={`tel:${tel(value, code)}`}>{value}</a> : <>{value}</>;
}

/** One closed row for each country, so that the list is short however many companies there are; and a search over it. */
export function OfficeList({ offices, open, words, email, styles }: Props) {
  const [find, setFind] = useState("");
  const [chosen, setChosen] = useState(open);
  const q = plainly(find);
  const has = (text: string) => plainly(text).includes(q);
  /** While searching: the countries that match, each with the companies that do. */
  const found = offices.flatMap((o) => {
    if (!q) return [{ ...o, shown: o.companies }];
    if (rank(find, o.country, o.also) !== null) return [{ ...o, shown: o.companies }];
    const shown = o.companies.filter((c) => has(c.name) || has(c.email));
    return shown.length ? [{ ...o, shown }] : [];
  });
  const mark = (text: string) => {
    const [a, b, c] = marked(find, text);
    return b ? <>{a}<mark>{b}</mark>{c}</> : text;
  };

  return (
    <>
      <div className={styles.find}>
        <label htmlFor="find-office" className="visually-hidden">{words.find}</label>
        <Icon name="search" size={20} />
        <input id="find-office" type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder={words.find} autoComplete="off" enterKeyHint="search" />
      </div>
      <div className={styles.countries} data-finding={q ? "" : undefined}>
        {found.map((o) => (
          <details
            key={o.code}
            name={q ? undefined : "office"}
            open={q ? true : o.country === chosen}
            onToggle={(e) => {
              if (q) return;
              const now = e.currentTarget.open;
              setChosen((c) => (now ? o.country : c === o.country ? "" : c));
            }}
          >
            <summary>
              <h3>{mark(o.country)}</h3>
              <span>{o.shown.length}</span>
            </summary>
            <ul>
              {o.shown.map((x) => (
                <li key={x.name}>
                  <strong>{mark(x.name)}</strong>
                  <a href={`mailto:${x.email}`}>{mark(x.email)}</a>
                  {x.phone ? <span><Number value={x.phone} code={o.code} /></span> : null}
                  {realNumber(x.whatsapp ?? "") ? <a href={`https://wa.me/${x.whatsapp!.replace(/\D/g, "")}`} target="_blank" rel="noopener">WhatsApp</a> : null}
                  {x.website ? <a href={/^https?:\/\//.test(x.website) ? x.website : `https://${x.website}`} target="_blank" rel="noopener">{x.website.replace(/^https?:\/\//, "")}</a> : null}
                  {x.address ? <span>{x.address}</span> : null}
                </li>
              ))}
            </ul>
            {o.address ? <p>{o.address}</p> : null}
            {o.phone ? <p><Number value={o.phone} code={o.code} /></p> : null}
            {o.hours ? <p>{o.hours}</p> : null}
          </details>
        ))}
      </div>
      {found.length ? null : (
        <div className={styles.nothing} role="status">
          <p>{words.nothing}</p>
          <p><a href={`mailto:${email}`}>{email}</a></p>
          <a className="button" href="#write">{words.write}</a>
        </div>
      )}
    </>
  );
}
