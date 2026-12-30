"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Result } from "@/components/admin/ActionForm";
import { ROLES, type Role } from "@/lib/roles";
import { siteUrl } from "@/lib/site-url";
import { seen } from "@/server/access";
import { log, requireUser, signIn, signOut } from "@/server/auth";
import { query } from "@/server/db";
import { STAGES, STATUSES } from "@/server/inbox";
import { explain, type Message, send } from "@/server/mail";
import { EMAILS, LOGOS, stripsFor, type Words } from "@/lib/email";
import { sample } from "@/lib/email-sample";
import { BUSINESS_NAMES } from "@/server/inbox";
import { reference } from "@/lib/reference";
import { emailSettings, letter, site } from "@/server/emails";
import { fingerprint, hashPassword, newToken, samePassword, seal, unseal } from "@/server/secret";
import { addresses, isEmail, type MailSettings, readSetting, teams, writeSetting } from "@/server/settings";
import { fits, newSecret } from "@/server/totp";

// Every action checks who is asking: hiding a button is not protection.
const field = (data: FormData, name: string) => String(data.get(name) ?? "").trim();

export async function leave() {
  await signOut();
  redirect("/admin/sign-in");
}

/* Enquiries */

export async function updateEnquiry(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("enquiries");
  const id = Number(field(data, "id"));
  const status = field(data, "status");
  const stage = field(data, "stage");
  if (!STATUSES.includes(status) || (stage && !STAGES[stage])) return { error: "Unknown status." };
  const assignee = Number(field(data, "assignee")) || null;
  if (assignee && !(await query("select 1 from users where id = $1", [assignee])).length) return { error: "That person no longer has an account." };
  const own = seen(user, 5);
  const [before] = await query<{ status: string; assignee: number | null; stage: string }>(`select status, assignee, stage from enquiries where id = $1 and ${seen(user, 2).sql}`, [id, ...own.values]);
  if (!before) return { error: "This enquiry belongs to another team." };
  await query(`update enquiries set status = $1, assignee = $2, stage = coalesce(nullif($3, ''), stage) where id = $4 and ${own.sql}`, [status, assignee, stage, id, ...own.values]);
  const note = field(data, "note");
  if (note) await query("insert into notes (enquiry_id, user_id, text) values ($1, $2, $3)", [id, user.id, note.slice(0, 4000)]);
  const changes = [
    status !== before.status && `status ${status}`,
    stage && stage !== before.stage && `stage ${STAGES[stage]}`,
    assignee !== before.assignee && (assignee ? `given to ${(await query<{ name: string }>("select name from users where id = $1", [assignee]))[0].name}` : "given to nobody"),
  ].filter(Boolean);
  if (changes.length) await log(user, `Enquiry ${id}: ${changes.join(", ")}`);
  revalidatePath("/admin", "layout");
  return { ok: "Saved." };
}

export async function replyEnquiry(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("enquiries");
  const id = Number(field(data, "id"));
  const answer = field(data, "reply").slice(0, 8000);
  const subject = field(data, "subject").replace(/[\r\n]+/g, " ").slice(0, 200);
  const own = seen(user, 2);
  const [found] = await query<{ email: string; name: string; message: string; business: string; part: string; country: string; created_at: Date }>(`select email, name, message, business, part, country, created_at from enquiries where id = $1 and ${own.sql}`, [id, ...own.values]);
  if (!found) return { error: "This enquiry belongs to another team." };
  if (!answer || !subject) return { error: "Write a subject and a message first." };
  try {
    const ref = reference(id, found.created_at);
    const mail = await letter("reply", {
      values: { name: found.name, reference: ref },
      side: BUSINESS_NAMES[found.business] ?? "",
      business: found.business,
      part: found.part,
      country: found.country,
      body: answer,
      quote: `You wrote: ${found.message.slice(0, 1500)}`,
    });
    await send({ to: found.email, replyTo: user.email, ...mail, subject }, id);
  } catch (error) {
    revalidatePath(`/admin/enquiries/${id}`);
    return { error: `The reply was not sent: ${explain(error)}` };
  }
  await query("insert into notes (enquiry_id, user_id, text, sent, subject) values ($1, $2, $3, true, $4)", [id, user.id, answer, subject]);
  await query("update enquiries set status = 'answered' where id = $1 and status in ('new', 'in progress')", [id]);
  await log(user, `Enquiry ${id}: reply sent`);
  revalidatePath("/admin", "layout");
  return { ok: `Sent to ${found.email}.` };
}

export async function bulkEnquiries(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("enquiries");
  const ids = data.getAll("id").map(Number).filter(Number.isInteger);
  const what = field(data, "what");
  const value = field(data, "value");
  if (!ids.length) return { error: "Select one or more first." };
  if (what === "status" ? !STATUSES.includes(value) : what !== "assignee") return { error: "Unknown change." };
  const to = what === "status" ? value : Number(value) || null;
  const own = seen(user, 3);
  const done = await query<{ id: number }>(`update enquiries set ${what === "status" ? "status" : "assignee"} = $1 where id = any($2::int[]) and ${own.sql} returning id`, [to, ids, ...own.values]);
  for (const { id } of done) await log(user, `Enquiry ${id}: ${what === "status" ? `status ${value}` : "person in charge changed"}`);
  revalidatePath("/admin", "layout");
  return { ok: `Changed ${done.length} of ${ids.length}.` };
}

export async function deleteEnquiry(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("enquiries");
  if (user.role !== "admin" && user.role !== "hr") return { error: "Your account may not delete enquiries." };
  const own = seen(user, 2);
  const id = Number(field(data, "id"));
  const gone = await query(`delete from enquiries where id = $1 and ${own.sql} returning id`, [id, ...own.values]);
  if (!gone.length) return { error: "This enquiry is not there any more." };
  await log(user, `Deleted enquiry ${id}`);
  redirect("/admin/enquiries");
}

export async function saveCvMonths(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("teams");
  const months = Number(field(data, "months"));
  if (!Number.isInteger(months) || months < 1 || months > 60) return { error: "Choose from 1 to 60 months." };
  await writeSetting("cv_months", months);
  await log(user, `CVs are now kept for ${months} months`);
  revalidatePath("/", "layout");
  return { ok: "Saved. The privacy page now says so." };
}

/* Teams and addresses */

export async function saveTeams(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("teams");
  const fallback = addresses(field(data, "fallback"));
  if (!fallback.length || !fallback.every(isEmail)) return { error: "The fallback address is needed: it receives anything without its own address." };
  const test = addresses(field(data, "test"));
  if (!test.every(isEmail)) return { error: "The test address is not an email address." };
  const list: Record<string, { email: string; phone: string; address: string }> = {};
  for (const { id, who } of await teams()) {
    const email = addresses(field(data, `${id}.email`));
    if (!email.every(isEmail)) return { error: `The email for ${who} is not right. Separate several addresses with commas.` };
    list[id] = { email: email.join(", "), phone: field(data, `${id}.phone`), address: field(data, `${id}.address`) };
  }
  const launched = data.get("launched") === "on";
  await writeSetting("contacts", { fallback: fallback.join(", "), test: test.join(", "), launched, teams: list });
  await log(user, "Changed the teams and addresses");
  revalidatePath("/", "layout");
  return { ok: launched ? "Saved. Enquiries now go to the teams." : "Saved. Until launch, all team mail goes to the test address only." };
}

/* Email */

export async function saveMail(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("email");
  const before = await readSetting<MailSettings>("mail");
  const password = String(data.get("password") ?? "");
  const settings: MailSettings = {
    host: field(data, "host"),
    port: Number(field(data, "port")) || 587,
    secure: field(data, "security") === "ssl",
    user: field(data, "user"),
    // Left empty, the saved password stays. It is stored encrypted and never sent back to the page.
    password: password ? seal(password) : (before?.password ?? ""),
    from: field(data, "sender") ? `"${field(data, "sender").replace(/["\\<>]/g, "")}" <${field(data, "from")}>` : field(data, "from"),
  };
  if (!settings.host || !isEmail(field(data, "from"))) return { error: "The server and the sender address are needed." };
  await writeSetting("mail", settings);
  await log(user, "Changed the email server");
  revalidatePath("/admin", "layout");
  return { ok: "Saved. Send a test email to check it." };
}

export async function testMail(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("email");
  const to = field(data, "to") || user.email;
  if (!isEmail(to)) return { error: "That is not an email address." };
  try {
    await send({ to, ...(await letter("test", { values: {}, side: "Staff", tone: "notice", link: site() })) });
  } catch (error) {
    revalidatePath("/admin/email");
    return { error: `Not sent. ${explain(error)}` };
  }
  revalidatePath("/admin/email");
  return { ok: `Sent to ${to}. Check the inbox.` };
}

export async function resendMail(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("email");
  const [m] = await query<{ recipient: string; subject: string; message: Partial<Message>; enquiry_id: number | null }>("select recipient, subject, message, enquiry_id from mail_log where id = $1", [Number(field(data, "id"))]);
  if (!m?.message.text) return { error: "This message cannot be sent again." };
  try {
    await send({ to: m.recipient, subject: m.subject, text: m.message.text, html: m.message.html, replyTo: m.message.replyTo }, m.enquiry_id ?? undefined);
    if (m.enquiry_id) await query("update enquiries set delivered = true where id = $1", [m.enquiry_id]);
  } catch (error) {
    revalidatePath("/admin/email");
    return { error: `Not sent. ${explain(error)}` };
  }
  await log(user, `Sent an email again to ${m.recipient}`);
  revalidatePath("/admin/email");
  return { ok: "Sent." };
}

const kindOf = (data: FormData) => EMAILS.find((e) => e.kind === field(data, "kind"));

export async function saveTemplate(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("email");
  const email = kindOf(data);
  if (!email) return { error: "That email is not known." };
  const saved = await emailSettings();
  const words = Object.fromEntries((["subject", "label", "heading", "text", "button", "note"] as const).map((k) => [k, String(data.get(k) ?? "").slice(0, k === "text" || k === "note" ? 3000 : 200).trim()])) as Words;
  if (!words.subject || !words.heading) return { error: "A subject and a heading are needed." };
  const strips = { ...saved.strips };
  for (const s of stripsFor(email.kind))
    strips[s.id] = { title: field(data, `title:${s.id}`).slice(0, 80) || s.strip.title, text: field(data, `words:${s.id}`).slice(0, 200) || s.strip.text, logos: data.getAll(`logo:${s.id}`).map(String).filter((id) => s.allowed.includes(id)) };
  await writeSetting("emails", { words: { ...saved.words, [email.kind]: words }, strips });
  await log(user, `Changed the email: ${email.title}`);
  revalidatePath("/admin/email");
  return { ok: "Saved." };
}

/** The email as it now stands, with made-up details, to the person asking. */
export async function sendSample(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("email");
  const email = kindOf(data);
  if (!email) return { error: "That email is not known." };
  try {
    await send({ to: user.email, ...(await letter(email.kind, sample(email.kind, site()))) });
  } catch (error) {
    revalidatePath("/admin/email");
    return { error: `Not sent. ${explain(error)}` };
  }
  revalidatePath("/admin/email");
  return { ok: `Sent to ${user.email}. Check the inbox.` };
}

/* People */

const chosenRole = (value: string): Role => (value in ROLES ? (value as Role) : "member");
const chosenTeam = async (value: string) => ((await teams()).some((t) => t.id === value) ? value : "");

async function invite(id: number, email: string, name: string) {
  const token = newToken();
  await query("delete from resets where user_id = $1", [id]);
  await query("insert into resets (token, user_id, expires_at) values ($1, $2, now() + interval '3 days')", [fingerprint(token), id]);
  const link = `${siteUrl()}/admin/reset?key=${token}`;
  const [person] = await query<{ role: Role; team: string }>("select role, team from users where id = $1", [id]);
  const team = (await teams()).find((t) => t.id === person.team)?.who ?? "";
  try {
    await send({ to: email, ...(await letter("invite", { values: { name }, side: "Staff", tone: "notice", details: [["Role", ROLES[person.role] ?? person.role], ["Team", team]], link })) }, undefined, true);
    return { ok: `Invitation sent to ${email}.` };
  } catch (error) {
    return { ok: `The account is made, but the invitation could not be sent (${explain(error)}) Give this person the link yourself: ${link}` };
  }
}

export async function addPerson(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("people");
  const email = field(data, "email").toLowerCase();
  const name = field(data, "name").slice(0, 120);
  const role = chosenRole(field(data, "role"));
  if (!isEmail(email) || !name) return { error: "A name and an email address are needed." };
  // Nobody can sign in with this password: it is replaced through the invitation.
  const [made] = await query<{ id: number }>("insert into users (name, email, password, role, team) values ($1, $2, $3, $4, $5) on conflict (email) do nothing returning id", [name, email, await hashPassword(newToken()), role, await chosenTeam(field(data, "team"))]);
  if (!made) return { error: "That address already has an account." };
  await log(user, `Invited ${email} as ${ROLES[role]}`);
  revalidatePath("/admin/people");
  return invite(made.id, email, name);
}

export async function savePerson(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("people");
  const id = Number(field(data, "id"));
  if (field(data, "what") === "invite") {
    const [p] = await query<{ name: string; email: string }>("select name, email from users where id = $1", [id]);
    return p ? invite(id, p.email, p.name) : { error: "That account is gone." };
  }
  if (field(data, "what") === "remove") {
    if (id === user.id) return { error: "You cannot remove your own account." };
    const [gone] = await query<{ email: string }>("delete from users where id = $1 returning email", [id]);
    if (!gone) return { error: "That account is gone." };
    await log(user, `Removed ${gone.email}`);
    revalidatePath("/admin/people");
    return { ok: "Removed." };
  }
  const role = chosenRole(field(data, "role"));
  if (id === user.id && role !== user.role) return { error: "You cannot change your own role: ask another administrator." };
  const [changed] = await query<{ email: string }>("update users set role = $2, team = $3 where id = $1 returning email", [id, role, await chosenTeam(field(data, "team"))]);
  if (!changed) return { error: "That account is gone." };
  await log(user, `Changed ${changed.email}: ${ROLES[role]}`);
  revalidatePath("/admin/people");
  return { ok: "Saved." };
}

/* My account */

export async function saveName(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser();
  const name = field(data, "name").slice(0, 120);
  if (!name) return { error: "A name is needed." };
  await query("update users set name = $1 where id = $2", [name, user.id]);
  revalidatePath("/admin", "layout");
  return { ok: "Saved." };
}

const ownPassword = async (id: number, typed: string) => samePassword(typed, (await query<{ password: string }>("select password from users where id = $1", [id]))[0].password);

export async function changePassword(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser();
  if (!(await ownPassword(user.id, String(data.get("current") ?? "")))) return { error: "Your present password is not right." };
  const password = String(data.get("password") ?? "");
  if (password.length < 12) return { error: "Choose a password of at least 12 characters." };
  await query("update users set password = $1 where id = $2", [await hashPassword(password), user.id]);
  await query("delete from sessions where user_id = $1", [user.id]);
  await signIn(user.id);
  await log(user, "Changed their password");
  return { ok: "Password changed. Other devices are signed out." };
}

export async function signOutEverywhere() {
  const user = await requireUser();
  await query("delete from sessions where user_id = $1", [user.id]);
  await signOut();
  redirect("/admin/sign-in");
}

/** Two steps: first a new secret to put into the app, then a code from it proves that it is there. */
export async function twoStep(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser();
  const what = field(data, "what");
  if (what === "begin") {
    await query("update users set totp = $1 where id = $2 and not totp_on", [seal(newSecret()), user.id]);
    revalidatePath("/admin/account");
    return { ok: "Now scan the picture with your authenticator app." };
  }
  if (what === "confirm") {
    const [{ totp }] = await query<{ totp: string }>("select totp from users where id = $1", [user.id]);
    if (!totp || !fits(unseal(totp), field(data, "code"))) return { error: "That code is not right. Codes change every half minute." };
    await query("update users set totp_on = true where id = $1", [user.id]);
    await log(user, "Turned on sign-in in two steps");
    revalidatePath("/admin/account");
    return { ok: "Sign-in in two steps is on." };
  }
  if (!(await ownPassword(user.id, String(data.get("password") ?? "")))) return { error: "Your password is not right." };
  await query("update users set totp = '', totp_on = false where id = $1", [user.id]);
  await log(user, "Turned off sign-in in two steps");
  revalidatePath("/admin/account");
  return { ok: "Sign-in in two steps is off." };
}
