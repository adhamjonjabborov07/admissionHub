import {
  ACT_TO_SAT_CONCORDANCE,
  CEFR_TO_IELTS,
  DUOLINGO_IELTS_CONCORDANCE,
  FIT_DISCLAIMER,
  FIT_MARGINS,
  IELTS_TOEFL_CONCORDANCE,
  PORTFOLIO_CONFIG,
  type AchievementLevel,
  type AchievementType,
  type GpaScale,
} from './fit-config';

export type OverallFit = 'STRONG' | 'BORDERLINE' | 'LOW' | 'INSUFFICIENT_DATA';
export type CriterionStatus = 'MET' | 'CLOSE' | 'NOT_MET' | 'UNKNOWN';
export type CriterionKey = 'english' | 'standardizedTest' | 'dtm' | 'gpa' | 'budget' | 'major';

export interface FitProfileInput {
  gpa?: number | null;
  gpaScale?: number | null;
  ieltsOverall?: number | null;
  toeflTotal?: number | null;
  duolingo?: number | null;
  satTotal?: number | null;
  actScore?: number | null;
  dtmScore?: number | null;
  intendedMajor?: string | null;
  intendedMajors?: string[] | null;
  budgetMaxUSD?: number | null;
  targetCountries?: string[] | null;
  needsScholarship?: boolean | null;
  achievements?: Array<{
    type: string;
    level: string;
    title?: string;
  }>;
}

export interface FitUniversityInput {
  slug?: string;
  nameEn?: string;
  rankPosition?: number | null;
  tuitionMinUSD?: number | null;
  tuitionMaxUSD?: number | null;
  tuitionInternationalUSD?: number | null;
  financialAidAvailable?: boolean;
  requirement?: {
    minIELTS?: number | null;
    minTOEFL?: number | null;
    minDuolingo?: number | null;
    minSAT?: number | null;
    minACT?: number | null;
    minDTM?: number | null;
    minGPA?: number | null;
    minCEFR?: string | null;
  } | null;
  programs?: Array<{
    name: string;
    majorCategory?: string;
    degreeLevel?: string;
  }>;
}

export interface CriterionBreakdown {
  key: CriterionKey;
  status: CriterionStatus;
  hardRequirement: boolean;
  applicable: boolean;
  studentValue: string | null;
  requiredValue: string | null;
  note?: string;
}

export interface ImprovementTip {
  key: CriterionKey;
  code:
    | 'IMPROVE_ENGLISH'
    | 'ADD_ENGLISH'
    | 'IMPROVE_SAT'
    | 'ADD_SAT'
    | 'IMPROVE_DTM'
    | 'ADD_DTM'
    | 'IMPROVE_GPA'
    | 'ADD_GPA'
    | 'INCREASE_BUDGET_OR_AID'
    | 'CHECK_MAJOR';
  delta?: number;
  target?: string;
  textUz: string;
  textRu: string;
  textEn: string;
}

export interface FitResult {
  overallFit: OverallFit;
  baseFit: OverallFit;
  portfolioBonus: number;
  portfolioUpgraded: boolean;
  criteria: CriterionBreakdown[];
  improvements: ImprovementTip[];
  disclaimer: string;
  /** Numeric sort rank (higher = better fit) used only for ordering results, never shown as probability. */
  sortScore: number;
}

/**
 * Normalize GPA from 4.0, 5.0, 100, or 10 scale onto a 4.0 scale.
 * Returns null when gpa is missing or invalid.
 */
export function normalizeGpaTo4(gpa?: number | null, scale?: number | null): number | null {
  if (gpa === null || gpa === undefined || Number.isNaN(gpa) || gpa < 0) return null;
  const effectiveScale: GpaScale =
    scale === 5 || scale === 100 || scale === 10 || scale === 4 ? scale : 4;
  if (gpa > effectiveScale) {
    // Clamp to max of scale to guard bad inputs gracefully
    return 4.0;
  }
  const normalized = (gpa / effectiveScale) * 4.0;
  return Math.round(normalized * 100) / 100;
}

/**
 * Convert TOEFL iBT total (0-120) to approximate IELTS equivalent band.
 */
export function toeflToIelts(toefl?: number | null): number | null {
  if (toefl === null || toefl === undefined || Number.isNaN(toefl) || toefl < 0) return null;
  for (const row of IELTS_TOEFL_CONCORDANCE) {
    if (toefl >= row.minToefl) return row.ielts;
  }
  return 4.0;
}

/**
 * Convert Duolingo English Test score (10-160) to approximate IELTS equivalent band.
 */
export function duolingoToIelts(det?: number | null): number | null {
  if (det === null || det === undefined || Number.isNaN(det) || det < 10) return null;
  for (const row of DUOLINGO_IELTS_CONCORDANCE) {
    if (det >= row.minDet) return row.ielts;
  }
  return 3.5;
}

/**
 * Convert CEFR string (e.g. "B2", "C1") to approximate IELTS band.
 */
export function cefrToIelts(cefr?: string | null): number | null {
  if (!cefr) return null;
  const upper = cefr.trim().toUpperCase();
  return CEFR_TO_IELTS[upper] ?? null;
}

/**
 * Convert ACT Composite score (1-36) to SAT equivalent (400-1600).
 */
export function actToSat(act?: number | null): number | null {
  if (act === null || act === undefined || Number.isNaN(act)) return null;
  const rounded = Math.round(act);
  if (rounded < 9) return 550;
  if (rounded > 36) return 1600;
  return ACT_TO_SAT_CONCORDANCE[rounded] ?? null;
}

/**
 * Pick the student's best available English score converted to IELTS band scale.
 */
export function getBestEnglishAsIelts(profile: FitProfileInput): {
  ieltsEquivalent: number | null;
  sourceLabel: string | null;
} {
  const candidates: Array<{ ielts: number; label: string }> = [];

  if (typeof profile.ieltsOverall === 'number' && !Number.isNaN(profile.ieltsOverall) && profile.ieltsOverall > 0) {
    candidates.push({ ielts: profile.ieltsOverall, label: `IELTS ${profile.ieltsOverall}` });
  }
  const fromToefl = toeflToIelts(profile.toeflTotal);
  if (fromToefl !== null) {
    candidates.push({
      ielts: fromToefl,
      label: `TOEFL ${profile.toeflTotal} (~IELTS ${fromToefl})`,
    });
  }
  const fromDet = duolingoToIelts(profile.duolingo);
  if (fromDet !== null) {
    candidates.push({
      ielts: fromDet,
      label: `DET ${profile.duolingo} (~IELTS ${fromDet})`,
    });
  }

  if (candidates.length === 0) return { ieltsEquivalent: null, sourceLabel: null };
  candidates.sort((a, b) => b.ielts - a.ielts);
  return { ieltsEquivalent: candidates[0].ielts, sourceLabel: candidates[0].label };
}

/**
 * Determine the minimum required English score in IELTS-equivalent units for a university.
 */
export function getRequiredEnglishAsIelts(req?: FitUniversityInput['requirement']): {
  minIelts: number | null;
  label: string | null;
} {
  if (!req) return { minIelts: null, label: null };
  if (typeof req.minIELTS === 'number' && req.minIELTS > 0) {
    return { minIelts: req.minIELTS, label: `IELTS ${req.minIELTS}` };
  }
  const fromToefl = toeflToIelts(req.minTOEFL);
  if (fromToefl !== null) {
    return { minIelts: fromToefl, label: `TOEFL ${req.minTOEFL} (~IELTS ${fromToefl})` };
  }
  const fromDet = duolingoToIelts(req.minDuolingo);
  if (fromDet !== null) {
    return { minIelts: fromDet, label: `DET ${req.minDuolingo} (~IELTS ${fromDet})` };
  }
  const fromCefr = cefrToIelts(req.minCEFR);
  if (fromCefr !== null) {
    return { minIelts: fromCefr, label: `CEFR ${req.minCEFR} (~IELTS ${fromCefr})` };
  }
  return { minIelts: null, label: null };
}

/**
 * Pick the student's best SAT / ACT score normalized to SAT 1600 scale.
 */
export function getBestStandardizedAsSat(profile: FitProfileInput): {
  satEquivalent: number | null;
  label: string | null;
} {
  const candidates: Array<{ sat: number; label: string }> = [];
  if (typeof profile.satTotal === 'number' && !Number.isNaN(profile.satTotal) && profile.satTotal > 0) {
    candidates.push({ sat: profile.satTotal, label: `SAT ${profile.satTotal}` });
  }
  const fromAct = actToSat(profile.actScore);
  if (fromAct !== null) {
    candidates.push({ sat: fromAct, label: `ACT ${profile.actScore} (~SAT ${fromAct})` });
  }
  if (candidates.length === 0) return { satEquivalent: null, label: null };
  candidates.sort((a, b) => b.sat - a.sat);
  return { satEquivalent: candidates[0].sat, label: candidates[0].label };
}

/**
 * Calculate capped portfolio bonus points from a student's achievements.
 */
export function calculatePortfolioBonus(
  achievements?: FitProfileInput['achievements']
): number {
  if (!achievements || achievements.length === 0) return 0;
  let total = 0;
  for (const item of achievements) {
    const levelWeight =
      PORTFOLIO_CONFIG.levelWeights[item.level as AchievementLevel] ??
      PORTFOLIO_CONFIG.levelWeights.SCHOOL;
    const typeWeight =
      PORTFOLIO_CONFIG.typeWeights[item.type as AchievementType] ??
      PORTFOLIO_CONFIG.typeWeights.OTHER;
    total += levelWeight * typeWeight;
  }
  const rounded = Math.round(total * 10) / 10;
  return Math.min(PORTFOLIO_CONFIG.maxBonusPoints, rounded);
}

function evaluateThreshold(
  studentVal: number | null,
  requiredVal: number | null,
  metBuffer: number,
  closeMargin: number
): CriterionStatus {
  if (requiredVal === null || requiredVal === undefined) return 'UNKNOWN';
  if (studentVal === null || studentVal === undefined) return 'UNKNOWN';
  if (studentVal >= requiredVal + metBuffer) return 'MET';
  if (studentVal >= requiredVal - closeMargin) return 'CLOSE';
  return 'NOT_MET';
}

function getEffectiveIntendedMajors(profile: FitProfileInput): string[] {
  const list = Array.isArray(profile.intendedMajors)
    ? profile.intendedMajors.map((m) => m.trim()).filter(Boolean)
    : [];
  if (profile.intendedMajor && profile.intendedMajor.trim()) {
    const first = profile.intendedMajor.trim();
    if (!list.some((m) => m.toLowerCase() === first.toLowerCase())) {
      list.unshift(first);
    }
  }
  return list.slice(0, 3);
}

function matchesMajor(
  intendedMajors: string[],
  programs?: FitUniversityInput['programs']
): { matched: boolean | null; matchedLabel: string | null } {
  if (intendedMajors.length === 0 || !programs || programs.length === 0) {
    return { matched: null, matchedLabel: null };
  }

  for (const rawQuery of intendedMajors) {
    const query = rawQuery.trim().toLowerCase();
    const tokens = query
      .split(/[\s,;/]+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2);
    if (tokens.length === 0) continue;

    const hit = programs.find((prog) => {
      const name = prog.name.toLowerCase();
      const cat = (prog.majorCategory || '').toLowerCase();
      if (
        name.includes(query) ||
        query.includes(name) ||
        (cat && (cat.includes(query) || query.includes(cat)))
      ) {
        return true;
      }
      return tokens.some((token) => name.includes(token) || (cat && cat.includes(token)));
    });
    if (hit) {
      return { matched: true, matchedLabel: rawQuery };
    }
  }

  return { matched: false, matchedLabel: null };
}

/**
 * Pure function: calculates university admission fit level, per-criterion breakdown,
 * portfolio bonus handling, and actionable improvement suggestions.
 */
export function calculateUniversityFit(
  profile: FitProfileInput,
  university: FitUniversityInput
): FitResult {
  const req = university.requirement ?? {};
  const criteria: CriterionBreakdown[] = [];
  const improvements: ImprovementTip[] = [];

  // 1. English test (Hard requirement when specified)
  const studentEng = getBestEnglishAsIelts(profile);
  const reqEng = getRequiredEnglishAsIelts(req);
  const englishApplicable = reqEng.minIelts !== null;
  const englishStatus: CriterionStatus = englishApplicable
    ? evaluateThreshold(
        studentEng.ieltsEquivalent,
        reqEng.minIelts,
        FIT_MARGINS.englishIelts.metBuffer,
        FIT_MARGINS.englishIelts.closeMargin
      )
    : 'UNKNOWN';

  criteria.push({
    key: 'english',
    status: englishStatus,
    hardRequirement: englishApplicable,
    applicable: englishApplicable,
    studentValue: studentEng.sourceLabel,
    requiredValue: reqEng.label,
  });

  if (englishApplicable && reqEng.minIelts !== null) {
    if (studentEng.ieltsEquivalent === null) {
      improvements.push({
        key: 'english',
        code: 'ADD_ENGLISH',
        target: `${reqEng.minIelts}`,
        textUz: `Ingliz tili sertifikatini kiriting (kamida ${reqEng.label})`,
        textRu: `Добавьте сертификат английского языка (минимум ${reqEng.label})`,
        textEn: `Add an English proficiency score (minimum ${reqEng.label})`,
      });
    } else if (studentEng.ieltsEquivalent < reqEng.minIelts) {
      const diff = Math.round((reqEng.minIelts - studentEng.ieltsEquivalent) * 10) / 10;
      improvements.push({
        key: 'english',
        code: 'IMPROVE_ENGLISH',
        delta: diff,
        textUz: `IELTS darajasini kamida ${diff} ballga oshiring (maqsad: ${reqEng.minIelts})`,
        textRu: `Повысьте уровень IELTS минимум на ${diff} балла (цель: ${reqEng.minIelts})`,
        textEn: `Improve your IELTS equivalent by at least ${diff} (target: ${reqEng.minIelts})`,
      });
    }
  }

  // 2. Standardized Test: SAT / ACT (Hard requirement when specified)
  const studentSat = getBestStandardizedAsSat(profile);
  const reqSatVal =
    typeof req.minSAT === 'number' && req.minSAT > 0
      ? req.minSAT
      : actToSat(req.minACT);
  const reqSatLabel =
    typeof req.minSAT === 'number' && req.minSAT > 0
      ? `SAT ${req.minSAT}`
      : typeof req.minACT === 'number' && req.minACT > 0
        ? `ACT ${req.minACT} (~SAT ${reqSatVal})`
        : null;
  const satApplicable = reqSatVal !== null;
  const satStatus: CriterionStatus = satApplicable
    ? evaluateThreshold(
        studentSat.satEquivalent,
        reqSatVal,
        FIT_MARGINS.sat.metBuffer,
        FIT_MARGINS.sat.closeMargin
      )
    : 'UNKNOWN';

  criteria.push({
    key: 'standardizedTest',
    status: satStatus,
    hardRequirement: satApplicable,
    applicable: satApplicable,
    studentValue: studentSat.label,
    requiredValue: reqSatLabel,
  });

  if (satApplicable && reqSatVal !== null) {
    if (studentSat.satEquivalent === null) {
      improvements.push({
        key: 'standardizedTest',
        code: 'ADD_SAT',
        target: `${reqSatVal}`,
        textUz: `SAT yoki ACT natijangizni kiriting (talab: ${reqSatLabel})`,
        textRu: `Добавьте результат SAT или ACT (требуется: ${reqSatLabel})`,
        textEn: `Add your SAT or ACT score (required: ${reqSatLabel})`,
      });
    } else if (studentSat.satEquivalent < reqSatVal) {
      const diff = reqSatVal - studentSat.satEquivalent;
      improvements.push({
        key: 'standardizedTest',
        code: 'IMPROVE_SAT',
        delta: diff,
        textUz: `SAT balingizni kamida ${diff} ballga oshiring (maqsad: ${reqSatVal})`,
        textRu: `Повысьте балл SAT минимум на ${diff} (цель: ${reqSatVal})`,
        textEn: `Increase your SAT score by at least ${diff} points (target: ${reqSatVal})`,
      });
    }
  }

  // 3. DTM (Hard requirement when specified)
  const dtmApplicable = typeof req.minDTM === 'number' && req.minDTM > 0;
  const studentDtm =
    typeof profile.dtmScore === 'number' && !Number.isNaN(profile.dtmScore)
      ? profile.dtmScore
      : null;
  const dtmStatus: CriterionStatus = dtmApplicable
    ? evaluateThreshold(
        studentDtm,
        req.minDTM ?? null,
        FIT_MARGINS.dtm.metBuffer,
        FIT_MARGINS.dtm.closeMargin
      )
    : 'UNKNOWN';

  criteria.push({
    key: 'dtm',
    status: dtmStatus,
    hardRequirement: dtmApplicable,
    applicable: dtmApplicable,
    studentValue: studentDtm !== null ? `${studentDtm}` : null,
    requiredValue: dtmApplicable ? `${req.minDTM}` : null,
  });

  if (dtmApplicable && req.minDTM != null) {
    if (studentDtm === null) {
      improvements.push({
        key: 'dtm',
        code: 'ADD_DTM',
        target: `${req.minDTM}`,
        textUz: `DTM (UZBMB) balingizni kiriting (kamida ${req.minDTM})`,
        textRu: `Укажите ваш балл ДТМ (минимум ${req.minDTM})`,
        textEn: `Enter your DTM score (minimum ${req.minDTM})`,
      });
    } else if (studentDtm < req.minDTM) {
      const diff = Math.round((req.minDTM - studentDtm) * 10) / 10;
      improvements.push({
        key: 'dtm',
        code: 'IMPROVE_DTM',
        delta: diff,
        textUz: `DTM balingizni ${diff} ballga oshiring (maqsad: ${req.minDTM})`,
        textRu: `Повысьте балл ДТМ на ${diff} (цель: ${req.minDTM})`,
        textEn: `Increase your DTM score by ${diff} points (target: ${req.minDTM})`,
      });
    }
  }

  // 4. GPA (Normalized to 4.0)
  const gpaApplicable = typeof req.minGPA === 'number' && req.minGPA > 0;
  const normalizedGpa = normalizeGpaTo4(profile.gpa, profile.gpaScale);
  const gpaStatus: CriterionStatus = gpaApplicable
    ? evaluateThreshold(
        normalizedGpa,
        req.minGPA ?? null,
        FIT_MARGINS.gpa.metBuffer,
        FIT_MARGINS.gpa.closeMargin
      )
    : 'UNKNOWN';

  criteria.push({
    key: 'gpa',
    status: gpaStatus,
    hardRequirement: false,
    applicable: gpaApplicable,
    studentValue:
      normalizedGpa !== null
        ? `${normalizedGpa.toFixed(2)} / 4.0`
        : null,
    requiredValue: gpaApplicable && req.minGPA ? `${req.minGPA.toFixed(2)} / 4.0` : null,
  });

  if (gpaApplicable && req.minGPA != null) {
    if (normalizedGpa === null) {
      improvements.push({
        key: 'gpa',
        code: 'ADD_GPA',
        target: `${req.minGPA.toFixed(2)}`,
        textUz: `O'rtacha baho (GPA) ni kiriting (kamida ${req.minGPA.toFixed(2)} / 4.0)`,
        textRu: `Укажите ваш GPA (минимум ${req.minGPA.toFixed(2)} / 4.0)`,
        textEn: `Add your GPA (minimum ${req.minGPA.toFixed(2)} / 4.0)`,
      });
    } else if (normalizedGpa < req.minGPA) {
      const diff = Math.round((req.minGPA - normalizedGpa) * 100) / 100;
      improvements.push({
        key: 'gpa',
        code: 'IMPROVE_GPA',
        delta: diff,
        textUz: `GPA ko'rsatkichini ${diff.toFixed(2)} ga oshiring (4.0 shkalada ${req.minGPA.toFixed(2)})`,
        textRu: `Повысьте GPA на ${diff.toFixed(2)} (цель: ${req.minGPA.toFixed(2)} из 4.0)`,
        textEn: `Raise your GPA by ${diff.toFixed(2)} (target: ${req.minGPA.toFixed(2)} / 4.0)`,
      });
    }
  }

  // 5. Budget vs Tuition
  const tuitionMin =
    typeof university.tuitionMinUSD === 'number' && university.tuitionMinUSD >= 0
      ? university.tuitionMinUSD
      : typeof university.tuitionInternationalUSD === 'number' && university.tuitionInternationalUSD >= 0
        ? university.tuitionInternationalUSD
        : null;
  const budgetApplicable = tuitionMin !== null;
  const studentBudget =
    typeof profile.budgetMaxUSD === 'number' && !Number.isNaN(profile.budgetMaxUSD) && profile.budgetMaxUSD >= 0
      ? profile.budgetMaxUSD
      : null;
  const budgetStatus: CriterionStatus = budgetApplicable
    ? evaluateThreshold(
        studentBudget,
        tuitionMin,
        FIT_MARGINS.budgetUSD.metBuffer,
        FIT_MARGINS.budgetUSD.closeMargin
      )
    : 'UNKNOWN';

  criteria.push({
    key: 'budget',
    status: budgetStatus,
    hardRequirement: false,
    applicable: budgetApplicable,
    studentValue: studentBudget !== null ? `$${studentBudget.toLocaleString('en-US')}` : null,
    requiredValue: tuitionMin !== null ? `$${tuitionMin.toLocaleString('en-US')}` : null,
    note: university.financialAidAvailable ? 'Financial aid / scholarship available' : undefined,
  });

  if (budgetApplicable && tuitionMin !== null && studentBudget !== null && studentBudget < tuitionMin) {
    const gap = Math.round(tuitionMin - studentBudget);
    improvements.push({
      key: 'budget',
      code: 'INCREASE_BUDGET_OR_AID',
      delta: gap,
      textUz: university.financialAidAvailable
        ? `Yillik byudjetga $${gap.toLocaleString('en-US')} yetmayapti — grant/stipendiya dasturlariga hujjat topshiring`
        : `Yillik byudjetni kamida $${gap.toLocaleString('en-US')} ga oshirish talab etiladi`,
      textRu: university.financialAidAvailable
        ? `Не хватает $${gap.toLocaleString('en-US')} в год — подайте заявку на грант или стипендию`
        : `Необходимо увеличить годовой бюджет минимум на $${gap.toLocaleString('en-US')}`,
      textEn: university.financialAidAvailable
        ? `Budget is $${gap.toLocaleString('en-US')} below tuition — apply for scholarships/financial aid`
        : `Annual budget is $${gap.toLocaleString('en-US')} below minimum tuition`,
    });
  }

  // 6. Major availability
  const intendedMajors = getEffectiveIntendedMajors(profile);
  const majorCheck = matchesMajor(intendedMajors, university.programs);
  const majorApplicable =
    intendedMajors.length > 0 &&
    Boolean(university.programs && university.programs.length > 0);
  const majorStatus: CriterionStatus =
    majorCheck.matched === null ? 'UNKNOWN' : majorCheck.matched ? 'MET' : 'NOT_MET';
  const intendedLabel = intendedMajors.join(', ') || null;

  criteria.push({
    key: 'major',
    status: majorStatus,
    hardRequirement: false,
    applicable: majorApplicable,
    studentValue: intendedLabel,
    requiredValue:
      university.programs && university.programs.length > 0
        ? `${university.programs.length} programs`
        : null,
  });

  if (majorStatus === 'NOT_MET' && intendedLabel) {
    improvements.push({
      key: 'major',
      code: 'CHECK_MAJOR',
      textUz: `"${intendedLabel}" yo'nalishi mavjud dasturlar orasida topilmadi — muqobil yo'nalishlarni ko'ring`,
      textRu: `Направление «${intendedLabel}» не найдено — рассмотрите смежные программы`,
      textEn: `"${intendedLabel}" was not found in listed programs — check related majors`,
    });
  }

  // Aggregate base fit
  const applicableReqCriteria = criteria.filter(
    (c) => c.applicable && c.key !== 'major'
  );
  const knownReqCriteria = applicableReqCriteria.filter((c) => c.status !== 'UNKNOWN');

  const hardNotMet = criteria.some((c) => c.hardRequirement && c.status === 'NOT_MET');
  const budgetHardFail = budgetStatus === 'NOT_MET' && !university.financialAidAvailable;
  const anyNotMet = criteria.some((c) => c.status === 'NOT_MET');
  const anyClose = criteria.some((c) => c.status === 'CLOSE');

  let baseFit: OverallFit;

  if (hardNotMet || budgetHardFail) {
    // Even if other fields are missing, failing a hard requirement or un-aided tuition makes fit LOW.
    baseFit = 'LOW';
  } else if (
    knownReqCriteria.length === 0 ||
    knownReqCriteria.length < Math.ceil(applicableReqCriteria.length / 2)
  ) {
    baseFit = 'INSUFFICIENT_DATA';
  } else if (anyNotMet) {
    // e.g. GPA NOT_MET, or budget NOT_MET with financial aid available, or major NOT_MET
    const nonMajorNotMet = criteria.filter(
      (c) => c.key !== 'major' && c.status === 'NOT_MET'
    );
    if (gpaStatus === 'NOT_MET' && nonMajorNotMet.length >= 1) {
      baseFit = 'LOW';
    } else {
      // budget NOT_MET with financial aid OR major NOT_MET alone -> BORDERLINE
      baseFit = 'BORDERLINE';
    }
  } else if (anyClose || knownReqCriteria.length < applicableReqCriteria.length) {
    baseFit = 'BORDERLINE';
  } else {
    baseFit = 'STRONG';
  }

  // Portfolio bonus
  const portfolioBonus = calculatePortfolioBonus(profile.achievements);
  let overallFit: OverallFit = baseFit;
  let portfolioUpgraded = false;

  // Portfolio can ONLY upgrade BORDERLINE -> STRONG, never LOW -> anything,
  // and NEVER if any hard requirement (language test or mandatory exam) is CLOSE or NOT_MET,
  // or if a hard requirement is still UNKNOWN.
  const hardUnmetOrUnknown = criteria.some(
    (c) => c.hardRequirement && (c.status === 'CLOSE' || c.status === 'NOT_MET' || c.status === 'UNKNOWN')
  );

  if (
    baseFit === 'BORDERLINE' &&
    portfolioBonus >= PORTFOLIO_CONFIG.upgradeThreshold &&
    !hardUnmetOrUnknown
  ) {
    overallFit = 'STRONG';
    portfolioUpgraded = true;
  }

  const fitRank: Record<OverallFit, number> = {
    STRONG: 300,
    BORDERLINE: 200,
    INSUFFICIENT_DATA: 100,
    LOW: 0,
  };
  const metCount = criteria.filter((c) => c.status === 'MET').length;
  const majorBoost = majorStatus === 'MET' ? 15 : 0;
  const sortScore = fitRank[overallFit] + metCount * 10 + majorBoost + portfolioBonus;

  return {
    overallFit,
    baseFit,
    portfolioBonus,
    portfolioUpgraded,
    criteria,
    improvements,
    disclaimer: FIT_DISCLAIMER.uz,
    sortScore,
  };
}
