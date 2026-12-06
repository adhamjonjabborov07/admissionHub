import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import sharp from 'sharp';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { adminMediaCreateSchema, adminModerationActionSchema } from '@/lib/validations';

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const items = await prisma.universityMedia.findMany({
    orderBy: [{ createdAt: 'desc' }],
    take: 200,
    include: {
      university: { select: { id: true, slug: true, nameEn: true, nameUz: true } },
    },
  });
  return NextResponse.json({ items });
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

    if (!file || !universityId || !licenseName || !licenseUrl || !authorCredit || !sourceUrl) {
      return NextResponse.json(
        { error: 'File, universityId, sourceUrl, licenseName, licenseUrl, and authorCredit are required' },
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
    const stamp = Date.now();
    const outDir = path.join(process.cwd(), 'public', 'media', 'universities', uni.slug);
    fs.mkdirSync(outDir, { recursive: true });

    const fullName = `upload-${stamp}-full.webp`;
    const cardName = `upload-${stamp}-card.webp`;
    const thumbName = `upload-${stamp}-thumb.webp`;

    await sharp(buf).resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 82 }).toFile(path.join(outDir, fullName));
    await sharp(buf).resize({ width: 800, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(outDir, cardName));
    await sharp(buf).resize({ width: 400, withoutEnlargement: true }).webp({ quality: 78 }).toFile(path.join(outDir, thumbName));

    const item = await prisma.universityMedia.create({
      data: {
        universityId: uni.id,
        kind: 'PHOTO',
        storagePath: `/media/universities/${uni.slug}/${fullName}`,
        cardPath: `/media/universities/${uni.slug}/${cardName}`,
        thumbPath: `/media/universities/${uni.slug}/${thumbName}`,
        altTextUz,
        altTextRu,
        altTextEn,
        caption,
        sourceUrl,
        licenseName,
        licenseUrl,
        authorCredit,
        retrievedAt: new Date(),
        approved: true,
        status: 'APPROVED',
        moderatedBy: admin.email,
        moderatedAt: new Date(),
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
      approved: d.approved,
      status: d.approved ? 'APPROVED' : 'PENDING',
      moderatedBy: admin.email,
      moderatedAt: new Date(),
    },
  });

  revalidateTag('universities');
  return NextResponse.json({ item }, { status: 201 });
}

export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = adminModerationActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const { id, action, reason } = parsed.data;
  const now = new Date();
  const approved = action === 'APPROVE';
  const item = await prisma.universityMedia.update({
    where: { id },
    data: {
      approved,
      status: approved ? 'APPROVED' : 'REJECTED',
      moderatedBy: admin.email,
      moderatedAt: now,
    },
  });

  await prisma.moderationLog.create({
    data: {
      entityType: 'MEDIA',
      entityId: id,
      action,
      reason: reason ?? null,
      moderatedBy: admin.email,
    },
  });

  revalidateTag('universities');
  return NextResponse.json({ item });
}
