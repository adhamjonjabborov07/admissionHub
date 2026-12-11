'use client';

import { loadCatalog } from '@/lib/client-catalog';

import * as React from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from '@/lib/client-locale';
import { ArrowUpRight, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import type { CompactUniversityIndexItem } from '@/lib/types';
import { MAJOR_CATEGORIES } from '@/lib/major-categories';
import { calculateFitForItem } from '@/lib/compact-fit';
import { evaluateUniversityScoreRules } from '@/lib/score-formulas';
import { getLocalizedField } from '@/lib/utils';
import { FitBadge } from '@/components/university/FitBadge';

export function QuickCalculatorWidget({
  universities: initialUniversities,
  totalCount,
  compact = false,
}: {
  universities: CompactUniversityIndexItem[];
  totalCount?: number;
  compact?: boolean;
}) {
  const fieldId = React.useId();
  const locale = useLocale() as 'uz' | 'ru' | 'en';
  const t = useTranslations('calculator');

  const [universities, setUniversities] =
    React.useState<CompactUniversityIndexItem[]>(initialUniversities);
  const fullLoadedRef = React.useRef(
    !totalCount || initialUniversities.length >= totalCount
  );

  const ensureFullIndex = React.useCallback(() => {
    if (fullLoadedRef.current) return;
    fullLoadedRef.current = true;
    loadCatalog()
      .then((data) => {
        if (Array.isArray(data?.items) && data.items.length > 0) {
          React.startTransition(() => setUniversities(data.items));
        }
      })
      .catch(() => {
        fullLoadedRef.current = false;
      });
  }, []);

  React.useEffect(() => {
    if (fullLoadedRef.current) return;
    const timer = setTimeout(ensureFullIndex, 3500);
    return () => clearTimeout(timer);
  }, [ensureFullIndex]);

  const [ielts, setIelts] = React.useState(6.5);
  const [sat, setSat] = React.useState(1300);
  const [gpa5, setGpa5] = React.useState(4.5);
  const [major, setMajor] = React.useState<string>('Computer Science');
  const [budgetMaxUSD, setBudgetMaxUSD] = React.useState(15000);

  const normalizedGpa4 = Math.round((gpa5 / 5) * 4 * 100) / 100;

  const topMatches = React.useMemo(() => {
    const profileInput = {
      ieltsOverall: ielts,
      satTotal: sat,
      gpa: gpa5,
      gpaScale: 5 as const,
      intendedMajor: major === 'ALL' ? null : major,
      intendedMajors: major === 'ALL' ? [] : [major],
      budgetMaxUSD: budgetMaxUSD > 0 ? budgetMaxUSD : null,
    };

    const matched = universities.filter((u) => {
      if (major === 'ALL') return true;
      return (
        u.majorCategories.includes(major) ||
        u.programs.some(
          (p) =>
            p.majorCategory === major ||
            p.name.toLowerCase().includes(major.toLowerCase())
        )
      );
    });

    const ranked = matched
      .map((u) => ({
        uni: u,
        fit: calculateFitForItem(profileInput, u),
      }))
      .sort((a, b) => {
        if (b.fit.sortScore !== a.fit.sortScore) return b.fit.sortScore - a.fit.sortScore;
        return (a.uni.rankPosition ?? 9999) - (b.uni.rankPosition ?? 9999);
      })
      .slice(0, compact ? 4 : 6);

    return ranked.map(({ uni, fit }) => ({
      uni,
      fit,
      formulaEval: evaluateUniversityScoreRules(
        uni.scoreRules.map((r) => ({ ...r })),
        {
          ieltsOverall: ielts,
          satTotal: sat,
          gpa: normalizedGpa4,
          gpaScale: 4,
        },
        locale
      ),
    }));
  }, [universities, ielts, sat, gpa5, normalizedGpa4, major, budgetMaxUSD, locale, compact]);

  const shareHref = React.useMemo(() => {
    const params = new URLSearchParams({
      ielts: String(ielts),
      sat: String(sat),
      gpa: String(normalizedGpa4),
      budget: String(budgetMaxUSD),
    });
    if (major !== 'ALL') params.set('major', major);
    return `/calculator?${params.toString()}`;
  }, [ielts, sat, normalizedGpa4, budgetMaxUSD, major]);

  return (
    <div
      onFocusCapture={ensureFullIndex}
      onPointerDown={ensureFullIndex}
      className="bento-tile flex h-full flex-col justify-between gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div>
          <span className="bento-label">{t('quickTitle')}</span>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Qiymatlarni o&apos;zgartiring — moslik darhol yangilanadi
          </p>
        </div>
        <Link
          href={shareHref}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-2xl bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
        >
          <span>To&apos;liq kalkulyator</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        <div>
          <label htmlFor={fieldId + "-ielts"} className="bento-label block pb-1">
            IELTS
          </label>
          <input
            id={fieldId + "-ielts"}
            type="number"
            min={4}
            max={9}
            step={0.5}
            value={ielts}
            onChange={(e) => setIelts(Number(e.target.value) || 0)}
            className="min-h-[44px] w-full rounded-2xl border border-input bg-background px-2.5 font-mono text-sm font-bold text-foreground"
          />
        </div>

        <div>
          <label htmlFor={fieldId + "-sat"} className="bento-label block pb-1">
            SAT
          </label>
          <input
            id={fieldId + "-sat"}
            type="number"
            min={400}
            max={1600}
            step={10}
            value={sat}
            onChange={(e) => setSat(Number(e.target.value) || 0)}
            className="min-h-[44px] w-full rounded-2xl border border-input bg-background px-2.5 font-mono text-sm font-bold text-foreground"
          />
        </div>

        <div>
          <label htmlFor={fieldId + "-gpa"} className="bento-label block pb-1">
            GPA / 5.0
          </label>
          <input
            id={fieldId + "-gpa"}
            type="number"
            min={1}
            max={5}
            step={0.1}
            value={gpa5}
            onChange={(e) => setGpa5(Number(e.target.value) || 0)}
            className="min-h-[44px] w-full rounded-2xl border border-input bg-background px-2.5 font-mono text-sm font-bold text-foreground"
          />
        </div>

        <div>
          <label htmlFor={fieldId + "-budget"} className="bento-label block pb-1">
            Byudjet ($)
          </label>
          <input
            id={fieldId + "-budget"}
            type="number"
            min={0}
            max={100000}
            step={500}
            value={budgetMaxUSD}
            onChange={(e) => setBudgetMaxUSD(Number(e.target.value) || 0)}
            className="min-h-[44px] w-full rounded-2xl border border-input bg-background px-2.5 font-mono text-sm font-bold text-foreground"
          />
        </div>

        <div className="col-span-2 sm:col-span-1">
          <label htmlFor={fieldId + "-major"} className="bento-label block pb-1">
            Yo&apos;nalish
          </label>
          <select
            id={fieldId + "-major"}
            value={major}
            onChange={(e) => setMajor(e.target.value)}
            className="min-h-[44px] w-full rounded-2xl border border-input bg-background px-2 text-xs font-semibold text-foreground"
          >
            <option value="ALL">Barchasi</option>
            {MAJOR_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={`grid gap-2.5 ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}>
        {topMatches.map(({ uni, fit, formulaEval }) => {
          const met = fit.criteria.filter((c) => c.status === 'MET').length;
          const close = fit.criteria.filter((c) => c.status === 'CLOSE').length;
          const notMet = fit.criteria.filter((c) => c.status === 'NOT_MET').length;
          return (
            <Link
              key={uni.id}
              href={`/universities/${uni.slug}`}
              className="flex flex-col justify-between gap-2 rounded-2xl border border-border bg-background p-3 transition-colors hover:border-foreground"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
                    <span className="truncate">{uni.country}</span>
                    {uni.rankPosition ? (
                      <span className="shrink-0">· QS #{uni.rankPosition}</span>
                    ) : null}
                  </div>
                  <div className="truncate font-display text-sm font-bold text-foreground">
                    {getLocalizedField(uni, locale)}
                  </div>
                </div>
                <FitBadge fit={fit.overallFit} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" strokeWidth={1.5} />
                    {met}
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                    <AlertTriangle className="h-3 w-3" strokeWidth={1.5} />
                    {close}
                  </span>
                  <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300">
                    <XCircle className="h-3 w-3" strokeWidth={1.5} />
                    {notMet}
                  </span>
                </div>
                {formulaEval.hasOfficialFormula && formulaEval.formulaLabel ? (
                  <span className="truncate text-[10px] text-primary">
                    {formulaEval.formulaLabel}
                  </span>
                ) : null}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
