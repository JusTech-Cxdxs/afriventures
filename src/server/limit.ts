import "server-only";
import { headers } from "next/headers";
import { query } from "./db";
import { fingerprint } from "./secret";

/** The visitor's address, as the server in front reports it. */
export async function visitor() {
  const all = await headers();
  const own = process.env.TRUSTED_IP_HEADER;
  return (own ? all.get(own) : all.get("x-forwarded-for")?.split(",")[0].trim()) || "unknown";
}

/** True while there have been fewer than `most` attempts in the last `minutes`; counts this one. */
export async function allow(what: string, who: string, most: number, minutes: number) {
  const key = `${what}:${fingerprint(who)}`;
  await query("delete from attempts where at < now() - interval '1 day'");
  const [{ count }] = await query<{ count: string }>("select count(*) from attempts where key = $1 and at > now() - make_interval(mins => $2)", [key, minutes]);
  if (Number(count) >= most) return false;
  await query("insert into attempts (key) values ($1)", [key]);
  return true;
}
