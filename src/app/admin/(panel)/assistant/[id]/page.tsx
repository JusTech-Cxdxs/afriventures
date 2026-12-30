import Link from "next/link";
import { notFound } from "next/navigation";
import { Confirm } from "@/components/admin/Confirm";
import { requireUser } from "@/server/auth";
import { assistant } from "@/server/assistant/settings";
import { query } from "@/server/db";
import { deleteChat } from "../actions";

export const metadata = { title: "Conversation" };

export default async function Conversation({ params }: { params: Promise<{ id: string }> }) {
  await requireUser("assistant");
  const { id } = await params;
  const messages = await query<{ role: string; content: string; unanswered: boolean }>("select role, content, unanswered from chat_messages where chat_id = $1 order by id", [id]);
  if (!messages.length) notFound();
  const { name } = await assistant();
  return (
    <>
      <p><Link href="/admin/assistant?tab=conversations">← Conversations</Link></p>
      <h1>Conversation</h1>
      <div className="card">
        {messages.map((m, i) => (
          <p key={i} style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            <strong>{m.role === "user" ? "Visitor" : name}:</strong> {m.content} {m.unanswered ? <span className="tag">not answered</span> : null}
          </p>
        ))}
      </div>
      <div className="actions">
        <Confirm action={deleteChat} id={id} label="Delete this conversation" question="Delete this conversation?" />
      </div>
    </>
  );
}
