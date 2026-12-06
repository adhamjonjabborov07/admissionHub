import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatUSD(amount?: number | null, unverifiedLabel = 'Tasdiqlanmagan'): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return unverifiedLabel;
  }
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

export function formatUZS(amount?: number | null, unverifiedLabel = 'Tasdiqlanmagan'): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return unverifiedLabel;
  }
  return `${Math.round(amount).toLocaleString('en-US')} UZS`;
}

export function formatTuitionLines(u: {
  tuitionDomesticUZS: number | null;
  tuitionDomesticAcademicYear: string | null;
  tuitionInternationalUSD: number | null;
  tuitionInternationalAcademicYear: string | null;
  tuitionMinUSD: number | null;
  tuitionMaxUSD: number | null;
}): Array<{ label: string; value: string; academicYear: string | null }> {
  const lines: Array<{ label: string; value: string; academicYear: string | null }> = [];
  if (u.tuitionDomesticUZS !== null) {
    lines.push({
      label: 'UZ',
      value: formatUZS(u.tuitionDomesticUZS),
      academicYear: u.tuitionDomesticAcademicYear,
    });
  }
  if (u.tuitionInternationalUSD !== null) {
    lines.push({
      label: 'INTL',
      value: formatUSD(u.tuitionInternationalUSD),
      academicYear: u.tuitionInternationalAcademicYear,
    });
  } else if (u.tuitionMinUSD !== null) {
    const val =
      u.tuitionMaxUSD && u.tuitionMaxUSD !== u.tuitionMinUSD
        ? `${formatUSD(u.tuitionMinUSD)}–${formatUSD(u.tuitionMaxUSD)}`
        : formatUSD(u.tuitionMinUSD);
    lines.push({
      label: 'USD',
      value: val,
      academicYear: u.tuitionInternationalAcademicYear,
    });
  }
  return lines;
}

export function formatAppFeeLines(u: {
  applicationFeeUZS: number | null;
  applicationFeeUZSAcademicYear: string | null;
  applicationFeeUSD: number | null;
  applicationFeeUSDAcademicYear: string | null;
}): Array<{ label: string; value: string; academicYear: string | null }> {
  const lines: Array<{ label: string; value: string; academicYear: string | null }> = [];
  if (u.applicationFeeUZS !== null) {
    lines.push({
      label: 'UZS',
      value: formatUZS(u.applicationFeeUZS),
      academicYear: u.applicationFeeUZSAcademicYear,
    });
  }
  if (u.applicationFeeUSD !== null) {
    lines.push({
      label: 'USD',
      value: formatUSD(u.applicationFeeUSD),
      academicYear: u.applicationFeeUSDAcademicYear,
    });
  }
  return lines;
}

const MONTHS: Record<'uz' | 'ru' | 'en', string[]> = {
  uz: ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'],
  ru: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

export function formatDateShort(dateInput: Date | string, locale: 'uz' | 'ru' | 'en' = 'uz'): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return '—';
  const day = date.getUTCDate();
  const month = MONTHS[locale]?.[date.getUTCMonth()] ?? MONTHS.uz[date.getUTCMonth()];
  const year = date.getUTCFullYear();
  if (locale === 'en') return `${month} ${day}, ${year}`;
  return `${day} ${month}, ${year}`;
}

/**
 * Returns true if lastVerifiedAt is older than 6 months (180 days).
 */
export function isDataStale(lastVerifiedAt: Date | string, referenceDate = new Date()): boolean {
  const date = typeof lastVerifiedAt === 'string' ? new Date(lastVerifiedAt) : lastVerifiedAt;
  if (Number.isNaN(date.getTime())) return true;
  const diffMs = referenceDate.getTime() - date.getTime();
  const sixMonthsMs = 180 * 24 * 60 * 60 * 1000;
  return diffMs > sixMonthsMs;
}

export function daysUntil(dateInput: Date | string, referenceDate = new Date()): number {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const diffMs = date.getTime() - referenceDate.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function getLocalizedField<T extends { nameUz: string; nameRu: string; nameEn: string }>(
  item: T,
  locale: string
): string {
  if (locale === 'ru') return item.nameRu;
  if (locale === 'en') return item.nameEn;
  return item.nameUz;
}

export function safeJsonParseArray(raw?: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}
