import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { prisma } from './db';
import { factEvidence, publishedAcceptance } from './catalog-evidence';
import { estimateReadingMinutes } from './moderation';
import type {
  CompactUniversityIndexItem,
  UniversityMapMarker,
  UniversitySummary,
} from './types';

function safeParseJsonRecord(raw: string | null | undefined): Record<string, unknown> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function toIsoSafe(val: Date | string): string {
  return typeof val === 'string' ? val : val.toISOString();
}

export function serializeUniversity(u: {
  id: string;
  slug: string;
  nameUz: string;
  nameRu: string;
  nameEn: string;
  country: string;
  city: string;
  website: string;
  logoUrl: string | null;
  type: string;
  foundedYear: number | null;
  studentsCount: number | null;
  studentsCountYear?: number | null;
  internationalStudentShare?: number | null;
  accreditation?: string | null;
  admissionsEmail?: string | null;
  admissionsPhone?: string | null;
  internationalOfficeUrl?: string | null;
  visaInfoUrl?: string | null;
  housingUrl?: string | null;
  scholarshipPageUrl?: string | null;
  contactAddress?: string | null;
  officialInfoSourceUrl?: string | null;
  officialInfoRetrievedAt?: Date | string | null;
  descriptionUz: string;
  descriptionRu: string;
  descriptionEn: string;
  rankPosition: number | null;
  rankingName: string | null;
  rankingYear: number | null;
  rankingSourceUrl: string | null;
  tuitionMinUSD: number | null;
  tuitionMaxUSD: number | null;
  tuitionDomesticUZS: number | null;
  tuitionDomesticAcademicYear: string | null;
  tuitionInternationalUSD: number | null;
  tuitionInternationalAcademicYear: string | null;
  livingCostUSD: number | null;
  applicationFeeUSD: number | null;
  applicationFeeUSDAcademicYear: string | null;
  applicationFeeUZS: number | null;
  applicationFeeUZSAcademicYear: string | null;
  acceptanceRatePercent: number | null;
  worldRankingNote: string | null;
  languageOfInstruction: string;
  scholarshipsText: string | null;
  financialAidAvailable: boolean;
  academicYear: string | null;
  sourceUrl: string;
  lastVerifiedAt: Date | string;
  dataStatus: string;
  fieldGroupsMeta: string;
  requirement: {
    minIELTS: number | null;
    minTOEFL: number | null;
    minDuolingo: number | null;
    minSAT: number | null;
    minACT: number | null;
    minDTM: number | null;
    minGPA: number | null;
    minCEFR: string | null;
    otherExams: string | null;
    requiredDocuments: string;
    academicYear: string | null;
    sourceUrl: string | null;
    evidenceNote: string | null;
  } | null;
  scoreRules?: Array<{
    id: string;
    criterion: string;
    minValue: number | null;
    recommendedValue: number | null;
    weightingFormula: string | null;
    formulaCode: string | null;
    sourceUrl: string;
    academicYear: string | null;
    evidenceNote: string | null;
  }>;
  programs: Array<{
    id: string;
    slug?: string;
    name: string;
    majorCategory: string;
    department: string | null;
    degreeLevel: string;
    durationYears: number;
    languageOfInstruction: string | null;
    tuitionPerYearUSD: number | null;
    programTuitionNote: string | null;
    academicYear: string | null;
    curriculumHighlights?: string | null;
    careerOutcomes?: string | null;
    extraRequirements: string | null;
    programSpecificRequirements: string | null;
    intakes?: string | null;
    coopInternshipInfo?: string | null;
    programUrl: string | null;
    subjectRankNote: string | null;
    isStrongIn: boolean;
  }>;
  campusLife?: {
    id: string;
    housingAvailable: boolean | null;
    housingCostNote: string | null;
    housingAcademicYear: string | null;
    housingUrl: string | null;
    diningNote: string | null;
    clubsCount: number | null;
    sportsFacilities: string | null;
    cityClimateSummary: string | null;
    safetySupportServices: string | null;
    uzbekCommunityNote: string | null;
    uzbekCommunityUrl: string | null;
    monthlyLivingCostNote: string | null;
    monthlyLivingAcademicYear: string | null;
    sourceUrl: string | null;
    retrievedAt: Date | string | null;
  } | null;
  location?: {
    id: string;
    address: string | null;
    city: string;
    country: string;
    latitude: number | null;
    longitude: number | null;
    nearestAirport: string | null;
    gettingThereNotes: string | null;
    campusType: string | null;
    sourceUrl: string | null;
    retrievedAt: Date | string | null;
  } | null;
  media?: Array<{
    id: string;
    kind: string;
    storagePath: string | null;
    cardPath: string | null;
    thumbPath: string | null;
    embedUrl: string | null;
    altTextUz: string;
    altTextRu: string;
    altTextEn: string;
    caption: string | null;
    sourceUrl: string;
    licenseName: string;
    licenseUrl: string;
    authorCredit: string;
    retrievedAt: Date | string;
    approved: boolean;
    status: string;
  }>;
  essayPrompts?: Array<{
    id: string;
    title: string;
    promptText: string;
    wordLimit: number | null;
    academicYear: string | null;
    required: boolean;
    sourceUrl: string;
    retrievedAt: Date | string;
  }>;
  essaySamples?: Array<{
    id: string;
    title: string;
    sourceUrl: string;
    summaryUz: string;
    summaryRu: string;
    summaryEn: string;
    commentaryNote: string | null;
    retrievedAt: Date | string;
  }>;
  deadlines: Array<{
    id: string;
    roundName: string;
    intake: string | null;
    academicYear: string | null;
    opensAt: Date | string | null;
    closesAt: Date | string;
    decisionDate: Date | string | null;
    notes: string | null;
    sourceUrl: string | null;
  }>;
  admissionSteps: Array<{
    id: string;
    order: number;
    titleUz: string;
    titleRu: string;
    titleEn: string;
    descriptionUz: string;
    descriptionRu: string;
    descriptionEn: string;
  }>;
}): UniversitySummary {
  return {
    id: u.id,
    slug: u.slug,
    nameUz: u.nameUz,
    nameRu: u.nameRu,
    nameEn: u.nameEn,
    country: u.country,
    city: u.city,
    website: u.website,
    logoUrl: u.logoUrl,
    type: u.type,
    foundedYear: u.foundedYear,
    studentsCount: u.studentsCount,
    studentsCountYear: u.studentsCountYear ?? null,
    internationalStudentShare: u.internationalStudentShare ?? null,
    accreditation: u.accreditation ?? null,
    admissionsEmail: u.admissionsEmail ?? null,
    admissionsPhone: u.admissionsPhone ?? null,
    internationalOfficeUrl: u.internationalOfficeUrl ?? null,
    visaInfoUrl: u.visaInfoUrl ?? null,
    housingUrl: u.housingUrl ?? null,
    scholarshipPageUrl: u.scholarshipPageUrl ?? null,
    contactAddress: u.contactAddress ?? null,
    officialInfoSourceUrl: u.officialInfoSourceUrl ?? null,
    officialInfoRetrievedAt: u.officialInfoRetrievedAt
      ? toIsoSafe(u.officialInfoRetrievedAt)
      : null,
    descriptionUz: u.descriptionUz,
    descriptionRu: u.descriptionRu,
    descriptionEn: u.descriptionEn,
    rankPosition: u.rankPosition,
    rankingName: u.rankingName,
    rankingYear: u.rankingYear,
    rankingSourceUrl: u.rankingSourceUrl,
    tuitionMinUSD: u.tuitionMinUSD,
    tuitionMaxUSD: u.tuitionMaxUSD,
    tuitionDomesticUZS: u.tuitionDomesticUZS,
    tuitionDomesticAcademicYear: u.tuitionDomesticAcademicYear,
    tuitionInternationalUSD: u.tuitionInternationalUSD,
    tuitionInternationalAcademicYear: u.tuitionInternationalAcademicYear,
    livingCostUSD: u.livingCostUSD,
    applicationFeeUSD: u.applicationFeeUSD,
    applicationFeeUSDAcademicYear: u.applicationFeeUSDAcademicYear,
    applicationFeeUZS: u.applicationFeeUZS,
    applicationFeeUZSAcademicYear: u.applicationFeeUZSAcademicYear,
    acceptanceRatePercent: u.acceptanceRatePercent,
    worldRankingNote: u.worldRankingNote,
    languageOfInstruction: u.languageOfInstruction,
    scholarshipsText: u.scholarshipsText,
    financialAidAvailable: u.financialAidAvailable,
    academicYear: u.academicYear,
    sourceUrl: u.sourceUrl,
    lastVerifiedAt: toIsoSafe(u.lastVerifiedAt),
    dataStatus: u.dataStatus,
    fieldGroupsMeta: safeParseJsonRecord(u.fieldGroupsMeta),
    requirement: u.requirement,
    scoreRules: u.scoreRules ?? [],
    programs: u.programs.map((p) => ({
      ...p,
      slug: p.slug ?? p.id,
      curriculumHighlights: p.curriculumHighlights ?? null,
      careerOutcomes: p.careerOutcomes ?? null,
      intakes: p.intakes ?? null,
      coopInternshipInfo: p.coopInternshipInfo ?? null,
    })),
    campusLife: u.campusLife
      ? {
          ...u.campusLife,
          retrievedAt: u.campusLife.retrievedAt
            ? toIsoSafe(u.campusLife.retrievedAt)
            : null,
        }
      : null,
    location: u.location
      ? {
          ...u.location,
          retrievedAt: u.location.retrievedAt
            ? toIsoSafe(u.location.retrievedAt)
            : null,
        }
      : null,
    media: (u.media ?? [])
      .filter(
        (m) =>
          m.approved &&
          m.status === 'APPROVED' &&
          Boolean(m.licenseName && m.licenseUrl && m.authorCredit)
      )
      .map((m) => ({
        ...m,
        retrievedAt: toIsoSafe(m.retrievedAt),
      })),
    essayPrompts: (u.essayPrompts ?? []).map((ep) => ({
      ...ep,
      retrievedAt: toIsoSafe(ep.retrievedAt),
    })),
    essaySamples: (u.essaySamples ?? []).map((es) => ({
      ...es,
      retrievedAt: toIsoSafe(es.retrievedAt),
    })),
    deadlines: u.deadlines.map((d) => ({
      id: d.id,
      roundName: d.roundName,
      intake: d.intake,
      academicYear: d.academicYear,
      opensAt: d.opensAt ? toIsoSafe(d.opensAt) : null,
      closesAt: toIsoSafe(d.closesAt),
      decisionDate: d.decisionDate ? toIsoSafe(d.decisionDate) : null,
      notes: d.notes,
      sourceUrl: d.sourceUrl,
    })),
    admissionSteps: [...u.admissionSteps].sort((a, b) => a.order - b.order),
  };
}

export interface UniversityFilterParams {
  search?: string;
  country?: string;
  city?: string;
  type?: string;
  major?: string;
  maxTuition?: number;
  maxAppFee?: number;
  myIelts?: number;
  scholarship?: boolean;
  language?: string;
  dataStatus?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

const getCachedAllFull = unstable_cache(
  async (): Promise<UniversitySummary[]> => {
    const rows = await prisma.university.findMany({
      orderBy: [{ rankPosition: { sort: 'asc', nulls: 'last' } }, { nameUz: 'asc' }],
      include: {
        requirement: true,
        scoreRules: true,
        programs: true,
        deadlines: { orderBy: { closesAt: 'asc' } },
        admissionSteps: { orderBy: { order: 'asc' } },
      },
    });
    return rows.map(serializeUniversity);
  },
  ['universities-all-full-v2'],
  { tags: ['universities'], revalidate: 3600 }
);

export const getCompactUniversityIndex = unstable_cache(
  async (): Promise<CompactUniversityIndexItem[]> => {
    const rows = await prisma.university.findMany({
      orderBy: [{ rankPosition: { sort: 'asc', nulls: 'last' } }, { nameUz: 'asc' }],
      select: {
        id: true,
        slug: true,
        nameUz: true,
        nameRu: true,
        nameEn: true,
        country: true,
        city: true,
        website: true,
        logoUrl: true,
        type: true,
        rankPosition: true,
        rankingName: true,
        rankingYear: true,
        rankingSourceUrl: true,
        tuitionMinUSD: true,
        tuitionMaxUSD: true,
        tuitionDomesticUZS: true,
        tuitionDomesticAcademicYear: true,
        tuitionInternationalUSD: true,
        tuitionInternationalAcademicYear: true,
        applicationFeeUSD: true,
        applicationFeeUSDAcademicYear: true,
        applicationFeeUZS: true,
        applicationFeeUZSAcademicYear: true,
        acceptanceRatePercent: true,
        languageOfInstruction: true,
        financialAidAvailable: true,
        sourceUrl: true,
        lastVerifiedAt: true,
        dataStatus: true,
        fieldGroupsMeta: true,
        studentsCount: true,
        _count: { select: { scholarships: true } },
        media: {
          where: {
            approved: true, status: 'APPROVED', kind: 'PHOTO',
            OR: [{ thumbPath: { startsWith: '/media/' } }, { assetKey: { not: null } }],
            licenseName: { not: '' }, licenseUrl: { startsWith: 'https://' }, authorCredit: { not: '' },
          },
          orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }, { id: 'asc' }],
          take: 1,
          select: { thumbPath: true, sourceUrl: true, authorCredit: true, licenseName: true, licenseUrl: true,
            title: true, assetKey: true, width: true, height: true, blurDataURL: true },
        },
        requirement: {
          select: {
            minIELTS: true,
            minTOEFL: true,
            minDuolingo: true,
            minSAT: true,
            minACT: true,
            minDTM: true,
            minGPA: true,
            minCEFR: true,
          },
        },
        programs: {
          select: {
            name: true,
            majorCategory: true,
            isStrongIn: true,
            subjectRankNote: true,
          },
        },
        deadlines: {
          where: { closesAt: { gte: new Date() }, sourceUrl: { startsWith: 'https://' } },
          orderBy: { closesAt: 'asc' },
          take: 1,
          select: { roundName: true, closesAt: true },
        },
        scoreRules: {
          select: {
            id: true,
            criterion: true,
            minValue: true,
            recommendedValue: true,
            weightingFormula: true,
            formulaCode: true,
            sourceUrl: true,
            academicYear: true,
            evidenceNote: true,
          },
        },
      },
    });

    const nowMs = Date.now();
    return rows.map((u) => {
      const upcoming = u.deadlines.find((d) => d.closesAt.getTime() >= nowMs) ?? null;
      const groups = safeParseJsonRecord(u.fieldGroupsMeta);
      const facts = Object.fromEntries(Object.keys(groups).flatMap((key) => {
        const evidence = factEvidence(groups, key);
        return evidence ? [[key, evidence]] : [];
      }));
      const acceptanceRate = publishedAcceptance(u.acceptanceRatePercent, groups, u.website);
      const photo = u.media[0];
      const majorCategories = Array.from(
        new Set(u.programs.map((p) => p.majorCategory).filter(Boolean))
      );

      return {
        id: u.id,
        slug: u.slug,
        nameUz: u.nameUz,
        nameRu: u.nameRu,
        nameEn: u.nameEn,
        country: u.country,
        city: u.city,
        website: u.website,
        logoUrl: u.logoUrl,
        type: u.type,
        rankPosition: u.rankPosition,
        rankingName: u.rankingName,
        rankingYear: u.rankingYear,
        rankingSourceUrl: u.rankingSourceUrl,
        tuitionMinUSD: u.tuitionMinUSD,
        tuitionMaxUSD: u.tuitionMaxUSD,
        tuitionDomesticUZS: u.tuitionDomesticUZS,
        tuitionDomesticAcademicYear: u.tuitionDomesticAcademicYear,
        tuitionInternationalUSD: u.tuitionInternationalUSD,
        tuitionInternationalAcademicYear: u.tuitionInternationalAcademicYear,
        applicationFeeUSD: u.applicationFeeUSD,
        applicationFeeUSDAcademicYear: u.applicationFeeUSDAcademicYear,
        applicationFeeUZS: u.applicationFeeUZS,
        applicationFeeUZSAcademicYear: u.applicationFeeUZSAcademicYear,
        acceptanceRatePercent: acceptanceRate?.percent ?? null,
        acceptanceRate,
        studentsCount: u.studentsCount,
        scholarshipsCount: u._count.scholarships,
        facts,
        thumbnail: photo?.thumbPath ? {
          path: photo.thumbPath, credit: photo.authorCredit, licenseName: photo.licenseName,
          licenseUrl: photo.licenseUrl, sourceUrl: photo.sourceUrl,
          ...(photo.title ? { title: photo.title } : {}),
          ...(photo.assetKey ? { assetKey: photo.assetKey, width: photo.width, height: photo.height, blurDataURL: photo.blurDataURL } : {}),
        } : null,
        languageOfInstruction: u.languageOfInstruction,
        financialAidAvailable: u.financialAidAvailable,
        sourceUrl: u.sourceUrl,
        lastVerifiedAt: u.lastVerifiedAt.toISOString(),
        dataStatus: u.dataStatus,
        minIELTS: u.requirement?.minIELTS ?? null,
        minTOEFL: u.requirement?.minTOEFL ?? null,
        minDuolingo: u.requirement?.minDuolingo ?? null,
        minSAT: u.requirement?.minSAT ?? null,
        minACT: u.requirement?.minACT ?? null,
        minDTM: u.requirement?.minDTM ?? null,
        minGPA: u.requirement?.minGPA ?? null,
        minCEFR: u.requirement?.minCEFR ?? null,
        majorCategories,
        programs: u.programs,
        nextDeadlineAt: upcoming ? upcoming.closesAt.toISOString() : null,
        nextDeadlineRound: upcoming ? upcoming.roundName : null,
        scoreRules: u.scoreRules,
      };
    });
  },
  ['universities-compact-index-v3'],
  { tags: ['universities'], revalidate: 3600 }
);

export async function queryUniversities(params: UniversityFilterParams = {}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 24));
  const allRows = await getCachedAllFull();

  const countries = Array.from(new Set(allRows.map((u) => u.country))).sort();
  const cities = Array.from(new Set(allRows.map((u) => u.city))).sort();
  const languages = Array.from(
    new Set(
      allRows.flatMap((u) =>
        u.languageOfInstruction.split(',').map((l) => l.trim()).filter(Boolean)
      )
    )
  ).sort();

  const searchQ = params.search?.trim().toLowerCase();
  const majorQ = params.major?.trim().toLowerCase();

  const filtered = allRows.filter((u) => {
    if (searchQ) {
      const hay = `${u.nameUz} ${u.nameRu} ${u.nameEn} ${u.country} ${u.city} ${u.programs
        .map((p) => `${p.name} ${p.majorCategory}`)
        .join(' ')}`.toLowerCase();
      if (!hay.includes(searchQ)) return false;
    }
    if (params.country && u.country !== params.country) return false;
    if (params.city && u.city !== params.city) return false;
    if (params.type && u.type !== params.type) return false;
    if (params.dataStatus && u.dataStatus !== params.dataStatus) return false;
    if (params.scholarship && !u.financialAidAvailable) return false;
    if (
      params.language &&
      !u.languageOfInstruction.toLowerCase().includes(params.language.toLowerCase())
    ) {
      return false;
    }
    if (majorQ) {
      const hasMajor = u.programs.some(
        (p) =>
          p.name.toLowerCase().includes(majorQ) ||
          p.majorCategory.toLowerCase().includes(majorQ)
      );
      if (!hasMajor) return false;
    }
    if (
      typeof params.maxTuition === 'number' &&
      !Number.isNaN(params.maxTuition) &&
      u.tuitionMinUSD !== null &&
      u.tuitionMinUSD > params.maxTuition
    ) {
      return false;
    }
    if (
      typeof params.maxAppFee === 'number' &&
      !Number.isNaN(params.maxAppFee) &&
      u.applicationFeeUSD !== null &&
      u.applicationFeeUSD > params.maxAppFee
    ) {
      return false;
    }
    if (
      typeof params.myIelts === 'number' &&
      !Number.isNaN(params.myIelts) &&
      u.requirement?.minIELTS !== null &&
      u.requirement?.minIELTS !== undefined &&
      u.requirement.minIELTS > params.myIelts
    ) {
      return false;
    }
    return true;
  });

  const sortKey = params.sort || 'rank';
  filtered.sort((a, b) => {
    if (sortKey === 'rank') {
      return (a.rankPosition ?? 9999) - (b.rankPosition ?? 9999) || a.nameEn.localeCompare(b.nameEn);
    }
    if (sortKey === 'tuition') {
      return (a.tuitionMinUSD ?? Number.MAX_SAFE_INTEGER) - (b.tuitionMinUSD ?? Number.MAX_SAFE_INTEGER);
    }
    if (sortKey === 'fee') {
      return (a.applicationFeeUSD ?? 0) - (b.applicationFeeUSD ?? 0);
    }
    if (sortKey === 'acceptance') {
      return (b.acceptanceRatePercent ?? -1) - (a.acceptanceRatePercent ?? -1);
    }
    return a.nameUz.localeCompare(b.nameUz);
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return {
    items,
    total,
    page: safePage,
    totalPages,
    facets: {
      countries,
      cities,
      languages,
    },
  };
}

export const getUniversityBySlug = cache(async (slug: string): Promise<UniversitySummary | null> => {
  return unstable_cache(
    async (): Promise<UniversitySummary | null> => {
      const row = await prisma.university.findUnique({
        where: { slug },
        include: {
          requirement: true,
          scoreRules: true,
          programs: true,
          deadlines: { orderBy: { closesAt: 'asc' } },
          admissionSteps: { orderBy: { order: 'asc' } },
          campusLife: true,
          location: true,
          media: {
            where: { approved: true, status: 'APPROVED' },
            orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'asc' }],
          },
          essayPrompts: { orderBy: { createdAt: 'asc' } },
          essaySamples: { orderBy: { createdAt: 'asc' } },
        },
      });
      return row ? serializeUniversity(row) : null;
    },
    [`university-by-slug-v3-${slug}`],
    { tags: ['universities', `university-${slug}`], revalidate: 3600 }
  )();
});

export async function getUniversityProgramBySlug(uniSlug: string, programSlug: string) {
  const uni = await getUniversityBySlug(uniSlug);
  if (!uni) return null;
  const program = uni.programs.find((p) => p.slug === programSlug || p.id === programSlug);
  if (!program) return null;
  return { university: uni, program };
}

export const getMapMarkers = unstable_cache(
  async (): Promise<UniversityMapMarker[]> => {
    const rows = await prisma.university.findMany({
      where: {
        location: {
          latitude: { not: null },
          longitude: { not: null },
        },
      },
      orderBy: [{ rankPosition: { sort: 'asc', nulls: 'last' } }, { nameUz: 'asc' }],
      select: {
        id: true,
        slug: true,
        nameUz: true,
        nameRu: true,
        nameEn: true,
        country: true,
        city: true,
        rankPosition: true,
        dataStatus: true,
        location: {
          select: {
            latitude: true,
            longitude: true,
            campusType: true,
          },
        },
        programs: {
          select: { majorCategory: true },
        },
        media: {
          where: { approved: true, status: 'APPROVED', kind: 'PHOTO' },
          take: 1,
          select: { thumbPath: true },
        },
      },
    });

    return rows
      .filter((r) => r.location?.latitude != null && r.location?.longitude != null)
      .map((r) => ({
        id: r.id,
        slug: r.slug,
        nameUz: r.nameUz,
        nameRu: r.nameRu,
        nameEn: r.nameEn,
        country: r.country,
        city: r.city,
        rankPosition: r.rankPosition,
        dataStatus: r.dataStatus,
        latitude: r.location!.latitude!,
        longitude: r.location!.longitude!,
        campusType: r.location!.campusType,
        majorCategories: Array.from(new Set(r.programs.map((p) => p.majorCategory))),
        thumbPath: r.media[0]?.thumbPath ?? null,
      }));
  },
  ['universities-map-markers-v2'],
  { tags: ['universities'], revalidate: 3600 }
);

export async function getApprovedReviewsForUniversity(
  universityId: string,
  cursor?: string | null,
  limit = 10
) {
  const isProd = process.env.NODE_ENV === 'production';
  const where = {
    universityId,
    status: 'APPROVED',
    deletedAt: null,
    ...(isProd ? { isDemoSample: false } : {}),
  };

  const [allRatings, items] = await Promise.all([
    prisma.review.findMany({
      where,
      select: {
        overallRating: true,
        teachingRating: true,
        campusLifeRating: true,
        intlSupportRating: true,
        valueRating: true,
        admissionsClarityRating: true,
      },
    }),
    prisma.review.findMany({
      where,
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      include: {
        user: { select: { name: true } },
      },
    }),
  ]);

  const hasMore = items.length > limit;
  const pageItems = items.slice(0, limit).map((r) => ({
    id: r.id,
    teachingRating: r.teachingRating,
    campusLifeRating: r.campusLifeRating,
    intlSupportRating: r.intlSupportRating,
    valueRating: r.valueRating,
    admissionsClarityRating: r.admissionsClarityRating,
    overallRating: r.overallRating,
    text: r.text,
    relationship: r.relationship,
    intakeYear: r.intakeYear,
    verified: r.verified,
    helpfulCount: r.helpfulCount,
    isDemoSample: r.isDemoSample,
    authorName: r.user.name,
    createdAt: r.createdAt.toISOString(),
  }));

  const count = allRatings.length;
  const distribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  for (const r of allRatings) {
    const bucket = Math.min(5, Math.max(1, Math.round(r.overallRating)));
    distribution[bucket] = (distribution[bucket] ?? 0) + 1;
  }

  const avg = (arr: number[]) =>
    arr.length > 0 ? Math.round((arr.reduce((s, n) => s + n, 0) / arr.length) * 10) / 10 : null;

  const showAverages = count >= 5;
  return {
    count,
    showAverages,
    averages: showAverages
      ? {
          overall: avg(allRatings.map((r) => r.overallRating)),
          teaching: avg(allRatings.map((r) => r.teachingRating)),
          campusLife: avg(allRatings.map((r) => r.campusLifeRating)),
          intlSupport: avg(allRatings.map((r) => r.intlSupportRating)),
          value: avg(allRatings.map((r) => r.valueRating)),
          admissionsClarity: avg(allRatings.map((r) => r.admissionsClarityRating)),
        }
      : null,
    distribution,
    items: pageItems,
    nextCursor: hasMore ? pageItems[pageItems.length - 1]?.id ?? null : null,
  };
}

export async function getApprovedEssaysForUniversity(
  universityId: string,
  opts: {
    program?: string | null;
    year?: number | null;
    result?: string | null;
    cursor?: string | null;
    limit?: number;
  } = {}
) {
  const isProd = process.env.NODE_ENV === 'production';
  const limit = Math.min(20, Math.max(1, opts.limit ?? 8));
  const where = {
    universityId,
    status: 'APPROVED',
    withdrawnAt: null,
    ...(isProd ? { isDemoSample: false } : {}),
    ...(opts.program ? { programName: { contains: opts.program } } : {}),
    ...(opts.year ? { intakeYear: opts.year } : {}),
    ...(opts.result ? { admissionResult: opts.result } : {}),
  };

  const rows = await prisma.essaySubmission.findMany({
    where,
    take: limit + 1,
    ...(opts.cursor ? { cursor: { id: opts.cursor }, skip: 1 } : {}),
    orderBy: [{ helpfulCount: 'desc' }, { createdAt: 'desc' }],
  });

  const hasMore = rows.length > limit;
  const items = rows.slice(0, limit).map((e) => ({
    id: e.id,
    programName: e.programName,
    intakeYear: e.intakeYear,
    promptText: e.promptText,
    essayText: e.essayText,
    admissionResult: e.admissionResult,
    anonymous: e.anonymous,
    authorDisplayName: e.anonymous ? null : e.authorDisplayName,
    verified: e.verified,
    helpfulCount: e.helpfulCount,
    readingMinutes: estimateReadingMinutes(e.essayText),
    isDemoSample: e.isDemoSample,
    createdAt: e.createdAt.toISOString(),
  }));

  return {
    items,
    nextCursor: hasMore ? items[items.length - 1]?.id ?? null : null,
  };
}

export async function getAllUniversities(): Promise<UniversitySummary[]> {
  return getCachedAllFull();
}
