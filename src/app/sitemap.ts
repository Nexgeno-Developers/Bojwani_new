import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/content";
import { requestOrigin } from "@/lib/site-url";

export const dynamic = "force-dynamic";

/* The whole website is one page, so the sitemap lists just that page. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = await requestOrigin(await getSettings());
  // last change made in the admin: the newest edited setting
  const latest = await prisma.setting.findFirst({ orderBy: { updatedAt: "desc" }, select: { updatedAt: true } }).catch(() => null);
  return [{ url: `${base}/`, lastModified: latest?.updatedAt ?? new Date(), changeFrequency: "monthly", priority: 1 }];
}
