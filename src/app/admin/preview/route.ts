import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

/** Leaves the preview of drafts. (It is switched on by the Preview button in the editor.) */
export async function GET() {
  (await draftMode()).disable();
  redirect("/admin/content");
}
