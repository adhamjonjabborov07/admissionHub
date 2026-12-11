'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/lib/client-locale';
import { Globe } from 'lucide-react';
import { SUPPORTED_LOCALES, type AppLocale } from '@/lib/i18n';

const LABELS: Record<AppLocale, string> = {
  uz: 'UZ',
  ru: 'RU',
  en: 'EN',
};

export function LanguageSwitcher() {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();

  const handleChange = async (nextLocale: AppLocale) => {
    if (nextLocale === locale) return;
    await fetch('/api/locale', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale: nextLocale }),
    });
    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <div
      className="inline-flex items-center rounded-xl border border-border bg-card p-0.5 sm:p-1"
      role="group"
      aria-label="Language switcher"
    >
      <Globe className="mx-1.5 hidden h-3.5 w-3.5 text-muted-foreground sm:block" aria-hidden="true" />
      {SUPPORTED_LOCALES.map((loc) => (
        <button
          key={loc}
          type="button"
          disabled={pending}
          onClick={() => handleChange(loc)}
          className={`min-h-[34px] rounded-lg px-2 text-[11px] font-semibold transition-colors sm:px-2.5 sm:text-xs ${
            locale === loc
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
          aria-pressed={locale === loc}
        >
          {LABELS[loc]}
        </button>
      ))}
    </div>
  );
}
