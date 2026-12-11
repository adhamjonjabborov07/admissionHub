'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLocale } from '@/lib/client-locale';
import { useUserState } from '@/components/layout/Providers';
import { type ScholarshipEntry, matchScholarship } from '@/lib/scholarship';
import { localized } from '@/lib/localized';
import { getLocalizedField } from '@/lib/utils';
import { FactCitation } from './FactCitation';

type Entry = ScholarshipEntry & { university: { slug: string; nameUz: string; nameRu: string; nameEn: string; country: string } };

export function ScholarshipExplorer({ entries, filter = true }: { entries: Entry[]; filter?: boolean }) {
  const locale = useLocale();
  const label = (uz: string, ru: string, en: string) => localized(locale, uz, ru, en);
  const { profile } = useUserState();
  const [country, setCountry] = useState('');
  const [coverage, setCoverage] = useState('');
  const [matches, setMatches] = useState(false);
  const [page, setPage] = useState(1);
  const labels = {
    eligible: label('Mos', 'Подходит', 'Eligible'),
    possible: label('Mos kelishi mumkin', 'Возможно подходит', 'Possibly eligible'),
    ineligible: label('Mos emas', 'Не подходит', 'Not eligible'),
    unknown: label('Nomaʼlum', 'Неизвестно', 'Unknown'),
  };
  const countries = Array.from(new Set(entries.map((entry) => entry.university.country))).sort();
  const coverageNames: Record<string, string> = {
    NEED_BASED: label('Moliyaviy ehtiyoj', 'По финансовой нуждаемости', 'Need-based'),
    TUITION: label('Kontrakt', 'Оплата обучения', 'Tuition'),
    STIPEND: label('Stipendiya', 'Стипендия', 'Stipend'),
    OTHER: label('Boshqa', 'Другое', 'Other'),
  };
  const results = entries.map((entry) => ({ entry, match: matchScholarship(profile, entry.criteria) }))
    .filter(({ entry, match }) => (!country || entry.university.country === country) &&
      (!coverage || entry.coverageType === coverage) && (!matches || match === 'eligible' || match === 'possible'));
  return (
    <section className="space-y-4">
      {filter && (
        <div className="bento-tile flex flex-wrap items-end gap-4">
          <label className="grid gap-1 text-sm">{label('Mamlakat', 'Страна', 'Country')}
            <select value={country} onChange={(event) => { setCountry(event.target.value); setPage(1); }} className="min-h-11 rounded-xl border bg-background px-3">
              <option value="">{label('Barchasi', 'Все', 'All')}</option>
              {countries.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm">{label('Qamrov', 'Покрытие', 'Coverage')}
            <select value={coverage} onChange={(event) => { setCoverage(event.target.value); setPage(1); }} className="min-h-11 rounded-xl border bg-background px-3">
              <option value="">{label('Barchasi', 'Все', 'All')}</option>
              {Object.entries(coverageNames).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
            </select>
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={matches} onChange={(event) => { setMatches(event.target.checked); setPage(1); }} />
            {label('Menga mos grantlar', 'Мои варианты', 'My matches')}
          </label>
          {!profile && <Link href="/profile" className="inline-flex min-h-11 items-center text-sm underline">{label('Profilni toʻldiring', 'Заполните профиль', 'Complete your profile')}</Link>}
        </div>
      )}
      {results.length === 0 && <p role="status" className="bento-tile">{label('Grantlar topilmadi', 'Стипендии не найдены', 'No scholarships match')}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {results.slice((page - 1) * 12, page * 12).map(({ entry, match }) => (
          <article key={entry.id} className="bento-tile space-y-3">
            <div className="flex flex-wrap justify-between gap-2">
              <Link className="bento-label underline" href={`/universities/${entry.university.slug}`}>{getLocalizedField(entry.university, locale)}</Link>
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">{labels[match]}</span>
            </div>
            <h2 className="text-xl font-bold">{entry.name}</h2>
            <p className="text-sm">{coverageNames[entry.coverageType]}{entry.coveragePercent === null ? '' : ` · ${entry.coveragePercent}%`} · {entry.coverageText}</p>
            <p className="text-sm text-muted-foreground">{entry.eligibilityText}</p>
            <p className="text-sm">{label('Muddat', 'Срок', 'Deadline')} · {entry.deadline?.slice(0, 10) ?? label('Eʼlon qilinmagan', 'Не опубликован', 'Unpublished')}{entry.academicYear && ` · ${entry.academicYear}`}</p>
            <FactCitation locale={locale} evidence={{ status: 'VERIFIED', sourceUrl: entry.sourceUrl, retrievedAt: entry.lastVerifiedAt }} />
          </article>
        ))}
      </div>
      {results.length > 12 && <div className="flex items-center gap-4">
        <button type="button" className="bento-tile py-2" disabled={page === 1} onClick={() => setPage(page - 1)}>←</button>
        <span aria-live="polite">{page} / {Math.ceil(results.length / 12)}</span>
        <button type="button" className="bento-tile py-2" disabled={page * 12 >= results.length} onClick={() => setPage(page + 1)}>→</button>
      </div>}
    </section>
  );
}
