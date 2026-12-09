import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { PrismaClient, type Prisma } from '@prisma/client';
import { universityJsonSchema } from '../lib/university-data-schema';

const prisma = new PrismaClient();
const dataDirectory = resolve('data/universities');
const admissionsRefreshDate = new Date('2026-12-09T00:00:00.000Z');
const sourceUpdates = new Map([
  ['australian-national-university', 'https://www.anu.edu.au/study/apply'],
  ['cityu-hk', 'https://www.cityu.edu.hk'],
  ['northwestern-university', 'https://www.northwestern.edu'],
  ['nyu', 'https://www.nyu.edu'],
  ['university-of-cambridge', 'https://www.undergraduate.study.cam.ac.uk/apply/before/accepted-qualifications'],
  ['university-of-edinburgh', 'https://registryservices.ed.ac.uk/tuition-fees'],
  ['university-of-melbourne', 'https://www.unimelb.edu.au'],
  ['university-of-toronto', 'https://www.utoronto.ca'],
]);

async function main() {
  const files = (await readdir(dataDirectory)).filter((file) => file.endsWith('.json'));
  const universities = await Promise.all(files.map(async (file) => {
    return universityJsonSchema.parse(JSON.parse(await readFile(resolve(dataDirectory, file), 'utf8')));
  }));

  const changed = await prisma.$transaction(async (database) => {
    const existing = await database.university.findMany({
      select: {
        id: true, slug: true, sourceUrl: true, rankingName: true, rankingYear: true,
        lastVerifiedAt: true, fieldGroupsMeta: true, internationalOfficeUrl: true,
      },
    });
    const bySlug = new Map(existing.map((row) => [row.slug, row]));
    let updated = 0;
    for (const record of universities) {
      const row = bySlug.get(record.slug);
      if (!row) continue;
      const fields: Prisma.UniversityUpdateInput = {};
      if (
        record.rankingYear === 2027 &&
        (!row.rankingName || row.rankingName === record.rankingName) &&
        (row.rankingYear ?? 0) < record.rankingYear
      ) {
        fields.rankPosition = record.rankPosition;
        fields.rankingName = record.rankingName;
        fields.rankingYear = record.rankingYear;
        fields.rankingSourceUrl = record.rankingSourceUrl;
        fields.worldRankingNote = record.worldRankingNote;
      }

      if (sourceUpdates.get(row.slug) === row.sourceUrl) fields.sourceUrl = record.sourceUrl;

      if (
        (row.slug === 'mit' && row.internationalOfficeUrl === 'https://mitadmissions.org/apply/international/') ||
        (row.slug === 'johns-hopkins-university' && row.internationalOfficeUrl === 'https://apply.jhu.edu/apply/international-applicants/')
      ) {
        fields.internationalOfficeUrl = record.officialInfo?.internationalOfficeUrl;
      }

      if (row.slug === 'university-of-oxford') {
        const groups = JSON.parse(row.fieldGroupsMeta);
        if (groups.deadlines?.sourceUrl === 'https://www.ox.ac.uk/admissions/undergraduate/applying-to-oxford/dates-and-deadlines') {
          groups.deadlines.sourceUrl = record.fieldGroupsMeta?.deadlines?.sourceUrl;
          fields.fieldGroupsMeta = JSON.stringify(groups);
        }
      }

      if (new Date(record.lastVerifiedAt).getTime() === admissionsRefreshDate.getTime() && row.lastVerifiedAt < admissionsRefreshDate) {
        const groups = { ...JSON.parse(row.fieldGroupsMeta) };
        for (const [key, group] of Object.entries(record.fieldGroupsMeta ?? {})) {
          if (group.retrievedAt === '2026-12-09') groups[key] = group;
        }
        Object.assign(fields, {
          descriptionUz: record.descriptionUz,
          descriptionRu: record.descriptionRu,
          descriptionEn: record.descriptionEn,
          sourceUrl: record.sourceUrl,
          academicYear: record.academicYear,
          lastVerifiedAt: admissionsRefreshDate,
          officialInfoSourceUrl: record.officialInfo?.sourceUrl,
          officialInfoRetrievedAt: admissionsRefreshDate,
          internationalOfficeUrl: record.officialInfo?.internationalOfficeUrl ?? undefined,
          fieldGroupsMeta: JSON.stringify(groups),
        });
        if (record.requirement?.sourceUrl) {
          const requirement = {
            sourceUrl: record.requirement.sourceUrl,
            academicYear: record.requirement.academicYear,
            evidenceNote: record.requirement.evidenceNote,
            otherExams: record.requirement.otherExams,
            requiredDocuments: record.requirement.requiredDocuments?.length
              ? JSON.stringify(record.requirement.requiredDocuments)
              : undefined,
          };
          fields.requirement = { upsert: { create: requirement, update: requirement } };
        }
      }

      if (Object.keys(fields).length) {
        await database.university.update({ where: { id: row.id }, data: fields });
        updated++;
      }
    }
    return updated;
  }, { timeout: 30_000 });
  console.log(`Refreshed ${changed} existing university records.`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Catalog refresh failed.');
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
