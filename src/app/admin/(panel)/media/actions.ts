"use server";
import { revalidatePath } from "next/cache";
import type { Result } from "@/components/admin/ActionForm";
import { log, requireUser } from "@/server/auth";
import { library } from "@/server/library";
import { store } from "@/server/storage";
import { replace } from "@/server/usage";

const field = (data: FormData, name: string) => String(data.get(name) ?? "");
const upload = (src: string) => /^\/uploads\/([\w.]+)$/.exec(src)?.[1];

export async function describeFile(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("media");
  const id = upload(field(data, "src"));
  if (!id) return { error: "Only uploaded files have their own description." };
  await store.describe(id, field(data, "alt").trim());
  await log(user, `Described the file ${field(data, "name")}`);
  revalidatePath("/admin/media");
  return { ok: "Saved." };
}

export async function replaceFile(from: string, to: string): Promise<Result> {
  const user = await requireUser("media");
  const all = await library();
  const a = all.find((f) => f.src === from);
  const b = all.find((f) => f.src === to);
  if (!a || !b || a.film !== b.film) return { error: "Choose a file of the same kind." };
  await replace(from, () => to, user.id);
  await log(user, `Replaced ${a.name} with ${b.name} everywhere`);
  revalidatePath("/", "layout");
  return { ok: "Replaced everywhere it was used." };
}

export async function deleteFile(src: string): Promise<Result> {
  const user = await requireUser("media");
  const id = upload(src);
  if (!id) return { error: "Files that came with the site cannot be deleted. You can replace them everywhere." };
  const file = await store.info(id);
  if (!file) return { error: "This file is already gone." };
  // Where it was used, the picture or film the site came with goes back.
  await replace(src, (was) => (typeof was === "string" && was ? was : file.type.startsWith("video/") ? "" : "/brand/share.jpg"), user.id);
  await store.remove(id);
  await log(user, `Deleted the file ${file.name}`);
  revalidatePath("/", "layout");
  return { ok: "Deleted." };
}
