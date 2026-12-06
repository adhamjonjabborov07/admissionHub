import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { adminUniversitySchema } from '@/lib/validations';
import { serializeUniversity } from '@/lib/universities-query';
import { slugifyProgramName } from '@/lib/moderation';

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const rows = await prisma.university.findMany({
    orderBy: { updatedAt: 'desc' },
    include: {
      requirement: true,
      programs: true,
      deadlines: { orderBy: { closesAt: 'asc' } },
      admissionSteps: { orderBy: { order: 'asc' } },
    },
  });

  return NextResponse.json({ items: rows.map(serializeUniversity) });
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = adminUniversitySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const existing = await prisma.university.findUnique({ where: { slug: d.slug } });
  if (existing) {
    return NextResponse.json({ error: 'Slug already exists' }, { status: 409 });
  }

  const created = await prisma.university.create({
    data: {
      slug: d.slug,
      nameUz: d.nameUz,
      nameRu: d.nameRu,
      nameEn: d.nameEn,
      country: d.country,
      city: d.city,
      website: d.website,
      logoUrl: d.logoUrl ?? null,
      type: d.type,
      foundedYear: d.foundedYear ?? null,
      studentsCount: d.studentsCount ?? null,
      descriptionUz: d.descriptionUz,
      descriptionRu: d.descriptionRu,
      descriptionEn: d.descriptionEn,
      tuitionMinUSD: d.tuitionMinUSD ?? null,
      tuitionMaxUSD: d.tuitionMaxUSD ?? null,
      tuitionDomesticUZS: d.tuitionDomesticUZS ?? null,
      tuitionDomesticAcademicYear: d.tuitionDomesticAcademicYear ?? null,
      tuitionInternationalUSD: d.tuitionInternationalUSD ?? null,
      tuitionInternationalAcademicYear: d.tuitionInternationalAcademicYear ?? null,
      livingCostUSD: d.livingCostUSD ?? null,
      applicationFeeUSD: d.applicationFeeUSD ?? null,
      applicationFeeUSDAcademicYear: d.applicationFeeUSDAcademicYear ?? null,
      applicationFeeUZS: d.applicationFeeUZS ?? null,
      applicationFeeUZSAcademicYear: d.applicationFeeUZSAcademicYear ?? null,
      acceptanceRatePercent: d.acceptanceRatePercent ?? null,
      worldRankingNote: d.worldRankingNote ?? null,
      languageOfInstruction: d.languageOfInstruction,
      scholarshipsText: d.scholarshipsText ?? null,
      financialAidAvailable: d.financialAidAvailable,
      sourceUrl: d.sourceUrl,
      lastVerifiedAt: d.lastVerifiedAt ? new Date(d.lastVerifiedAt) : new Date(),
      dataStatus: d.dataStatus,
      requirement: {
        create: {
          minIELTS: d.requirement?.minIELTS ?? null,
          minTOEFL: d.requirement?.minTOEFL ?? null,
          minDuolingo: d.requirement?.minDuolingo ?? null,
          minSAT: d.requirement?.minSAT ?? null,
          minACT: d.requirement?.minACT ?? null,
          minDTM: d.requirement?.minDTM ?? null,
          minGPA: d.requirement?.minGPA ?? null,
          minCEFR: d.requirement?.minCEFR ?? null,
          otherExams: d.requirement?.otherExams ?? null,
          requiredDocuments: JSON.stringify(d.requirement?.requiredDocuments ?? []),
        },
      },
      programs: {
        create: d.programs.map((p, idx) => ({
          slug: slugifyProgramName(p.name, idx),
          name: p.name,
          degreeLevel: p.degreeLevel,
          durationYears: p.durationYears,
          tuitionPerYearUSD: p.tuitionPerYearUSD ?? null,
          extraRequirements: p.extraRequirements ?? null,
        })),
      },
      deadlines: {
        create: d.deadlines.map((dl) => ({
          roundName: dl.roundName,
          opensAt: dl.opensAt ? new Date(dl.opensAt) : null,
          closesAt: new Date(dl.closesAt),
          decisionDate: dl.decisionDate ? new Date(dl.decisionDate) : null,
          notes: dl.notes ?? null,
        })),
      },
      admissionSteps: {
        create: d.admissionSteps.map((st) => ({
          order: st.order,
          titleUz: st.titleUz,
          titleRu: st.titleRu,
          titleEn: st.titleEn,
          descriptionUz: st.descriptionUz,
          descriptionRu: st.descriptionRu,
          descriptionEn: st.descriptionEn,
        })),
      },
    },
    include: {
      requirement: true,
      programs: true,
      deadlines: true,
      admissionSteps: true,
    },
  });

  await prisma.dataChangeLog.create({
    data: {
      universityId: created.id,
      field: 'CREATE',
      oldValue: null,
      newValue: created.slug,
      changedBy: admin.email,
    },
  });

  revalidateTag('universities');
  revalidatePath('/');
  revalidatePath('/universities');
  revalidatePath('/majors');
  revalidatePath(`/universities/${created.slug}`);

  return NextResponse.json({ item: serializeUniversity(created) }, { status: 201 });
}
