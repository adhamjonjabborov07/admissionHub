import { describe, expect, it } from 'vitest';
import {
  actToSat,
  calculatePortfolioBonus,
  calculateUniversityFit,
  cefrToIelts,
  duolingoToIelts,
  getBestEnglishAsIelts,
  getBestStandardizedAsSat,
  normalizeGpaTo4,
  toeflToIelts,
  type FitProfileInput,
  type FitUniversityInput,
} from './fit';
import { FIT_DISCLAIMER, PORTFOLIO_CONFIG } from './fit-config';

const sampleUniversity: FitUniversityInput = {
  slug: 'nu-kz',
  nameEn: 'Nazarbayev University',
  tuitionMinUSD: 15000,
  tuitionMaxUSD: 15000,
  financialAidAvailable: true,
  requirement: {
    minIELTS: 6.0,
    minSAT: 1240,
    minGPA: 3.2,
  },
  programs: [
    { name: 'Computer Science', degreeLevel: 'BACHELOR' },
    { name: 'Economics', degreeLevel: 'BACHELOR' },
  ],
};

describe('normalizeGpaTo4', () => {
  it('keeps 4.0 scale unchanged', () => {
    expect(normalizeGpaTo4(3.6, 4)).toBe(3.6);
  });

  it('converts 5.0 Uzbek school scale to 4.0', () => {
    expect(normalizeGpaTo4(5.0, 5)).toBe(4.0);
    expect(normalizeGpaTo4(4.5, 5)).toBe(3.6);
    expect(normalizeGpaTo4(4.0, 5)).toBe(3.2);
  });

  it('converts 100-point scale to 4.0', () => {
    expect(normalizeGpaTo4(85, 100)).toBe(3.4);
    expect(normalizeGpaTo4(100, 100)).toBe(4.0);
  });

  it('converts 10-point scale to 4.0', () => {
    expect(normalizeGpaTo4(8.0, 10)).toBe(3.2);
  });

  it('returns null for missing or negative GPA', () => {
    expect(normalizeGpaTo4(null, 4)).toBeNull();
    expect(normalizeGpaTo4(undefined, 5)).toBeNull();
    expect(normalizeGpaTo4(-1, 4)).toBeNull();
  });

  it('clamps GPA above scale maximum to 4.0', () => {
    expect(normalizeGpaTo4(4.8, 4)).toBe(4.0);
  });
});

describe('English and standardized test conversions', () => {
  it('converts TOEFL iBT to IELTS equivalent', () => {
    expect(toeflToIelts(102)).toBe(7.5);
    expect(toeflToIelts(80)).toBe(6.5);
    expect(toeflToIelts(60)).toBe(6.0);
    expect(toeflToIelts(null)).toBeNull();
  });

  it('converts Duolingo DET to IELTS equivalent', () => {
    expect(duolingoToIelts(125)).toBe(7.0);
    expect(duolingoToIelts(105)).toBe(6.0);
    expect(duolingoToIelts(95)).toBe(5.5);
    expect(duolingoToIelts(null)).toBeNull();
  });

  it('converts CEFR levels to IELTS', () => {
    expect(cefrToIelts('B2')).toBe(5.5);
    expect(cefrToIelts('c1')).toBe(7.0);
    expect(cefrToIelts('INVALID')).toBeNull();
  });

  it('converts ACT to SAT equivalent', () => {
    expect(actToSat(26)).toBe(1240);
    expect(actToSat(36)).toBe(1590);
    expect(actToSat(null)).toBeNull();
  });

  it('picks the best available English score across IELTS, TOEFL, Duolingo', () => {
    const best = getBestEnglishAsIelts({
      ieltsOverall: 5.5,
      toeflTotal: 95, // ~7.0
      duolingo: 105, // ~6.0
    });
    expect(best.ieltsEquivalent).toBe(7.0);
    expect(best.sourceLabel).toContain('TOEFL 95');
  });

  it('picks the best available standardized score across SAT and ACT', () => {
    const best = getBestStandardizedAsSat({
      satTotal: 1180,
      actScore: 28, // 1310
    });
    expect(best.satEquivalent).toBe(1310);
  });
});

describe('calculatePortfolioBonus', () => {
  it('returns 0 for empty achievements', () => {
    expect(calculatePortfolioBonus([])).toBe(0);
    expect(calculatePortfolioBonus(undefined)).toBe(0);
  });

  it('computes weighted level x type bonus and caps at maxBonusPoints', () => {
    const small = calculatePortfolioBonus([
      { type: 'VOLUNTEERING', level: 'SCHOOL' },
    ]);
    expect(small).toBe(2);

    const capped = calculatePortfolioBonus([
      { type: 'OLYMPIAD', level: 'INTERNATIONAL' }, // 21
      { type: 'RESEARCH', level: 'INTERNATIONAL' }, // 19.6
    ]);
    expect(capped).toBe(PORTFOLIO_CONFIG.maxBonusPoints);
  });
});

describe('calculateUniversityFit', () => {
  it('returns STRONG when all requirements and budget are MET', () => {
    const profile: FitProfileInput = {
      gpa: 4.5,
      gpaScale: 5, // 3.6 / 4.0
      ieltsOverall: 7.0,
      satTotal: 1350,
      budgetMaxUSD: 20000,
      intendedMajor: 'Computer Science',
    };
    const res = calculateUniversityFit(profile, sampleUniversity);
    expect(res.overallFit).toBe('STRONG');
    expect(res.disclaimer).toBe(FIT_DISCLAIMER.uz);
    expect(res.criteria.filter((c) => c.applicable).every((c) => c.status === 'MET')).toBe(true);
  });

  it('returns INSUFFICIENT_DATA when profile is completely empty', () => {
    const res = calculateUniversityFit({}, sampleUniversity);
    expect(res.overallFit).toBe('INSUFFICIENT_DATA');
  });

  it('returns INSUFFICIENT_DATA when fewer than half of required criteria are provided and none fail', () => {
    const res = calculateUniversityFit(
      { gpa: 3.8, gpaScale: 4 },
      sampleUniversity
    );
    expect(res.overallFit).toBe('INSUFFICIENT_DATA');
  });

  it('returns LOW when a hard requirement (IELTS) is NOT_MET even if other scores are missing', () => {
    const res = calculateUniversityFit(
      { ieltsOverall: 4.5 },
      sampleUniversity
    );
    expect(res.overallFit).toBe('LOW');
    expect(res.improvements.some((i) => i.code === 'IMPROVE_ENGLISH')).toBe(true);
  });

  it('returns BORDERLINE when IELTS is within closeMargin (5.5 vs 6.0) and other metrics MET', () => {
    const res = calculateUniversityFit(
      {
        ieltsOverall: 5.5,
        satTotal: 1300,
        gpa: 3.7,
        gpaScale: 4,
        budgetMaxUSD: 16000,
        intendedMajor: 'Computer Science',
      },
      sampleUniversity
    );
    expect(res.overallFit).toBe('BORDERLINE');
  });

  it('NEVER allows portfolio to upgrade LOW fit (hard requirement failed)', () => {
    const res = calculateUniversityFit(
      {
        ieltsOverall: 4.5, // NOT_MET
        satTotal: 1450,
        gpa: 4.0,
        gpaScale: 4,
        budgetMaxUSD: 20000,
        achievements: [
          { type: 'OLYMPIAD', level: 'INTERNATIONAL' },
          { type: 'RESEARCH', level: 'INTERNATIONAL' },
        ],
      },
      sampleUniversity
    );
    expect(res.baseFit).toBe('LOW');
    expect(res.overallFit).toBe('LOW');
    expect(res.portfolioUpgraded).toBe(false);
  });

  it('NEVER allows portfolio to override a missed hard requirement (CLOSE IELTS or SAT)', () => {
    const res = calculateUniversityFit(
      {
        ieltsOverall: 5.5, // CLOSE on hard language requirement
        satTotal: 1350,
        gpa: 3.9,
        gpaScale: 4,
        budgetMaxUSD: 20000,
        achievements: [{ type: 'OLYMPIAD', level: 'INTERNATIONAL' }],
      },
      sampleUniversity
    );
    expect(res.baseFit).toBe('BORDERLINE');
    expect(res.overallFit).toBe('BORDERLINE');
    expect(res.portfolioUpgraded).toBe(false);
  });

  it('ALLOWS portfolio to upgrade BORDERLINE -> STRONG when soft criteria (GPA/budget/major) caused BORDERLINE', () => {
    const res = calculateUniversityFit(
      {
        ieltsOverall: 7.0,
        satTotal: 1320,
        gpa: 3.0, // CLOSE (3.2 - 0.3 = 2.9)
        gpaScale: 4,
        budgetMaxUSD: 16000,
        intendedMajor: 'Computer Science',
        achievements: [{ type: 'OLYMPIAD', level: 'NATIONAL' }], // 8 * 1.5 = 12 >= 10
      },
      sampleUniversity
    );
    expect(res.baseFit).toBe('BORDERLINE');
    expect(res.overallFit).toBe('STRONG');
    expect(res.portfolioUpgraded).toBe(true);
    expect(res.portfolioBonus).toBe(12);
  });

  it('does NOT upgrade BORDERLINE -> STRONG if portfolio bonus is below upgradeThreshold', () => {
    const res = calculateUniversityFit(
      {
        ieltsOverall: 7.0,
        satTotal: 1320,
        gpa: 3.0,
        gpaScale: 4,
        budgetMaxUSD: 16000,
        achievements: [{ type: 'VOLUNTEERING', level: 'SCHOOL' }], // 2 < 10
      },
      sampleUniversity
    );
    expect(res.baseFit).toBe('BORDERLINE');
    expect(res.overallFit).toBe('BORDERLINE');
    expect(res.portfolioUpgraded).toBe(false);
  });

  it('handles DTM-based local universities properly', () => {
    const tuit: FitUniversityInput = {
      slug: 'tuit',
      tuitionMinUSD: 1100,
      financialAidAvailable: true,
      requirement: {
        minDTM: 145,
        minGPA: 2.5,
      },
      programs: [{ name: 'Software Engineering' }],
    };

    const strong = calculateUniversityFit(
      { dtmScore: 160, gpa: 4.0, gpaScale: 5, budgetMaxUSD: 1500, intendedMajor: 'Software' },
      tuit
    );
    expect(strong.overallFit).toBe('STRONG');

    const close = calculateUniversityFit(
      { dtmScore: 135, gpa: 4.0, gpaScale: 5, budgetMaxUSD: 1500 },
      tuit
    );
    expect(close.overallFit).toBe('BORDERLINE');

    const low = calculateUniversityFit(
      { dtmScore: 100, gpa: 4.0, gpaScale: 5, budgetMaxUSD: 1500 },
      tuit
    );
    expect(low.overallFit).toBe('LOW');
  });

  it('evaluates budget NOT_MET as LOW when no financial aid is available', () => {
    const noAidUni: FitUniversityInput = {
      ...sampleUniversity,
      financialAidAvailable: false,
    };
    const res = calculateUniversityFit(
      {
        ieltsOverall: 7.0,
        satTotal: 1350,
        gpa: 3.8,
        gpaScale: 4,
        budgetMaxUSD: 5000, // 10k below 15k
      },
      noAidUni
    );
    expect(res.overallFit).toBe('LOW');
  });

  it('evaluates budget NOT_MET as BORDERLINE when financial aid is available and academic criteria MET', () => {
    const res = calculateUniversityFit(
      {
        ieltsOverall: 7.0,
        satTotal: 1350,
        gpa: 3.8,
        gpaScale: 4,
        budgetMaxUSD: 2000,
      },
      sampleUniversity
    );
    expect(res.overallFit).toBe('BORDERLINE');
    expect(res.improvements.some((i) => i.code === 'INCREASE_BUDGET_OR_AID')).toBe(true);
  });

  it('uses TOEFL or Duolingo automatically when IELTS is omitted', () => {
    const res = calculateUniversityFit(
      {
        toeflTotal: 95, // ~7.0 IELTS >= 6.0
        actScore: 28, // ~1310 SAT >= 1240
        gpa: 3.5,
        gpaScale: 4,
        budgetMaxUSD: 16000,
      },
      sampleUniversity
    );
    expect(res.overallFit).toBe('STRONG');
  });

  it('flags major mismatch in criteria and improvements', () => {
    const res = calculateUniversityFit(
      {
        ieltsOverall: 7.0,
        satTotal: 1350,
        gpa: 3.8,
        gpaScale: 4,
        budgetMaxUSD: 20000,
        intendedMajor: 'Medicine',
      },
      sampleUniversity
    );
    const majorCrit = res.criteria.find((c) => c.key === 'major');
    expect(majorCrit?.status).toBe('NOT_MET');
    expect(res.overallFit).toBe('BORDERLINE');
    expect(res.improvements.some((i) => i.code === 'CHECK_MAJOR')).toBe(true);
  });

  it('never exposes any acceptance probability percentage field', () => {
    const res = calculateUniversityFit(
      { ieltsOverall: 7.0, satTotal: 1400, gpa: 3.9, gpaScale: 4, budgetMaxUSD: 20000 },
      sampleUniversity
    );
    const serialized = JSON.stringify(res).toLowerCase();
    expect(serialized).not.toContain('probability');
    expect(serialized).not.toContain('chancepercent');
    expect(res.disclaimer).toContain('Rasmiy qaror universitet tomonidan qabul qilinadi');
  });
});
