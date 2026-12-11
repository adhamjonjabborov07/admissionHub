import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { adminMediaCreateSchema, adminModerationActionSchema } from '@/lib/validations';
import { isCampusMediaEvidence, openLicense } from '@/lib/campus-media-evidence';
import { createCampusVariants } from '@/lib/campus-media-files';
import { campusMediaPaths } from '@/lib/campus-media-paths';

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const query = new URL(req.url).searchParams;
  const status = query.get('status');
  const slug = query.get('university');
  const cursor = query.get('cursor');
  const rows = await prisma.universityMedia.findMany({
    where: {
      ...(status && ['PENDING', 'APPROVED', 'REJECTED'].includes(status) ? { status } : {}),
      ...(slug ? { university: { slug } } : {}),
    },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }, { id: 'asc' }],
    take: 49,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    include: {
      university: { select: { id: true, slug: true, nameEn: true, nameUz: true } },
    },
  });
  return NextResponse.json({ items: rows.slice(0, 48), nextCursor: rows.length > 48 ? rows[47].id : null });
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const contentType = req.headers.get('content-type') || '';

  if (contentType.includes('multipart/form-data')) {
    const fd = await req.formData();
    const universityId = String(fd.get('universityId') || '');
    const file = fd.get('file') as File | null;
    const altTextUz = String(fd.get('altTextUz') || '');
    const altTextRu = String(fd.get('altTextRu') || altTextUz);
    const altTextEn = String(fd.get('altTextEn') || altTextUz);
    const caption = fd.get('caption') ? String(fd.get('caption')) : null;
    const sourceUrl = String(fd.get('sourceUrl') || '');
    const licenseName = String(fd.get('licenseName') || '');
    const licenseUrl = String(fd.get('licenseUrl') || '');
    const authorCredit = String(fd.get('authorCredit') || '');
    const title = String(fd.get('title') || caption || altTextEn).trim();
    const permissionNote = String(fd.get('permissionNote') || '').trim();

    const license = openLicense(licenseName, licenseUrl);
    const evidence = { title, licenseName, licenseUrl, authorCredit, sourceUrl, permissionNote,
      attributionRequired: license?.attributionRequired ?? true };
    if (!(file instanceof File) || !file.size || file.size > 24 * 1024 * 1024 || !universityId ||
        !altTextUz.trim() || !altTextEn.trim() || !altTextRu.trim() || !isCampusMediaEvidence(evidence)) {
      return NextResponse.json(
        { error: 'A photo up to 24 MB, translated descriptions, and complete reuse evidence are required' },
        { status: 400 }
      );
    }

    const uni = await prisma.university.findUnique({
      where: { id: universityId },
      select: { id: true, slug: true },
    });
    if (!uni) {
      return NextResponse.json({ error: 'University not found' }, { status: 404 });
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const assetKey = `${uni.slug}/${createHash('sha256').update(buf).digest('hex').slice(0, 16)}`;
    const existing = await prisma.universityMedia.findUnique({ where: { assetKey }, select: { id: true } });
    if (existing) return NextResponse.json({ error: 'This photo already exists' }, { status: 409 });
    const variants = await createCampusVariants(buf, assetKey, 480).catch(() => null);
    if (!variants) return NextResponse.json({ error: 'This file could not be processed as a campus photo' }, { status: 400 });

    const item = await prisma.universityMedia.create({
      data: {
        universityId: uni.id,
        kind: 'PHOTO',
        assetKey, ...campusMediaPaths(assetKey), ...variants, ...evidence,
        altTextUz,
        altTextRu,
        altTextEn,
        caption,
        retrievedAt: new Date(),
        approved: false,
        status: 'PENDING',
      },
    });

    revalidateTag('universities');
    return NextResponse.json({ item }, { status: 201 });
  }

  const body = await req.json().catch(() => null);
  const parsed = adminMediaCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const item = await prisma.universityMedia.create({
    data: {
      universityId: d.universityId,
      kind: d.kind,
      storagePath: d.storagePath ?? null,
      cardPath: d.cardPath ?? null,
      thumbPath: d.thumbPath ?? null,
      embedUrl: d.embedUrl || null,
      altTextUz: d.altTextUz,
      altTextRu: d.altTextRu,
      altTextEn: d.altTextEn,
      caption: d.caption ?? null,
      sourceUrl: d.sourceUrl,
      licenseName: d.licenseName,
      licenseUrl: d.licenseUrl,
      authorCredit: d.authorCredit,
      retrievedAt: new Date(),
      approved: false,
      status: 'PENDING',
    },
  });

  revalidateTag('universities');
  return NextResponse.json({ item }, { status: 201 });
}

export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json().catch(() => null);
  if (typeof body?.id !== 'string') return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  const current = await prisma.universityMedia.findUnique({ where: { id: body.id } });
  if (!current) return NextResponse.json({ error: 'Photo not found' }, { status: 404 });

  if (body.action === 'EDIT') {
    const altTextUz = typeof body.altTextUz === 'string' ? body.altTextUz.trim() : '';
    const altTextRu = typeof body.altTextRu === 'string' ? body.altTextRu.trim() : '';
    const altTextEn = typeof body.altTextEn === 'string' ? body.altTextEn.trim() : '';
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if ([altTextUz, altTextRu, altTextEn, title].some((value) => !value || value.length > 300)) {
      return NextResponse.json({ error: 'Title and translated descriptions are required' }, { status: 400 });
    }
    const item = await prisma.universityMedia.update({ where: { id: current.id }, data: { altTextUz, altTextRu, altTextEn, title } });
    revalidateTag('universities');
    return NextResponse.json({ item });
  }
  if (body.action === 'PRIMARY' || body.action === 'MOVE_UP' || body.action === 'MOVE_DOWN') {
    if (!current.approved || current.kind !== 'PHOTO') return NextResponse.json({ error: 'Approve the photo first' }, { status: 400 });
    await prisma.$transaction(async (tx) => {
      if (body.action === 'PRIMARY') {
        await tx.universityMedia.updateMany({ where: { universityId: current.universityId, isPrimary: true }, data: { isPrimary: false } });
        await tx.universityMedia.update({ where: { id: current.id }, data: { isPrimary: true } });
        return;
      }
      const photos = await tx.universityMedia.findMany({
        where: { universityId: current.universityId, approved: true, kind: 'PHOTO', isPrimary: false },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }], select: { id: true },
      });
      const index = photos.findIndex((photo) => photo.id === current.id);
      const next = index + (body.action === 'MOVE_UP' ? -1 : 1);
      if (index < 0 || next < 0 || next >= photos.length) return;
      [photos[index], photos[next]] = [photos[next], photos[index]];
      for (const [sortOrder, photo] of Array.from(photos.entries())) {
        await tx.universityMedia.update({ where: { id: photo.id }, data: { sortOrder } });
      }
    });
    revalidateTag('universities');
    return NextResponse.json({ ok: true });
  }
  const parsed = adminModerationActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const { id, action, reason } = parsed.data;
  const now = new Date();
  const approved = action === 'APPROVE';
  if (approved && current.kind === 'PHOTO' && (!current.storagePath ||
      !isCampusMediaEvidence({ ...current, title: current.title ?? current.caption ?? current.altTextEn,
        permissionNote: current.permissionNote ?? undefined }))) {
    return NextResponse.json({ error: 'Photo reuse evidence is incomplete' }, { status: 422 });
  }
  const [item] = await prisma.$transaction([prisma.universityMedia.update({
    where: { id },
    data: {
      approved,
      status: approved ? 'APPROVED' : 'REJECTED',
      moderatedBy: admin.email,
      moderatedAt: now,
      ...(approved ? {} : { isPrimary: false }),
    },
  }), prisma.moderationLog.create({
    data: {
      entityType: 'MEDIA',
      entityId: id,
      action,
      reason: reason ?? null,
      moderatedBy: admin.email,
    },
  })]);

  revalidateTag('universities');
  return NextResponse.json({ item });
}
