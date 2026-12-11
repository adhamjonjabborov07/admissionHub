import { unstable_cache } from 'next/cache';
import { readCampusVariant, campusMediaFile } from '@/lib/campus-media-files';
import { prisma } from '@/lib/db';

const visibleAsset = unstable_cache(async (assetKey: string) =>
  !!await prisma.universityMedia.findFirst({
    where: { assetKey, approved: true, status: 'APPROVED', kind: 'PHOTO' }, select: { id: true },
  }), ['visible-campus-asset-v1'], { tags: ['universities'], revalidate: 3600 });

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: { slug: string; key: string; variant: string } }) {
  const { slug, key, variant } = params;
  const assetKey = `${slug}/${key}`;
  if (!campusMediaFile(assetKey, variant) || !await visibleAsset(assetKey)) return new Response(null, { status: 404 });
  const etag = `"${key}-${variant}"`;
  const headers = { 'Cache-Control': 'public, no-cache', ETag: etag,
    'Content-Type': variant.endsWith('.avif') ? 'image/avif' : 'image/webp', 'X-Content-Type-Options': 'nosniff' };
  if (request.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers });
  const bytes = await readCampusVariant(assetKey, variant);
  return bytes ? new Response(new Uint8Array(bytes), { headers }) : new Response(null, { status: 404 });
}
