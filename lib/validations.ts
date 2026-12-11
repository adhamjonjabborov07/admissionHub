import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
});

export const achievementSchema = z.object({
  id: z.string().optional(),
  type: z.enum([
    'OLYMPIAD',
    'VOLUNTEERING',
    'PROJECT',
    'RESEARCH',
    'SPORT',
    'ARTS',
    'WORK',
    'OTHER',
  ]),
  title: z.string().trim().min(2).max(150),
  level: z.enum(['SCHOOL', 'REGIONAL', 'NATIONAL', 'INTERNATIONAL']),
  year: z.coerce.number().int().min(2005).max(2030),
  description: z.string().trim().max(500).optional().nullable(),
});

export const profileSchema = z.object({
  gpa: z.coerce.number().min(0).max(100).optional().nullable(),
  gpaScale: z.coerce
    .number()
    .refine((v) => [4, 5, 10, 100].includes(v), 'GPA scale must be 4, 5, 10, or 100')
    .optional()
    .nullable()
    .default(4),
  ieltsOverall: z.coerce.number().min(0).max(9).optional().nullable(),
  toeflTotal: z.coerce.number().min(0).max(120).optional().nullable(),
  duolingo: z.coerce.number().int().min(10).max(160).optional().nullable(),
  satTotal: z.coerce.number().int().min(400).max(1600).optional().nullable(),
  actScore: z.coerce.number().int().min(1).max(36).optional().nullable(),
  dtmScore: z.coerce.number().min(0).max(189).optional().nullable(),
  intendedMajor: z.string().trim().max(120).optional().nullable(),
  intendedMajors: z.array(z.string().trim().min(2).max(80)).max(3).optional().default([]),
  targetCountries: z.array(z.string().trim().min(2).max(60)).optional().default([]),
  budgetMaxUSD: z.coerce.number().min(0).max(500000).optional().nullable(),
  needsScholarship: z.boolean().optional().nullable(),
  achievements: z.array(achievementSchema).optional().default([]),
});

export const savedUniversitySchema = z.object({
  universityId: z.string().min(1),
  note: z.string().trim().max(500).optional().nullable(),
});

export const checklistToggleSchema = z.object({
  id: z.string().optional(),
  universityId: z.string().min(1),
  label: z.string().trim().min(1).max(250),
  done: z.boolean(),
});

export const guestMergeSchema = z.object({
  profile: profileSchema.optional(),
  savedSlugs: z.array(z.string()).optional().default([]),
  checklists: z
    .record(
      z.string(),
      z.array(
        z.object({
          label: z.string().trim().min(1).max(250),
          done: z.boolean(),
        })
      )
    )
    .optional()
    .default({}),
});

export const adminProgramSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(160),
  majorCategory: z.string().trim().min(2).max(80).default('General'),
  department: z.string().trim().max(160).optional().nullable(),
  // Keep enum extensible for future degree levels; Bachelor's only for now
  degreeLevel: z.enum(['BACHELOR']).default('BACHELOR'),
  durationYears: z.coerce.number().int().min(1).max(8).default(4),
  languageOfInstruction: z.string().trim().max(120).optional().nullable(),
  tuitionPerYearUSD: z.coerce.number().min(0).max(200000).optional().nullable(),
  extraRequirements: z.string().trim().max(500).optional().nullable(),
  programSpecificRequirements: z.string().trim().max(500).optional().nullable(),
  programUrl: z.string().trim().url().optional().nullable().or(z.literal('')),
  subjectRankNote: z.string().trim().max(300).optional().nullable(),
  isStrongIn: z.boolean().optional().default(false),
});

export const adminDeadlineSchema = z.object({
  id: z.string().optional(),
  roundName: z.string().trim().min(2).max(80),
  opensAt: z.string().optional().nullable(),
  closesAt: z.string().min(1, 'Closing date is required'),
  decisionDate: z.string().optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
});

export const adminStepSchema = z.object({
  id: z.string().optional(),
  order: z.coerce.number().int().min(1).max(50),
  titleUz: z.string().trim().min(2).max(160),
  titleRu: z.string().trim().min(2).max(160),
  titleEn: z.string().trim().min(2).max(160),
  descriptionUz: z.string().trim().min(2).max(1000),
  descriptionRu: z.string().trim().min(2).max(1000),
  descriptionEn: z.string().trim().min(2).max(1000),
});

export const adminRequirementSchema = z.object({
  minIELTS: z.coerce.number().min(0).max(9).optional().nullable(),
  minTOEFL: z.coerce.number().min(0).max(120).optional().nullable(),
  minDuolingo: z.coerce.number().int().min(10).max(160).optional().nullable(),
  minSAT: z.coerce.number().int().min(400).max(1600).optional().nullable(),
  minACT: z.coerce.number().int().min(1).max(36).optional().nullable(),
  minDTM: z.coerce.number().min(0).max(189).optional().nullable(),
  minGPA: z.coerce.number().min(0).max(4).optional().nullable(),
  minCEFR: z.string().trim().max(10).optional().nullable(),
  otherExams: z.string().optional().nullable(),
  requiredDocuments: z.array(z.string().trim().min(1)).default([]),
});

export const adminUniversitySchema = z
  .object({
    slug: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
    nameUz: z.string().trim().min(2).max(200),
    nameRu: z.string().trim().min(2).max(200),
    nameEn: z.string().trim().min(2).max(200),
    country: z.string().trim().min(2).max(80),
    city: z.string().trim().min(2).max(80),
    website: z.string().url('Valid website URL required'),
    logoUrl: z.string().trim().optional().nullable(),
    type: z.enum(['PUBLIC', 'PRIVATE']),
    foundedYear: z.coerce.number().int().min(1000).max(2030).optional().nullable(),
    studentsCount: z.coerce.number().int().min(1).max(1000000).optional().nullable(),
    descriptionUz: z.string().trim().min(10).max(3000),
    descriptionRu: z.string().trim().min(10).max(3000),
    descriptionEn: z.string().trim().min(10).max(3000),
    rankPosition: z.coerce.number().int().min(1).max(2000).optional().nullable(),
    rankingName: z.string().trim().max(120).optional().nullable(),
    rankingYear: z.coerce.number().int().min(2020).max(2030).optional().nullable(),
    rankingSourceUrl: z.string().trim().url().optional().nullable().or(z.literal('')),
    academicYear: z.string().trim().max(30).optional().nullable(),
    tuitionMinUSD: z.coerce.number().min(0).max(200000).optional().nullable(),
    tuitionMaxUSD: z.coerce.number().min(0).max(200000).optional().nullable(),
    tuitionDomesticUZS: z.coerce.number().min(0).max(500000000).optional().nullable(),
    tuitionDomesticAcademicYear: z.string().trim().max(20).optional().nullable(),
    tuitionInternationalUSD: z.coerce.number().min(0).max(200000).optional().nullable(),
    tuitionInternationalAcademicYear: z.string().trim().max(20).optional().nullable(),
    livingCostUSD: z.coerce.number().min(0).max(200000).optional().nullable(),
    applicationFeeUSD: z.coerce.number().min(0).max(5000).optional().nullable(),
    applicationFeeUSDAcademicYear: z.string().trim().max(20).optional().nullable(),
    applicationFeeUZS: z.coerce.number().min(0).max(50000000).optional().nullable(),
    applicationFeeUZSAcademicYear: z.string().trim().max(20).optional().nullable(),
    acceptanceRatePercent: z.coerce.number().min(0).max(100).optional().nullable(),
    worldRankingNote: z.string().trim().max(300).optional().nullable(),
    languageOfInstruction: z.string().trim().min(2).max(160),
    scholarshipsText: z.string().trim().max(2000).optional().nullable(),
    financialAidAvailable: z.boolean().default(false),
    sourceUrl: z.string().url('Official sourceUrl is required'),
    lastVerifiedAt: z.string().optional(),
    dataStatus: z.enum(['VERIFIED', 'UNVERIFIED']).default('UNVERIFIED'),
    requirement: adminRequirementSchema.optional(),
    programs: z.array(adminProgramSchema).optional().default([]),
    deadlines: z.array(adminDeadlineSchema).optional().default([]),
    admissionSteps: z.array(adminStepSchema).optional().default([]),
  })
  .refine(
    (data) =>
      data.dataStatus !== 'VERIFIED' ||
      (typeof data.sourceUrl === 'string' && data.sourceUrl.startsWith('http')),
    {
      message: 'Verified status requires a valid official sourceUrl',
      path: ['sourceUrl'],
    }
  );

export const reviewCreateSchema = z.object({
  universityId: z.string().min(1),
  teachingRating: z.coerce.number().int().min(1).max(5),
  campusLifeRating: z.coerce.number().int().min(1).max(5),
  intlSupportRating: z.coerce.number().int().min(1).max(5),
  valueRating: z.coerce.number().int().min(1).max(5),
  admissionsClarityRating: z.coerce.number().int().min(1).max(5),
  text: z.string().trim().min(20, 'Review must be at least 20 characters').max(2000),
  relationship: z.enum(['STUDENT', 'ALUMNI', 'APPLICANT']),
  intakeYear: z.coerce.number().int().min(2010).max(2030),
});

export const essaySubmissionCreateSchema = z.object({
  universityId: z.string().min(1),
  programName: z.string().trim().min(2).max(160),
  intakeYear: z.coerce.number().int().min(2015).max(2030),
  promptText: z.string().trim().min(5).max(2000),
  essayText: z.string().trim().min(100, 'Essay must be at least 100 characters').max(10000),
  admissionResult: z.enum(['ADMITTED', 'SCHOLARSHIP', 'ADMITTED_WITH_AID']),
  anonymous: z.boolean().default(false),
  consentConfirmed: z
    .boolean()
    .refine((v) => v === true, 'Explicit authorship and publication consent is required'),
});

export const contentReportSchema = z.object({
  targetType: z.enum(['MEDIA', 'REVIEW', 'ESSAY', 'COPYRIGHT']),
  targetId: z.string().optional().nullable(),
  universityId: z.string().optional().nullable(),
  reporterEmail: z.string().trim().email().optional().nullable().or(z.literal('')),
  reason: z.string().trim().min(3).max(200),
  details: z.string().trim().max(2000).optional().nullable(),
  sourceUrl: z.string().trim().url().optional().nullable().or(z.literal('')),
});

export const adminMediaCreateSchema = z.object({
  universityId: z.string().min(1),
  kind: z.enum(['PHOTO', 'OFFICIAL_VIDEO_EMBED']).default('PHOTO'),
  storagePath: z.string().trim().max(300).optional().nullable(),
  cardPath: z.string().trim().max(300).optional().nullable(),
  thumbPath: z.string().trim().max(300).optional().nullable(),
  embedUrl: z.string().trim().url().optional().nullable().or(z.literal('')),
  altTextUz: z.string().trim().min(2).max(300),
  altTextRu: z.string().trim().min(2).max(300),
  altTextEn: z.string().trim().min(2).max(300),
  caption: z.string().trim().max(400).optional().nullable(),
  sourceUrl: z.string().trim().url('Source URL is required'),
  licenseName: z.string().trim().min(2, 'License name is required').max(120),
  licenseUrl: z.string().trim().url('License URL is required'),
  authorCredit: z.string().trim().min(2, 'Author/credit is required').max(200),
  approved: z.boolean().default(true),
});

export const adminModerationActionSchema = z.object({
  id: z.string().min(1),
  action: z.enum(['APPROVE', 'REJECT', 'HIDE', 'REMOVE', 'VERIFY']),
  reason: z.string().trim().max(500).optional().nullable(),
});

export const adminDetailsUpdateSchema = z.object({
  campusLife: z
    .object({
      housingAvailable: z.boolean().nullable().optional(),
      housingCostNote: z.string().max(400).nullable().optional(),
      housingAcademicYear: z.string().max(30).nullable().optional(),
      housingUrl: z.string().url().nullable().optional().or(z.literal('')),
      diningNote: z.string().max(400).nullable().optional(),
      clubsCount: z.coerce.number().int().min(0).max(5000).nullable().optional(),
      sportsFacilities: z.string().max(500).nullable().optional(),
      cityClimateSummary: z.string().max(500).nullable().optional(),
      safetySupportServices: z.string().max(600).nullable().optional(),
      uzbekCommunityNote: z.string().max(400).nullable().optional(),
      uzbekCommunityUrl: z.string().url().nullable().optional().or(z.literal('')),
      monthlyLivingCostNote: z.string().max(400).nullable().optional(),
      monthlyLivingAcademicYear: z.string().max(30).nullable().optional(),
      sourceUrl: z.string().url().nullable().optional().or(z.literal('')),
    })
    .optional(),
  location: z
    .object({
      address: z.string().max(400).nullable().optional(),
      city: z.string().min(2).max(100),
      country: z.string().min(2).max(100),
      latitude: z.coerce.number().min(-90).max(90).nullable().optional(),
      longitude: z.coerce.number().min(-180).max(180).nullable().optional(),
      nearestAirport: z.string().max(240).nullable().optional(),
      gettingThereNotes: z.string().max(600).nullable().optional(),
      campusType: z.enum(['URBAN', 'SUBURBAN', 'RURAL']).nullable().optional(),
      sourceUrl: z.string().url().nullable().optional().or(z.literal('')),
    })
    .optional(),
});

export const adminVerifySchema = z.object({
  sourceUrl: z.string().url('Official sourceUrl is required to verify'),
  dataStatus: z.enum(['VERIFIED', 'UNVERIFIED']).default('VERIFIED'),
});

export const adminUserRoleSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(['USER', 'ADMIN']),
});
