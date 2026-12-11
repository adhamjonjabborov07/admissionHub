'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from '@/lib/client-locale';
import { ArrowLeft, ArrowUpRight, Award, BookOpen, Briefcase, Calendar, ExternalLink } from 'lucide-react';
import type { UniversityProgramSummary, UniversitySummary } from '@/lib/types';
import { calculateUniversityFit } from '@/lib/fit';
import { formatUSD, getLocalizedField } from '@/lib/utils';
import { useUserState } from '@/components/layout/Providers';
import { FitBadge } from '@/components/university/FitBadge';
import { DataStatusBadge } from '@/components/university/DataStatusBadge';
import { RequirementRow } from '@/components/university/RequirementRow';
import { UniversityAvatar } from '@/components/university/UniversityAvatar';

export function ProgramDetailClient({
  university,
  program,
}: {
  university: UniversitySummary;
  program: UniversityProgramSummary;
}) {
  const locale = useLocale() as 'uz' | 'ru' | 'en';
  const tCommon = useTranslations('common');
  const tDetail = useTranslations('detail');
  const tFit = useTranslations('fit');
  const { profile } = useUserState();

  const uniName = getLocalizedField(university, locale);
  const fit = calculateUniversityFit(
    {
      ...(profile ?? {}),
      intendedMajor: program.majorCategory || program.name,
      intendedMajors: [program.majorCategory, program.name].filter(Boolean),
    },
    university
  );

  return (
    <div className="container mx-auto max-w-6xl space-y-6 px-4 py-8 pb-24 md:pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/universities/${university.slug}?tab=programs`}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-border bg-card px-3.5 text-xs font-semibold hover:bg-muted"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>{uniName}</span>
        </Link>
        <DataStatusBadge
          dataStatus={university.dataStatus}
          lastVerifiedAt={university.lastVerifiedAt}
          showDate
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="bento-tile lg:col-span-2 space-y-4">
          <div className="flex items-start gap-3">
            <UniversityAvatar
              slug={university.slug}
              name={uniName}
              logoUrl={university.logoUrl}
              size="md"
            />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-border bg-muted px-2 py-0.5 font-mono text-[10px] font-bold">
                  {program.majorCategory} · {tDetail('degreeBachelor')}
                </span>
                {program.isStrongIn && program.subjectRankNote ? (
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
                    <Award className="h-3 w-3" /> Strong in: {program.subjectRankNote}
                  </span>
                ) : null}
              </div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                {program.name}
              </h1>
              {program.department ? (
                <p className="text-xs text-muted-foreground">{program.department}</p>
              ) : null}
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-border bg-background p-4 sm:grid-cols-4">
            <div>
              <dt className="bento-label">Davomiyligi</dt>
              <dd className="mt-1 font-mono text-sm font-bold">
                {program.durationYears} {tDetail('years')}
              </dd>
            </div>
            <div>
              <dt className="bento-label">Ta&apos;lim tili</dt>
              <dd className="mt-1 text-sm font-bold">
                {program.languageOfInstruction ?? university.languageOfInstruction}
              </dd>
            </div>
            <div>
              <dt className="bento-label">Qabul davri</dt>
              <dd className="mt-1 text-xs font-semibold">
                {program.intakes ?? "Ma'lumot yo'q"}
              </dd>
            </div>
            <div>
              <dt className="bento-label">Kontrakt</dt>
              <dd className="mt-1 font-mono text-sm font-bold">
                {program.tuitionPerYearUSD !== null
                  ? formatUSD(program.tuitionPerYearUSD)
                  : program.programTuitionNote ?? tCommon('unverifiedShort')}
              </dd>
            </div>
          </dl>

          <div className="space-y-3 text-sm">
            <div>
              <span className="bento-label flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-primary" />
                O&apos;quv dasturi mazmuni
              </span>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {program.curriculumHighlights ?? "Ma'lumot yo'q"}
              </p>
            </div>
            <div>
              <span className="bento-label">Dastur talablari</span>
              <p className="mt-1 text-xs leading-relaxed text-foreground">
                {program.programSpecificRequirements ?? tCommon('unverifiedShort')}
              </p>
            </div>
            <div>
              <span className="bento-label flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5 text-primary" />
                Karyera / Amaliyot (Co-op)
              </span>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {program.careerOutcomes || program.coopInternshipInfo
                  ? [program.careerOutcomes, program.coopInternshipInfo].filter(Boolean).join(' · ')
                  : "Ma'lumot yo'q"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-3">
            <a
              href={program.programUrl ?? university.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl bg-foreground px-4 text-xs font-semibold text-background hover:opacity-90"
            >
              <span>Rasmiy dastur sahifasi</span>
              <ExternalLink className="h-3.5 w-3.5 text-primary" />
            </a>
            <Link
              href={`/calculator?uni=${university.slug}&major=${encodeURIComponent(program.majorCategory)}`}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border border-border px-4 text-xs font-semibold hover:bg-muted"
            >
              <span>Kalkulyatorda tekshirish</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-primary" />
            </Link>
          </div>
        </section>

        <section className="bento-tile space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="bento-label">{tFit('yourFit')}</span>
            <FitBadge fit={fit.overallFit} />
          </div>
          <p className="text-xs text-muted-foreground">{tCommon('disclaimer')}</p>
          <div className="space-y-2">
            {fit.criteria.map((c) => (
              <RequirementRow key={c.key} item={c} />
            ))}
          </div>
          <div className="border-t border-border pt-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-primary" />
              {program.academicYear ?? university.academicYear ?? "O'quv yili ko'rsatilmagan"}
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
