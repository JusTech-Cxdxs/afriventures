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
      <p>Page views in the last 30 days by visitors who accepted counting: <strong>{all}</strong>. The real number of visitors is higher.</p>
      <div className="row">
        {GROUPS.map(([column, title], i) => (
          <table key={column}>
            <caption>{title}</caption>
            <tbody>
              {tables[i].map((r) => (
                <tr key={r.name}>
                  <th scope="row">{r.name}</th>
                  <td>{r.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
    </>
  );
}
