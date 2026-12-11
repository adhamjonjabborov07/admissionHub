import { PrismaClient } from '@prisma/client';
import { publishedAcceptance } from '../lib/catalog-evidence';

const prisma = new PrismaClient();

async function main() {
  const universities = await prisma.university.findMany({
    orderBy: [{ rankPosition: 'asc' }, { slug: 'asc' }],
    include: {
      requirement: true,
      programs: true,
      deadlines: true,
      admissionSteps: true,
      scoreRules: true,
      campusLife: true,
      _count: { select: { scholarships: true } },
      location: true,
      media: { where: { approved: true, status: 'APPROVED', kind: 'PHOTO',
        OR: [{ thumbPath: { startsWith: '/media/' } }, { assetKey: { not: null } }],
        licenseName: { not: '' }, licenseUrl: { startsWith: 'https://' }, authorCredit: { not: '' } } },
      reviews: { where: { status: 'APPROVED', deletedAt: null, isDemoSample: false } },
      essayPrompts: true,
      essaySamples: true,
      essaySubmissions: {
        where: { status: 'APPROVED', withdrawnAt: null, isDemoSample: false },
      },
    },
  });

  let fullyVerified = 0;
  let partlyVerified = 0;
  let unverified = 0;
  let totalApprovedPhotos = 0;

  const fieldGapCounts: Record<string, number> = {};
  const tabFilledCounts: Record<string, number> = {
    umumiy: 0,
    yonalishlar: 0,
    qabul: 0,
    narxGrantlar: 0,
    hayotKampus: 0,
    joylashuv: 0,
    fotogalereya: 0,
    sharhlar: 0,
    essaylar: 0,
  };

  console.log('=== UniPath Data Honesty & 9-Tab Completeness Report ===');
  console.log(`Total universities: ${universities.length}`);

  for (const u of universities) {
    const req = u.requirement;
    const docs = (() => {
      try {
        const parsed = JSON.parse(req?.requiredDocuments ?? '[]');
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    })();

    const fieldMap: Record<string, unknown> = {
      rankPosition: u.rankPosition,
      tuitionDomesticUZS: u.tuitionDomesticUZS,
      tuitionDomesticAcademicYear: u.tuitionDomesticAcademicYear,
      tuitionInternationalUSD: u.tuitionInternationalUSD,
      tuitionInternationalAcademicYear: u.tuitionInternationalAcademicYear,
      tuitionMinUSD: u.tuitionMinUSD,
      applicationFeeUZS: u.applicationFeeUZS,
      applicationFeeUZSAcademicYear: u.applicationFeeUZSAcademicYear,
      applicationFeeUSD: u.applicationFeeUSD,
      applicationFeeUSDAcademicYear: u.applicationFeeUSDAcademicYear,
      acceptanceRatePercent: publishedAcceptance(u.acceptanceRatePercent, JSON.parse(u.fieldGroupsMeta || '{}'), u.website)?.percent ?? null,
      structuredScholarships: u._count.scholarships || null,
      minIELTS: req?.minIELTS ?? null,
      minTOEFL: req?.minTOEFL ?? null,
      minDuolingo: req?.minDuolingo ?? null,
      minSAT: req?.minSAT ?? null,
      minACT: req?.minACT ?? null,
      minDTM: req?.minDTM ?? null,
      minGPA: req?.minGPA ?? null,
      scholarshipsText: u.scholarshipsText,
      programs: u.programs.length > 0 ? u.programs.length : null,
      deadlines: u.deadlines.length > 0 ? u.deadlines.length : null,
      admissionSteps: u.admissionSteps.length > 0 ? u.admissionSteps.length : null,
      requiredDocuments: docs.length > 0 ? docs.length : null,
      scoreRules: u.scoreRules.length > 0 ? u.scoreRules.length : null,
      officialContact: u.admissionsEmail || u.internationalOfficeUrl || u.contactAddress || null,
      campusLife: u.campusLife ? 1 : null,
      locationCoords:
        u.location?.latitude != null && u.location?.longitude != null ? 1 : null,
      licensedPhotos: u.media.length > 0 ? u.media.length : null,
      essayInfo:
        u.essayPrompts.length + u.essaySamples.length + u.essaySubmissions.length > 0
          ? 1
          : null,
    };

    const verifiedFields: string[] = [];
    const unverifiedFields: string[] = [];
    const nullFields: string[] = [];

    for (const [key, val] of Object.entries(fieldMap)) {
      if (val === null || val === undefined || val === '') {
        nullFields.push(key);
        fieldGapCounts[key] = (fieldGapCounts[key] ?? 0) + 1;
      } else if (u.dataStatus === 'VERIFIED') {
        verifiedFields.push(key);
      } else {
        unverifiedFields.push(key);
      }
    }

    const tabs = {
      umumiy: Boolean(u.descriptionEn && (u.foundedYear || u.admissionsEmail || u.internationalOfficeUrl)),
      yonalishlar: u.programs.length > 0,
      qabul: Boolean(u.admissionSteps.length > 0 || u.deadlines.length > 0 || docs.length > 0),
      narxGrantlar: Boolean(u.tuitionInternationalUSD !== null || u.tuitionDomesticUZS !== null || u.scholarshipsText),
      hayotKampus: Boolean(u.campusLife && (u.campusLife.housingAvailable !== null || u.campusLife.safetySupportServices || u.campusLife.cityClimateSummary)),
      joylashuv: Boolean(u.location?.latitude != null && u.location?.longitude != null),
      fotogalereya: u.media.length > 0,
      sharhlar: u.reviews.length >= 5,
      essaylar: u.essayPrompts.length + u.essaySamples.length + u.essaySubmissions.length > 0,
    };

    for (const [k, filled] of Object.entries(tabs)) {
      if (filled) tabFilledCounts[k] = (tabFilledCounts[k] ?? 0) + 1;
    }

    totalApprovedPhotos += u.media.filter((m) => m.kind === 'PHOTO').length;

    if (u.dataStatus !== 'VERIFIED') {
      unverified++;
    } else if (nullFields.length <= 4) {
      fullyVerified++;
    } else {
      partlyVerified++;
    }

    const rankTag = u.rankPosition ? `QS #${u.rankPosition}` : 'Unranked';
    const tabScore = Object.values(tabs).filter(Boolean).length;
    console.log(`\n[${u.dataStatus}] ${u.nameEn} (${u.slug}) — ${u.country} — ${rankTag} | Tabs: ${tabScore}/9 | Photos: ${u.media.length}`);
    console.log(`  sourceUrl: ${u.sourceUrl} | lastVerifiedAt: ${u.lastVerifiedAt.toISOString().slice(0, 10)}`);
    console.log(`  VERIFIED (${verifiedFields.length}): ${verifiedFields.join(', ') || 'none'}`);
    if (unverifiedFields.length > 0) {
      console.log(`  UNVERIFIED (${unverifiedFields.length}): ${unverifiedFields.join(', ')}`);
    }
    console.log(`  NULL (${nullFields.length}): ${nullFields.join(', ') || 'none'}`);
  }

  console.log('\n=== 9-Tab Coverage Summary ===');
  for (const [tab, count] of Object.entries(tabFilledCounts)) {
    console.log(`  - ${tab}: ${count}/${universities.length}`);
  }
  console.log(`Total approved licensed photos: ${totalApprovedPhotos}`);
  for (const field of ['structuredScholarships', 'acceptanceRatePercent', 'licensedPhotos']) {
    const missing = fieldGapCounts[field] ?? 0;
    console.log(`  - ${field}: ${universities.length - missing} filled, ${missing} missing`);
  }
  console.log('\n=== Summary ===');
  console.log(`Fully Verified (<=4 nulls): ${fullyVerified}`);
  console.log(`Partly Verified: ${partlyVerified}`);
  console.log(`Unverified: ${unverified}`);
  console.log('Most common NULL fields:');
  Object.entries(fieldGapCounts)
    .sort((a, b) => b[1] - a[1])
    .forEach(([field, count]) => {
      console.log(`  - ${field}: ${count}/${universities.length}`);
    });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
