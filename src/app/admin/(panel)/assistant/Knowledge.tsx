import Link from "next/link";
import { ActionForm } from "@/components/admin/ActionForm";
import { Confirm } from "@/components/admin/Confirm";
import { Empty } from "@/components/admin/Empty";
import { query } from "@/server/db";
import { removeAnswer, saveAnswer, switchAnswer } from "./actions";
import { Try } from "./Try";

type Row = { id: number; question: string; answer: string; active: boolean };

/** What staff have taught the assistant, besides everything on the website, which it always knows. */
export async function Knowledge({ q, teach, edit }: { q: string; teach: string; edit: number }) {
  const rows = await query<Row>("select id, question, answer, active from knowledge where $1 = '' or question ilike '%' || $1 || '%' or answer ilike '%' || $1 || '%' order by updated_at desc limit 200", [q]);
  const open = edit ? (await query<Row>("select id, question, answer, active from knowledge where id = $1", [edit]))[0] : undefined;
  return (
    <>
      <p className="muted">The assistant always knows what is on the website. Add here the answers to other questions, or how you want one answered. A new answer works at once.</p>
      <Try />
      <ActionForm key={open?.id ?? teach} action={saveAnswer} submit={open ? "Save the change" : "Add this answer"} guard>
        <h2>{open ? "Change an answer" : teach ? "Teach the answer" : "Add an answer"}</h2>
        {open ? (
          <>
            <input type="hidden" name="id" value={open.id} />
            <input type="hidden" name="back" value="1" />
          </>
        ) : null}
        <label>Question, as a visitor would ask it<input name="question" defaultValue={open?.question ?? teach} maxLength={300} required /></label>
        <label>Answer<textarea name="answer" rows={4} maxLength={1200} defaultValue={open?.answer ?? ""} required /></label>
        {open ? <p><Link href="/admin/assistant?tab=knowledge">Leave it as it was</Link></p> : null}
      </ActionForm>
      <form className="filters">
        <input type="hidden" name="tab" value="knowledge" />
        <label>Search<input name="q" type="search" defaultValue={q} placeholder="Words in a question or answer" /></label>
        <button type="submit" className="button quiet">Show</button>
      </form>
      {rows.length ? (
        <ul className="card list">
          {rows.map((r) => (
            <li key={r.id}>
              <p><strong>{r.question}</strong> {r.active ? null : <span className="tag" data-tone="quiet">switched off</span>}</p>
              <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{r.answer}</p>
              <div className="actions row-actions">
                <Link href={`/admin/assistant?tab=knowledge&edit=${r.id}`}>Change</Link>
                <form action={switchAnswer}>
                  <input type="hidden" name="id" value={r.id} />
                  <button type="submit">{r.active ? "Switch off" : "Switch on"}</button>
                </form>
                <Confirm action={removeAnswer} id={r.id} label="Delete" question="Delete this answer?" />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty icon="screen" title={q ? "Nothing says that" : "Nothing taught yet"}>{q ? "Try other words." : "Add the first question and answer above."}</Empty>
      )}
    </>
  );
}
