import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { adminUniversitySchema } from '@/lib/validations';
import { serializeUniversity } from '@/lib/universities-query';
import { slugifyProgramName } from '@/lib/moderation';

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { id } = await context.params;
  const existing = await prisma.university.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: 'University not found' }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = adminUniversitySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const auditFields: Array<{ key: keyof typeof existing; val: unknown }> = [
    { key: 'nameUz', val: d.nameUz },
    { key: 'nameEn', val: d.nameEn },
    { key: 'tuitionMinUSD', val: d.tuitionMinUSD ?? null },
    { key: 'tuitionMaxUSD', val: d.tuitionMaxUSD ?? null },
    { key: 'tuitionDomesticUZS', val: d.tuitionDomesticUZS ?? null },
    { key: 'tuitionInternationalUSD', val: d.tuitionInternationalUSD ?? null },
    { key: 'applicationFeeUSD', val: d.applicationFeeUSD ?? null },
    { key: 'applicationFeeUZS', val: d.applicationFeeUZS ?? null },
    { key: 'acceptanceRatePercent', val: d.acceptanceRatePercent ?? null },
    { key: 'sourceUrl', val: d.sourceUrl },
    { key: 'dataStatus', val: d.dataStatus },
  ];

  const logs: Array<{
    universityId: string;
    field: string;
    oldValue: string | null;
    newValue: string | null;
    changedBy: string;
  }> = [];

  for (const f of auditFields) {
    const oldVal = existing[f.key] === null ? null : String(existing[f.key]);
    const newVal = f.val === null ? null : String(f.val);
    if (oldVal !== newVal) {
      logs.push({
        universityId: id,
        field: String(f.key),
        oldValue: oldVal,
        newValue: newVal,
        changedBy: admin.email,
      });
    }
  }

  const updated = await prisma.$transaction(async (tx) => {
    await tx.program.deleteMany({ where: { universityId: id } });
    await tx.deadline.deleteMany({ where: { universityId: id } });
    await tx.admissionStep.deleteMany({ where: { universityId: id } });
    await tx.requirement.deleteMany({ where: { universityId: id } });

    const u = await tx.university.update({
      where: { id },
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

    if (logs.length > 0) {
      await tx.dataChangeLog.createMany({ data: logs });
    } else {
      await tx.dataChangeLog.create({
        data: {
          universityId: id,
          field: 'UPDATE',
          oldValue: null,
          newValue: 'Related details updated',
          changedBy: admin.email,
        },
      });
    }

    return u;
  });

  revalidateTag('universities');
  revalidatePath('/');
  revalidatePath('/universities');
  revalidatePath('/majors');
  revalidatePath(`/universities/${updated.slug}`);

  return NextResponse.json({ item: serializeUniversity(updated) });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { id } = await context.params;
  const existing = await prisma.university.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  await prisma.university.delete({ where: { id } });

  revalidateTag('universities');
  revalidatePath('/');
  revalidatePath('/universities');
  revalidatePath('/majors');
  revalidatePath(`/universities/${existing.slug}`);

  return NextResponse.json({ ok: true });
}
