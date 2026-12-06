import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { adminUniversitySchema } from '@/lib/validations';

const importSchema = z.array(adminUniversitySchema).min(1).max(100);

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = importSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid JSON array' },
      { status: 400 }
    );
  }

  let count = 0;
  for (const d of parsed.data) {
    const existing = await prisma.university.findUnique({ where: { slug: d.slug } });
    if (existing) {
      await prisma.university.update({
        where: { id: existing.id },
        data: {
          nameUz: d.nameUz,
          nameRu: d.nameRu,
          nameEn: d.nameEn,
          country: d.country,
          city: d.city,
          website: d.website,
          type: d.type,
          tuitionMinUSD: d.tuitionMinUSD ?? null,
          tuitionMaxUSD: d.tuitionMaxUSD ?? null,
          tuitionDomesticUZS: d.tuitionDomesticUZS ?? null,
          tuitionDomesticAcademicYear: d.tuitionDomesticAcademicYear ?? null,
          tuitionInternationalUSD: d.tuitionInternationalUSD ?? null,
          tuitionInternationalAcademicYear: d.tuitionInternationalAcademicYear ?? null,
          applicationFeeUSD: d.applicationFeeUSD ?? null,
          applicationFeeUSDAcademicYear: d.applicationFeeUSDAcademicYear ?? null,
          applicationFeeUZS: d.applicationFeeUZS ?? null,
          applicationFeeUZSAcademicYear: d.applicationFeeUZSAcademicYear ?? null,
          sourceUrl: d.sourceUrl,
          dataStatus: d.dataStatus,
          lastVerifiedAt: d.lastVerifiedAt ? new Date(d.lastVerifiedAt) : new Date(),
        },
      });
      await prisma.dataChangeLog.create({
        data: {
          universityId: existing.id,
          field: 'IMPORT_UPDATE',
          oldValue: existing.slug,
          newValue: d.dataStatus,
          changedBy: admin.email,
        },
      });
    } else {
      const created = await prisma.university.create({
        data: {
          slug: d.slug,
          nameUz: d.nameUz,
          nameRu: d.nameRu,
          nameEn: d.nameEn,
          country: d.country,
          city: d.city,
          website: d.website,
          type: d.type,
          descriptionUz: d.descriptionUz,
          descriptionRu: d.descriptionRu,
          descriptionEn: d.descriptionEn,
          tuitionMinUSD: d.tuitionMinUSD ?? null,
          tuitionMaxUSD: d.tuitionMaxUSD ?? null,
          tuitionDomesticUZS: d.tuitionDomesticUZS ?? null,
          tuitionDomesticAcademicYear: d.tuitionDomesticAcademicYear ?? null,
          tuitionInternationalUSD: d.tuitionInternationalUSD ?? null,
          tuitionInternationalAcademicYear: d.tuitionInternationalAcademicYear ?? null,
          applicationFeeUSD: d.applicationFeeUSD ?? null,
          applicationFeeUSDAcademicYear: d.applicationFeeUSDAcademicYear ?? null,
          applicationFeeUZS: d.applicationFeeUZS ?? null,
          applicationFeeUZSAcademicYear: d.applicationFeeUZSAcademicYear ?? null,
          languageOfInstruction: d.languageOfInstruction,
          financialAidAvailable: d.financialAidAvailable,
          sourceUrl: d.sourceUrl,
          dataStatus: d.dataStatus,
          lastVerifiedAt: d.lastVerifiedAt ? new Date(d.lastVerifiedAt) : new Date(),
          requirement: {
            create: {
              minIELTS: d.requirement?.minIELTS ?? null,
              minSAT: d.requirement?.minSAT ?? null,
              minDTM: d.requirement?.minDTM ?? null,
              minGPA: d.requirement?.minGPA ?? null,
              requiredDocuments: JSON.stringify(d.requirement?.requiredDocuments ?? []),
            },
          },
        },
      });
      await prisma.dataChangeLog.create({
        data: {
          universityId: created.id,
          field: 'IMPORT_CREATE',
          oldValue: null,
          newValue: created.slug,
          changedBy: admin.email,
        },
      });
    }
    count++;
  }

  revalidateTag('universities');
  revalidatePath('/');
  revalidatePath('/universities');
  revalidatePath('/majors');

  return NextResponse.json({ ok: true, imported: count });
}
