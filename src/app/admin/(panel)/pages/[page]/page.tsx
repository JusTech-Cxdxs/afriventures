import Link from "next/link";
import { notFound } from "next/navigation";
import { pages } from "@/server/pages";
import { PageEditor } from "../PageEditor";

export const metadata = { title: "Edit page" };

export default async function EditPage({ params }: { params: Promise<{ page: string }> }) {
  const id = (await params).page;
  const found = pages()[id];
  if (!found || found.area !== "pages") notFound();
  return (
    <>
      <p><Link href="/admin/pages">← All pages</Link></p>
      <PageEditor id={id} page={found} />
    </>
  );
}
