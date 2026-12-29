import { ActionForm } from "@/components/admin/ActionForm";
import { requireUser } from "@/server/auth";
import { query } from "@/server/db";
import { addPerson, removePerson } from "../actions";

export const metadata = { title: "People" };

export default async function People() {
  const me = await requireUser("admin");
  const people = await query<{ id: number; name: string; email: string; role: string }>("select id, name, email, role from users order by name");
  return (
    <>
      <h1>People</h1>
      {people.map((p) => (
        <ActionForm key={p.id} action={removePerson} submit={p.id === me.id ? "This is you" : "Remove"}>
          <input type="hidden" name="id" value={p.id} />
          <p><strong>{p.name}</strong> · {p.email} · {p.role === "admin" ? "Administrator" : "Editor"}</p>
        </ActionForm>
      ))}
      <h2>Add a person</h2>
      <ActionForm action={addPerson} submit="Create account">
        {/* A new key empties the fields once the account is made. */}
        <div className="row" key={people.length}>
          <label>Name<input name="name" required /></label>
          <label>Email<input name="email" type="email" autoComplete="off" required /></label>
          <label>Password (12 characters or more)<input name="password" type="password" autoComplete="new-password" minLength={12} required /></label>
          <label>Role
            <select name="role" defaultValue="editor">
              <option value="editor">Editor: enquiries and content</option>
              <option value="admin">Administrator: everything</option>
            </select>
          </label>
        </div>
      </ActionForm>
    </>
  );
}
