import path from "node:path";
import { promises as fs } from "node:fs";
import { getSettings } from "@/lib/content";
import { UPLOAD_DIR } from "@/lib/uploads";

export const dynamic = "force-dynamic";

/* The picture link previews show (WhatsApp, LinkedIn, Facebook, X): the admin's
   "Share image", else the favicon, else the Bhojwani logo card. Previews skip small
   images and SVG / ICO files, so those are drawn centred on a 630×630 white square. */
const FALLBACK = "bhojwani-share.png";
const SIZE = 630;

async function readUpload(u: string): Promise<{ buf: Buffer; name: string } | null> {
  const m = (u || "").match(/^\/uploads\/([^?#]+)$/);
  if (!m) return null;
  const name = path.basename(decodeURIComponent(m[1]));
  try {
    return { buf: await fs.readFile(path.join(UPLOAD_DIR, name)), name };
  } catch {
    return null;
  }
}

export async function GET() {
  const s = await getSettings();
  const src = (await readUpload(s.share_image)) || (await readUpload(s.favicon)) || (await readUpload(`/uploads/${FALLBACK}`));
  if (!src) return new Response("Not found", { status: 404 });
  const headers = { "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" };
  try {
    const sharp = (await import("sharp")).default;
    const img = sharp(src.buf, { density: 300 });
    const meta = await img.metadata();
    const w = meta.width || 0, h = meta.height || 0;
    const odd = /\.(svg|ico|gif|avif)$/i.test(src.name);
    if (!odd && Math.min(w, h) >= 300) {
      return new Response(new Uint8Array(src.buf), { headers: { ...headers, "Content-Type": meta.format === "png" ? "image/png" : meta.format === "webp" ? "image/webp" : "image/jpeg" } });
    }
    const inner = await sharp(src.buf, { density: 300 })
      .resize({ width: Math.round(SIZE * 0.72), height: Math.round(SIZE * 0.72), fit: "inside", kernel: "lanczos3" })
      .png()
      .toBuffer();
    const out = await sharp({ create: { width: SIZE, height: SIZE, channels: 3, background: "#ffffff" } })
      .composite([{ input: inner, gravity: "center" }])
      .png()
      .toBuffer();
    return new Response(new Uint8Array(out), { headers: { ...headers, "Content-Type": "image/png" } });
  } catch {
    // no image library on the server: send the file as it is
    const ext = path.extname(src.name).toLowerCase();
    return new Response(new Uint8Array(src.buf), { headers: { ...headers, "Content-Type": ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg" } });
  }
}
