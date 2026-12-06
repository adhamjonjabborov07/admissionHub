import { describe, it, expect } from 'vitest';
import {
  compareScoreRule,
  evaluateUniversityScoreRules,
  NO_OFFICIAL_FORMULA_MESSAGES,
  type ScoreRuleInput,
} from './score-formulas';
import { calculateUniversityFit } from './fit';

describe('Entry-Score Rules & Official Formula Evaluators', () => {
  it('returns fallback Uzbek message when no official formula is published', () => {
    const res = evaluateUniversityScoreRules([], { ieltsOverall: 7.0, satTotal: 1450 }, 'uz');
    expect(res.hasOfficialFormula).toBe(false);
    expect(res.noFormulaMessage).toBe("Rasmiy ball formulasi e'lon qilinmagan");
    expect(res.formulaDescription).toBe(NO_OFFICIAL_FORMULA_MESSAGES.uz);
  });

  it('compares ScoreRule accurately for MET, CLOSE, NOT_MET, and UNKNOWN', () => {
    const rule: ScoreRuleInput = {
      criterion: 'IELTS',
      minValue: 7.0,
      recommendedValue: 7.5,
      weightingFormula: null,
      formulaCode: null,
      sourceUrl: 'https://mitadmissions.org/apply/firstyear/tests-scores/',
      academicYear: '2026/2027',
    };
    expect(compareScoreRule(rule, { ieltsOverall: 7.5 }).status).toBe('MET');
    expect(compareScoreRule(rule, { ieltsOverall: 6.5 }).status).toBe('CLOSE');
    expect(compareScoreRule(rule, { ieltsOverall: 5.5 }).status).toBe('NOT_MET');
    expect(compareScoreRule(rule, {}).status).toBe('UNKNOWN');
  });

  it('evaluates IUT_ENTRANCE formula cleanly', () => {
    const rules: ScoreRuleInput[] = [
      {
        criterion: 'IELTS',
        minValue: 5.5,
        recommendedValue: null,
        weightingFormula: 'Math+Physics exam or SAT Math + IELTS 5.5',
        formulaCode: 'IUT_ENTRANCE',
        sourceUrl: 'https://inha.uz/admissions/tuitions/',
        academicYear: '2026/2027',
      },
    ];
    const pass = evaluateUniversityScoreRules(rules, { ieltsOverall: 6.0, satTotal: 1200 }, 'en');
    expect(pass.hasOfficialFormula).toBe(true);
    expect(pass.thresholdPassed).toBe(true);
    const fail = evaluateUniversityScoreRules(rules, { ieltsOverall: 4.5 }, 'en');
    expect(fail.thresholdPassed).toBe(false);
  });

  it('evaluates NU_ADMISSIONS formula for direct and NUFYP English gates', () => {
    const rules: ScoreRuleInput[] = [
      {
        criterion: 'IELTS',
        minValue: 6.5,
        recommendedValue: null,
        weightingFormula: 'SAT/ACT IELTS >= 6.5 or NUFYP IELTS >= 5.5',
        formulaCode: 'NU_ADMISSIONS',
        sourceUrl: 'https://nu.edu.kz',
        academicYear: '2026/2027',
      },
    ];
    expect(evaluateUniversityScoreRules(rules, { ieltsOverall: 6.5, satTotal: 1400 }).thresholdPassed).toBe(true);
    expect(evaluateUniversityScoreRules(rules, { ieltsOverall: 5.5 }).thresholdPassed).toBe(true);
    expect(evaluateUniversityScoreRules(rules, { ieltsOverall: 4.5 }).thresholdPassed).toBe(false);
    expect(evaluateUniversityScoreRules(rules, {}).thresholdPassed).toBeNull();
  });

  it('evaluates BILKENT_ATTESTAT formula across GPA, SAT, and IELTS', () => {
    const rules: ScoreRuleInput[] = [
      {
        criterion: 'SAT',
        minValue: 1000,
        recommendedValue: null,
        weightingFormula: 'SAT >= 1000 + GPA >= 3.0 + IELTS >= 6.5',
        formulaCode: 'BILKENT_ATTESTAT',
        sourceUrl: 'https://w3.bilkent.edu.tr/international/how-to-apply/',
        academicYear: '2026/2027',
      },
    ];
    expect(
      evaluateUniversityScoreRules(rules, { ieltsOverall: 6.5, gpa: 3.5, gpaScale: 4, satTotal: 1200 }).thresholdPassed
    ).toBe(true);
    expect(
      evaluateUniversityScoreRules(rules, { ieltsOverall: 6.5, gpa: 2.5, gpaScale: 4, satTotal: 1200 }).thresholdPassed
    ).toBe(false);
  });

  it('evaluates SABANCI_ELAE formula for SAT + TOEFL/IELTS threshold', () => {
    const rules: ScoreRuleInput[] = [
      {
        criterion: 'SAT',
        minValue: 1100,
        recommendedValue: null,
        weightingFormula: 'SAT >= 1100 + TOEFL >= 78',
        formulaCode: 'SABANCI_ELAE',
        sourceUrl: 'https://www.sabanciuniv.edu/en/prospective-students/international-students/undergraduate',
        academicYear: '2026/2027',
      },
    ];
    expect(evaluateUniversityScoreRules(rules, { satTotal: 1250, toeflTotal: 85 }).thresholdPassed).toBe(true);
    expect(evaluateUniversityScoreRules(rules, { satTotal: 1050, toeflTotal: 85 }).thresholdPassed).toBe(false);
  });

  it('evaluates TUM_VPD English STEM language check', () => {
    const rules: ScoreRuleInput[] = [
      {
        criterion: 'IELTS',
        minValue: 6.5,
        recommendedValue: null,
        weightingFormula: 'VPD + IELTS 6.5 or TOEFL 88',
        formulaCode: 'TUM_VPD',
        sourceUrl: 'https://www.tum.de/en/studies/fees/tuition',
        academicYear: '2026/2027',
      },
    ];
    expect(evaluateUniversityScoreRules(rules, { ieltsOverall: 6.5 }).thresholdPassed).toBe(true);
    expect(evaluateUniversityScoreRules(rules, { toeflTotal: 88 }).thresholdPassed).toBe(true);
    expect(evaluateUniversityScoreRules(rules, { ieltsOverall: 5.5 }).thresholdPassed).toBe(false);
  });

  it('evaluates WEBSTER_ENG direct vs ESL bridge vs below-min GPA', () => {
    const rules: ScoreRuleInput[] = [
      {
        criterion: 'IELTS',
        minValue: 6.0,
        recommendedValue: null,
        weightingFormula: 'GPA >= 2.5 & IELTS 6.0 (5.5 ESL bridge)',
        formulaCode: 'WEBSTER_ENG',
        sourceUrl: 'https://www.webster.uz',
        academicYear: '2026/2027',
      },
    ];
    expect(evaluateUniversityScoreRules(rules, { ieltsOverall: 6.0, gpa: 3.0, gpaScale: 4 }).thresholdPassed).toBe(true);
    expect(evaluateUniversityScoreRules(rules, { ieltsOverall: 5.5, gpa: 2.8, gpaScale: 4 }).thresholdPassed).toBe(true);
    expect(evaluateUniversityScoreRules(rules, { ieltsOverall: 6.5, gpa: 2.0, gpaScale: 4 }).thresholdPassed).toBe(false);
  });

  it('evaluates KFUPM_SAT 1350 threshold accurately', () => {
    const rules: ScoreRuleInput[] = [
      {
        criterion: 'SAT',
        minValue: 1350,
        recommendedValue: null,
        weightingFormula: 'SAT >= 1350 + Math test',
        formulaCode: 'KFUPM_SAT',
        sourceUrl: 'https://www.kfupm.edu.sa',
        academicYear: '2026/2027',
      },
    ];
    expect(evaluateUniversityScoreRules(rules, { satTotal: 1400 }).thresholdPassed).toBe(true);
    expect(evaluateUniversityScoreRules(rules, { satTotal: 1340 }).thresholdPassed).toBe(false);
    expect(evaluateUniversityScoreRules(rules, { satTotal: 1300 }).rules[0].status).toBe('CLOSE');
  });

  it('evaluates DEBRECEN_B2 and KU_KUAT official gates', () => {
    const debRule: ScoreRuleInput[] = [
      {
        criterion: 'IELTS',
        minValue: 5.5,
        recommendedValue: null,
        weightingFormula: null,
        formulaCode: 'DEBRECEN_B2',
        sourceUrl: 'https://edu.unideb.hu/p/application-requirements',
        academicYear: '2026/2027',
      },
    ];
    expect(evaluateUniversityScoreRules(debRule, { ieltsOverall: 5.5 }).thresholdPassed).toBe(true);
    expect(evaluateUniversityScoreRules(debRule, { toeflTotal: 60 }).thresholdPassed).toBe(false);

    const kuRule: ScoreRuleInput[] = [
      {
        criterion: 'IELTS',
        minValue: 6.0,
        recommendedValue: null,
        weightingFormula: null,
        formulaCode: 'KU_KUAT',
        sourceUrl: 'https://www.ku.ac.ae/undergraduate-admissions',
        academicYear: '2026/2027',
      },
    ];
    expect(evaluateUniversityScoreRules(kuRule, { ieltsOverall: 6.0 }).thresholdPassed).toBe(true);
    expect(evaluateUniversityScoreRules(kuRule, { toeflTotal: 79 }).thresholdPassed).toBe(true);
  });

  it('matches up to 3 intendedMajors and boosts sortScore via majorCategory', () => {
    const uni = {
      nameEn: 'Test Uni',
      tuitionMinUSD: 10000,
      requirement: { minIELTS: 6.0, minSAT: 1200 },
      programs: [
        { name: 'B.S. Mechanical Engineering', majorCategory: 'Engineering', degreeLevel: 'BACHELOR' },
      ],
    };
    const matchFit = calculateUniversityFit(
      { ieltsOverall: 7.0, satTotal: 1300, budgetMaxUSD: 15000, intendedMajors: ['Law', 'Engineering'] },
      uni
    );
    const missFit = calculateUniversityFit(
      { ieltsOverall: 7.0, satTotal: 1300, budgetMaxUSD: 15000, intendedMajors: ['Medicine'] },
      uni
    );
    expect(matchFit.criteria.find((c) => c.key === 'major')?.status).toBe('MET');
    expect(missFit.criteria.find((c) => c.key === 'major')?.status).toBe('NOT_MET');
    expect(matchFit.sortScore).toBeGreaterThan(missFit.sortScore);
  });
});
