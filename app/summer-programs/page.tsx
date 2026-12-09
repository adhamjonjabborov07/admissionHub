import type { Metadata } from 'next';
import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { SUMMER_SEASON, SUMMER_SOURCES_CHECKED, summerPrograms } from '@/lib/summer-programs';

type SearchParams = Record<string, string | string[] | undefined>;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('summer');
  return { title: t('title', { year: SUMMER_SEASON }), description: t('intro') };
}

export default async function SummerProgramsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const [query, locale, t] = await Promise.all([searchParams, getLocale(), getTranslations('summer')]);
  const university = summerPrograms.find((program) => program.universitySlug === query.university);
  const country = ['us', 'uk', 'hk'].find((value) => value === query.country) ?? '';
  const format = ['online', 'campus'].find((value) => value === query.format) ?? '';
  const audience = query.audience === 'all' ? 'all' : 'international';
  const programs = summerPrograms
    .filter((program) =>
      (!university || program.universitySlug === university.universitySlug) &&
      (!country || program.country === country) &&
      (!format || program.format === format || program.format === 'both') &&
      (audience === 'all' || program.international || Boolean(university))
    )
    .sort((a, b) =>
      (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999') ||
      a.name.localeCompare(b.name)
    );

  const dateLabel = (value: string) => new Intl.DateTimeFormat(locale, {
    day: value.length === 10 ? 'numeric' : undefined,
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value));
  const selectClass = 'mt-1 block min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm';

  return (
    <div className="container mx-auto max-w-6xl px-4 pb-24 pt-10 sm:pt-14">
      <header className="max-w-3xl">
        <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          {t('title', { year: SUMMER_SEASON })}
        </h1>
        <p className="mt-3 text-muted-foreground">{t('intro')}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          {t('checked', { date: dateLabel(SUMMER_SOURCES_CHECKED) })}
        </p>
      </header>

      <form action="/summer-programs" className="my-7 grid items-end gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-5">
        {university && <input type="hidden" name="university" value={university.universitySlug} />}
        <div>
          <label htmlFor="summer-country" className="text-sm font-medium">{t('country')}</label>
          <select id="summer-country" name="country" defaultValue={country} className={selectClass}>
            <option value="">{t('any')}</option>
            <option value="us">{t('country_us')}</option>
            <option value="uk">{t('country_uk')}</option>
            <option value="hk">{t('country_hk')}</option>
          </select>
        </div>
        <div>
          <label htmlFor="summer-format" className="text-sm font-medium">{t('format')}</label>
          <select id="summer-format" name="format" defaultValue={format} className={selectClass}>
            <option value="">{t('any')}</option>
            <option value="campus">{t('format_campus')}</option>
            <option value="online">{t('format_online')}</option>
          </select>
        </div>
        <div>
          <label htmlFor="summer-audience" className="text-sm font-medium">{t('audience')}</label>
          <select id="summer-audience" name="audience" defaultValue={audience} className={selectClass}>
            <option value="international">{t('international')}</option>
            <option value="all">{t('any')}</option>
          </select>
        </div>
        <button type="submit" className="min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">
          {t('filter')}
        </button>
        <Link href="/summer-programs" className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-medium underline">
          {t('reset')}
        </Link>
      </form>

      <h2 className="mb-4 text-lg font-semibold">
        {university ? university.institution : t('count', { count: programs.length })}
      </h2>

      {programs.length === 0 ? (
        <p className="rounded-xl border border-border p-4 text-muted-foreground">{t('empty')}</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {programs.map((program) => (
            <article key={program.id} className="bento-tile flex flex-col gap-3">
              <div className="text-sm text-muted-foreground">
                {program.institution} · {t(`country_${program.country}`)}
              </div>
              <h3 className="font-display text-xl font-bold">{program.name}</h3>
              <p className="text-sm">{t(`program_${program.id}`)}</p>
              <dl className="space-y-2 text-sm">
                <div className="flex gap-2">
                  <dt className="text-muted-foreground">{t('format')}</dt>
                  <dd>{t(`format_${program.format}`)}</dd>
                </div>
                <div className="flex items-start gap-2">
                  <dt className="flex items-center gap-1 text-muted-foreground">
                    <CalendarDays aria-hidden="true" className="h-4 w-4" />
                    {program.opens && !program.deadline ? t('opens') : t('deadline')}
                  </dt>
                  <dd>
                    {program.deadline ? dateLabel(program.deadline) : program.opens ? dateLabel(program.opens) : t('seeSource')}
                  </dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-muted-foreground">{t('fee')}</dt>
                  <dd>
                    {program.fee
                      ? new Intl.NumberFormat(locale, { style: 'currency', currency: program.fee.currency, maximumFractionDigits: 0 }).format(program.fee.amount)
                      : t('seeSource')}
                    {program.fee?.unit === 'module' && ` ${t('perModule')}`}
                    {program.aid === 'available' && ` · ${t('aid')}`}
                  </dd>
                </div>
              </dl>
              <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1">
                <a href={program.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-primary px-3 text-sm font-semibold text-primary-foreground">
                  {t('official')} <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </a>
                {program.eligibilityUrl && (
                  <a href={program.eligibilityUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-sm underline">
                    {t('eligibility')}
                  </a>
                )}
                {program.deadlineUrl && program.deadlineUrl !== program.url && (
                  <a href={program.deadlineUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-sm underline">
                    {t('calendar')}
                  </a>
                )}
                <Link href={`/universities/${program.universitySlug}`} className="inline-flex min-h-11 items-center text-sm underline">
                  {t('university')}
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
