import "server-only";
import { referenceId } from "@/lib/reference";
import { BUSINESSES } from "@/lib/kinds";
import { seen } from "./access";
import type { User } from "./auth";
import { query } from "./db";

export const STATUSES = ["new", "in progress", "answered", "closed", "spam"];
export const STAGES: Record<string, string> = { new: "New", shortlisted: "Shortlisted", interview: "Interview", rejected: "Not selected" };
export const TABS = [["", "All"], ["buy", "Customers"], ["supply", "Suppliers"], ["partnership", "Partnerships"], ["cv", "CVs"], ["press", "Press"]] as const;
export const KIND_NAMES: Record<string, string> = { buy: "Customer", supply: "Supplier", partnership: "Partnership", cv: "CV", press: "Press", other: "Other" };
export const BUSINESS_NAMES: Record<string, string> = { "agro-inputs": "Agro Inputs", "agro-processing": "Agro Processing", "agro-commodities": "Agro Commodities", mobility: "Mobility Solutions", "other-ventures": "Other Ventures" };
export const PER_PAGE = 25;

export type Filters = { kind?: string; status?: string; business?: string; from?: string; to?: string; q?: string; sort?: string; ids?: string };
export type Row = { id: number; created_at: Date; team: string; kind: string; business: string; position: string; stage: string; name: string; email: string; phone: string; company: string; country: string; message: string; status: string; assignee: number | null; person: string | null; delivered: boolean };

const SORTS: Record<string, string> = { newest: "e.id desc", oldest: "e.id", name: "lower(e.name), e.id desc", status: "e.status, e.id desc", country: "e.country, e.id desc" };

/** The conditions for what a person may see, narrowed by what they asked for. */
export function where(user: User, f: Filters) {
  const own = seen(user, 1);
  const parts = [own.sql.replace(/\b(kind|team|assignee)\b/g, "e.$1")];
  const values = [...own.values];
  const add = (sql: (n: number) => string, value: unknown) => {
    values.push(value);
    parts.push(sql(values.length));
  };
  if (f.status && STATUSES.includes(f.status)) add((n) => `e.status = $${n}`, f.status);
  else parts.push("e.status <> 'spam'");
  if (f.kind && TABS.some(([k]) => k === f.kind)) add((n) => `e.kind = $${n}`, f.kind);
  if (f.business && BUSINESSES.includes(f.business)) add((n) => `e.business = $${n}`, f.business);
  if (/^\d{4}-\d{2}-\d{2}$/.test(f.from ?? "")) add((n) => `e.created_at >= $${n}::date`, f.from);
  if (/^\d{4}-\d{2}-\d{2}$/.test(f.to ?? "")) add((n) => `e.created_at < $${n}::date + 1`, f.to);
  if (referenceId(f.q ?? "") && /av/i.test(f.q!)) add((n) => `e.id = $${n}`, referenceId(f.q!));
  else if (f.q?.trim()) add((n) => `concat_ws(' ', e.id, e.name, e.email, e.phone, e.company, e.country, e.position, e.message) ilike $${n}`, `%${f.q.trim().slice(0, 100).replace(/[\\%_]/g, "\\$&")}%`);
  const ids = f.ids?.split(",").map(Number).filter(Number.isInteger);
  if (ids?.length) add((n) => `e.id = any($${n}::int[])`, ids);
  return { sql: parts.join(" and "), values };
}

const COLUMNS = "e.id, e.created_at, e.team, e.kind, e.business, e.position, e.stage, e.name, e.email, e.phone, e.company, e.country, e.message, e.status, e.assignee, u.name as person, e.delivered";

export async function list(user: User, f: Filters, page?: number) {
  const w = where(user, f);
  const [{ count }] = await query<{ count: string }>(`select count(*) from enquiries e where ${w.sql}`, w.values);
  const total = Number(count);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const at = Math.min(pages, Math.max(1, page || 1));
  const rows = await query<Row>(
    `select ${COLUMNS} from enquiries e left join users u on u.id = e.assignee where ${w.sql} order by ${SORTS[f.sort ?? ""] ?? SORTS.newest}${page === undefined ? "" : ` limit ${PER_PAGE} offset ${(at - 1) * PER_PAGE}`}`,
    w.values,
  );
  return { rows, total, pages, at };
}

/** How many wait under each tab, for the filters now chosen. */
export async function counts(user: User, f: Filters) {
  const w = where(user, { ...f, kind: "" });
  const rows = await query<{ kind: string; count: string }>(`select e.kind, count(*) from enquiries e where ${w.sql} group by e.kind`, w.values);
  const by = Object.fromEntries(rows.map((r) => [r.kind, Number(r.count)]));
  return { ...by, "": rows.reduce((all, r) => all + Number(r.count), 0) } as Record<string, number>;
}

/** Those who can be put in charge. */
export const people = () => query<{ id: number; name: string }>("select id, name from users order by lower(name)");
