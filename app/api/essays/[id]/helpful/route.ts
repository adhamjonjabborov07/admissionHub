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
  const existing = await prisma.essayHelpful.findUnique({
    where: { essayId_userId: { essayId: id, userId: user.id } },
  });

  if (existing) {
    await prisma.$transaction([
      prisma.essayHelpful.delete({ where: { id: existing.id } }),
      prisma.essaySubmission.update({
        where: { id },
        data: { helpfulCount: { decrement: 1 } },
      }),
    ]);
    return NextResponse.json({ helpful: false });
  }

  await prisma.$transaction([
    prisma.essayHelpful.create({
      data: { essayId: id, userId: user.id },
    }),
    prisma.essaySubmission.update({
      where: { id },
      data: { helpfulCount: { increment: 1 } },
    }),
  ]);
  return NextResponse.json({ helpful: true });
}
