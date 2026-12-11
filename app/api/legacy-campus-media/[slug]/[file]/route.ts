import { unstable_cache } from 'next/cache';
import { readLegacyCampusPhoto } from '@/lib/campus-media-files';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

const canShowPhoto = unstable_cache(async (source: string) => {
  return !!await prisma.universityMedia.findFirst({
    where: { kind: 'PHOTO', approved: true, status: 'APPROVED',
      OR: [{ thumbPath: source }, { cardPath: source }, { storagePath: source }] },
    select: { id: true },
  });
}, ['licensed-legacy-photo-v1'], { tags: ['universities'], revalidate: 3600 });

export async function GET(request: Request, { params }: { params: { slug: string; file: string } }) {
  const { slug, file } = params;
  if (!/^[a-z0-9-]+$/.test(slug) || !/^[a-z0-9-]+\.webp$/i.test(file)) return new Response(null, { status: 404 });
  const source = `/media/universities/${slug}/${file}`;
  if (!await canShowPhoto(source)) return new Response(null, { status: 404 });
  const bytes = await readLegacyCampusPhoto(source);
  if (!bytes) return new Response(null, { status: 404 });
  const headers = { 'Cache-Control': 'public, no-cache', 'Content-Type': 'image/webp', 'X-Content-Type-Options': 'nosniff' };
  const etag = `W/"${slug}-${file}-${bytes.length}"`;
  if (request.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers: { ...headers, ETag: etag } });
  return new Response(new Uint8Array(bytes), { headers: { ...headers, ETag: etag } });
}
