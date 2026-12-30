import { MediaLibrary } from "@/components/admin/MediaLibrary";
import { DATABASE_ROOM } from "@/lib/upload";
import { requireUser } from "@/server/auth";
import { library, pixels } from "@/server/library";
import { store } from "@/server/storage";
import { needed, usage } from "@/server/usage";

export const metadata = { title: "Media library" };

export default async function Media() {
  await requireUser("media");
  const files = await library();
  const where = await usage(files.map((f) => f.src));
  const need = await needed(files.map((f) => f.src));
  const checked = await Promise.all(files.map(async (f) => ({ ...f, where: where.get(f.src) ?? [], pixels: await pixels(f), needs: need.get(f.src) ?? 0 })));
  const used = await store.used();
  const mb = (n: number) => (n / 1024 / 1024).toFixed(1);
  return (
    <>
      <h1>Media library</h1>
      <div className="card">
        <p><strong>{mb(used)} MB</strong> of {mb(DATABASE_ROOM)} MB used by uploads. A large film can also be given as a web address (https://) where a film is chosen.</p>
        <progress value={used} max={DATABASE_ROOM} aria-label="Space used" />
      </div>
      <MediaLibrary files={checked} />
    </>
  );
}
