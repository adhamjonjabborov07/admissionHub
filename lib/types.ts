export interface UniversityProgramSummary {
  id: string;
  slug: string;
  name: string;
  majorCategory: string;
  department: string | null;
  degreeLevel: string;
  durationYears: number;
  languageOfInstruction: string | null;
  tuitionPerYearUSD: number | null;
  programTuitionNote: string | null;
  academicYear: string | null;
  curriculumHighlights: string | null;
  careerOutcomes: string | null;
  extraRequirements: string | null;
  programSpecificRequirements: string | null;
  intakes: string | null;
  coopInternshipInfo: string | null;
  programUrl: string | null;
  subjectRankNote: string | null;
  isStrongIn: boolean;
}

export interface UniversityScoreRuleSummary {
  id: string;
  criterion: string;
  minValue: number | null;
  recommendedValue: number | null;
  weightingFormula: string | null;
  formulaCode: string | null;
  sourceUrl: string;
  academicYear: string | null;
  evidenceNote: string | null;
}

export interface UniversityDeadlineSummary {
  id: string;
  roundName: string;
  intake: string | null;
  academicYear: string | null;
  opensAt: string | null;
  closesAt: string;
  decisionDate: string | null;
  notes: string | null;
  sourceUrl: string | null;
}

export interface UniversityCampusLifeSummary {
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
  retrievedAt: string | null;
}

export interface UniversityLocationSummary {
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
  retrievedAt: string | null;
}

export interface UniversityMediaSummary {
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
  title?: string | null;
  assetKey?: string | null;
  width?: number | null;
  height?: number | null;
  blurDataURL?: string | null;
  retrievedAt: string;
  approved: boolean;
  status: string;
}

export interface UniversityEssayPromptSummary {
  id: string;
  title: string;
  promptText: string;
  wordLimit: number | null;
  academicYear: string | null;
  required: boolean;
  sourceUrl: string;
  retrievedAt: string;
}

export interface UniversityEssaySampleSummary {
  id: string;
  title: string;
  sourceUrl: string;
  summaryUz: string;
  summaryRu: string;
  summaryEn: string;
  commentaryNote: string | null;
  retrievedAt: string;
}

export interface UniversityReviewSummary {
  id: string;
  teachingRating: number;
  campusLifeRating: number;
  intlSupportRating: number;
  valueRating: number;
  admissionsClarityRating: number;
  overallRating: number;
  text: string;
  relationship: string;
  intakeYear: number;
  verified: boolean;
  helpfulCount: number;
  isDemoSample: boolean;
  authorName: string;
  createdAt: string;
}

export interface UniversityEssaySubmissionSummary {
  id: string;
  programName: string;
  intakeYear: number;
  promptText: string;
  essayText: string;
  admissionResult: string;
  anonymous: boolean;
  authorDisplayName: string | null;
  verified: boolean;
  helpfulCount: number;
  readingMinutes: number;
  isDemoSample: boolean;
  createdAt: string;
}

export interface UniversityMapMarker {
  id: string;
  slug: string;
  nameUz: string;
  nameRu: string;
  nameEn: string;
  country: string;
  city: string;
  rankPosition: number | null;
  dataStatus: string;
  latitude: number;
  longitude: number;
  campusType: string | null;
  majorCategories: string[];
  thumbPath: string | null;
}

export interface UniversitySummary {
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
  studentsCountYear: number | null;
  internationalStudentShare: number | null;
  accreditation: string | null;
  admissionsEmail: string | null;
  admissionsPhone: string | null;
  internationalOfficeUrl: string | null;
  visaInfoUrl: string | null;
  housingUrl: string | null;
  scholarshipPageUrl: string | null;
  contactAddress: string | null;
  officialInfoSourceUrl: string | null;
  officialInfoRetrievedAt: string | null;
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
  lastVerifiedAt: string;
  dataStatus: string;
  fieldGroupsMeta: Record<string, unknown>;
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
  scoreRules: UniversityScoreRuleSummary[];
  programs: UniversityProgramSummary[];
  deadlines: UniversityDeadlineSummary[];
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
  campusLife?: UniversityCampusLifeSummary | null;
  location?: UniversityLocationSummary | null;
  media?: UniversityMediaSummary[];
  essayPrompts?: UniversityEssayPromptSummary[];
  essaySamples?: UniversityEssaySampleSummary[];
}

export interface CampusThumbnail {
  path: string;
  credit: string;
  licenseName: string;
  licenseUrl: string;
  sourceUrl: string;
  title?: string | null;
  assetKey?: string | null;
  width?: number | null;
  height?: number | null;
  blurDataURL?: string | null;
}

export interface CompactUniversityIndexItem {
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
  applicationFeeUSD: number | null;
  applicationFeeUSDAcademicYear: string | null;
  applicationFeeUZS: number | null;
  applicationFeeUZSAcademicYear: string | null;
  acceptanceRatePercent: number | null;
  languageOfInstruction: string;
  financialAidAvailable: boolean;
  sourceUrl: string;
  lastVerifiedAt: string;
  dataStatus: string;
  minIELTS: number | null;
  minTOEFL: number | null;
  minDuolingo: number | null;
  minSAT: number | null;
  minACT: number | null;
  minDTM: number | null;
  minGPA: number | null;
  minCEFR: string | null;
  thumbnail: CampusThumbnail | null;
  scholarshipsCount: number;
  studentsCount: number | null;
  facts: Record<string, import('./catalog-evidence').FactEvidence>;
  acceptanceRate: ReturnType<typeof import('./catalog-evidence').publishedAcceptance>;
  majorCategories: string[];
  programs: Array<{ name: string; majorCategory: string; isStrongIn: boolean; subjectRankNote: string | null }>;
  nextDeadlineAt: string | null;
  nextDeadlineRound: string | null;
  scoreRules: UniversityScoreRuleSummary[];
}
