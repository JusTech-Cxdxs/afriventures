import { reference } from "@/lib/reference";
import { currentUser } from "@/server/auth";
import { BUSINESS_NAMES, KIND_NAMES, list, STAGES } from "@/server/inbox";

export const dynamic = "force-dynamic";

// A cell that starts like a formula would be run by Excel: a quote mark in front stops that.
const cell = (value: unknown) => {
  let text = value instanceof Date ? value.toISOString().slice(0, 16).replace("T", " ") : String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
};

export async function GET(request: Request) {
  const user = await currentUser();
  if (!user) return new Response("Please sign in.", { status: 401 });
  const { rows } = await list(user, Object.fromEntries(new URL(request.url).searchParams));
  const columns = ["Reference", "Date", "Kind", "Business", "Name", "Email", "Phone", "Company", "Country", "Position", "Stage", "Status", "Person in charge", "Message"];
  const lines = rows.map((r) => [reference(r.id, r.created_at), r.created_at, KIND_NAMES[r.kind], BUSINESS_NAMES[r.business], r.name, r.email, r.phone, r.company, r.country, r.position, r.kind === "cv" ? STAGES[r.stage] : "", r.status, r.person, r.message].map(cell).join(","));
  const csv = [columns.join(","), ...lines].join("\r\n");
  return new Response(`\uFEFF${csv}`, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="enquiries.csv"', "cache-control": "no-store" } });
}
