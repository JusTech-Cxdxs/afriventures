import type { Picture, SiteContent } from "@/content/types";

/** For each menu link, the first picture of the part of the page it leads to. */
export function menuPictures({ businessPages }: SiteContent): Record<string, Picture> {
  const found: Record<string, Picture> = {};
  for (const page of businessPages)
    for (const section of page.sections) {
      for (const part of [section, ...(section.items ?? [])]) {
        const picture = "pictures" in part ? part.pictures?.[0] : undefined;
        if (picture) found[`/${page.slug}#${part.id}`] = picture;
      }
      const first = section.items?.find((i) => i.pictures?.length)?.pictures?.[0];
      if (first) found[`/${page.slug}#${section.id}`] ??= first;
    }
  return found;
}
