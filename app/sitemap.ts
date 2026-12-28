import type { MetadataRoute } from "next";
import { api, itemHref } from "@/lib/api";
import { hrefOf, pages } from "@/lib/navigation";
import { BASE_PATH, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

/** All guides and the whole reference, from the same lists that make the pages. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...pages.map((it) => hrefOf(it.slug)), "/reference", ...api.items.map(itemHref)];
  return paths.map((path) => ({ url: new URL(BASE_PATH + path, SITE_URL).href }));
}
