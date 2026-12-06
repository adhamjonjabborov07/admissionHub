import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { adminVerifySchema } from '@/lib/validations';

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { id } = await context.params;
  const existing = await prisma.university.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = adminVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Valid sourceUrl required' },
      { status: 400 }
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    const u = await tx.university.update({
      where: { id },
      data: {
        sourceUrl: parsed.data.sourceUrl,
        dataStatus: parsed.data.dataStatus,
        lastVerifiedAt: new Date(),
      },
    });

    await tx.dataChangeLog.create({
      data: {
        universityId: id,
        field: 'dataStatus',
        oldValue: existing.dataStatus,
        newValue: `${parsed.data.dataStatus} (${parsed.data.sourceUrl})`,
        changedBy: admin.email,
      },
    });

    return u;
  });

  revalidateTag('universities');
  revalidatePath('/');
  revalidatePath('/universities');
  revalidatePath('/majors');
  revalidatePath(`/universities/${updated.slug}`);

  return NextResponse.json({ ok: true, university: updated });
}
