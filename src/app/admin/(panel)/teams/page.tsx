import { ActionForm } from "@/components/admin/ActionForm";
import { requireUser } from "@/server/auth";
import { contacts, teams } from "@/server/settings";
import { saveTeams } from "../actions";

export const metadata = { title: "Teams and addresses" };

export default async function Teams() {
  await requireUser("teams");
  const list = await contacts();
  return (
    <>
      <h1>Teams and addresses</h1>
      <p>Where each kind of enquiry is sent. A team may have several addresses: separate them with commas. Anything left empty uses the fallback address.</p>
      {!list.launched ? <p className="note">The site has not launched: all team mail goes to the test address only{list.test ? ` (${list.test})` : ", and none is set yet"}.</p> : null}
      <ActionForm action={saveTeams} submit="Save" guard>
        <div className="row">
          <label>Fallback address<input name="fallback" defaultValue={list.fallback} required /></label>
          <label>Test address, used until launch<input name="test" defaultValue={list.test} /></label>
        </div>
        <label className="check"><input name="launched" type="checkbox" defaultChecked={list.launched} />The site has launched: send each enquiry to its team</label>
        <div className="table">
          <table>
            <thead>
              <tr><th>Team</th><th>Email addresses</th><th>Phone shown on the contact page</th><th>Address shown on the contact page</th></tr>
            </thead>
            <tbody>
              {(await teams()).map((t) => (
                <tr key={t.id}>
                  <th scope="row">{t.who}</th>
                  <td data-label="Email"><input name={`${t.id}.email`} aria-label={`Email addresses of ${t.who}`} defaultValue={list.teams[t.id]?.email} /></td>
                  <td data-label="Phone"><input name={`${t.id}.phone`} type="tel" aria-label={`Phone of ${t.who}`} defaultValue={list.teams[t.id]?.phone} /></td>
                  <td data-label="Address"><input name={`${t.id}.address`} aria-label={`Address of ${t.who}`} defaultValue={list.teams[t.id]?.address} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted">The team addresses came from the company’s present website. Confirm them with the client before launch.</p>
      </ActionForm>
    </>
  );
}
