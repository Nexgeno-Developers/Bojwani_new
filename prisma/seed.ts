/**
 * Seeds MySQL with the original content of "Bhojwani-Website.html".
 * Safe to run again: it only fills empty tables / missing settings and
 * never overwrites what you changed in the admin panel.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import path from "node:path";
import { promises as fs } from "node:fs";
import { ALL_FIELDS } from "../src/lib/cms-schema";

const prisma = new PrismaClient();
const UPLOAD_DIR = path.resolve(process.cwd(), process.env.UPLOAD_DIR || "uploads");
const ASSETS = path.join(__dirname, "seed-assets");

const MIME: Record<string, string> = { ".jpg": "image/jpeg", ".png": "image/png", ".pdf": "application/pdf", ".mp3": "audio/mpeg" };
const pages = (prefix: string, count: number, pad = 1) =>
  Array.from({ length: count }, (_, i) => `${prefix}-${String(i + 1).padStart(pad, "0")}.jpg`);

/** Permissions of The Grand: a PDF plus one picture per page. */
const DOCUMENTS = [
  { title: "Environmental Clearance", subtitle: "SEIAA Maharashtra · 18 May 2023", pdf: "ec-2023.pdf", pages: pages("ec2023", 13, 2) },
  { title: "Six-Monthly Compliance Report", subtitle: "June – December 2022", pdf: "compliance-2022.pdf", pages: pages("cmr2022", 6) },
  { title: "Environmental Clearance Amendment", subtitle: "Govt. of Maharashtra · 6 Sep 2014", pdf: "ec-2014.pdf", pages: pages("ec2014", 4) },
  { title: "Environmental Clearance", subtitle: "Govt. of Maharashtra · 2 Jul 2011", pdf: "ec-2011.pdf", pages: pages("ec2011", 8) },
];

const ETHOS = [
  { title: "A name families trust", text: "Raised within our walls, they return, now with families of their own, to grander homes that still bear our name." },
  { title: "Built to outlast trends", text: "Timeless architecture and lasting materials, finished to be lived in for generations." },
  { title: "Homes, not just apartments", text: "Residences sized for the way families truly live, with room to spare in every corner.", hideOnDesktop: true },
  { title: "Addresses that speak for themselves", text: "The city’s most coveted neighbourhoods, by the sea and on its quietest hills. Location is never a compromise." },
  { title: "Chosen by those who could live anywhere", text: "Leading names from business and entertainment call our buildings home." },
];

const HOMES = [
  { name: "33 South", location: "Peddar Road", image: "33-south.jpg" },
  { name: "Buckley Court", location: "Colaba", image: "buckley-court.jpg" },
  { name: "Narain Terraces", location: "Pali Hill", image: "narain-terraces.jpg" },
  { name: "Vartamaan", location: "Juhu Versova Link Road", image: "vartamaan.jpg" },
];

const UPCOMING = [
  { name: "South Mumbai", text: "The city’s original address of privilege, where heritage, the sea and Mumbai’s centres of power meet.", opensProject: true },
  { name: "Bandra", text: "The Queen of the Suburbs. Sea-facing promenades, old bungalow lanes and the creative heart of Mumbai." },
  { name: "Juhu", text: "Where the city exhales. Sea breeze, soft sand and the quiet glamour of Mumbai’s favourite shoreline." },
];

/** Every file of prisma/seed-assets that the website uses. */
const FILES = [
  "marble-ivory.jpg", "marble-beige.jpg", "landing-kismat.jpg", "home-hero.jpg", "office-samir-complex.jpg",
  "the-grand-sketch.jpg", "background-music.mp3", "bhojwani-logo.png", "bhojwani-share.png",
  ...HOMES.map((h) => h.image),
  ...DOCUMENTS.flatMap((d) => [d.pdf, ...d.pages]),
];

const url = (f: string) => `/uploads/${f}`;

async function main() {
  // 1. Files -> uploads/ + media library
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  for (const f of FILES) {
    const stat = await fs.stat(path.join(ASSETS, f));
    await fs.copyFile(path.join(ASSETS, f), path.join(UPLOAD_DIR, f));
    if (!(await prisma.media.findFirst({ where: { url: url(f) } }))) {
      await prisma.media.create({
        data: { filename: f, originalName: f, mimeType: MIME[path.extname(f)] || "application/octet-stream", size: stat.size, url: url(f) },
      });
    }
  }

  // 2. Settings (only missing keys)
  const existing = new Set((await prisma.setting.findMany({ select: { key: true } })).map((s) => s.key));
  const missing = ALL_FIELDS.filter((f) => !existing.has(f.key));
  if (missing.length) {
    await prisma.setting.createMany({ data: missing.map((f) => ({ key: f.key, value: f.default })) });
  }

  // 3. Ethos points
  if ((await prisma.ethosPoint.count()) === 0) {
    await prisma.ethosPoint.createMany({ data: ETHOS.map((e, i) => ({ ...e, sortOrder: i + 1 })) });
  }

  // 4. Completed homes
  if ((await prisma.completedHome.count()) === 0) {
    await prisma.completedHome.createMany({ data: HOMES.map((h, i) => ({ ...h, image: url(h.image), sortOrder: i + 1 })) });
  }

  // 5. Upcoming locations
  if ((await prisma.upcomingLocation.count()) === 0) {
    await prisma.upcomingLocation.createMany({ data: UPCOMING.map((u, i) => ({ ...u, sortOrder: i + 1 })) });
  }

  // 6. Documents
  if ((await prisma.document.count()) === 0) {
    await prisma.document.createMany({
      data: DOCUMENTS.map((d, i) => ({ title: d.title, subtitle: d.subtitle, pdf: url(d.pdf), pages: d.pages.map(url).join("\n"), sortOrder: i + 1 })),
    });
  }

  // 7. First admin user
  const email = (process.env.ADMIN_EMAIL || "admin@bojwani.local").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "ChangeMe@123";
  if (!(await prisma.admin.findUnique({ where: { email } }))) {
    await prisma.admin.create({ data: { email, name: "Administrator", passwordHash: await bcrypt.hash(password, 12) } });
    console.log(`Admin created: ${email} (password from ADMIN_PASSWORD in .env)`);
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
