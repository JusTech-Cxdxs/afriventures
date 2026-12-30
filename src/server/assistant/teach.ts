import "server-only";
import { query } from "../db";
import { near, wordsOf } from "./words";

/** Answers that staff have taught it, under Assistant, Knowledge. They are known at once. */
export type Taught = { id: number; question: string; answer: string; active: boolean; updated_at: Date };

export async function matches(asked: string, most: number) {
  const rows = await query<Taught>("select id, question, answer, active, updated_at from knowledge where active order by updated_at desc limit 500").catch(() => [] as Taught[]);
  const a = [...new Set(wordsOf(asked))];
  return rows
    .map((row) => {
      const q = [...new Set(wordsOf(row.question))];
      const same = q.filter((w) => a.some((x) => near(x, w))).length;
      const exact = row.question.toLowerCase().replace(/\W/g, "") === asked.toLowerCase().replace(/\W/g, "");
      return { ...row, score: exact ? 1 : same ? (2 * same) / (a.length + q.length) : 0 };
    })
    .filter((x) => x.score >= 0.3)
    .sort((x, y) => y.score - x.score)
    .slice(0, most);
}
