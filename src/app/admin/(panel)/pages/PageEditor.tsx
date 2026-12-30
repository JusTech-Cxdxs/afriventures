import { builtIn } from "@/content";
import type { SiteContent } from "@/content/types";
import { entries, samplesFor, under } from "@/content/shape";
import type { Path } from "@/lib/at";
import { Part } from "@/components/admin/Part";
import { requireUser } from "@/server/auth";
import { readPart, readSection, type SectionName } from "@/server/content";
import { type Page, thumbnail } from "@/server/pages";

/** The examples that show what a part may hold. */
function samplesAt(section: SectionName, base: unknown, path: Path) {
  return path.reduce<unknown[]>((samples, key) => (typeof key === "number" ? entries(samples) : under(samples, key)), [samplesFor(section, base)]);
}

/** The parts of one page, each closed until it is opened. */
export async function PageEditor({ id, page }: { id: string; page: Page }) {
  await requireUser(page.area);
  const logos = (await readSection("logos")).value as SiteContent["logos"];
  const named = (list: { id?: string; name: string }[]) => list.map((l) => ({ id: l.id ?? l.name, name: l.name }));
  const names = { logos: named([...logos.partners, ...logos.community]), certificates: named(logos.certifications) };
  const parts = await Promise.all(
    page.parts.map(async (p, index) => {
      const [now, { base }, picture] = await Promise.all([readPart(p.section, p.path, p.pick), readSection(p.section), thumbnail(p)]);
      let samples = samplesAt(p.section, base ?? builtIn("en")[p.section], p.path);
      if (p.pick) samples = [Object.fromEntries(p.pick.map((k) => [k, under(samples, k)[0]]).filter(([, v]) => v !== undefined))];
      return { index, title: p.title, note: p.note, picture, path: [p.section, ...p.path.filter((k) => typeof k === "string")].join("."), samples, ...now };
    }),
  );
  return (
    <>
      <div className="head">
        <h1>{page.title}</h1>
        <a className="button quiet" href={page.href} target="_blank" rel="noopener">View on the website</a>
      </div>
      {page.note ? <p className="muted">{page.note}</p> : null}
      <div className="editor">
        {parts.map((p) => (
          <Part key={`${id} ${p.index}`} page={id} single={parts.length === 1 || id === "jobs" && p.index === 0} names={names} {...p} />
        ))}
      </div>
    </>
  );
}
