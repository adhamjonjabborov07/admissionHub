'use client';

import * as React from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Bookmark, Scale, MapPin, ExternalLink, Award, ArrowUpRight } from 'lucide-react';
import type { CompactUniversityIndexItem, UniversitySummary } from '@/lib/types';
import { calculateFitForItem } from '@/lib/compact-fit';
import {
  formatDateShort,
  formatTuitionLines,
  getLocalizedField,
} from '@/lib/utils';
import { useUserState } from '@/components/layout/Providers';
import { DataStatusBadge } from './DataStatusBadge';
import { FitBadge } from './FitBadge';
import { UniversityAvatar } from './UniversityAvatar';

type CardUniversity = UniversitySummary | CompactUniversityIndexItem;

function getReqs(u: CardUniversity) {
  if ('requirement' in u) {
    return {
      minDTM: u.requirement?.minDTM ?? null,
      minSAT: u.requirement?.minSAT ?? null,
      minIELTS: u.requirement?.minIELTS ?? null,
    };
  }
  return {
    minDTM: u.minDTM,
    minSAT: u.minSAT,
    minIELTS: u.minIELTS,
  };
}

export const UniversityCard = React.memo(function UniversityCard({
  university,
}: {
  university: CardUniversity;
}) {
  const locale = useLocale() as 'uz' | 'ru' | 'en';
  const tCommon = useTranslations('common');
  const tUni = useTranslations('universities');
  const { profile, savedSlugs, toggleSave, compareSlugs, toggleCompare } = useUserState();

  const name = getLocalizedField(university, locale);
  const isSaved = savedSlugs.includes(university.slug);
  const isCompared = compareSlugs.includes(university.slug);

  const fit = profile ? calculateFitForItem(profile, university) : null;
  const tuitionLines = formatTuitionLines(university);
  const reqs = getReqs(university);

  const examLabel = reqs.minDTM
    ? tUni('minDtm')
    : reqs.minSAT
      ? tUni('minSat')
      : tUni('minIelts');

  const examValue = reqs.minDTM
    ? `${reqs.minDTM}`
    : reqs.minSAT
      ? `SAT ${reqs.minSAT}${reqs.minIELTS ? ` · IELTS ${reqs.minIELTS}` : ''}`
      : reqs.minIELTS
        ? `IELTS ${reqs.minIELTS}`
        : null;

  return (
    <article className="bento-tile bento-tile-hover group flex flex-col justify-between gap-4 [content-visibility:auto] [contain-intrinsic-size:1px_340px]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <DataStatusBadge
            dataStatus={university.dataStatus}
            lastVerifiedAt={university.lastVerifiedAt}
          />
          {fit ? <FitBadge fit={fit.overallFit} /> : null}
        </div>

        <div className="flex items-start gap-3">
          <UniversityAvatar
            slug={university.slug}
            name={name}
            logoUrl={university.logoUrl}
            size="md"
          />
          <div className="min-w-0 flex-1">
            {university.rankPosition ? (
              <div className="mb-1 flex flex-wrap items-center gap-1.5">
                <a
                  href={university.rankingSourceUrl ?? '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground hover:border-primary"
                >
                  Reyting: {university.rankingName?.startsWith('QS') ? 'QS' : (university.rankingName ?? 'QS')} {university.rankingYear ?? 2026}, #{university.rankPosition}
                </a>
                <span className="rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground">
                  {university.country}
                </span>
              </div>
            ) : (
              <div className="mb-1 flex items-center gap-1.5">
                <span className="rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground">
                  {university.country}
                </span>
              </div>
            )}
            <Link
              href={`/universities/${university.slug}`}
              className="block font-display text-lg font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary"
            >
              {name}
            </Link>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                {university.city}
              </span>
              <span>·</span>
              <span>{university.type === 'PUBLIC' ? tCommon('public') : tCommon('private')}</span>
              {university.financialAidAvailable ? (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 font-medium text-foreground">
                    <Award className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} aria-hidden="true" />
                    Grant
                  </span>
                </>
              ) : null}
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-border bg-background p-3.5">
          <div>
            <dt className="bento-label">{tUni('tuition')}</dt>
            <dd className="mt-1 font-mono text-sm font-bold text-foreground">
              {tuitionLines.length > 0 ? (
                <div className="space-y-0.5">
                  {tuitionLines.map((line) => (
                    <div key={`${line.label}-${line.value}`} className="leading-tight">
                      <span>{line.value}</span>
                      {line.academicYear ? (
                        <span className="ml-1 text-[10px] font-normal text-muted-foreground">
                          ({line.academicYear})
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <span className="font-sans text-xs font-medium text-muted-foreground">
                  {tCommon('unverifiedShort')}
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt className="bento-label">{examLabel}</dt>
            <dd className="mt-1 font-mono text-sm font-bold text-foreground">
              {examValue ?? (
                <span className="font-sans text-xs font-medium text-muted-foreground">
                  {tCommon('unverifiedShort')}
                </span>
              )}
            </dd>
          </div>
        </dl>
      </div>

      <div className="space-y-3 border-t border-border pt-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground">
          <span>
            {tCommon('lastVerified')}: {formatDateShort(university.lastVerifiedAt, locale)}
          </span>
          <a
            href={university.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-foreground underline decoration-primary underline-offset-4 hover:opacity-80"
          >
            {tCommon('officialSource')}
            <ExternalLink className="h-3 w-3 text-primary" strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/universities/${university.slug}`}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-2xl bg-foreground px-3.5 text-xs font-semibold text-background transition-transform active:scale-[0.98] hover:opacity-90"
          >
            <span>{tCommon('viewDetails')}</span>
            <ArrowUpRight className="h-4 w-4 text-primary" strokeWidth={1.5} aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => toggleSave(university.id, university.slug)}
            aria-label={isSaved ? tCommon('saved') : tCommon('save')}
            aria-pressed={isSaved}
            className={`flex h-11 w-11 items-center justify-center rounded-2xl border transition-all active:scale-95 ${
              isSaved
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => toggleCompare(university.slug)}
            aria-label={isCompared ? tCommon('compared') : tCommon('compare')}
            aria-pressed={isCompared}
            className={`flex h-11 w-11 items-center justify-center rounded-2xl border transition-all active:scale-95 ${
              isCompared
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            <Scale className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </article>
  );
});
