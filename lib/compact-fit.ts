import type { CompactUniversityIndexItem, UniversitySummary } from '@/lib/types';
import {
  calculateUniversityFit,
  type FitProfileInput,
  type FitResult,
  type FitUniversityInput,
} from '@/lib/fit';

export function compactItemToFitInput(item: CompactUniversityIndexItem): FitUniversityInput {
  return {
    slug: item.slug,
    nameEn: item.nameEn,
    rankPosition: item.rankPosition,
    tuitionMinUSD: item.tuitionMinUSD,
    tuitionMaxUSD: item.tuitionMaxUSD,
    tuitionInternationalUSD: item.tuitionInternationalUSD,
    financialAidAvailable: item.financialAidAvailable,
    requirement: {
      minIELTS: item.minIELTS,
      minTOEFL: item.minTOEFL,
      minDuolingo: item.minDuolingo,
      minSAT: item.minSAT,
      minACT: item.minACT,
      minDTM: item.minDTM,
      minGPA: item.minGPA,
      minCEFR: item.minCEFR,
    },
    programs: item.programs.map((p) => ({
      name: p.name,
      majorCategory: p.majorCategory,
      degreeLevel: 'BACHELOR',
    })),
  };
}

export function calculateFitForItem(
  profile: FitProfileInput,
  item: CompactUniversityIndexItem | UniversitySummary
): FitResult {
  if ('requirement' in item) {
    return calculateUniversityFit(profile, item);
  }
  return calculateUniversityFit(profile, compactItemToFitInput(item));
}

export function getDisplayTuitionUSD(
  item: Pick<
    CompactUniversityIndexItem,
    'tuitionInternationalUSD' | 'tuitionMinUSD' | 'tuitionMaxUSD'
  >
): number | null {
  return item.tuitionInternationalUSD ?? item.tuitionMinUSD ?? item.tuitionMaxUSD ?? null;
}

export function getDisplayEnglishIelts(
  item: Pick<CompactUniversityIndexItem, 'minIELTS' | 'minTOEFL' | 'minDuolingo'>
): number | null {
  if (typeof item.minIELTS === 'number' && item.minIELTS > 0) return item.minIELTS;
  if (typeof item.minTOEFL === 'number' && item.minTOEFL > 0) {
    if (item.minTOEFL >= 110) return 8.0;
    if (item.minTOEFL >= 100) return 7.5;
    if (item.minTOEFL >= 90) return 7.0;
    if (item.minTOEFL >= 80) return 6.5;
    if (item.minTOEFL >= 60) return 6.0;
    return 5.5;
  }
  if (typeof item.minDuolingo === 'number' && item.minDuolingo > 0) {
    if (item.minDuolingo >= 135) return 7.5;
    if (item.minDuolingo >= 120) return 6.5;
    if (item.minDuolingo >= 105) return 6.0;
    return 5.5;
  }
  return null;
}
