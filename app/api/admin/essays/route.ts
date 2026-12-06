import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { adminModerationActionSchema } from '@/lib/validations';

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const items = await prisma.essaySubmission.findMany({
    where: { withdrawnAt: null },
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    take: 150,
    include: {
      author: { select: { name: true, email: true } },
      university: { select: { slug: true, nameEn: true, nameUz: true } },
    },
  });

  return NextResponse.json({ items });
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
  const data =
    action === 'APPROVE'
      ? { status: 'APPROVED', moderatedBy: admin.email, moderatedAt: now }
      : action === 'VERIFY'
        ? { verified: true, status: 'APPROVED', moderatedBy: admin.email, moderatedAt: now }
        : action === 'REMOVE'
          ? { status: 'REJECTED', withdrawnAt: now, moderatedBy: admin.email, moderatedAt: now }
          : { status: 'REJECTED', moderatedBy: admin.email, moderatedAt: now };

  const item = await prisma.essaySubmission.update({
    where: { id },
    data,
  });

  await prisma.moderationLog.create({
    data: {
      entityType: 'ESSAY',
      entityId: id,
      action,
      reason: reason ?? null,
      moderatedBy: admin.email,
    },
  });

  revalidateTag('universities');
  return NextResponse.json({ item });
}
