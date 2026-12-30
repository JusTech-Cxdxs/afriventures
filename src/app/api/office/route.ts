import { getContent } from "@/content";
import { countryChoices } from "@/lib/countries";
import { countryOf, officeFor } from "@/lib/office";
import { connectionCountry } from "@/server/place";

/** The office for this visitor: the country asked for, or else the country of the connection; and the countries to choose from. */
export async function GET(request: Request) {
  const content = await getContent("en");
  const { form, nearest } = content.contactPage;
  const asked = new URL(request.url).searchParams.get("country")?.slice(0, 60) ?? "";
  const code = connectionCountry(request.headers);
  const chosen = asked || (countryOf(content, code)?.name ?? (code.length === 2 ? form.elsewhere : ""));
  return Response.json(
    {
      office: officeFor(content, asked, code),
      chosen,
      choices: countryChoices(content.offices.countries, form.elsewhere),
      words: { country: nearest.country, none: form.noMatch, clear: form.clear, open: form.choose },
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
