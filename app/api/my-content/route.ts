import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const [reviews, essays] = await Promise.all([
    prisma.review.findMany({
      where: { userId: user.id, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: { university: { select: { slug: true, nameUz: true, nameEn: true } } },
    }),
    prisma.essaySubmission.findMany({
      where: { authorId: user.id, withdrawnAt: null },
      orderBy: { createdAt: 'desc' },
      include: { university: { select: { slug: true, nameUz: true, nameEn: true } } },
    }),
  ]);

  return NextResponse.json({ reviews, essays });
}
