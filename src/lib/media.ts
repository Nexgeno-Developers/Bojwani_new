import "server-only";
import { prisma } from "./db";

/** Images of the media library (for the image pickers). */
export async function getMediaList() {
  return prisma.media.findMany({
    where: { mimeType: { startsWith: "image/" } },
    orderBy: { createdAt: "desc" },
    select: { id: true, url: true, originalName: true },
  });
}
