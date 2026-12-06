import { FIT_MARGINS } from './fit-config';
import type { CriterionStatus } from './fit';

export interface ScoreRuleInput {
  id?: string;
  criterion: 'IELTS' | 'TOEFL' | 'DUOLINGO' | 'SAT' | 'ACT' | 'GPA' | 'DTM' | 'OTHER' | string;
  minValue: number | null;
  recommendedValue: number | null;
  weightingFormula: string | null;
  formulaCode: string | null;
  sourceUrl: string;
  academicYear: string | null;
  evidenceNote?: string | null;
}

export interface StudentScoresInput {
  gpa?: number | null;
  gpaScale?: number | null;
  ieltsOverall?: number | null;
  toeflTotal?: number | null;
  duolingo?: number | null;
  satTotal?: number | null;
  actScore?: number | null;
  dtmScore?: number | null;
}

export interface EvaluatedScoreRule {
  criterion: string;
  status: CriterionStatus;
  studentValue: number | null;
  minValue: number | null;
  recommendedValue: number | null;
  gap: number | null;
  weightingFormula: string | null;
  formulaCode: string | null;
  sourceUrl: string;
  academicYear: string | null;
  evidenceNote: string | null;
  comparisonNote: string;
}

export interface OfficialFormulaEvaluation {
  hasOfficialFormula: boolean;
  formulaLabel: string | null;
  formulaDescription: string;
  noFormulaMessage: string;
  calculatedScore: number | null;
  maxFormulaScore: number | null;
  thresholdPassed: boolean | null;
  rules: EvaluatedScoreRule[];
}

export const NO_OFFICIAL_FORMULA_MESSAGES = {
  uz: "Rasmiy ball formulasi e'lon qilinmagan",
  ru: 'Официальная формула расчёта балла не опубликована',
  en: 'No official scoring formula published',
} as const;

export function normalizeGpa4(gpa?: number | null, scale?: number | null): number | null {
  if (gpa === null || gpa === undefined || Number.isNaN(gpa)) return null;
  const s = scale && scale > 0 ? scale : 4;
  if (s === 4) return Number(gpa.toFixed(2));
  return Number(((gpa / s) * 4).toFixed(2));
}

function getStudentValueForCriterion(
  criterion: string,
  scores: StudentScoresInput
): number | null {
  switch (criterion.toUpperCase()) {
    case 'IELTS':
      return scores.ieltsOverall ?? null;
    case 'TOEFL':
      return scores.toeflTotal ?? null;
    case 'DUOLINGO':
      return scores.duolingo ?? null;
    case 'SAT':
      return scores.satTotal ?? null;
    case 'ACT':
      return scores.actScore ?? null;
    case 'DTM':
      return scores.dtmScore ?? null;
    case 'GPA':
      return normalizeGpa4(scores.gpa, scores.gpaScale);
    default:
      return null;
  }
}

function getCloseMarginForCriterion(criterion: string): number {
  switch (criterion.toUpperCase()) {
    case 'IELTS':
      return FIT_MARGINS.englishIelts.closeMargin;
    case 'TOEFL':
      return 6;
    case 'DUOLINGO':
      return 10;
    case 'SAT':
      return FIT_MARGINS.sat.closeMargin;
    case 'ACT':
      return 2;
    case 'DTM':
      return FIT_MARGINS.dtm.closeMargin;
    case 'GPA':
      return FIT_MARGINS.gpa.closeMargin;
    default:
      return 0;
  }
}

export function compareScoreRule(
  rule: ScoreRuleInput,
  scores: StudentScoresInput
): EvaluatedScoreRule {
  const studentVal = getStudentValueForCriterion(rule.criterion, scores);
  const target = rule.minValue ?? rule.recommendedValue ?? null;
  const closeMargin = getCloseMarginForCriterion(rule.criterion);

  let status: CriterionStatus = 'UNKNOWN';
  let gap: number | null = null;
  let comparisonNote = '';

  if (target === null) {
    status = 'UNKNOWN';
    comparisonNote = 'No numeric cutoff published';
  } else if (studentVal === null) {
    status = 'UNKNOWN';
    comparisonNote = `Enter ${rule.criterion} score to compare against ${target}`;
  } else {
    gap = Number((studentVal - target).toFixed(2));
    if (studentVal >= target) {
      status = 'MET';
      if (rule.minValue === null && rule.recommendedValue !== null) {
        comparisonNote = `Meets recommended ${rule.recommendedValue}`;
      } else {
        comparisonNote = `Meets official minimum ${target}`;
      }
    } else if (studentVal >= target - closeMargin) {
      status = 'CLOSE';
      comparisonNote = `Within ${Math.abs(gap)} of ${target}`;
    } else {
      status = 'NOT_MET';
      comparisonNote = `Below ${target} by ${Math.abs(gap)}`;
    }
  }

  return {
    criterion: rule.criterion,
    status,
    studentValue: studentVal,
    minValue: rule.minValue ?? null,
    recommendedValue: rule.recommendedValue ?? null,
    gap,
    weightingFormula: rule.weightingFormula ?? null,
    formulaCode: rule.formulaCode ?? null,
    sourceUrl: rule.sourceUrl,
    academicYear: rule.academicYear ?? null,
    evidenceNote: rule.evidenceNote ?? null,
    comparisonNote,
  };
}

interface FormulaHandlerResult {
  formulaLabel: string;
  formulaDescription: string;
  calculatedScore: number | null;
  maxFormulaScore: number | null;
  thresholdPassed: boolean | null;
}

const DOCUMENTED_FORMULA_HANDLERS: Record<
  string,
  (scores: StudentScoresInput, rules: EvaluatedScoreRule[]) => FormulaHandlerResult
> = {
  IUT_ENTRANCE: (scores) => {
    const ielts = scores.ieltsOverall ?? null;
    const sat = scores.satTotal ?? null;
    const passed = ielts !== null ? ielts >= 5.5 : sat !== null ? sat >= 1000 : null;
    return {
      formulaLabel: 'IUT Direct Entrance / SAT Math Track',
      formulaDescription:
        'Inha Tashkent combines official Math & Physics written exam (100% scale, or SAT Math exemption) with English proof (IELTS 5.5 SOCIE / 5.0 Prep).',
      calculatedScore: null,
      maxFormulaScore: 100,
      thresholdPassed: passed,
    };
  },
  NU_ADMISSIONS: (scores) => {
    const ielts = scores.ieltsOverall ?? null;
    const toefl = scores.toeflTotal ?? null;
    const sat = scores.satTotal ?? null;
    const directEnglish =
      (ielts !== null && ielts >= 6.5) || (toefl !== null && toefl >= 79);
    const nufypEnglish =
      (ielts !== null && ielts >= 5.5) || (toefl !== null && toefl >= 46);
    return {
      formulaLabel: 'Nazarbayev University Direct SAT / NUFYP Gate',
      formulaDescription:
        'Direct undergraduate SAT/ACT track requires IELTS >= 6.5 (TOEFL >= 79) plus in-person SAT (no superscoring); NUFYP track accepts IELTS >= 5.5 + NUET.',
      calculatedScore: sat,
      maxFormulaScore: 1600,
      thresholdPassed:
        ielts === null && toefl === null ? null : directEnglish || nufypEnglish,
    };
  },
  BILKENT_ATTESTAT: (scores) => {
    const gpa = normalizeGpa4(scores.gpa, scores.gpaScale);
    const sat = scores.satTotal ?? null;
    const ielts = scores.ieltsOverall ?? null;
    const ok =
      ielts !== null &&
      ielts >= 6.5 &&
      (gpa === null || gpa >= 3.0) &&
      (sat === null || sat >= 1000);
    return {
      formulaLabel: 'Bilkent International Minimum Track',
      formulaDescription:
        'Requires IELTS 6.5 (min 5.5 each) or TOEFL 87, minimum GPA 3.0/4.0, and SAT >= 1000 (or equivalent Attestat/exam).',
      calculatedScore: sat,
      maxFormulaScore: 1600,
      thresholdPassed: ielts === null ? null : ok,
    };
  },
  SABANCI_ELAE: (scores) => {
    const sat = scores.satTotal ?? null;
    const toefl = scores.toeflTotal ?? null;
    const ielts = scores.ieltsOverall ?? null;
    const hasExam = sat !== null && sat >= 1100;
    const hasLang =
      (toefl !== null && toefl >= 78) || (ielts !== null && ielts >= 6.5);
    return {
      formulaLabel: 'Sabanci SAT + ELAE Exemption Gate',
      formulaDescription:
        'SAT >= 1100 (or ACT >= 24) satisfies academic exam threshold; TOEFL >= 78 or IELTS 6.5 exempts from ELAE Prep School.',
      calculatedScore: sat,
      maxFormulaScore: 1600,
      thresholdPassed: sat === null && toefl === null && ielts === null ? null : hasExam && hasLang,
    };
  },
  TUM_VPD: (scores) => {
    const ielts = scores.ieltsOverall ?? null;
    const toefl = scores.toeflTotal ?? null;
    const langOk =
      (ielts !== null && ielts >= 6.5) || (toefl !== null && toefl >= 88);
    return {
      formulaLabel: 'TUM VPD + English-Taught STEM Check',
      formulaDescription:
        'TUM requires uni-assist VPD verification of secondary diploma plus IELTS >= 6.5 / TOEFL >= 88 for English-taught BSc tracks (or DSH/TestDaF for German tracks).',
      calculatedScore: null,
      maxFormulaScore: null,
      thresholdPassed: ielts === null && toefl === null ? null : langOk,
    };
  },
  WEBSTER_ENG: (scores) => {
    const ielts = scores.ieltsOverall ?? null;
    const toefl = scores.toeflTotal ?? null;
    const det = scores.duolingo ?? null;
    const gpa = normalizeGpa4(scores.gpa, scores.gpaScale);
    const directEnglish =
      (ielts !== null && ielts >= 6.0) ||
      (toefl !== null && toefl >= 80) ||
      (det !== null && det >= 120);
    const conditionalEnglish = ielts !== null && ielts >= 5.5;
    const gpaOk = gpa === null || gpa >= 2.5;
    return {
      formulaLabel: 'Webster Tashkent Direct / ESL Bridge Gate',
      formulaDescription:
        'Full admission: GPA >= 2.5/4.0 and IELTS >= 6.0 (TOEFL >= 80, DET >= 120). IELTS 5.5 qualifies for conditional ESL Bridge admission.',
      calculatedScore: gpa,
      maxFormulaScore: 4.0,
      thresholdPassed:
        ielts === null && toefl === null && det === null
          ? null
          : (directEnglish || conditionalEnglish) && gpaOk,
    };
  },
  KFUPM_SAT: (scores) => {
    const sat = scores.satTotal ?? null;
    return {
      formulaLabel: 'KFUPM International SAT Track',
      formulaDescription:
        'Requires SAT >= 1350 (College Board direct), natural sciences secondary diploma, and passing KFUPM online math assessment.',
      calculatedScore: sat,
      maxFormulaScore: 1600,
      thresholdPassed: sat === null ? null : sat >= 1350,
    };
  },
  DEBRECEN_B2: (scores) => {
    const ielts = scores.ieltsOverall ?? null;
    const toefl = scores.toeflTotal ?? null;
    const ok = (ielts !== null && ielts >= 5.5) || (toefl !== null && toefl >= 66);
    return {
      formulaLabel: 'Debrecen B2 English Gate',
      formulaDescription: 'Requires minimum B2 English (IELTS >= 5.5 or TOEFL >= 66) plus oral entrance exam.',
      calculatedScore: ielts,
      maxFormulaScore: 9.0,
      thresholdPassed: ielts === null && toefl === null ? null : ok,
    };
  },
  KU_KUAT: (scores) => {
    const ielts = scores.ieltsOverall ?? null;
    const toefl = scores.toeflTotal ?? null;
    const sat = scores.satTotal ?? null;
    const engOk = (ielts !== null && ielts >= 6.0) || (toefl !== null && toefl >= 79);
    return {
      formulaLabel: 'Khalifa University Admission Gate',
      formulaDescription:
        'Engineering admission combines IELTS >= 6.0 / TOEFL >= 79 with high school math/science grades and SAT Math or KUAT assessment.',
      calculatedScore: sat,
      maxFormulaScore: 1600,
      thresholdPassed: ielts === null && toefl === null ? null : engOk,
    };
  },
};

export function evaluateUniversityScoreRules(
  rules: ScoreRuleInput[],
  scores: StudentScoresInput,
  locale: 'uz' | 'ru' | 'en' = 'uz'
): OfficialFormulaEvaluation {
  const evaluatedRules = rules.map((r) => compareScoreRule(r, scores));

  const explicitFormulaRule = rules.find(
    (r) =>
      (r.formulaCode && DOCUMENTED_FORMULA_HANDLERS[r.formulaCode]) ||
      (r.weightingFormula && r.weightingFormula.trim().length > 0)
  );

  if (!explicitFormulaRule) {
    return {
      hasOfficialFormula: false,
      formulaLabel: null,
      formulaDescription: NO_OFFICIAL_FORMULA_MESSAGES[locale],
      noFormulaMessage: NO_OFFICIAL_FORMULA_MESSAGES[locale],
      calculatedScore: null,
      maxFormulaScore: null,
      thresholdPassed: null,
      rules: evaluatedRules,
    };
  }

  const code = explicitFormulaRule.formulaCode;
  if (code && DOCUMENTED_FORMULA_HANDLERS[code]) {
    const res = DOCUMENTED_FORMULA_HANDLERS[code](scores, evaluatedRules);
    return {
      hasOfficialFormula: true,
      formulaLabel: res.formulaLabel,
      formulaDescription: res.formulaDescription,
      noFormulaMessage: NO_OFFICIAL_FORMULA_MESSAGES[locale],
      calculatedScore: res.calculatedScore,
      maxFormulaScore: res.maxFormulaScore,
      thresholdPassed: res.thresholdPassed,
      rules: evaluatedRules,
    };
  }

  // Fallback for rules carrying explicit documented weightingFormula text
  const anyNotMet = evaluatedRules.some((r) => r.status === 'NOT_MET');
  const allKnown = evaluatedRules.length > 0 && evaluatedRules.every((r) => r.status !== 'UNKNOWN');
  return {
    hasOfficialFormula: true,
    formulaLabel: explicitFormulaRule.criterion,
    formulaDescription: explicitFormulaRule.weightingFormula ?? NO_OFFICIAL_FORMULA_MESSAGES[locale],
    noFormulaMessage: NO_OFFICIAL_FORMULA_MESSAGES[locale],
    calculatedScore: null,
    maxFormulaScore: null,
    thresholdPassed: allKnown ? !anyNotMet : null,
    rules: evaluatedRules,
  };
}
