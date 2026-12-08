import { cache } from "react";
import { prisma } from "./db";
import { defaultSettings, type Settings } from "./cms-schema";

export const getSettings = cache(async (): Promise<Settings> => {
  const rows = await prisma.setting.findMany();
  const s = defaultSettings();
  for (const r of rows) s[r.key] = r.value;
  return s;
});

const order = [{ sortOrder: "asc" as const }, { id: "asc" as const }];

export const getSiteContent = cache(async () => {
  const [settings, ethos, homes, upcoming, documents] = await Promise.all([
    getSettings(),
    prisma.ethosPoint.findMany({ where: { active: true }, orderBy: order }),
    prisma.completedHome.findMany({ where: { active: true }, orderBy: order }),
    prisma.upcomingLocation.findMany({ where: { active: true }, orderBy: order }),
    prisma.document.findMany({ where: { active: true }, orderBy: order }),
  ]);
  return { settings, ethos, homes, upcoming, documents };
});

export type SiteContent = Awaited<ReturnType<typeof getSiteContent>>;

/** "a\nb\n" -> ["a", "b"] (used for page-image lists and address lines). */
export const lines = (v: string) => v.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
