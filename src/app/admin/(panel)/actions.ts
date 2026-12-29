"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Result } from "@/components/admin/ActionForm";
import { log, requireUser, signOut } from "@/server/auth";
import { seen } from "@/server/access";
import { query } from "@/server/db";
import { send } from "@/server/mail";
import { hashPassword, seal } from "@/server/secret";
import { type MailSettings, readSetting, teams, writeSetting } from "@/server/settings";

// Every action checks who is asking: hiding a button is not protection.
const field = (data: FormData, name: string) => String(data.get(name) ?? "").trim();
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const STATUSES = ["new", "in progress", "answered", "closed", "spam"];

export async function leave() {
  await signOut();
  redirect("/admin/sign-in");
}

export async function updateEnquiry(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser();
  const id = Number(field(data, "id"));
  const status = field(data, "status");
  if (!STATUSES.includes(status)) return { error: "Unknown status." };
  const own = seen(user, 4);
  const found = await query(`update enquiries set status = $1, assignee = $2 where id = $3 and ${own.sql} returning email`, [status, Number(field(data, "assignee")) || null, id, ...own.values]);
  if (!found.length) return { error: "This enquiry belongs to another team." };
  const note = field(data, "note");
  if (note) await query("insert into notes (enquiry_id, user_id, text) values ($1, $2, $3)", [id, user.id, note.slice(0, 4000)]);
  const answer = field(data, "reply").slice(0, 8000);
  if (answer) {
    try {
      await send({ to: String(found[0].email), replyTo: user.email, subject: `Your message to Afri Ventures (${id})`, text: answer });
    } catch (error) {
      return { error: `The reply was not sent: ${(error as Error).message}` };
    }
    await query("insert into notes (enquiry_id, user_id, text, sent) values ($1, $2, $3, true)", [id, user.id, answer]);
  }
  await log(user, `Updated enquiry ${id}`);
  revalidatePath(`/admin/enquiries/${id}`);
  return { ok: "Saved." };
}

export async function saveContacts(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("admin");
  const fallback = field(data, "fallback");
  if (!isEmail(fallback)) return { error: "The fallback address is needed: it receives anything without its own address." };
  const list: Record<string, { email: string; phone: string; address: string }> = {};
  for (const { id, who } of await teams()) {
    const email = field(data, `${id}.email`);
    if (email && !isEmail(email)) return { error: `The email for ${who} is not an address.` };
    list[id] = { email, phone: field(data, `${id}.phone`), address: field(data, `${id}.address`) };
  }
  const test = field(data, "test");
  if (test && !isEmail(test)) return { error: "The test address is not an email address." };
  await writeSetting("contacts", { fallback, test, launched: data.get("launched") === "on", teams: list });
  revalidatePath("/admin/contacts");
  await log(user, "Changed the contact details");
  return { ok: "Saved." };
}

export async function saveMail(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("admin");
  const before = await readSetting<MailSettings>("mail");
  const password = String(data.get("password") ?? "");
  const settings: MailSettings = {
    host: field(data, "host"),
    port: Number(field(data, "port")) || 587,
    secure: data.get("secure") === "on",
    user: field(data, "user"),
    // Left empty, the saved password stays. It is stored encrypted and never sent back to the page.
    password: password ? seal(password) : (before?.password ?? ""),
    from: field(data, "from"),
  };
  if (!settings.host || !settings.from) return { error: "The server and the sender address are needed." };
  await writeSetting("mail", settings);
  await writeSetting("reply", { subject: field(data, "subject"), text: String(data.get("text") ?? "") });
  await log(user, "Changed the email settings");
  revalidatePath("/admin/email");
  return { ok: "Saved. Send a test email to check it." };
}

export async function testMail(): Promise<Result> {
  const user = await requireUser("admin");
  try {
    await send({ to: user.email, subject: "Test email from your website", text: "The mail settings work." });
    return { ok: `Sent to ${user.email}. Check the inbox.` };
  } catch (error) {
    return { error: `Not sent: ${(error as Error).message}` };
  }
}

export async function addPerson(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("admin");
  const email = field(data, "email").toLowerCase();
  const password = String(data.get("password") ?? "");
  const role = field(data, "role") === "admin" ? "admin" : "editor";
  const team = (await teams()).some((t) => t.id === field(data, "team")) ? field(data, "team") : "";
  if (!isEmail(email) || password.length < 12 || !field(data, "name")) return { error: "A name, an email address and a password of 12 characters or more are needed." };
  const made = await query("insert into users (name, email, password, role, team) values ($1, $2, $3, $4, $5) on conflict (email) do nothing returning id", [field(data, "name"), email, await hashPassword(password), role, team]);
  if (!made.length) return { error: "That address already has an account." };
  await log(user, `Added ${email} as ${role}`);
  revalidatePath("/admin/people");
  return { ok: "Account created. Give the person their password, and ask them to change it with “Forgotten your password?”." };
}

export async function removePerson(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("admin");
  const id = Number(field(data, "id"));
  if (id === user.id) return { error: "You cannot remove your own account." };
  await query("delete from users where id = $1", [id]);
  await log(user, `Removed account ${id}`);
  revalidatePath("/admin/people");
  return { ok: "Removed." };
}
