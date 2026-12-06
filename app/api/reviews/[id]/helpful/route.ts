import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.reviewHelpful.findUnique({
    where: { reviewId_userId: { reviewId: id, userId: user.id } },
  });

  if (existing) {
    await prisma.$transaction([
      prisma.reviewHelpful.delete({ where: { id: existing.id } }),
      prisma.review.update({
        where: { id },
        data: { helpfulCount: { decrement: 1 } },
      }),
    ]);
    return NextResponse.json({ helpful: false });
  }

  await prisma.$transaction([
    prisma.reviewHelpful.create({
      data: { reviewId: id, userId: user.id },
    }),
    prisma.review.update({
      where: { id },
      data: { helpfulCount: { increment: 1 } },
    }),
  ]);
  return NextResponse.json({ helpful: true });
}
