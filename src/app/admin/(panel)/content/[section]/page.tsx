import Link from "next/link";
import { notFound } from "next/navigation";
import { Editor } from "@/components/admin/Editor";
import { builtIn } from "@/content";
import { samplesFor } from "@/content/shape";
import { isSection, readSection, SECTIONS } from "@/server/content";
import { query } from "@/server/db";

export const metadata = { title: "Edit content" };

/** Every picture and film that came with the site, and every upload. */
async function library() {
  const found = new Set<string>();
  const walk = (v: unknown) => {
    if (typeof v === "string" && /^\/(images|brands|opening|logos)\//.test(v)) found.add(v);
    else if (typeof v === "object" && v) Object.values(v).forEach(walk);
  };
  walk(builtIn("en"));
  const uploads = await query<{ id: string; name: string }>("select id, name from files order by created_at desc");
  return [...uploads.map((u) => ({ src: `/uploads/${u.id}`, name: u.name })), ...[...found].sort().map((src) => ({ src, name: src.split("/").pop()! }))];
}

export default async function Section({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!isSection(section)) notFound();
  const { base, value, draft, changed, history } = await readSection(section);
  return (
    <>
      <p><Link href="/admin/content">← All content</Link></p>
      <h1>{SECTIONS[section][0]}</h1>
      {section === "company" ? <p className="note">To confirm with the client before launch: the address, phone, WhatsApp number and opening hours. They came from the group’s present websites. Second office: 8A Karimu Kotun Street, Victoria Island, Lagos.</p> : null}
      {section === "logos" ? <p className="note">Tick “Hidden” to take a logo or a certification off the website at once. A business page shows a logo by its name. Sentences in the page text that mention a certification are changed on that page.</p> : null}
      <Editor key={section} section={section} initial={value} sample={samplesFor(section, base)} library={await library()} draft={draft} changed={changed} history={history} />
    </>
  );
}
