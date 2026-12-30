import Link from "next/link";
import { ActionForm } from "@/components/admin/ActionForm";
import { Empty } from "@/components/admin/Empty";
import { hasKey } from "@/server/assistant/claude";
import { assistant, usage } from "@/server/assistant/settings";
import { requireUser } from "@/server/auth";
import { query } from "@/server/db";
import { saveSettings, test } from "./actions";

export const metadata = { title: "Assistant" };

const when = (d: Date) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(d);
const TABS = [["settings", "Settings"], ["conversations", "Conversations"], ["unanswered", "Questions it could not answer"]] as const;

export default async function AssistantPage({ searchParams }: { searchParams: Promise<{ tab?: string; q?: string }> }) {
  await requireUser("assistant");
  const { tab: asked, q = "" } = await searchParams;
  const tab = TABS.find(([id]) => id === asked)?.[0] ?? "settings";
  const s = await assistant();
  return (
    <>
      <div className="head">
        <h1>{s.name}</h1>
        <span className="tag">Enyo 1.0</span>
      </div>
      <p className="muted">The assistant on the website. Visitors see only the name “{s.name}”.</p>
      <nav className="tabs" aria-label="Assistant">
        {TABS.map(([id, label]) => (
          <Link key={id} href={`/admin/assistant?tab=${id}`} aria-current={tab === id ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      {tab === "settings" ? <Settings s={s} /> : tab === "conversations" ? <Conversations q={q.slice(0, 80)} /> : <Unanswered />}
    </>
  );
}

async function Settings({ s }: { s: Awaited<ReturnType<typeof assistant>> }) {
  const used = await usage();
  return (
    <>
      <div className="card">
        <h2>Connection</h2>
        <p>{hasKey() ? "A key is set on the server." : "No key is set on the server, so the assistant works in its basic mode: it finds the right page and takes a message."}</p>
        <p>
          This month: <strong>{used.answers}</strong> of {s.perMonth} answers used ({(used.input + used.output).toLocaleString("en-GB")} units of text).
        </p>
        <ActionForm action={test} submit="Test connection" className="" quiet />
      </div>
      <ActionForm action={saveSettings} submit="Save" guard>
        <label className="check"><input name="on" type="checkbox" defaultChecked={s.on} />Show the assistant on the website</label>
        <div className="row">
          <label>Name<input name="name" defaultValue={s.name} maxLength={30} required /></label>
          <label>Tone<input name="tone" defaultValue={s.tone} maxLength={200} /></label>
        </div>
        <label>Greeting on the homepage. {"{name}"} stands for the name.<textarea name="greeting" rows={2} maxLength={300} defaultValue={s.greeting} /></label>
        <div className="row">
          {s.suggestions.map((q, i) => <label key={i}>Suggestion {i + 1}<input name={`suggestion${i}`} defaultValue={q} maxLength={90} /></label>)}
        </div>
        <p className="muted">On other pages the greeting and suggestions name the page. Their words are under Pages, Whole site, The assistant’s words.</p>
        <label>Extra knowledge: facts the website does not say that it may tell visitors<textarea name="knowledge" rows={6} maxLength={6000} defaultValue={s.knowledge} /></label>
        <div className="row">
          <label>Messages one visitor may send in a day<input name="perVisitor" type="number" min={1} max={500} defaultValue={s.perVisitor} /></label>
          <label>Answers in a month, then basic mode<input name="perMonth" type="number" min={0} defaultValue={s.perMonth} /></label>
          <label>Days a conversation is kept<input name="keepDays" type="number" min={1} max={365} defaultValue={s.keepDays} /></label>
        </div>
      </ActionForm>
    </>
  );
}

async function Conversations({ q }: { q: string }) {
  const rows = await query<{ id: string; page: string; updated_at: Date; first: string; messages: number; enquiry_id: number | null }>(
    `select c.id, c.page, c.updated_at, c.enquiry_id, count(m.id)::int as messages,
       (select content from chat_messages where chat_id = c.id and role = 'user' order by id limit 1) as first
     from chats c join chat_messages m on m.chat_id = c.id
     where $1 = '' or exists (select 1 from chat_messages x where x.chat_id = c.id and x.content ilike '%' || $1 || '%')
     group by c.id order by c.updated_at desc limit 100`,
    [q],
  );
  return (
    <>
      <form className="filters">
        <input type="hidden" name="tab" value="conversations" />
        <label>Search<input name="q" type="search" defaultValue={q} placeholder="Words said" /></label>
        <button type="submit" className="button">Show</button>
      </form>
      {rows.length ? (
        <div className="table">
          <table>
            <thead><tr><th>First question</th><th>Page</th><th>Messages</th><th>Enquiry</th><th>Last message</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <th scope="row"><Link href={`/admin/assistant/${r.id}`}>{(r.first ?? "A message").slice(0, 90)}</Link></th>
                  <td data-label="Page">{r.page}</td>
                  <td data-label="Messages">{r.messages}</td>
                  <td data-label="Enquiry">{r.enquiry_id ? <Link href={`/admin/enquiries/${r.enquiry_id}`}>{r.enquiry_id}</Link> : "—"}</td>
                  <td data-label="Last message">{when(r.updated_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty icon="screen" title={q ? "No conversation says that" : "No conversations yet"}>Conversations with visitors appear here.</Empty>
      )}
    </>
  );
}

async function Unanswered() {
  const rows = await query<{ chat_id: string; content: string; at: Date }>("select chat_id, content, at from chat_messages where unanswered order by at desc limit 100");
  return rows.length ? (
    <>
      <p className="muted">Add the answer to a page, or to the extra knowledge under Settings.</p>
      <ul className="card list">
        {rows.map((r, i) => (
          <li key={i}>
            <Link href={`/admin/assistant/${r.chat_id}`}>{r.content}</Link> <span className="muted">{when(r.at)}</span>
          </li>
        ))}
      </ul>
    </>
  ) : (
    <Empty icon="screen" title="Nothing unanswered">Questions the website did not answer are listed here.</Empty>
  );
}
