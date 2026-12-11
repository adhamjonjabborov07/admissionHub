'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLocale } from '@/lib/client-locale';
import { useUserState } from '@/components/layout/Providers';
import { localized } from '@/lib/localized';

export function PersonalizationControls() {
  const locale = useLocale();
  const copy = (uz: string, ru: string, en: string) => localized(locale, uz, ru, en);
  const { resetPersonalization, isLoaded } = useUserState();
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<boolean | null>(null);
  return (
    <section className="bento-tile space-y-3">
      <h2 className="text-lg font-bold">{copy('Shaxsiy sozlamalar', 'Персонализация', 'Personalization')}</h2>
      <p className="text-sm text-muted-foreground">{copy(
        'Profil javoblarini va ushbu brauzerdagi qabul ma’lumotlarini tozalash.',
        'Очистить ответы профиля и данные о поступлении в этом браузере.',
        'Clear your profile answers and admissions activity stored in this browser.'
      )}</p>
      <button className="min-h-11 rounded-xl border px-4 text-sm font-semibold active:scale-95 disabled:opacity-60" disabled={!isLoaded || pending} onClick={async () => {
        setPending(true);
        setResult(await resetPersonalization());
        setPending(false);
      }}>{pending ? '…' : copy('Shaxsiy sozlamalarni tiklash', 'Сбросить персонализацию', 'Reset personalization')}</button>
      {result !== null && <p role="status" className="text-sm">{result
        ? copy('Shaxsiy sozlamalar tozalandi.', 'Персонализация сброшена.', 'Personalization reset.')
        : copy('Qayta urinib ko‘ring.', 'Повторите попытку.', 'Please try again.')}</p>}
      <p><Link href="/profile" className="text-sm font-semibold underline">{copy('Hisobim va ma’lumotlarim', 'Аккаунт и данные', 'Account and data')}</Link></p>
    </section>
  );
}
