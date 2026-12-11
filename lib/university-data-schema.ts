import { z } from 'zod';

const AGGREGATOR_DOMAINS = [
  'wikipedia.org',
  'unirank.org',
  'scribd.com',
  'mentalaba.uz',
  'topuniversities.com',
  'timeshighereducation.com',
  'usnews.com',
  'niche.com',
  'mastersportal.com',
  'bachelorsportal.com',
  'edurank.org',
  '4icu.org',
];

const SAFE_MEDIA_LICENSE_RE = /^(CC0|CC BY|CC BY-SA|PUBLIC DOMAIN|OFFICIAL PRESS KIT)/i;

export function isOfficialAdmissionUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) return false;
    const host = parsed.hostname.toLowerCase();
    return !AGGREGATOR_DOMAINS.some((agg) => host === agg || host.endsWith(`.${agg}`));
  } catch {
    return false;
  }
}

export { MAJOR_CATEGORIES } from './major-categories';

export const fieldGroupStatusSchema = z.enum(['VERIFIED', 'UNVERIFIED', 'NULL']);

export const fieldGroupMetaSchema = z
  .object({
    status: fieldGroupStatusSchema,
    sourceUrl: z.string().url().nullable().optional(),
    retrievedAt: z.string().min(8).nullable().optional(),
    academicYear: z.string().max(30).nullable().optional(),
    evidenceNote: z.string().max(400).nullable().optional(),
  })
  .refine(
    (g) =>
      g.status !== 'VERIFIED' ||
      (typeof g.sourceUrl === 'string' && isOfficialAdmissionUrl(g.sourceUrl)),
    {
      message: 'VERIFIED field group must have a non-aggregator official sourceUrl',
      path: ['sourceUrl'],
    }
  );

export const programJsonSchema = z
  .object({
    slug: z.string().trim().min(1).max(100).nullable().optional(),
    name: z.string().trim().min(2).max(200),
    majorCategory: z.string().trim().min(2).max(80).default('General'),
    department: z.string().trim().max(160).nullable().optional(),
    degreeLevel: z.literal('BACHELOR').default('BACHELOR'),
    durationYears: z.number().int().min(1).max(8).default(4),
    languageOfInstruction: z.string().trim().max(120).nullable().optional(),
    tuitionPerYearUSD: z.number().min(0).max(200000).nullable().optional(),
    programTuitionNote: z.string().trim().max(300).nullable().optional(),
    academicYear: z.string().trim().max(30).nullable().optional(),
    curriculumHighlights: z.string().trim().max(800).nullable().optional(),
    careerOutcomes: z.string().trim().max(800).nullable().optional(),
    programSpecificRequirements: z.string().trim().max(500).nullable().optional(),
    intakes: z.string().trim().max(120).nullable().optional(),
    coopInternshipInfo: z.string().trim().max(500).nullable().optional(),
    programUrl: z.string().url().nullable().optional(),
    subjectRankNote: z.string().trim().max(300).nullable().optional(),
    isStrongIn: z.boolean().default(false),
  })
  .refine((p) => !p.isStrongIn || Boolean(p.subjectRankNote && p.subjectRankNote.trim().length > 0), {
    message: 'isStrongIn=true requires a cited subjectRankNote',
    path: ['subjectRankNote'],
  });

export const scoreRuleJsonSchema = z.object({
  criterion: z.enum(['IELTS', 'TOEFL', 'DUOLINGO', 'SAT', 'ACT', 'GPA', 'DTM', 'OTHER']),
  minValue: z.number().nullable().optional(),
  recommendedValue: z.number().nullable().optional(),
  weightingFormula: z.string().max(500).nullable().optional(),
  formulaCode: z.string().max(80).nullable().optional(),
  sourceUrl: z
    .string()
    .url()
    .refine(isOfficialAdmissionUrl, 'ScoreRule sourceUrl must be an official university URL'),
  academicYear: z.string().max(30).nullable().optional(),
  evidenceNote: z.string().max(400).nullable().optional(),
});

export const deadlineJsonSchema = z.object({
  roundName: z.string().trim().min(1).max(120),
  intake: z.string().trim().max(80).nullable().optional(),
  academicYear: z.string().trim().max(30).nullable().optional(),
  opensAt: z.string().nullable().optional(),
  closesAt: z.string().min(8),
  decisionDate: z.string().nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
  sourceUrl: z.string().url().nullable().optional(),
});

export const admissionStepJsonSchema = z.object({
  order: z.number().int().min(1).max(30),
  titleUz: z.string().trim().min(2).max(200),
  titleRu: z.string().trim().min(2).max(200),
  titleEn: z.string().trim().min(2).max(200),
  descriptionUz: z.string().trim().min(2).max(1200),
  descriptionRu: z.string().trim().min(2).max(1200),
  descriptionEn: z.string().trim().min(2).max(1200),
});

export const officialInfoJsonSchema = z.object({
  studentsCountYear: z.number().int().min(1900).max(2030).nullable().optional(),
  internationalStudentShare: z.number().min(0).max(100).nullable().optional(),
  accreditation: z.string().max(400).nullable().optional(),
  admissionsEmail: z.string().max(160).nullable().optional(),
  admissionsPhone: z.string().max(100).nullable().optional(),
  internationalOfficeUrl: z.string().url().nullable().optional(),
  visaInfoUrl: z.string().url().nullable().optional(),
  housingUrl: z.string().url().nullable().optional(),
  scholarshipPageUrl: z.string().url().nullable().optional(),
  contactAddress: z.string().max(400).nullable().optional(),
  sourceUrl: z.string().url().nullable().optional(),
  retrievedAt: z.string().min(8).nullable().optional(),
});

export const campusLifeJsonSchema = z.object({
  housingAvailable: z.boolean().nullable().optional(),
  housingCostNote: z.string().max(400).nullable().optional(),
  housingAcademicYear: z.string().max(30).nullable().optional(),
  housingUrl: z.string().url().nullable().optional(),
  diningNote: z.string().max(400).nullable().optional(),
  clubsCount: z.number().int().min(0).max(5000).nullable().optional(),
  sportsFacilities: z.string().max(500).nullable().optional(),
  cityClimateSummary: z.string().max(500).nullable().optional(),
  safetySupportServices: z.string().max(600).nullable().optional(),
  uzbekCommunityNote: z.string().max(400).nullable().optional(),
  uzbekCommunityUrl: z.string().url().nullable().optional(),
  monthlyLivingCostNote: z.string().max(400).nullable().optional(),
  monthlyLivingAcademicYear: z.string().max(30).nullable().optional(),
  sourceUrl: z.string().url().nullable().optional(),
  retrievedAt: z.string().min(8).nullable().optional(),
});

export const locationJsonSchema = z.object({
  address: z.string().max(400).nullable().optional(),
  city: z.string().min(2).max(100).optional(),
  country: z.string().min(2).max(100).optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  nearestAirport: z.string().max(240).nullable().optional(),
  gettingThereNotes: z.string().max(600).nullable().optional(),
  campusType: z.enum(['URBAN', 'SUBURBAN', 'RURAL']).nullable().optional(),
  sourceUrl: z.string().url().nullable().optional(),
  retrievedAt: z.string().min(8).nullable().optional(),
});

export const mediaItemJsonSchema = z
  .object({
    kind: z.enum(['PHOTO', 'OFFICIAL_VIDEO_EMBED']).default('PHOTO'),
    storagePath: z.string().max(300).nullable().optional(),
    cardPath: z.string().max(300).nullable().optional(),
    thumbPath: z.string().max(300).nullable().optional(),
    embedUrl: z.string().url().nullable().optional(),
    altTextUz: z.string().min(3).max(300),
    altTextRu: z.string().min(3).max(300),
    altTextEn: z.string().min(3).max(300),
    caption: z.string().max(400).nullable().optional(),
    sourceUrl: z.string().url(),
    licenseName: z.string().min(2).max(120),
    licenseUrl: z.string().url(),
    authorCredit: z.string().min(2).max(200),
    retrievedAt: z.string().min(8),
    approved: z.boolean().default(true),
  })
  .refine(
    (m) => SAFE_MEDIA_LICENSE_RE.test(m.licenseName.trim()) || !m.approved,
    {
      message: 'Approved media must carry an explicit rights-safe licenseName (CC0/CC BY/CC BY-SA/Official)',
      path: ['licenseName'],
    }
  );

export const essayPromptJsonSchema = z.object({
  title: z.string().min(2).max(200),
  promptText: z.string().min(5).max(3000),
  wordLimit: z.number().int().min(10).max(5000).nullable().optional(),
  academicYear: z.string().max(30).nullable().optional(),
  required: z.boolean().default(true),
  sourceUrl: z.string().url().refine(isOfficialAdmissionUrl, 'Essay prompt sourceUrl must be official'),
  retrievedAt: z.string().min(8).nullable().optional(),
});

export const essaySampleLinkJsonSchema = z.object({
  title: z.string().min(2).max(220),
  sourceUrl: z.string().url().refine(isOfficialAdmissionUrl, 'Essay sample link must be official'),
  summaryUz: z.string().min(10).max(800),
  summaryRu: z.string().min(10).max(800),
  summaryEn: z.string().min(10).max(800),
  commentaryNote: z.string().max(600).nullable().optional(),
  retrievedAt: z.string().min(8).nullable().optional(),
});

export const universityJsonSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    nameUz: z.string().min(2).max(220),
    nameRu: z.string().min(2).max(220),
    nameEn: z.string().min(2).max(220),
    country: z.string().min(2).max(100),
    city: z.string().min(2).max(100),
    website: z.string().url(),
    logoUrl: z.string().nullable().optional(),
    type: z.enum(['PUBLIC', 'PRIVATE']),
    foundedYear: z.number().int().nullable().optional(),
    studentsCount: z.number().int().nullable().optional(),
    officialInfo: officialInfoJsonSchema.optional(),
    campusLife: campusLifeJsonSchema.optional(),
    location: locationJsonSchema.optional(),
    media: z.array(mediaItemJsonSchema).default([]),
    essayPrompts: z.array(essayPromptJsonSchema).default([]),
    essaySamples: z.array(essaySampleLinkJsonSchema).default([]),
    descriptionUz: z.string().min(5).max(3000),
    descriptionRu: z.string().min(5).max(3000),
    descriptionEn: z.string().min(5).max(3000),
    rankPosition: z.number().int().min(1).max(2000).nullable().optional(),
    rankingName: z.string().max(120).nullable().optional(),
    rankingYear: z.number().int().min(2020).max(2030).nullable().optional(),
    rankingSourceUrl: z.string().url().nullable().optional(),
    tuitionMinUSD: z.number().min(0).max(200000).nullable().optional(),
    tuitionMaxUSD: z.number().min(0).max(200000).nullable().optional(),
    tuitionDomesticUZS: z.number().min(0).max(500000000).nullable().optional(),
    tuitionDomesticAcademicYear: z.string().max(30).nullable().optional(),
    tuitionInternationalUSD: z.number().min(0).max(200000).nullable().optional(),
    tuitionInternationalAcademicYear: z.string().max(30).nullable().optional(),
    livingCostUSD: z.number().min(0).max(200000).nullable().optional(),
    applicationFeeUSD: z.number().min(0).max(5000).nullable().optional(),
    applicationFeeUSDAcademicYear: z.string().max(30).nullable().optional(),
    applicationFeeUZS: z.number().min(0).max(50000000).nullable().optional(),
    applicationFeeUZSAcademicYear: z.string().max(30).nullable().optional(),
    acceptanceRatePercent: z.number().min(0).max(100).nullable().optional(),
    worldRankingNote: z.string().max(300).nullable().optional(),
    languageOfInstruction: z.string().min(2).max(160),
    scholarships: z.array(z.object({
      name: z.string().min(1).max(200),
      coverageType: z.enum(['NEED_BASED', 'TUITION', 'STIPEND', 'OTHER']),
      coveragePercent: z.number().min(0).max(100).nullable().optional(),
      coverageText: z.string().min(1).max(800),
      eligibilityText: z.string().min(1).max(1500),
      criteria: z.object({
        minIELTS: z.number().min(0).max(9).optional(),
        minSAT: z.number().int().min(400).max(1600).optional(),
        majors: z.array(z.string()).optional(),
        requiresFinancialNeed: z.boolean().optional(),
        requiresSeparateApplication: z.boolean().optional(),
        institutionAssessment: z.boolean().optional(),
      }).default({}),
      deadline: z.string().date().nullable().optional(),
      sourceUrl: z.string().url().refine(isOfficialAdmissionUrl),
      lastVerifiedAt: z.string().date(),
      academicYear: z.string().max(30).nullable().optional(),
    })).default([]),
    scholarshipsText: z.string().max(2500).nullable().optional(),
    financialAidAvailable: z.boolean().default(false),
    academicYear: z.string().max(30).nullable().optional(),
    sourceUrl: z.string().url(),
    lastVerifiedAt: z.string().min(8),
    dataStatus: z.enum(['VERIFIED', 'UNVERIFIED']),
    fieldGroupsMeta: z.record(z.string(), fieldGroupMetaSchema).default({}),
    requirement: z.object({
      minIELTS: z.number().min(0).max(9).nullable().optional(),
      minTOEFL: z.number().min(0).max(120).nullable().optional(),
      minDuolingo: z.number().int().min(10).max(160).nullable().optional(),
      minSAT: z.number().int().min(400).max(1600).nullable().optional(),
      minACT: z.number().int().min(1).max(36).nullable().optional(),
      minDTM: z.number().min(0).max(189).nullable().optional(),
      minGPA: z.number().min(0).max(4).nullable().optional(),
      minCEFR: z.string().max(16).nullable().optional(),
      otherExams: z.string().max(1500).nullable().optional(),
      requiredDocuments: z.array(z.string()).default([]),
      academicYear: z.string().max(30).nullable().optional(),
      sourceUrl: z.string().url().nullable().optional(),
      evidenceNote: z.string().max(500).nullable().optional(),
    }),
    scoreRules: z.array(scoreRuleJsonSchema).default([]),
    programs: z.array(programJsonSchema).default([]),
    deadlines: z.array(deadlineJsonSchema).default([]),
    admissionSteps: z.array(admissionStepJsonSchema).default([]),
  })
  .refine(
    (u) => u.dataStatus !== 'VERIFIED' || isOfficialAdmissionUrl(u.sourceUrl),
    {
      message: 'VERIFIED university must have an official non-aggregator sourceUrl',
      path: ['sourceUrl'],
    }
  );

export type UniversityJson = z.infer<typeof universityJsonSchema>;
