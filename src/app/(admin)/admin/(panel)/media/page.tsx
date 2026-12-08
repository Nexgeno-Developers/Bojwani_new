import { prisma } from "@/lib/db";
import MediaManager from "@/components/admin/MediaManager";

export default async function MediaPage() {
  const media = await prisma.media.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="stack">
      <header className="page-head">
        <h1>Media Library</h1>
        <p className="muted">Upload files here, or directly from any picture / file field. Pictures (JPG, PNG, WebP, GIF, AVIF, SVG), PDF documents and MP3 music — max 20 MB each.</p>
      </header>
      <MediaManager media={media.map((m) => ({ id: m.id, url: m.url, originalName: m.originalName, size: m.size, mimeType: m.mimeType }))} />
    </div>
  );
}
