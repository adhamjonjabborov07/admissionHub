import { unstable_cache } from 'next/cache';
import { prisma } from './db';
import { factEvidence } from './catalog-evidence';
import type { ScholarshipCriteria, ScholarshipEntry } from './scholarship';

const universitySelect = { slug: true, nameUz: true, nameRu: true, nameEn: true, country: true } as const;

export const getScholarships = unstable_cache(async () => {
  const rows = await prisma.scholarship.findMany({
    orderBy: [{ deadline: 'asc' }, { name: 'asc' }],
    select: {
      id: true, name: true, coverageType: true, coveragePercent: true, coverageText: true,
      eligibilityText: true, criteria: true, deadline: true, sourceUrl: true,
      lastVerifiedAt: true, academicYear: true, university: { select: universitySelect },
    },
  });
  return rows.map(({ deadline, lastVerifiedAt, criteria, ...row }) => {
    let rules: ScholarshipCriteria = {};
    try { rules = JSON.parse(criteria) ?? {}; } catch { /* Legacy records may omit rules. */ }
    return {
      ...row, criteria: rules, deadline: deadline?.toISOString() ?? null,
      lastVerifiedAt: lastVerifiedAt.toISOString(),
    } satisfies ScholarshipEntry & { university: typeof row.university };
  });
}, ['catalog-scholarships-v1'], { tags: ['universities'], revalidate: 3600 });

export const getCatalogDeadlines = unstable_cache(async (start: string, end: string) => {
  const [admission, scholarships] = await Promise.all([
    prisma.deadline.findMany({
      where: { closesAt: { gte: new Date(start), lt: new Date(end) }, sourceUrl: { startsWith: 'https://' } },
      orderBy: { closesAt: 'asc' },
      take: 150,
      select: {
        id: true, roundName: true, closesAt: true, academicYear: true, sourceUrl: true,
        university: { select: { ...universitySelect, fieldGroupsMeta: true } },
      },
    }),
    prisma.scholarship.findMany({
      where: { deadline: { gte: new Date(start), lt: new Date(end) } },
      orderBy: { deadline: 'asc' },
      take: 150,
      select: {
        id: true, name: true, deadline: true, academicYear: true, sourceUrl: true, lastVerifiedAt: true,
        university: { select: universitySelect },
      },
    }),
  ]);
  return [
    ...admission.map(({ university: { fieldGroupsMeta, ...university }, ...row }) => {
      const evidence = factEvidence(JSON.parse(fieldGroupsMeta || '{}'), 'deadlines');
      return {
        ...row, university, date: row.closesAt.toISOString(), name: row.roundName, kind: 'admission' as const,
        lastVerifiedAt: evidence?.sourceUrl === row.sourceUrl ? evidence?.retrievedAt ?? null : null,
        official: evidence?.status === 'VERIFIED' && evidence.sourceUrl === row.sourceUrl,
      };
    }),
    ...scholarships.map(({ deadline, lastVerifiedAt, ...row }) => ({
      ...row, date: deadline!.toISOString(), kind: 'scholarship' as const,
      lastVerifiedAt: lastVerifiedAt.toISOString(), official: true,
    })),
  ].sort((a, b) => a.date.localeCompare(b.date));
}, ['catalog-deadlines-v1'], { tags: ['universities'], revalidate: 3600 });

export const getUniversitySlugs = unstable_cache(
  () => prisma.university.findMany({ select: { slug: true }, orderBy: { slug: 'asc' } }),
  ['catalog-slugs-v1'], { tags: ['universities'], revalidate: 3600 },
);
