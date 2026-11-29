import type { MetadataRoute } from "next";
import { headers } from "next/headers";

import { PUBLIC_PATHS, searchIndexingAllowed } from "@/lib/search-indexing";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!searchIndexingAllowed()) return [];
  const base = siteUrl(process.env, await headers());
  return PUBLIC_PATHS.map((path) => ({
    url: new URL(path, base).toString(),
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.5,
  }));
}
