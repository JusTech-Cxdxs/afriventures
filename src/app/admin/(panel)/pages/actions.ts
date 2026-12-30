"use server";
import { revalidatePath } from "next/cache";
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { getAt, type Path } from "@/lib/at";
import { log, requireUser } from "@/server/auth";
import { discardPart, draftPart, isSection, publishPart, readPart, readSection, undo } from "@/server/content";
import { pages } from "@/server/pages";

/** `value` is sent back when what the editor shows must change. */
export type Changed = { ok?: string; error?: string; link?: string; value?: unknown; draft?: boolean; history?: number; changed?: boolean } | null;

export async function changePart(_: Changed, data: FormData): Promise<Changed> {
  const page = pages()[String(data.get("page"))];
  const index = Number(data.get("index"));
  const what = String(data.get("what"));
  const found = page?.parts[index];
  if (!found || !isSection(found.section)) return { error: "Unknown part of the site." };
  const user = await requireUser(page.area);
  const { section, path, pick, title } = found;
  const href = section === "businessPages" || section === "companyPages" || section === "legalPages" ? `/${(getAt((await readSection(section)).live, [path[0]]) as { slug: string }).slug}` : page.href;

  const done = async (message: string, live: boolean, reload = true): Promise<Changed> => {
    await log(user, `${message}: ${page.title} – ${title}`);
    if (live) revalidatePath("/", "layout");
    const now = await readPart(section, path, pick);
    return { ok: `${message}.`, link: live ? href : undefined, draft: now.draft, history: now.history, changed: now.changed, value: reload ? now.value : undefined };
  };

  if (what === "undo") return (await undo(section)) ? done("Last publish undone", true) : { error: "Nothing to undo." };
  if (what === "discard") {
    await discardPart(section, path, pick);
    return done("Draft thrown away", false);
  }

  let value: unknown;
  if (what === "original") value = getAt((await readSection(section)).base, path, pick);
  else {
    try {
      value = JSON.parse(String(data.get("value")));
    } catch {
      return { error: "The changes could not be read. Reload the page and try again." };
    }
  }
  if (what === "publish" || what === "original") {
    const result = await publishPart(section, path, pick, value, user.id);
    return "error" in result ? { error: result.error } : done(what === "publish" ? "Published" : "Put back as it came with the site", true, what === "original");
  }
  const result = await draftPart(section, path, pick, value);
  if ("error" in result) return { error: result.error };
  if (what === "preview") {
    (await draftMode()).enable();
    redirect(href);
  }
  return done("Draft saved. Visitors do not see it yet", false, false);
}
