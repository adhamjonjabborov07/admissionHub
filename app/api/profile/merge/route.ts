import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { guestMergeSchema } from '@/lib/validations';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = guestMergeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid merge payload' }, { status: 400 });
  }

  const { profile: guestProfile, savedSlugs, checklists } = parsed.data;

  // Merge profile only if user doesn't already have one
  if (guestProfile) {
    const existing = await prisma.profile.findUnique({ where: { userId: user.id } });
    if (!existing) {
      await prisma.profile.create({
        data: {
          userId: user.id,
          gpa: guestProfile.gpa ?? null,
          gpaScale: guestProfile.gpaScale ?? 4,
          ieltsOverall: guestProfile.ieltsOverall ?? null,
          toeflTotal: guestProfile.toeflTotal ?? null,
          duolingo: guestProfile.duolingo ?? null,
          satTotal: guestProfile.satTotal ?? null,
          actScore: guestProfile.actScore ?? null,
          dtmScore: guestProfile.dtmScore ?? null,
          intendedMajor: guestProfile.intendedMajor ?? null,
          intendedMajors: JSON.stringify(guestProfile.intendedMajors ?? []),
          targetCountries: JSON.stringify(guestProfile.targetCountries ?? []),
          budgetMaxUSD: guestProfile.budgetMaxUSD ?? null,
          needsScholarship: guestProfile.needsScholarship ?? null,
          achievements: {
            create: (guestProfile.achievements ?? []).map((a) => ({
              type: a.type,
              title: a.title,
              level: a.level,
              year: a.year,
              description: a.description ?? null,
            })),
          },
        },
      });
    }
  }

  // Merge saved universities by slug
  if (savedSlugs.length > 0) {
    const unis = await prisma.university.findMany({
      where: { slug: { in: savedSlugs } },
      select: { id: true },
    });
    for (const u of unis) {
      await prisma.savedUniversity.upsert({
        where: { userId_universityId: { userId: user.id, universityId: u.id } },
        update: {},
        create: { userId: user.id, universityId: u.id },
      });
    }
  }

  // Merge checklists
  for (const [universityId, items] of Object.entries(checklists)) {
    const uniExists = await prisma.university.findUnique({
      where: { id: universityId },
      select: { id: true },
    });
    if (!uniExists) continue;
    const existingCount = await prisma.checklistItem.count({
      where: { userId: user.id, universityId },
    });
    if (existingCount === 0 && items.length > 0) {
      await prisma.checklistItem.createMany({
        data: items.map((item) => ({
          userId: user.id,
          universityId,
          label: item.label,
          done: item.done,
        })),
      });
    }
  }

  return NextResponse.json({ ok: true });
}
