import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/ActionForm";
import { query } from "@/server/db";
import { teams } from "@/server/settings";
import { updateEnquiry } from "../../actions";

export const metadata = { title: "Enquiry" };

export default async function Enquiry({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id) || 0;
  const [e] = await query<{ team: string; name: string; email: string; phone: string; company: string; message: string; status: string; assignee: number | null; created_at: Date }>("select * from enquiries where id = $1", [id]);
  if (!e) notFound();
  const people = await query<{ id: number; name: string }>("select id, name from users order by name");
  const notes = await query<{ id: number; text: string; name: string | null; created_at: Date }>("select n.id, n.text, u.name, n.created_at from notes n left join users u on u.id = n.user_id where enquiry_id = $1 order by n.id", [id]);
  return (
    <>
      <h1>{e.name}</h1>
      <div className="card">
        <p className="muted">{(await teams()).find((t) => t.id === e.team)?.who} · {e.created_at.toLocaleString("en-GB")}</p>
        <p><a href={`mailto:${e.email}`}>{e.email}</a>{e.phone ? ` · ${e.phone}` : ""}{e.company ? ` · ${e.company}` : ""}</p>
        <p style={{ whiteSpace: "pre-wrap" }}>{e.message}</p>
      </div>
      {notes.map((n) => (
        <p key={n.id} className="note">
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
        <label>Add a note<textarea key={notes.length} name="note" maxLength={4000} /></label>
      </ActionForm>
    </>
  );
}
