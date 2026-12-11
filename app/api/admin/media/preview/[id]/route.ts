import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { readCampusVariant, readLegacyCampusPhoto } from '@/lib/campus-media-files';

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  if (!await requireAdmin()) return new Response(null, { status: 403 });
  const item = await prisma.universityMedia.findUnique({ where: { id: params.id }, select: { assetKey: true, thumbPath: true } });
  const bytes = item?.assetKey ? await readCampusVariant(item.assetKey, '480.webp') :
    item?.thumbPath ? await readLegacyCampusPhoto(item.thumbPath) : null;
  return bytes ? new Response(new Uint8Array(bytes), {
    headers: { 'Cache-Control': 'private, no-store', 'Content-Type': 'image/webp', 'X-Content-Type-Options': 'nosniff' },
  }) : new Response(null, { status: 404 });
}
