import { calculateFitForItem, getDisplayTuitionUSD } from './compact-fit';
import type { FitProfileInput } from './fit';
import type { CompactUniversityIndexItem } from './types';

export function rankForProfile(items: CompactUniversityIndexItem[], profile: FitProfileInput) {
  return items.map((university) => {
    const fit = calculateFitForItem(profile, university);
    const country = profile.targetCountries?.includes(university.country) ? 4 : 0;
    const aid = profile.needsScholarship && university.financialAidAvailable ? 3 : 0;
    return { university, fit, order: fit.sortScore + country + aid };
  }).sort((a, b) => b.order - a.order ||
    (a.university.rankPosition ?? Infinity) - (b.university.rankPosition ?? Infinity));
}

export function similarUniversities(reference: CompactUniversityIndexItem, items: CompactUniversityIndexItem[]) {
  const price = getDisplayTuitionUSD(reference);
  return items.filter((item) => item.slug !== reference.slug).flatMap((university) => {
    const major = university.majorCategories.find((category) => reference.majorCategories.includes(category));
    const tuition = getDisplayTuitionUSD(university);
    const similarCost = price !== null && tuition !== null && Math.abs(tuition - price) <= Math.max(1000, price * 0.25);
    const sameCountry = university.country === reference.country;
    const similarEnglish = university.minIELTS !== null && reference.minIELTS !== null &&
      Math.abs(university.minIELTS - reference.minIELTS) <= 0.5;
    const score = Number(Boolean(major)) * 3 + Number(similarCost) * 2 + Number(sameCountry) + Number(similarEnglish);
    return score ? [{ university, major, similarCost, sameCountry, similarEnglish, score }] : [];
  }).sort((a, b) => b.score - a.score).slice(0, 3);
}

export function daysUntil(date: string, now = Date.now()) {
  return Math.max(0, Math.ceil((Date.parse(date) - now) / 86_400_000));
}
