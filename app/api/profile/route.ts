import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { profileSchema } from '@/lib/validations';
import { safeJsonParseArray } from '@/lib/utils';

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await prisma.profile.deleteMany({ where: { userId: user.id } });
  return NextResponse.json({ ok: true });
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: user.id },
    include: { achievements: { orderBy: { year: 'desc' } } },
  });

  if (!profile) {
    return NextResponse.json({ profile: null });
  }

  return NextResponse.json({
    profile: {
      gpa: profile.gpa,
      gpaScale: profile.gpaScale ?? 4,
      ieltsOverall: profile.ieltsOverall,
      toeflTotal: profile.toeflTotal,
      duolingo: profile.duolingo,
      satTotal: profile.satTotal,
      actScore: profile.actScore,
      dtmScore: profile.dtmScore,
      intendedMajor: profile.intendedMajor,
      intendedMajors: safeJsonParseArray(profile.intendedMajors),
      targetCountries: safeJsonParseArray(profile.targetCountries),
      budgetMaxUSD: profile.budgetMaxUSD,
      needsScholarship: profile.needsScholarship,
      achievements: profile.achievements.map((a) => ({
        id: a.id,
        type: a.type,
        title: a.title,
        level: a.level,
        year: a.year,
        description: a.description ?? '',
      })),
    },
  });
}

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid profile data' },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const normalizedMajors = (
    data.intendedMajors && data.intendedMajors.length > 0
      ? data.intendedMajors
      : data.intendedMajor
        ? [data.intendedMajor]
        : []
  ).slice(0, 3);
  const primaryMajor = normalizedMajors[0] ?? data.intendedMajor ?? null;

  const existing = await prisma.profile.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });

  const saved = await prisma.$transaction(async (tx) => {
    if (existing) {
      await tx.achievement.deleteMany({ where: { profileId: existing.id } });
      return tx.profile.update({
        where: { id: existing.id },
        data: {
          gpa: data.gpa ?? null,
          gpaScale: data.gpaScale ?? 4,
          ieltsOverall: data.ieltsOverall ?? null,
          toeflTotal: data.toeflTotal ?? null,
          duolingo: data.duolingo ?? null,
          satTotal: data.satTotal ?? null,
          actScore: data.actScore ?? null,
          dtmScore: data.dtmScore ?? null,
          intendedMajor: primaryMajor,
          intendedMajors: JSON.stringify(normalizedMajors),
          targetCountries: JSON.stringify(data.targetCountries ?? []),
          budgetMaxUSD: data.budgetMaxUSD ?? null,
          needsScholarship: data.needsScholarship ?? null,
          achievements: {
            create: (data.achievements ?? []).map((a) => ({
              type: a.type,
              title: a.title,
              level: a.level,
              year: a.year,
              description: a.description ?? null,
            })),
          },
        },
        include: { achievements: true },
      });
    }

    return tx.profile.create({
      data: {
        userId: user.id,
        gpa: data.gpa ?? null,
        gpaScale: data.gpaScale ?? 4,
        ieltsOverall: data.ieltsOverall ?? null,
        toeflTotal: data.toeflTotal ?? null,
        duolingo: data.duolingo ?? null,
        satTotal: data.satTotal ?? null,
        actScore: data.actScore ?? null,
        dtmScore: data.dtmScore ?? null,
        intendedMajor: primaryMajor,
        intendedMajors: JSON.stringify(normalizedMajors),
        targetCountries: JSON.stringify(data.targetCountries ?? []),
        budgetMaxUSD: data.budgetMaxUSD ?? null,
        needsScholarship: data.needsScholarship ?? null,
        achievements: {
          create: (data.achievements ?? []).map((a) => ({
            type: a.type,
            title: a.title,
            level: a.level,
            year: a.year,
            description: a.description ?? null,
          })),
        },
      },
      include: { achievements: true },
    });
  });

  return NextResponse.json({ ok: true, id: saved.id });
}
