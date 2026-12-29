import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/ActionForm";
import { seen } from "@/server/access";
import { requireUser } from "@/server/auth";
import { query } from "@/server/db";
import { teams } from "@/server/settings";
import { updateEnquiry } from "../../actions";

export const metadata = { title: "Enquiry" };

export default async function Enquiry({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id) || 0;
  const own = seen(await requireUser(), 2);
  const [e] = await query<{ country: string; cv_name: string; team: string; name: string; email: string; phone: string; company: string; message: string; status: string; assignee: number | null; created_at: Date }>(`select country, cv_name, team, name, email, phone, company, message, status, assignee, created_at from enquiries where id = $1 and ${own.sql}`, [id, ...own.values]);
  if (!e) notFound();
  const people = await query<{ id: number; name: string }>("select id, name from users order by name");
  const notes = await query<{ id: number; text: string; sent: boolean; name: string | null; created_at: Date }>("select n.id, n.text, n.sent, u.name, n.created_at from notes n left join users u on u.id = n.user_id where enquiry_id = $1 order by n.id", [id]);
  return (
    <>
      <h1>{e.name}</h1>
      <div className="card">
        <p className="muted">{(await teams()).find((t) => t.id === e.team)?.who} · {e.created_at.toLocaleString("en-GB")}</p>
        <p><a href={`mailto:${e.email}`}>{e.email}</a>{e.phone ? ` · ${e.phone}` : ""}{e.company ? ` · ${e.company}` : ""}{e.country ? ` · ${e.country}` : ""}</p>
        {e.cv_name ? <p><a className="button quiet" href={`/admin/enquiries/${id}/cv`}>Download CV: {e.cv_name}</a></p> : null}
        <p style={{ whiteSpace: "pre-wrap" }}>{e.message}</p>
      </div>
      {notes.map((n) => (
        <p key={n.id} className="note" style={{ whiteSpace: "pre-wrap" }}>
          {n.sent ? <strong>Reply sent to {e.email}:{"\n"}</strong> : null}
          {n.text}
          <br />
          <span className="muted">{n.name ?? "Removed account"} · {n.created_at.toLocaleString("en-GB")}</span>
        </p>
      ))}
      <ActionForm action={updateEnquiry} submit="Save">
        <input type="hidden" name="id" value={id} />
        <div className="row">
          <label>Status
            <select name="status" defaultValue={e.status}>
              {["new", "in progress", "answered", "closed", "spam"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label>Assigned to
            <select name="assignee" defaultValue={e.assignee ?? ""}>
              <option value="">Nobody</option>
              {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
        </div>
        <label>Add a note (only the team sees it)<textarea key={`note ${notes.length}`} name="note" maxLength={4000} /></label>
        <label>Reply by email to {e.name}<textarea key={`reply ${notes.length}`} name="reply" maxLength={8000} /></label>
      </ActionForm>
    </>
  );
}
