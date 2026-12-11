'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useLocale } from '@/lib/client-locale';
import { useUserState } from '@/components/layout/Providers';
import { loadRecentUniversities } from '@/lib/guest-storage';
import { daysUntil, rankForProfile, similarUniversities } from '@/lib/personalization';
import { matchScholarship, type ScholarshipEntry } from '@/lib/scholarship';
import type { CompactUniversityIndexItem } from '@/lib/types';
import { getLocalizedField, formatDateShort } from '@/lib/utils';
import { localized } from '@/lib/localized';
import { FitBadge } from '@/components/university/FitBadge';
import { loadCatalog } from '@/lib/client-catalog';

export function Dashboard({ initialItems, scholarships, deadlines, today }: {
  initialItems: CompactUniversityIndexItem[];
  scholarships: Array<ScholarshipEntry & { university: { slug: string } }>;
  deadlines: Array<{ id: string; name: string; date: string; sourceUrl: string | null; university: { slug: string; nameUz: string; nameRu: string; nameEn: string } }>;
  today: string;
}) {
  const locale = useLocale() as 'uz' | 'ru' | 'en';
  const copy = (uz: string, ru: string, en: string) => localized(locale, uz, ru, en);
  const { profile, savedSlugs, isLoaded } = useUserState();
  const [index, setIndex] = useState(initialItems);
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => {
    setRecent(loadRecentUniversities());
    loadCatalog().then(({ items }) => setIndex(items)).catch(() => {});
  }, []);
  const ranked = profile ? rankForProfile(index, profile).slice(0, 3) : [];
  const firstSaved = index.find((item) => item.slug === savedSlugs[0]);
  const similar = firstSaved ? similarUniversities(firstSaved, index.filter((item) => !savedSlugs.includes(item.slug))) : [];
  const interested = new Set([...savedSlugs, ...ranked.map(({ university }) => university.slug)]);
  const upcoming = [...deadlines].sort((a, b) => Number(interested.has(b.university.slug)) - Number(interested.has(a.university.slug)) || a.date.localeCompare(b.date)).slice(0, 3);
  const awards = scholarships.filter((award) => ['eligible', 'possible'].includes(matchScholarship(profile, award.criteria))).slice(0, 3);
  const completeness = [
    profile?.gpa != null, [profile?.ieltsOverall, profile?.toeflTotal, profile?.duolingo].some((value) => value != null),
    [profile?.satTotal, profile?.actScore, profile?.dtmScore].some((value) => value != null),
    Boolean(profile?.intendedMajor || profile?.intendedMajors?.length), Boolean(profile?.targetCountries?.length),
    profile?.budgetMaxUSD != null, profile?.needsScholarship != null, Boolean(profile?.achievements?.length),
  ].filter(Boolean).length;
  const missing = copy('Hozircha ma’lumot yo‘q.', 'Пока нет данных.', 'Nothing to show yet.');
  const uniLink = (item: { slug: string; nameUz: string; nameRu: string; nameEn: string }) =>
    <Link className="font-semibold underline underline-offset-4" href={`/universities/${item.slug}`}>{getLocalizedField(item, locale)}</Link>;
  const panel = (title: string, children: React.ReactNode) =>
    <section className="bento-tile"><h2 className="mb-4 text-xl font-bold">{title}</h2>{children}</section>;
  return (
    <div className="container mx-auto max-w-7xl space-y-5 px-4 py-10 pb-24">
      <h1 className="text-5xl font-extrabold">{copy('Sizga mos', 'Ваш подбор', 'For you')}</h1>
      <Link href="/welcome" className="inline-block text-sm underline">{copy('Bosh sahifa', 'О платформе', 'Visit the landing page')}</Link>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {panel(copy('Profil to‘liqligi', 'Заполнение профиля', 'Profile completeness'), <>
          <progress value={completeness} max={8} className="h-2 w-full accent-[hsl(var(--primary))]" aria-label={copy('Profil to‘liqligi', 'Заполнение профиля', 'Profile completeness')} />
          <p className="mt-2 text-sm">{completeness} / 8</p>
          <Link href="/profile" className="mt-3 inline-block underline">{copy('Profilni tahrirlash', 'Редактировать профиль', 'Edit profile')}</Link>
        </>)}
        {panel(copy('Eng mos universitetlar', 'Лучшие совпадения', 'Top university fits'), ranked.length ? <ul className="space-y-3">{ranked.map(({ university, fit }) => <li key={university.id} className="flex flex-wrap items-center justify-between gap-2">{uniLink(university)}<FitBadge fit={fit.overallFit} /></li>)}</ul> : <p className="text-sm">{isLoaded ? missing : '…'}</p>)}
        {panel(copy('Yaqin muddatlar', 'Ближайшие сроки', 'Upcoming deadlines'), upcoming.length ? <ul className="space-y-3">{upcoming.map((item) => <li key={item.id}>{uniLink(item.university)}<p className="text-sm">{item.name} · {formatDateShort(item.date, locale)} · {daysUntil(item.date, Date.parse(today))} {copy('kun', 'дн.', 'days')}</p>{item.sourceUrl && <a className="text-xs underline" href={item.sourceUrl}>{copy('Manba', 'Источник', 'Source')}</a>}</li>)}</ul> : <p className="text-sm">{missing}</p>)}
        {panel(copy('Sizga mos grantlar', 'Подходящие стипендии', 'Scholarship matches'), <>
          {awards.length ? <ul className="space-y-3">{awards.map((award) => <li key={award.id}><a className="font-semibold underline" href={award.sourceUrl}>{award.name}</a><p className="text-sm">{award.coverageText}</p></li>)}</ul> : <p className="text-sm">{missing}</p>}
          <Link href="/scholarships" className="mt-3 inline-block text-sm underline">{copy('Barcha grantlar', 'Все стипендии', 'All scholarships')}</Link>
        </>)}
        {panel(copy('Moslikni yaxshilash', 'Как улучшить профиль', 'Improve your fit'), <>
          {ranked[0]?.fit.improvements.length ? <ul className="list-disc space-y-2 pl-4 text-sm">{ranked[0].fit.improvements.slice(0, 3).map((tip) => <li key={tip.code}>{copy(tip.textUz, tip.textRu, tip.textEn)}</li>)}</ul> : <p className="text-sm">{missing}</p>}
          <Link href="/calculator" className="mt-3 inline-block text-sm underline">{copy('Kalkulyator', 'Калькулятор', 'Open calculator')}</Link>
        </>)}
        {panel(copy('Oxirgi ko‘rilgan', 'Недавно просмотренные', 'Continue exploring'), recent.length ? <ul className="space-y-2">{recent.slice(0, 4).map((slug) => {
          const item = index.find((university) => university.slug === slug);
          return item ? <li key={slug}>{uniLink(item)}</li> : null;
        })}</ul> : <p className="text-sm">{missing}</p>)}
        {firstSaved && panel(copy(`Siz saqladingiz: ${getLocalizedField(firstSaved, locale)}`, `Вы сохранили: ${getLocalizedField(firstSaved, locale)}`, `Because you saved ${getLocalizedField(firstSaved, locale)}`),
          <ul className="space-y-3">{similar.map(({ university, major, similarCost, sameCountry, similarEnglish }) => <li key={university.id}>{uniLink(university)}<p className="text-sm text-muted-foreground">{[major, similarCost && copy('O‘xshash kontrakt', 'Сопоставимая плата', 'Similar tuition'), sameCountry && university.country, similarEnglish && copy('O‘xshash IELTS talabi', 'Схожий порог IELTS', 'Similar IELTS minimum')].filter(Boolean).join(' · ')}</p></li>)}</ul>)}
      </div>
    </div>
  );
}
