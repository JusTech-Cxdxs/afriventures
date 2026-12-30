"use client";
import { createContext, useContext } from "react";
import { CHOICES, entries, FIXED, isMedia, isPlain, keysOf, MOVABLE, type Plain, under, UNUSED } from "@/content/shape";
import { MediaField } from "./MediaField";

type Props = { value: unknown; samples: unknown[]; name: string; path: string; optional?: boolean; change: (value: unknown) => void };

const LONG = ["text", "summary", "description", "intro", "alt", "lead", "homeText", "facts", "note", "sent", "privacy"];

/** Plain names for the fields. */
const NAMES: Record<string, string> = {
  href: "Link address", src: "File", alt: "Description of the picture (required)", cta: "Main button", second: "Second button", eyebrow: "Small line above the heading",
  slides: "Slides", hero: "Large pictures at the top", intro: "Introduction", family: "Small line above the heading", focus: "Part to keep when cropped (e.g. 50% 30%)",
  whole: "Never crop this picture", phone: "Phone version", wide: "Wide version", moving: "Moving picture for some phones",
  seconds: "Length in seconds", place: "Position of the words", items: "Items", sections: "Sections", where: "Places", what: "What happens there",
  layout: "Design of this section", id: "Short name in the address", slug: "Address of the page", code: "Country on the map", role: "Colour on the map",
  facts: "Facts", cards: "Cards", pillars: "Points", routes: "Choices", openings: "Openings", closes: "Closing date", url: "Web address of the film",
  poster: "Picture shown before the film plays", playLabel: "Play button", closeLabel: "Close button", more: "Link below", link: "Link", kinds: "Kinds of enquiry",
  confirmed: "The client has confirmed these details", enquiries: "Send this country's enquiries to this office too (after launch)", mark: "Logo", hidden: "Hidden", socials: "Social links", social: "Social links", whatsapp: "WhatsApp number", whatsappWord: "WhatsApp, the heading", groupLine: "Line about the group",
};
const words = (key: string) => NAMES[key] ?? key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase()).replace("Cta", "Main button");

/** The advice given under a picture field. */
function advice(path: string) {
  if (/film\.|moving\./.test(path)) return "";
  if (/logos\.|marks?\b/.test(path)) return "Best: PNG or SVG with a clear background, at least 400 px wide.";
  if (/slides\.phone/.test(path)) return "Best: upright, 1080 × 1920 px.";
  if (/slides|hero|impact|home\.film|contactPage/.test(path)) return "Best: wide, at least 2400 × 1350 px.";
  if (/businesses\.cards|menu/.test(path)) return "Best: at least 1200 × 1500 px (upright).";
  return "Best: at least 1600 px wide.";
}

const nameOf = (item: unknown, index: number) => {
  if (typeof item === "string") return `${index + 1}`;
  const o = item as Plain;
  return String(o.title || o.name || o.label || o.who || o.place || o.heading || o.alt || (o.picture as Plain)?.alt || `${index + 1}`);
};
const pictureOf = (item: unknown): string => {
  if (typeof item === "string") return /\.(jpg|jpeg|png|webp|svg)$/.test(item) && item.startsWith("/") ? item : "";
  for (const v of Object.values(isPlain(item) || Array.isArray(item) ? (item as Plain) : {})) {
    const found = pictureOf(v);
    if (found) return found;
  }
  return "";
};

/** The logos and certifications a page can point to. */
export type Names = Record<"logos" | "certificates", { id: string; name: string }[]>;
export const NamesContext = createContext<Names>({ logos: [], certificates: [] });

export function Field({ value, samples, name, path, optional, change }: Props) {
  const names = useContext(NamesContext);
  // In a country's details "phone" is a telephone number; elsewhere it is the upright version of a picture.
  const label = name === "phone" && path.startsWith("countries") ? "Phone number" : words(name);
  if (value === undefined) {
    const example = samples[0];
    if (typeof example === "object") return <button type="button" className="button quiet" onClick={() => change(structuredClone(example))}>Add {words(name).toLowerCase()}</button>;
  }

  if (samples.some(Array.isArray)) {
    const list = (value ?? []) as unknown[];
    const items = entries(samples);
    const fixed = FIXED.includes(path);
    const movable = !fixed || MOVABLE.includes(path);
    // Logos and certifications have a "Hidden" field of their own.
    const ownSwitch = keysOf(items).required.includes("hidden");
    const move = (from: number, by: number) => {
      const next = [...list];
      [next[from], next[from + by]] = [next[from + by], next[from]];
      change(next);
    };
    return (
      <fieldset className="group">
        {name ? <legend>{words(name)}</legend> : null}
        {list.map((item, i) => {
          const replace = (v: unknown) => change(list.map((x, n) => (n === i ? v : x)));
          const hidden = isPlain(item) && item.hidden === true;
          const controls = movable ? (
            <div className="actions">
              <button type="button" className="button quiet" disabled={!i} onClick={() => move(i, -1)}>Move up</button>
              <button type="button" className="button quiet" disabled={i === list.length - 1} onClick={() => move(i, 1)}>Move down</button>
              {isPlain(item) && !ownSwitch ? (
                <label className="check">
                  <input type="checkbox" checked={!hidden} onChange={(e) => {
                    const next = { ...item };
                    if (e.target.checked) delete next.hidden;
                    else next.hidden = true;
                    replace(next);
                  }} />
                  Show on the website
                </label>
              ) : null}
              {fixed ? null : <button type="button" className="button quiet" onClick={() => confirm("Remove this from the list?") && change(list.filter((_, n) => n !== i))}>Remove</button>}
            </div>
          ) : null;
          if (!isPlain(item))
            return (
              <div key={i} className="entry">
                <Field value={item} samples={items} name={name} path={path} change={replace} />
                {controls}
              </div>
            );
          // A block of the homepage has nothing to open: its buttons sit on its row.
          if (path === "home.layout")
            return (
              <div key={i} className="entry row">
                <strong>{nameOf(item, i)}</strong>
                {hidden ? <span className="tag">hidden</span> : null}
                {controls}
              </div>
            );
          const picture = pictureOf(item);
          return (
            <details key={i}>
              <summary>
                {picture ? <img src={picture} alt="" loading="lazy" style={{ width: "3.5rem", height: "2.4rem", objectFit: "cover", borderRadius: "0.3rem" }} /> : null}
                <span>{nameOf(item, i)}</span>
                {hidden ? <span className="tag">hidden</span> : null}
                {isPlain(item) && item.confirmed === false ? <span className="tag">to confirm</span> : null}
              </summary>
              <Field value={item} samples={items} name="" path={path} change={replace} />
              {controls}
            </details>
          );
        })}
        {fixed ? null : (
          <button type="button" className="button quiet" onClick={() => {
            const copy = structuredClone(list.at(-1) ?? items[0]);
            if (isPlain(copy) && "hidden" in copy && "id" in copy) copy.id = `new-${Date.now().toString(36)}`;
            change([...list, copy]);
          }}>
            {list.length ? "Add another (copies the last one)" : "Add"}
          </button>
        )}
      </fieldset>
    );
  }

  if (isPlain(value)) {
    const { all, required } = keysOf(samples);
    const object = value;
    const fields = all.filter((key) => (key !== "hidden" || required.includes(key)) && !(key === "id" && "hidden" in object) && !UNUSED.includes(`${path}.${key}`)).map((key) => {
      const set = (v: unknown) => {
        const next = { ...object, [key]: v };
        if (!required.includes(key) && (v === "" || v === false || v === undefined)) delete next[key];
        change(next);
      };
      return <Field key={key} value={object[key]} samples={under(samples, key)} name={key} path={path ? `${path}.${key}` : key} optional={!required.includes(key)} change={set} />;
    });
    return name && !/^\d/.test(name) ? (
      <fieldset className="group">
        <legend>{words(name)}</legend>
        {fields}
        {optional ? <button type="button" className="button quiet" onClick={() => change(undefined)}>Remove {words(name).toLowerCase()}</button> : null}
      </fieldset>
    ) : (
      <div className="group">{fields}</div>
    );
  }

  if (samples.some((s) => typeof s === "boolean"))
    return (
      <label className="check">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => change(e.target.checked)} />
        {words(name)}
      </label>
    );

  const text = String(value ?? "");
  if (isMedia(samples)) {
    const film = samples.some((s) => String(s).endsWith(".mp4"));
    return <MediaField value={text} label={words(name)} film={film} advice={film ? "MP4, at most 60 MB, or the web address of a larger film." : advice(path)} change={change} />;
  }
  const pointed = /Pages\..*\b(logos|certificates)$/.exec(path)?.[1] as keyof Names | undefined;
  if (pointed)
    return (
      <label>
        {pointed === "logos" ? "Logo" : "Certification"}
        <select value={text} onChange={(e) => change(e.target.value)}>
          {names[pointed].map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
      </label>
    );
  if (CHOICES.includes(name))
    return (
      <label>
        {words(name)}
        <select value={text} onChange={(e) => change(e.target.value)}>
          {optional ? <option value="">Usual</option> : null}
          {[...new Set(samples as string[])].map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
    );
  // The addresses of the site's own pages and teams are what links and saved enquiries point to.
  const readOnly = (name === "slug" || name === "id") && FIXED.includes(path.slice(0, -name.length - 1));
  const long = LONG.includes(name) || text.length > 70;
  return (
    <label>
      {label}
      {long ? (
        <textarea value={text} onChange={(e) => change(e.target.value)} />
      ) : (
        <input type={name === "closes" ? "date" : "text"} value={text} readOnly={readOnly} onChange={(e) => change(e.target.value)} />
      )}
    </label>
  );
}
