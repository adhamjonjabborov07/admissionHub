export const SUPPORTED_LOCALES = ['uz', 'ru', 'en'] as const;
export type AppLocale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: AppLocale = 'uz';
export const LOCALE_COOKIE = 'unipath_locale';

export function normalizeLocale(input?: string | null): AppLocale {
  if (input === 'ru' || input === 'en' || input === 'uz') return input;
  return DEFAULT_LOCALE;
}
