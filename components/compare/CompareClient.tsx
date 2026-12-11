'use client';

import * as React from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from '@/lib/client-locale';
import { Scale, X, ExternalLink } from 'lucide-react';
import type { CompactUniversityIndexItem } from '@/lib/types';
import {
  formatAppFeeLines,
  formatDateShort,
  formatTuitionLines,
  getLocalizedField,
} from '@/lib/utils';
import { useUserState } from '@/components/layout/Providers';
import { Select } from '@/components/ui/select';
import { EmptyState } from '@/components/ui/empty-state';
import { DataStatusBadge } from '@/components/university/DataStatusBadge';
import { localized } from '@/lib/localized';
import { loadCatalog } from '@/lib/client-catalog';
import type { ScholarshipEntry } from '@/lib/scholarship';

export function CompareClient({
  universities: initialUniversities,
  scholarships,
}: {
  universities: CompactUniversityIndexItem[];
  scholarships: Array<ScholarshipEntry & { university: { slug: string } }>;
}) {
  const t = useTranslations('compare');
  const tCommon = useTranslations('common');
  const tUni = useTranslations('universities');
  const locale = useLocale() as 'uz' | 'ru' | 'en';
  const { compareSlugs, setCompareSlugs } = useUserState();
  const [highlightDiff, setHighlightDiff] = React.useState(true);
  const [universities, setUniversities] = React.useState(initialUniversities);
  const ensureCatalog = React.useCallback(() => {
    loadCatalog().then(({ items }) => React.startTransition(() => setUniversities(items))).catch(() => {});
  }, []);
  React.useEffect(() => { if (compareSlugs.length) ensureCatalog(); }, [compareSlugs.length, ensureCatalog]);
  const copy = (uz: string, ru: string, en: string) => localized(locale, uz, ru, en);

  const selected = React.useMemo(
    () =>
      compareSlugs
        .map((slug) => universities.find((u) => u.slug === slug))
        .filter((u): u is CompactUniversityIndexItem => Boolean(u)),
    [compareSlugs, universities]
  );

  const addSlug = (slug: string) => {
    if (!slug || compareSlugs.includes(slug) || compareSlugs.length >= 4) return;
    setCompareSlugs([...compareSlugs, slug]);
  };

  const removeSlug = (slug: string) => {
    setCompareSlugs(compareSlugs.filter((s) => s !== slug));
  };

  const rows: Array<{
    label: string;
    getValue: (u: CompactUniversityIndexItem) => string;
    getSource?: (u: CompactUniversityIndexItem) => string | null | undefined;
  }> = [
    { label: tUni('country'), getValue: (u) => `${u.city}, ${u.country}` },
    {
      label: tUni('type'),
      getValue: (u) => (u.type === 'PUBLIC' ? tCommon('public') : tCommon('private')),
    },
    {
      label: tUni('tuition'),
      getValue: (u) => {
        const lines = formatTuitionLines(u);
        if (lines.length === 0) return tCommon('unverifiedShort');
        return lines
          .map((l) => `${l.value}${l.academicYear ? ` (${l.academicYear})` : ''}`)
          .join(' · ');
      },
    },
    {
      label: tUni('appFee'),
      getValue: (u) => {
        const lines = formatAppFeeLines(u);
        if (lines.length === 0) return tCommon('unverifiedShort');
        return lines
          .map((l) => `${l.value}${l.academicYear ? ` (${l.academicYear})` : ''}`)
          .join(' · ');
      },
    },
    {
      label: tUni('minIelts'),
      getValue: (u) => (u.minIELTS ? `${u.minIELTS}` : tCommon('unverifiedShort')),
    },
    {
      label: tUni('minSat'),
      getValue: (u) => (u.minSAT ? `${u.minSAT}` : tCommon('unverifiedShort')),
    },
    {
      label: tUni('minDtm'),
      getValue: (u) => (u.minDTM ? `${u.minDTM}` : tCommon('unverifiedShort')),
    },
    {
      label: 'Min GPA',
      getValue: (u) => (u.minGPA ? `${u.minGPA} / 4.0` : tCommon('unverifiedShort')),
    },
    {
      label: tUni('acceptanceRate'),
      getValue: (u) => u.acceptanceRate
        ? `${u.acceptanceRate.percent}% · ${u.acceptanceRate.academicYear}`
        : copy('Qabul foizi e’lon qilinmagan', 'Доля принятых не опубликована', 'Acceptance rate unpublished'),
      getSource: (u) => u.acceptanceRate?.sourceUrl,
    },
    {
      label: copy('Grantlar', 'Стипендии', 'Scholarships'),
      getValue: (u) => scholarships.filter((award) => award.university.slug === u.slug)
        .map((award) => `${award.name} · ${award.coverageText}`).join(' / ') || tCommon('unverifiedShort'),
      getSource: (u) => scholarships.find((award) => award.university.slug === u.slug)?.sourceUrl,
    },
    {
      label: tUni('nextDeadline'),
      getValue: (u) =>
        u.nextDeadlineAt
          ? `${u.nextDeadlineRound ?? 'Deadline'} (${formatDateShort(u.nextDeadlineAt, locale)})`
          : tCommon('unverifiedShort'),
    },
    {
      label: tCommon('lastVerified'),
      getValue: (u) => formatDateShort(u.lastVerifiedAt, locale),
    },
  ];

  return (
    <div className="container mx-auto max-w-7xl space-y-6 px-4 py-8 pb-24 md:pb-12">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="bento-label">Bakalavriat · Solishtirish</span>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('title')}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={highlightDiff}
              onChange={(e) => setHighlightDiff(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            {t('highlightDiff')}
          </label>

          {compareSlugs.length < 4 ? (
            <div className="w-60">
              <Select
                aria-label={t('addUniversity')}
                value=""
                onFocus={ensureCatalog}
                onPointerEnter={ensureCatalog}
                onChange={(e) => addSlug(e.target.value)}
              >
                <option value="">+ {t('addUniversity')}</option>
                {universities
                  .filter((u) => !compareSlugs.includes(u.slug))
                  .map((u) => (
                    <option key={u.id} value={u.slug}>
                      {getLocalizedField(u, locale)}
                    </option>
                  ))}
              </Select>
            </div>
          ) : null}
        </div>
      </div>

      {selected.length === 0 ? (
        <EmptyState
          icon={Scale}
          title={t('title')}
          description={t('empty')}
          action={
            <Link
              href="/universities"
              className="inline-flex min-h-[44px] items-center rounded-2xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              {tCommon('viewDetails')}
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-border bg-card">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-border bg-muted">
              <tr>
                <th className="w-48 px-4 py-4 bento-label">Mezon</th>
                {selected.map((u) => (
                  <th key={u.id} className="min-w-[200px] px-4 py-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/universities/${u.slug}`}
                          className="font-display font-bold text-foreground hover:text-primary"
                        >
                          {getLocalizedField(u, locale)}
                        </Link>
                        <div className="mt-1.5">
                          <DataStatusBadge
                            dataStatus={u.dataStatus}
                            lastVerifiedAt={u.lastVerifiedAt}
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSlug(u.slug)}
                        aria-label="Remove from compare"
                        className="rounded-xl p-1.5 text-muted-foreground hover:bg-background hover:text-foreground"
                      >
                        <X className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => {
                const values = selected.map((u) => row.getValue(u));
                const hasDiff =
                  highlightDiff && selected.length > 1 && new Set(values).size > 1;
                return (
                  <tr
                    key={row.label}
                    className={hasDiff ? 'bg-primary/10' : 'hover:bg-muted/40'}
                  >
                    <td className="px-4 py-3 font-medium text-muted-foreground">{row.label}</td>
                    {values.map((val, idx) => (
                      <td
                        key={selected[idx].id}
                        className="px-4 py-3 font-mono text-xs font-semibold text-foreground"
                      >
                        {row.getSource?.(selected[idx])
                          ? <a className="underline underline-offset-4" href={row.getSource(selected[idx]) ?? undefined}>{val}</a>
                          : val}
                      </td>
                    ))}
                  </tr>
                );
              })}
              <tr>
                <td className="px-4 py-3 font-medium text-muted-foreground">
                  {tCommon('officialSource')}
                </td>
                {selected.map((u) => (
                  <td key={u.id} className="px-4 py-3">
                    <a
                      href={u.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-foreground underline decoration-primary underline-offset-4"
                    >
                      Manba <ExternalLink className="h-3 w-3 text-primary" strokeWidth={1.5} />
                    </a>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
