/** Searching that forgives capitals, accents and punctuation. Used by the dropdowns and the list of offices. */

/** A text made plain, with the place in the original of every plain letter. */
export function plainMap(text: string) {
  let out = "";
  const at: number[] = [];
  let i = 0;
  for (const char of text) {
    const bare = char.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’‘]/g, "'").toLowerCase();
    for (const c of bare) {
      out += c;
      at.push(i);
    }
    i += char.length;
  }
  at.push(i);
  return { out, at };
}

export const plainly = (text: string) => plainMap(text).out.replace(/\s+/g, " ").trim();

/** How well a choice answers what was typed: 0 its own name or code, 1 the start of a word, 2 inside it; null no. */
export function rank(query: string, label: string, also: string[] = []): number | null {
  const q = plainly(query);
  if (!q) return 2;
  const name = plainly(label);
  const others = also.map(plainly);
  if (name === q || others.includes(q)) return 0;
  const words = (s: string) => s.startsWith(q) || s.split(/[\s(),.'-]+/).some((w) => w.startsWith(q));
  if (words(name) || others.some(words)) return 1;
  // Two letters inside a word find too much: "ci" is Côte d’Ivoire, not every word with "ci" in it.
  if (q.length > 2 && name.includes(q)) return 2;
  return null;
}

/** The part of a label that answers what was typed, as [before, matched, after]. */
export function marked(query: string, label: string): [string, string, string] {
  const q = plainly(query);
  const { out, at } = plainMap(label);
  const i = q ? out.indexOf(q) : -1;
  return i < 0 ? [label, "", ""] : [label.slice(0, at[i]), label.slice(at[i], at[i + q.length]), label.slice(at[i + q.length])];
}
