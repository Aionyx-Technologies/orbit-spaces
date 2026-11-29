import type { MetadataRoute } from "next";
import { headers } from "next/headers";

import { PRIVATE_PATHS, searchIndexingAllowed } from "@/lib/search-indexing";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  if (!searchIndexingAllowed()) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  const base = siteUrl(process.env, await headers());
  return {
    rules: { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
    sitemap: new URL("/sitemap.xml", base).toString(),
  };
}
