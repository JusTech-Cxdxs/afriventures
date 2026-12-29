"use server";
import { revalidatePath } from "next/cache";
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import type { Result } from "@/components/admin/ActionForm";
import { log, requireUser } from "@/server/auth";
import { isSection, parse, publish, readSection, saveDraft, SECTIONS, undo } from "@/server/content";
import { query } from "@/server/db";

/** `value` is sent back when what the editor shows must change. */
export type Changed = (Result & { value?: unknown }) | null;

export async function changeContent(_: Changed, data: FormData): Promise<Changed> {
  const user = await requireUser();
  const name = String(data.get("section"));
  const what = String(data.get("what"));
  if (!isSection(name)) return { error: "Unknown part of the site." };
  const [title, path] = SECTIONS[name];
  const done = async (message: string, live: boolean) => {
    await log(user, `${message}: ${title}`);
    if (live) revalidatePath("/", "layout");
    revalidatePath(`/admin/content/${name}`);
    return { ok: `${message}.` };
  };
  const shown = async (message: string, live: boolean) => ({ ...(await done(message, live)), value: (await readSection(name)).value });

  if (what === "undo") return (await undo(name)) ? shown("Last publish undone", true) : { error: "Nothing to undo." };
  if (what === "original") {
    await publish(name, null, user.id);
    return shown("Put back as it came with the site", true);
  }
  if (what === "discard") {
    await query("update content set draft = null where section = $1", [name]);
    return shown("Draft thrown away", false);
  }

  const read = parse(name, String(data.get("value")));
  if ("error" in read) return { error: read.error };
  if (what === "publish") {
    await publish(name, read.value, user.id);
    return done("Published", true);
  }
  await saveDraft(name, read.value);
  if (what === "preview") {
    (await draftMode()).enable();
    redirect(path);
  }
  return done("Draft saved", false);
}
