import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { contentReportSchema } from '@/lib/validations';
import { checkRateLimit, sanitizePlainText } from '@/lib/moderation';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  const rateKey = user ? `report:${user.id}` : 'report:guest';
  if (!checkRateLimit(rateKey, 5, 60_000)) {
    return NextResponse.json({ error: 'Too many reports, please wait' }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = contentReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const reason = sanitizePlainText(d.reason);
  const details = d.details ? sanitizePlainText(d.details) : null;

  if (d.targetType === 'REVIEW' && d.targetId) {
    await prisma.reviewReport.create({
      data: {
        reviewId: d.targetId,
        reporterId: user?.id ?? null,
        reason,
        details,
      },
    });
  }

  const report = await prisma.contentReport.create({
    data: {
      targetType: d.targetType,
      targetId: d.targetId ?? null,
      universityId: d.universityId ?? null,
      reporterId: user?.id ?? null,
      reporterEmail: d.reporterEmail || user?.email || null,
      reason,
      details,
      sourceUrl: d.sourceUrl || null,
    },
  });

  return NextResponse.json({ id: report.id, status: report.status }, { status: 201 });
}
