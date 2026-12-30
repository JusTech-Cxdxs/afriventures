/** Matching what people type: spelling mistakes, British and American forms, Nigerian English and Pidgin. */
const SAID: [RegExp, string][] = [
  [/\bhow (far|body|you dey|una dey)\b/g, "hello how are you"],
  [/\b(wetin|wetyn)\b/g, "what"],
  [/\b(abeg|pls|plz)\b/g, "please"],
  [/\b(una|u)\b/g, "you"],
  [/\b(wan|wanna)\b/g, "want"],
  [/\b(moto|motor)\b/g, "vehicle"],
  [/\bwork dey\b/g, "job vacancy"],
  [/\bhow much e be\b/g, "how much"],
  [/\b(dey|sef|jare|oga|madam|na|o+)\b/g, " "],
  [/\bur\b/g, "your"],
  [/\br\b/g, "are"],
];

export const plain = (text: string) =>
  SAID.reduce((s, [from, to]) => s.replace(from, to), text.toLowerCase().replace(/[’']/g, "").replace(/[^\p{L}\p{N}\s]/gu, " "))
    .replace(/\s+/g, " ")
    .trim();

const STOP = new Set("the a an and or of to for in on at with is are do does can could would i you we me my our your it its this that what how which who about have has had be been there any some please tell know want need like get from am".split(" "));
export const wordsOf = (s: string) => plain(s).replace(/z/g, "s").split(" ").filter((w) => w.length > 2 && !STOP.has(w));

/** One letter wrong, missing, added or swapped (two in a long word) still counts. */
export function near(a: string, b: string) {
  if (a === b) return true;
  if (a.length < 4 || b.length < 4) return false;
  if (a.startsWith(b) || b.startsWith(a)) return Math.min(a.length, b.length) >= 5 && Math.abs(a.length - b.length) <= 4;
  // A slip of the finger rarely changes how a word begins.
  if (a.slice(0, 2) !== b.slice(0, 2)) return false;
  const most = Math.min(a.length, b.length) >= 8 ? 2 : 1;
  if (Math.abs(a.length - b.length) > most) return false;
  let before: number[] = [];
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
    }
    before = row;
    row = next;
  }
  return row[b.length] <= most;
}
