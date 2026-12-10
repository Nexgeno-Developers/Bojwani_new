import type { MetadataRoute } from "next";
import { getSettings } from "@/lib/content";
import { requestOrigin } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = await requestOrigin(await getSettings());
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/uploads/", "/share-image"],
        // admin pages, admin APIs and the Next.js build internals are not for search results
        disallow: ["/admin", "/api/", "/_next/data/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
