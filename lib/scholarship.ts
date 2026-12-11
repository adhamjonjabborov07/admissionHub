import type { FitProfileInput } from './fit';

export interface ScholarshipCriteria {
  minIELTS?: number;
  minSAT?: number;
  majors?: string[];
  requiresFinancialNeed?: boolean;
  requiresSeparateApplication?: boolean;
  institutionAssessment?: boolean;
}

export interface ScholarshipEntry {
  id: string;
  name: string;
  coverageType: string;
  coveragePercent: number | null;
  coverageText: string;
  eligibilityText: string;
  criteria: ScholarshipCriteria;
  deadline: string | null;
  sourceUrl: string;
  lastVerifiedAt: string;
  academicYear: string | null;
}

export type ScholarshipMatch = 'eligible' | 'possible' | 'ineligible' | 'unknown';

export function matchScholarship(profile: FitProfileInput | null, criteria: ScholarshipCriteria): ScholarshipMatch {
  if (!profile || !Object.keys(criteria).length) return 'unknown';
  const checks: Array<boolean | null> = [];
  if (criteria.minIELTS != null) checks.push(profile.ieltsOverall == null ? null : profile.ieltsOverall >= criteria.minIELTS);
  if (criteria.minSAT != null) checks.push(profile.satTotal == null ? null : profile.satTotal >= criteria.minSAT);
  if (criteria.majors?.length) {
    const majors = profile.intendedMajors?.length ? profile.intendedMajors : [profile.intendedMajor];
    checks.push(majors.some(Boolean) ? criteria.majors.some((major) => majors.includes(major)) : null);
  }
  if (checks.includes(false)) return 'ineligible';
  if (criteria.requiresFinancialNeed || criteria.requiresSeparateApplication || criteria.institutionAssessment) return 'possible';
  if (checks.includes(null)) return checks.includes(true) ? 'possible' : 'unknown';
  return checks.length ? 'eligible' : 'unknown';
}
