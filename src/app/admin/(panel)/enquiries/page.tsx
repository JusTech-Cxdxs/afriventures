import { reference } from "@/lib/reference";
import Link from "next/link";
import { Bulk } from "@/components/admin/Bulk";
import { Empty } from "@/components/admin/Empty";
import { requireUser } from "@/server/auth";
import { BUSINESS_NAMES, counts, type Filters, KIND_NAMES, list, people, STAGES, STATUSES, TABS } from "@/server/inbox";
import { cvMonths } from "@/server/settings";
import { ActionForm } from "@/components/admin/ActionForm";
import { saveCvMonths } from "../actions";

export const metadata = { title: "Enquiries" };

type Props = { searchParams: Promise<Filters & { page?: string }> };

export default async function Enquiries({ searchParams }: Props) {
  const { page, ...f } = await searchParams;
  const user = await requireUser("enquiries");
  // Human resources sees CVs only.
  if (user.role === "hr") f.kind = "cv";
  const [{ rows, total, pages, at }, numbers] = await Promise.all([list(user, f, Number(page) || 1), counts(user, f)]);
  const href = (change: Record<string, string | number>) => {
    const next = new URLSearchParams(Object.entries({ ...f, ...change }).filter(([, v]) => v).map(([k, v]) => [k, String(v)]));
    return `/admin/enquiries${next.size ? `?${next}` : ""}`;
  };
  const cv = f.kind === "cv";
  const narrowed = Boolean(f.status || f.business || f.from || f.to || f.q);
  const date = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <>
      <div className="head">
        <h1>Enquiries</h1>
        <a href={`/admin/export${href({}).replace("/admin/enquiries", "")}`} className="button quiet">Download for Excel</a>
      </div>
      {user.role === "member" && !user.team ? <p className="note">Your account belongs to no team, so you see only enquiries given to you. An administrator can set your team.</p> : null}

      <nav className="tabs" aria-label="Kinds">
        {TABS.filter(([k]) => user.role !== "hr" || k === "cv").map(([kind, label]) => (
          <Link key={kind} href={href({ kind, page: "" })} aria-current={(f.kind ?? "") === kind ? "page" : undefined}>
            {label} <b>{numbers[kind] ?? 0}</b>
          </Link>
        ))}
      </nav>

      <form className="filters" action="/admin/enquiries" key={JSON.stringify(f)}>
        {f.kind ? <input type="hidden" name="kind" value={f.kind} /> : null}
        <label>Search<input type="search" name="q" defaultValue={f.q} placeholder="Name, email, words…" /></label>
        <label>Status
          <select name="status" defaultValue={f.status ?? ""}>
            <option value="">All but spam</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Business
          <select name="business" defaultValue={f.business ?? ""}>
            <option value="">All</option>
            {Object.entries(BUSINESS_NAMES).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>From<input type="date" name="from" defaultValue={f.from} /></label>
        <label>To<input type="date" name="to" defaultValue={f.to} /></label>
        <label>Sort
          <select name="sort" defaultValue={f.sort ?? "newest"}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name</option>
            <option value="status">Status</option>
            <option value="country">Country</option>
          </select>
        </label>
        <div className="actions">
          <button type="submit" className="button">Show</button>
          {narrowed ? <Link href={f.kind ? `/admin/enquiries?kind=${f.kind}` : "/admin/enquiries"}>Clear</Link> : null}
        </div>
      </form>

      {rows.length ? (
        <Bulk key={rows.map((r) => r.id).join()} people={await people()} statuses={STATUSES}>
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th className="pick"><input type="checkbox" data-all aria-label="Select all" /></th>
                  <th>Name</th>
                  <th>Reference</th>
                  <th>{cv ? "Position" : "Kind"}</th>
                  <th>Business</th>
                  <th>Country</th>
                  <th>Date</th>
                  <th>{cv ? "Stage" : "Status"}</th>
                  <th>Person in charge</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="pick"><input type="checkbox" name="id" value={r.id} aria-label={`Select ${r.name}`} /></td>
                    <th scope="row">
                      <Link href={`/admin/enquiries/${r.id}`}>{r.name}</Link>
                      {!r.delivered ? <> <span className="tag" data-tone="quiet">not emailed</span></> : null}
                    </th>
                    <td data-label="Reference" className="nowrap">{reference(r.id, r.created_at)}</td>
                    <td data-label={cv ? "Position" : "Kind"}>{cv ? r.position : KIND_NAMES[r.kind]}</td>
                    <td data-label="Business">{BUSINESS_NAMES[r.business] ?? ""}</td>
                    <td data-label="Country">{r.country}</td>
                    <td data-label="Date">{date(r.created_at)}</td>
                    <td data-label={cv ? "Stage" : "Status"}>
                      <span className="tag" data-tone={(cv ? r.stage : r.status) === "new" ? "new" : undefined}>{cv ? STAGES[r.stage] : r.status}</span>
                    </td>
                    <td data-label="Person in charge">{r.person ?? ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Bulk>
      ) : (
        <Empty icon="inbox" title={narrowed ? "Nothing matches" : "No enquiries here yet"}>
          {narrowed ? "Try other filters, or clear them." : "Messages sent with the website’s contact form arrive here."}
        </Empty>
      )}

      {total ? (
        <nav className="pager" aria-label="Pages">
          <span className="muted">{total} {total === 1 ? "enquiry" : "enquiries"} · page {at} of {pages}</span>
          <span className="actions">
            {at > 1 ? <Link className="button quiet" href={href({ page: at - 1 })}>Previous</Link> : null}
            {at < pages ? <Link className="button quiet" href={href({ page: at + 1 })}>Next</Link> : null}
          </span>
        </nav>
      ) : null}

      {cv && user.role === "admin" ? (
        <ActionForm action={saveCvMonths} submit="Save">
          <label>Delete CVs after this many months (the privacy page says so)<input name="months" type="number" min={1} max={60} defaultValue={await cvMonths()} required /></label>
        </ActionForm>
      ) : null}
    </>
  );
}
