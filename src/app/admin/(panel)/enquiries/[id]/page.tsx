import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/ActionForm";
import { fill } from "@/lib/email";
import { reference } from "@/lib/reference";
import { seen } from "@/server/access";
import { requireUser } from "@/server/auth";
import { query } from "@/server/db";
import { wordsFor } from "@/server/emails";
import { BUSINESS_NAMES, KIND_NAMES, people, type Row, STAGES, STATUSES } from "@/server/inbox";
import { teams } from "@/server/settings";
import { deleteEnquiry, replyEnquiry, updateEnquiry } from "../../actions";

export const metadata = { title: "Enquiry" };

export default async function Enquiry({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id) || 0;
  const user = await requireUser("enquiries");
  const own = seen(user, 2);
  const [e] = await query<Row & { cv_name: string; has_cv: boolean; chat: string }>(`select *, cv is not null as has_cv from enquiries where id = $1 and ${own.sql}`, [id, ...own.values]);
  if (!e) notFound();
  const history = await query<{ at: Date; who: string | null; what: string; text: string }>(
    `select n.created_at as at, u.name as who, case when n.sent then 'Reply sent' else 'Note' end as what, n.text from notes n left join users u on u.id = n.user_id where n.enquiry_id = $1
     union all select a.at, u.name, 'Change', a.action from activity a left join users u on u.id = a.user_id where a.action like $2
     union all select at, null, 'Email', subject || ' → ' || recipient || case when error = '' then ' (sent)' else ' (failed: ' || error || ')' end from mail_log where enquiry_id = $1
     order by at`,
    [id, `Enquiry ${id}:%`],
  );
  const when = (d: Date) => d.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
  const team = (await teams()).find((t) => t.id === e.team)?.who ?? e.team;
  const details: [string, React.ReactNode][] = [
    ["Kind", KIND_NAMES[e.kind]],
    ["Business", BUSINESS_NAMES[e.business]],
    ["Team", team],
    ["Email", <a key="e" href={`mailto:${e.email}`}>{e.email}</a>],
    ["Phone", e.phone ? <a key="p" href={`tel:${e.phone.replace(/[^+\d]/g, "")}`}>{e.phone}</a> : ""],
    ["Company", e.company],
    ["Country", e.country],
    ["Position", e.position],
    ["Received", when(e.created_at)],
    ["Reference", reference(e.id, e.created_at)],
  ];
  return (
    <>
      <p><Link href="/admin/enquiries">← Enquiries</Link></p>
      <div className="head">
        <h1>{e.name}</h1>
        <span className="tag" data-tone={e.status === "new" ? "new" : undefined}>{e.status}</span>
      </div>

      <div className="row">
        <div className="card">
          <h2>Message</h2>
          <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{e.message}</p>
          {e.chat ? (
            <details>
              <summary>The conversation with the assistant</summary>
              <p className="muted" style={{ whiteSpace: "pre-wrap" }}>{e.chat}</p>
            </details>
          ) : null}
          {e.cv_name ? (
            <>
              <h3>CV: {e.cv_name}</h3>
              {e.has_cv ? (
                <div className="actions">
                  {/\.pdf$/i.test(e.cv_name) ? <a className="button quiet" href={`/admin/enquiries/${id}/cv?view=1`} target="_blank" rel="noopener">View CV</a> : null}
                  <a className="button quiet" href={`/admin/enquiries/${id}/cv`}>Download CV</a>
                </div>
              ) : (
                <p className="muted">The file was deleted after the set time.</p>
              )}
            </>
          ) : null}
        </div>
        <div className="card">
          <h2>Person</h2>
          <ul className="plain-list">
            {details.filter(([, v]) => v).map(([k, v]) => (
              <li key={k}><span className="muted">{k}</span><span>{v}</span></li>
            ))}
          </ul>
        </div>
      </div>

      <ActionForm action={updateEnquiry} submit="Save" guard>
        <input type="hidden" name="id" value={id} />
        <div className="row">
          <label>Status
            <select name="status" defaultValue={e.status}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label>Person in charge
            <select name="assignee" defaultValue={e.assignee ?? ""}>
              <option value="">Nobody</option>
              {(await people()).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          {e.kind === "cv" ? (
            <label>Stage
              <select name="stage" defaultValue={e.stage}>
                {Object.entries(STAGES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
          ) : null}
        </div>
        <label>Add a note (only your colleagues see it)<textarea key={history.length} name="note" maxLength={4000} /></label>
      </ActionForm>

      <ActionForm action={replyEnquiry} submit="Send reply" guard>
        <input type="hidden" name="id" value={id} />
        <h2>Reply to {e.name}</h2>
        <label>Subject<input name="subject" defaultValue={fill((await wordsFor("reply")).subject, { reference: reference(e.id, e.created_at) })} maxLength={200} required /></label>
        <label>Message<textarea key={history.length} name="reply" maxLength={8000} rows={7} required /></label>
        <p className="muted">Sent from the website’s mail server. Their answer comes to {user.email}.</p>
      </ActionForm>

      <div className="card">
        <h2>History</h2>
        {history.length ? (
          <ul className="plain-list">
            {history.map((h, i) => (
              <li key={i}>
                <span style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", minWidth: 0 }}><strong>{h.what}:</strong> {h.what === "Change" ? h.text.replace(`Enquiry ${id}: `, "") : h.text}</span>
                <span className="muted">{[h.who, when(h.at)].filter(Boolean).join(" · ")}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">Nothing has happened yet.</p>
        )}
      </div>

      {user.role === "admin" || (user.role === "hr" && e.kind === "cv") ? (
        <ActionForm action={deleteEnquiry} submit="Delete this enquiry" className="actions" quiet confirm="Delete this enquiry, its notes and its CV for good?">
          <input type="hidden" name="id" value={id} />
        </ActionForm>
      ) : null}
    </>
  );
}
