import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { adminModerationActionSchema } from '@/lib/validations';

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const items = await prisma.contentReport.findMany({
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    take: 150,
    include: {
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
  const status = action === 'APPROVE' || action === 'REMOVE' ? 'RESOLVED' : 'DISMISSED';
  const item = await prisma.contentReport.update({
    where: { id },
    data: {
      status,
      moderatedBy: admin.email,
      moderatedAt: new Date(),
    },
  });

  await prisma.moderationLog.create({
    data: {
      entityType: 'REPORT',
      entityId: id,
      action,
      reason: reason ?? null,
      moderatedBy: admin.email,
    },
  });

  return NextResponse.json({ item });
}
