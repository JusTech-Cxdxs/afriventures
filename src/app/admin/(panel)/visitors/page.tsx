import { Empty } from "@/components/admin/Empty";
import { requireUser } from "@/server/auth";
import { query } from "@/server/db";

export const metadata = { title: "Visitors" };

const GROUPS = [["page", "Pages"], ["country", "Countries"], ["device", "Devices"], ["source", "Came from"]] as const;

export default async function Visitors() {
  await requireUser("pages");
  const tables = await Promise.all(
    GROUPS.map(([column]) =>
      // The column names come from the list above, never from the visitor.
      query<{ name: string; total: string }>(`select ${column} as name, sum(total) as total from visits where day > current_date - 30 group by 1 order by 2 desc limit 20`),
    ),
  );
  const all = tables[2].reduce((sum, r) => sum + Number(r.total), 0);
  return (
    <>
      <h1>Visitors</h1>
      {all ? (
        <>
          <p>Page views in the last 30 days by visitors who accepted counting: <strong>{all}</strong>. The real number of visitors is higher.</p>
          <div className="row">
            {GROUPS.map(([column, title], i) => (
              <div key={column} className="card">
                <h2>{title}</h2>
                <ul className="plain-list">
                  {tables[i].map((r) => (
                    <li key={r.name}>
                      <span>{r.name}</span>
                      <strong>{r.total}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </>
      ) : (
        <Empty icon="activity" title="No visits counted yet">
          A visit is counted when a visitor accepts visit statistics on the cookie notice. In time this page shows the pages read, the countries, the devices and where people came from, for the last 30 days.
        </Empty>
      )}
    </>
  );
}
