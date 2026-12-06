/**
 * Configurable constants, conversion tables, margins, and portfolio weights
 * for the UniPath Fit Calculator.
 *
 * All thresholds and conversion mappings live in this single config file so
 * admissions counselors and admins can tune or audit them transparently.
 */

export type GpaScale = 4 | 5 | 100 | 10;

export type AchievementType =
  | 'OLYMPIAD'
  | 'VOLUNTEERING'
  | 'PROJECT'
  | 'RESEARCH'
  | 'SPORT'
  | 'ARTS'
  | 'WORK'
  | 'OTHER';

export type AchievementLevel =
  | 'SCHOOL'
  | 'REGIONAL'
  | 'NATIONAL'
  | 'INTERNATIONAL';

export const FIT_DISCLAIMER = {
  uz: 'Bu taxminiy moslik darajasi. Rasmiy qaror universitet tomonidan qabul qilinadi.',
  ru: 'Это приблизительный уровень соответствия. Официальное решение принимается университетом.',
  en: 'This is an approximate fit level. Official admission decisions are made by the university.',
} as const;

export const FIT_MARGINS = {
  englishIelts: {
    /** Extra buffer above minimum to be considered MET (0 = meeting minimum is MET). */
    metBuffer: 0,
    /** Distance below minimum still considered CLOSE rather than NOT_MET. */
    closeMargin: 0.5,
  },
  sat: {
    metBuffer: 0,
    closeMargin: 80,
  },
  dtm: {
    metBuffer: 0,
    closeMargin: 15,
  },
  gpa: {
    metBuffer: 0,
    closeMargin: 0.3,
  },
  budgetUSD: {
    metBuffer: 0,
    closeMargin: 1500,
  },
} as const;

/**
 * IELTS <-> TOEFL iBT concordance based on ETS published concordance ranges.
 * Sorted from highest to lowest IELTS band.
 */
export const IELTS_TOEFL_CONCORDANCE: ReadonlyArray<{ ielts: number; minToefl: number }> = [
  { ielts: 9.0, minToefl: 118 },
  { ielts: 8.5, minToefl: 115 },
  { ielts: 8.0, minToefl: 110 },
  { ielts: 7.5, minToefl: 102 },
  { ielts: 7.0, minToefl: 94 },
  { ielts: 6.5, minToefl: 79 },
  { ielts: 6.0, minToefl: 60 },
  { ielts: 5.5, minToefl: 46 },
  { ielts: 5.0, minToefl: 35 },
  { ielts: 4.5, minToefl: 32 },
  { ielts: 4.0, minToefl: 0 },
];

/**
 * Duolingo English Test <-> IELTS concordance based on Duolingo official table.
 */
export const DUOLINGO_IELTS_CONCORDANCE: ReadonlyArray<{ ielts: number; minDet: number }> = [
  { ielts: 8.5, minDet: 155 },
  { ielts: 8.0, minDet: 145 },
  { ielts: 7.5, minDet: 135 },
  { ielts: 7.0, minDet: 125 },
  { ielts: 6.5, minDet: 115 },
  { ielts: 6.0, minDet: 105 },
  { ielts: 5.5, minDet: 95 },
  { ielts: 5.0, minDet: 80 },
  { ielts: 4.5, minDet: 65 },
  { ielts: 4.0, minDet: 50 },
];

export const CEFR_TO_IELTS: Record<string, number> = {
  A1: 3.0,
  A2: 3.5,
  B1: 4.5,
  B2: 5.5,
  C1: 7.0,
  C2: 8.5,
};

/**
 * ACT Composite -> SAT Total (1600 scale) official College Board / ACT concordance midpoint.
 */
export const ACT_TO_SAT_CONCORDANCE: Record<number, number> = {
  36: 1590,
  35: 1540,
  34: 1500,
  33: 1460,
  32: 1430,
  31: 1400,
  30: 1370,
  29: 1340,
  28: 1310,
  27: 1280,
  26: 1240,
  25: 1210,
  24: 1180,
  23: 1140,
  22: 1110,
  21: 1080,
  20: 1040,
  19: 1010,
  18: 970,
  17: 930,
  16: 890,
  15: 850,
  14: 800,
  13: 760,
  12: 710,
  11: 670,
  10: 630,
  9: 590,
};

export const PORTFOLIO_CONFIG = {
  levelWeights: {
    SCHOOL: 2,
    REGIONAL: 4,
    NATIONAL: 8,
    INTERNATIONAL: 14,
  } satisfies Record<AchievementLevel, number>,
  typeWeights: {
    OLYMPIAD: 1.5,
    RESEARCH: 1.4,
    PROJECT: 1.2,
    WORK: 1.1,
    VOLUNTEERING: 1.0,
    SPORT: 0.9,
    ARTS: 0.9,
    OTHER: 0.7,
  } satisfies Record<AchievementType, number>,
  /** Maximum capped portfolio bonus points. */
  maxBonusPoints: 30,
  /** Minimum portfolio points needed to upgrade BORDERLINE -> STRONG (when no hard req is missed). */
  upgradeThreshold: 10,
} as const;
