import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { savedUniversitySchema } from '@/lib/validations';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const rows = await prisma.savedUniversity.findMany({
    where: { userId: user.id },
    include: { university: { select: { id: true, slug: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({
    savedSlugs: rows.map((r) => r.university.slug),
    items: rows.map((r) => ({
      id: r.id,
      universityId: r.universityId,
      slug: r.university.slug,
      note: r.note,
    })),
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = savedUniversitySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  const saved = await prisma.savedUniversity.upsert({
    where: {
      userId_universityId: {
        userId: user.id,
        universityId: parsed.data.universityId,
      },
    },
    update: { note: parsed.data.note ?? undefined },
    create: {
      userId: user.id,
      universityId: parsed.data.universityId,
      note: parsed.data.note ?? null,
    },
  });

  return NextResponse.json({ saved });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = savedUniversitySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  await prisma.savedUniversity.deleteMany({
    where: { userId: user.id, universityId: parsed.data.universityId },
  });

  return NextResponse.json({ ok: true });
}
