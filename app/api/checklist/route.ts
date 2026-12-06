import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { checklistToggleSchema } from '@/lib/validations';

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const universityId = searchParams.get('universityId');

  const items = await prisma.checklistItem.findMany({
    where: {
      userId: user.id,
      ...(universityId ? { universityId } : {}),
    },
    orderBy: { createdAt: 'asc' },
  });

  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = checklistToggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid checklist item' }, { status: 400 });
  }

  const { id, universityId, label, done } = parsed.data;

  if (id) {
    const existing = await prisma.checklistItem.findFirst({
      where: { id, userId: user.id },
    });
    if (existing) {
      const updated = await prisma.checklistItem.update({
        where: { id },
        data: { done, label },
      });
      return NextResponse.json({ item: updated });
    }
  }

  const existingByLabel = await prisma.checklistItem.findFirst({
    where: { userId: user.id, universityId, label },
  });

  if (existingByLabel) {
    const updated = await prisma.checklistItem.update({
      where: { id: existingByLabel.id },
      data: { done },
    });
    return NextResponse.json({ item: updated });
  }

  const item = await prisma.checklistItem.create({
    data: {
      userId: user.id,
      universityId,
      label,
      done,
    },
  });

  return NextResponse.json({ item });
}
