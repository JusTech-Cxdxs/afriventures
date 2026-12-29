import { ActionForm } from "@/components/admin/ActionForm";
import { requireUser } from "@/server/auth";
import { contacts, teams } from "@/server/settings";
import { saveContacts } from "../actions";

export const metadata = { title: "Contacts" };

export default async function Contacts() {
  await requireUser("admin");
  const list = await contacts();
  return (
    <>
      <h1>Contacts</h1>
      <p>Where each kind of enquiry is sent, and the details of each team. Anything left empty uses the fallback address.</p>
      <ActionForm action={saveContacts} submit="Save">
        <label>Fallback address<input name="fallback" type="email" defaultValue={list.fallback} required /></label>
        {(await teams()).map((t) => (
          <fieldset key={t.id} className="card">
            <legend><strong>{t.who}</strong></legend>
            <div className="row">
              <label>Email<input name={`${t.id}.email`} type="email" defaultValue={list.teams[t.id]?.email} /></label>
              <label>Phone<input name={`${t.id}.phone`} type="tel" defaultValue={list.teams[t.id]?.phone} /></label>
            </div>
            <label>Address<input name={`${t.id}.address`} defaultValue={list.teams[t.id]?.address} /></label>
          </fieldset>
        ))}
      </ActionForm>
    </>
  );
}
