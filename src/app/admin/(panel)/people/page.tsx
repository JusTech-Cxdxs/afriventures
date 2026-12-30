import { Combo } from "@/components/Combo";
import { ActionForm } from "@/components/admin/ActionForm";
import { ROLES } from "@/lib/roles";
import { requireUser } from "@/server/auth";
import { query } from "@/server/db";
import { teams } from "@/server/settings";
import { addPerson, savePerson } from "../actions";

export const metadata = { title: "People" };

export default async function People() {
  const me = await requireUser("people");
  const people = await query<{ id: number; name: string; email: string; role: string; team: string; last_sign_in: Date | null; totp_on: boolean }>("select id, name, email, role, team, last_sign_in, totp_on from users order by lower(name)");
  const all = await teams();
  const roles = Object.entries(ROLES).map(([value, label]) => ({ value, label: String(label) }));
  const teamChoices = [{ value: "", label: "No team" }, ...all.map((t) => ({ value: String(t.id), label: t.who }))];
  return (
    <>
      <h1>People</h1>
      <div className="table">
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Last sign-in</th><th style={{ width: "40%" }}>Role and team</th></tr>
          </thead>
          <tbody>
            {people.map((p) => (
              <tr key={p.id} id={`p${p.id}`}>
                <th scope="row">{p.name}{p.id === me.id ? <> <span className="tag">you</span></> : null}{p.totp_on ? <> <span className="tag" data-tone="quiet">2 steps</span></> : null}</th>
                <td data-label="Email">{p.email}</td>
                <td data-label="Last sign-in">{p.last_sign_in?.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) ?? "Never"}</td>
                <td>
                  <ActionForm action={savePerson} submit="Save" className="actions" quiet>
                    <input type="hidden" name="id" value={p.id} />
                    <span style={{ flex: "1 1 16rem" }}><Combo name="role" fixed defaultValue={p.role} aria-label={`Role of ${p.name}`} options={roles} /></span>
                    <span style={{ flex: "1 1 16rem" }}><Combo name="team" defaultValue={p.team} aria-label={`Team of ${p.name}`} options={teamChoices} /></span>
                  </ActionForm>
                  {p.id !== me.id ? (
                    <div className="actions" style={{ marginTop: "0.4rem" }}>
                      {!p.last_sign_in ? (
                        <ActionForm action={savePerson} submit="Send invitation again" className="actions" quiet>
                          <input type="hidden" name="id" value={p.id} />
                          <input type="hidden" name="what" value="invite" />
                        </ActionForm>
                      ) : null}
                      <ActionForm action={savePerson} submit="Remove" className="actions" quiet confirm={`Remove ${p.name}’s account?`}>
                        <input type="hidden" name="id" value={p.id} />
                        <input type="hidden" name="what" value="remove" />
                      </ActionForm>
                    </div>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Invite a person</h2>
      <ActionForm action={addPerson} submit="Send invitation">
        {/* A new key empties the fields once the account is made. */}
        <div className="row" key={people.length}>
          <label>Name<input name="name" required /></label>
          <label>Email<input name="email" type="email" autoComplete="off" required /></label>
          <Combo label="Role" name="role" fixed defaultValue="member" options={roles} />
          <Combo label="Team" name="team" defaultValue="" options={teamChoices} />
        </div>
        <p className="muted">An editor changes the website and news. A team member sees the team’s enquiries and those given to them. Human resources sees CVs and job openings.</p>
      </ActionForm>
    </>
  );
}
