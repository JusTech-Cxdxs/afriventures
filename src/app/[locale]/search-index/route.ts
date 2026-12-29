import { getContent, locales } from "@/content";
import { searchEntries } from "@/lib/search";

export const dynamic = "force-static";
export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export async function GET(_: Request, { params }: { params: Promise<{ locale: string }> }) {
  return Response.json(searchEntries(await getContent((await params).locale)));
}
