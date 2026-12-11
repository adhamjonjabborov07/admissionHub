import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import { isCampusMediaEvidence, type CampusMediaEvidence } from '../lib/campus-media-evidence';
import { campusKeyPattern, readCampusVariant } from '../lib/campus-media-files';
import { campusMediaPaths } from '../lib/campus-media-paths';

type Candidate = CampusMediaEvidence & {
  assetKey: string; retrievedAt: string; altTextEn: string; altTextUz: string; altTextRu: string;
  caption: string; width: number; height: number; blurDataURL: string;
};
const prisma = new PrismaClient();

export async function importCampusMedia() {
  const directory = path.resolve('data', 'campus-media');
  const files = await readdir(directory).catch((error) => {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  });
  const universities = await prisma.university.findMany({ select: { slug: true, id: true } });
  const ids = new Map(universities.map((university) => [university.slug, university.id]));
  const reviewed: Record<string, string> = JSON.parse(await readFile(path.resolve('data', 'campus-media-reviewed.json'), 'utf8'));
  let inserted = 0;
  let published = 0;
  for (const file of files.filter((name) => name.endsWith('.json'))) {
    const slug = file.slice(0, -5);
    const universityId = ids.get(slug);
    if (!universityId) continue;
    const candidates: Candidate[] = JSON.parse(await readFile(path.join(directory, file), 'utf8'));
    for (const candidate of candidates) {
      const { assetKey, retrievedAt, altTextEn, altTextUz, altTextRu, caption, title, width, height, blurDataURL,
        sourceUrl, authorCredit, licenseName, licenseUrl, permissionNote, attributionRequired } = candidate;
      if (!assetKey.startsWith(slug + '/') || !campusKeyPattern.test(assetKey) || !isCampusMediaEvidence(candidate) ||
          !await readCampusVariant(assetKey, '480.webp')) continue;
      const row = await prisma.universityMedia.upsert({
        where: { assetKey }, update: {},
        create: {
          universityId, assetKey, ...campusMediaPaths(assetKey), retrievedAt: new Date(retrievedAt),
          altTextEn, altTextUz, altTextRu, caption, title, width, height, blurDataURL,
          sourceUrl, authorCredit, licenseName, licenseUrl, permissionNote, attributionRequired, status: 'PENDING',
        }, select: { id: true, status: true },
      });
      if (row.status !== 'PENDING') continue;
      if (!Object.prototype.hasOwnProperty.call(reviewed, assetKey)) { inserted++; continue; }
      await prisma.$transaction(async (tx) => {
        const result = await tx.universityMedia.updateMany({
          where: { id: row.id, status: 'PENDING' },
          data: { status: 'APPROVED', approved: true, moderatedBy: 'catalog photo review', moderatedAt: new Date() },
        });
        if (result.count) {
          await tx.moderationLog.create({ data: {
            entityType: 'MEDIA', entityId: row.id, action: 'APPROVE',
            reason: reviewed[assetKey], moderatedBy: 'catalog photo review',
          } });
          published++;
        }
      });
    }
  }
  console.log(`${inserted} collected photos are pending review.`);
  console.log(`${published} individually reviewed photos published.`);
}

export function syncCollectedMedia() {
  return importCampusMedia().finally(() => prisma.$disconnect());
}

if (require.main === module) syncCollectedMedia()
  .catch((error) => { console.error(error); process.exitCode = 1; });
