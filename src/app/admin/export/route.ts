import { requireUser } from "@/server/auth";
import { query } from "@/server/db";

export const dynamic = "force-dynamic";

// A cell that starts like a formula would be run by Excel: a quote mark in front stops that.
const cell = (value: unknown) => {
  let text = value instanceof Date ? value.toISOString() : String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
};

export async function GET() {
  await requireUser();
  const columns = ["id", "created_at", "team", "name", "email", "phone", "company", "message", "status"];
  const rows = await query(`select ${columns.join(", ")} from enquiries order by id desc`);
  const csv = [columns.join(","), ...rows.map((r) => columns.map((c) => cell(r[c])).join(","))].join("\r\n");
  return new Response(`\uFEFF${csv}`, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="enquiries.csv"', "cache-control": "no-store" } });
}
