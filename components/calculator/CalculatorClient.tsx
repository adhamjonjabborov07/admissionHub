'use client';

import { loadCatalog } from '@/lib/client-catalog';

import * as React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from '@/lib/client-locale';
import {
  Sliders,
  Lightbulb,
  RotateCcw,
  Share2,
  Check,
  Search,
  ExternalLink,
} from 'lucide-react';
import type { CompactUniversityIndexItem } from '@/lib/types';
import { MAJOR_CATEGORIES } from '@/lib/major-categories';
import { normalizeGpaTo4, type FitProfileInput } from '@/lib/fit';
import { calculateFitForItem } from '@/lib/compact-fit';
import { evaluateUniversityScoreRules } from '@/lib/score-formulas';
import { getLocalizedField } from '@/lib/utils';
import { useUserState } from '@/components/layout/Providers';
import { localized } from '@/lib/localized';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { FitBadge } from '@/components/university/FitBadge';
import { DataStatusBadge } from '@/components/university/DataStatusBadge';
import { RequirementRow } from '@/components/university/RequirementRow';
import { UniversityAvatar } from '@/components/university/UniversityAvatar';

const CalculatorChart = dynamic(
  () => import('./CalculatorChart').then((m) => m.CalculatorChart),
  {
    ssr: false,
    loading: () => <Skeleton className="h-full w-full rounded-2xl" />,
  }
);

export function CalculatorClient({
  initialItems,
  totalCount,
}: {
  initialItems: CompactUniversityIndexItem[];
  totalCount: number;
}) {
  const t = useTranslations('calculator');
  const tCommon = useTranslations('common');
  const tFit = useTranslations('fit');
  const locale = useLocale() as 'uz' | 'ru' | 'en';
  const searchParams = useSearchParams();
  const { profile } = useUserState();

  const [universities, setUniversities] =
    React.useState<CompactUniversityIndexItem[]>(initialItems);
  const fullLoadedRef = React.useRef(initialItems.length >= totalCount);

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
    const timer = setTimeout(ensureFullIndex, 2000);
    return () => clearTimeout(timer);
  }, [ensureFullIndex]);

  const preselectedParam = searchParams.get('uni');
  const qIelts = searchParams.get('ielts');
  const qSat = searchParams.get('sat');
  const qDtm = searchParams.get('dtm');
  const qGpa = searchParams.get('gpa');
  const qBudget = searchParams.get('budget');
  const qMajor = searchParams.get('major');

  const [selectAll, setSelectAll] = React.useState(false);
  const [uniFilterQuery, setUniFilterQuery] = React.useState('');
  const [copiedShare, setCopiedShare] = React.useState(false);
  const [showChart, setShowChart] = React.useState(false);

  const [selectedSlugs, setSelectedSlugs] = React.useState<string[]>(() => {
    if (preselectedParam) {
      const slugs = preselectedParam
        .split(',')
        .map((s) => s.trim())
        .filter((s) => universities.some((u) => u.slug === s));
      if (slugs.length > 0) return slugs.slice(0, 5);
    }
    return universities.slice(0, 4).map((u) => u.slug);
  });

  const baseGpa4 = normalizeGpaTo4(profile?.gpa, profile?.gpaScale) ?? 3.4;
  const parseParamNum = (raw: string | null, fallback: number) => {
    if (!raw) return fallback;
    const n = Number(raw);
    return Number.isFinite(n) ? n : fallback;
  };

  const [simIelts, setSimIelts] = React.useState<number>(() =>
    parseParamNum(qIelts, profile?.ieltsOverall ?? 6.5)
  );
  const [simSat, setSimSat] = React.useState<number>(() =>
    parseParamNum(qSat, profile?.satTotal ?? 1250)
  );
  const [simDtm, setSimDtm] = React.useState<number>(() =>
    parseParamNum(qDtm, profile?.dtmScore ?? 150)
  );
  const [simGpa, setSimGpa] = React.useState<number>(() =>
    parseParamNum(qGpa, baseGpa4)
  );
  const [simBudget, setSimBudget] = React.useState<number>(() =>
    parseParamNum(qBudget, profile?.budgetMaxUSD ?? 15000)
  );
  const [simMajor, setSimMajor] = React.useState<string>(
    () => qMajor ?? profile?.intendedMajors?.[0] ?? profile?.intendedMajor ?? 'ALL'
  );

  React.useEffect(() => {
    if (!profile) return;
    if (!qIelts && profile.ieltsOverall) setSimIelts(profile.ieltsOverall);
    if (!qSat && profile.satTotal) setSimSat(profile.satTotal);
    if (!qDtm && profile.dtmScore) setSimDtm(profile.dtmScore);
    if (!qGpa) {
      const nGpa = normalizeGpaTo4(profile.gpa, profile.gpaScale);
      if (nGpa !== null) setSimGpa(nGpa);
    }
    if (!qBudget && profile.budgetMaxUSD !== null && profile.budgetMaxUSD !== undefined) {
      setSimBudget(profile.budgetMaxUSD);
    }
    if (!qMajor && (profile.intendedMajors?.[0] || profile.intendedMajor)) {
      setSimMajor(profile.intendedMajors?.[0] ?? profile.intendedMajor ?? 'ALL');
    }
  }, [profile, qIelts, qSat, qDtm, qGpa, qBudget, qMajor]);

  const resetToProfile = () => {
    setSimIelts(profile?.ieltsOverall ?? 6.5);
    setSimSat(profile?.satTotal ?? 1250);
    setSimDtm(profile?.dtmScore ?? 150);
    setSimGpa(normalizeGpaTo4(profile?.gpa, profile?.gpaScale) ?? 3.4);
    setSimBudget(profile?.budgetMaxUSD ?? 15000);
    setSimMajor(profile?.intendedMajors?.[0] ?? profile?.intendedMajor ?? 'ALL');
  };

  const handleShareResult = async () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      ielts: String(simIelts),
      sat: String(simSat),
      dtm: String(simDtm),
      gpa: simGpa.toFixed(2),
      budget: String(simBudget),
    });
    if (simMajor && simMajor !== 'ALL') {
      params.set('major', simMajor);
    }
    if (!selectAll && selectedSlugs.length > 0) {
      params.set('uni', selectedSlugs.join(','));
    }
    const shareUrl = `${window.location.origin}/calculator?${params.toString()}`;
    window.history.replaceState(null, '', `/calculator?${params.toString()}`);
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Fallback ignored cleanly when clipboard blocked
    }
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  const simProfile: FitProfileInput = React.useMemo(
    () => ({
      gpa: simGpa,
      gpaScale: 4,
      ieltsOverall: simIelts,
      toeflTotal: profile?.toeflTotal,
      duolingo: profile?.duolingo,
      satTotal: simSat,
      actScore: profile?.actScore,
      dtmScore: simDtm,
      intendedMajor: simMajor !== 'ALL' ? simMajor : null,
      intendedMajors: simMajor !== 'ALL' ? [simMajor] : [],
      budgetMaxUSD: simBudget,
      achievements: profile?.achievements,
    }),
    [simGpa, simIelts, simSat, simDtm, simBudget, simMajor, profile]
  );

  const toggleUniversity = (slug: string) => {
    setSelectAll(false);
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.length > 1 ? prev.filter((s) => s !== slug) : prev;
      }
      if (prev.length >= 5) {
        return [...prev.slice(1), slug];
      }
      return [...prev, slug];
    });
  };

  const selectorList = React.useMemo(() => {
    const q = uniFilterQuery.trim().toLowerCase();
    const list = q
      ? universities.filter(
          (u) =>
            u.nameUz.toLowerCase().includes(q) ||
            u.nameRu.toLowerCase().includes(q) ||
            u.nameEn.toLowerCase().includes(q) ||
            u.country.toLowerCase().includes(q)
        )
      : universities;
    return list.slice(0, 36);
  }, [universities, uniFilterQuery]);

  const activeUniversities = React.useMemo(
    () =>
      selectAll
        ? universities
        : universities.filter((u) => selectedSlugs.includes(u.slug)),
    [selectAll, universities, selectedSlugs]
  );

  const results = React.useMemo(() => {
    return activeUniversities
      .map((uni) => {
        const fit = calculateFitForItem(simProfile, uni);
        const formulaEval = evaluateUniversityScoreRules(
          uni.scoreRules.map((r) => ({ ...r })),
          {
            gpa: simGpa,
            gpaScale: 4,
            ieltsOverall: simIelts,
            toeflTotal: profile?.toeflTotal,
            duolingo: profile?.duolingo,
            satTotal: simSat,
            actScore: profile?.actScore,
            dtmScore: simDtm,
          },
          locale
        );
        return { uni, fit, formulaEval };
      })
      .sort((a, b) => b.fit.sortScore - a.fit.sortScore);
  }, [activeUniversities, simProfile, simGpa, simIelts, simSat, simDtm, profile, locale]);

  const firstUni = results[0]?.uni;
  const chartData = React.useMemo(
    () => [
      {
        metric: 'IELTS',
        Student: Math.round((simIelts / 9) * 100),
        Required: firstUni?.minIELTS ? Math.round((firstUni.minIELTS / 9) * 100) : 0,
      },
      {
        metric: 'SAT',
        Student: Math.round((simSat / 1600) * 100),
        Required: firstUni?.minSAT ? Math.round((firstUni.minSAT / 1600) * 100) : 0,
      },
      {
        metric: 'DTM',
        Student: Math.round((simDtm / 189) * 100),
        Required: firstUni?.minDTM ? Math.round((firstUni.minDTM / 189) * 100) : 0,
      },
      {
        metric: 'GPA',
        Student: Math.round((simGpa / 4) * 100),
        Required: firstUni?.minGPA ? Math.round((firstUni.minGPA / 4) * 100) : 0,
      },
    ],
    [firstUni, simIelts, simSat, simDtm, simGpa]
  );

  return (
    <div className="container mx-auto max-w-7xl space-y-6 px-4 py-8 pb-24 md:pb-12">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="bento-label">Bakalavriat · Simulyator</span>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('title')}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleShareResult}
          className="min-h-[44px] shrink-0 rounded-2xl"
        >
          {copiedShare ? (
            <>
              <Check className="h-4 w-4 text-emerald-600" strokeWidth={1.5} />
              <span>{t('copiedLink')}</span>
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4 text-primary" strokeWidth={1.5} />
              <span>{t('shareResult')}</span>
            </>
          )}
        </Button>
      </div>

      <p className="rounded-2xl border border-border bg-card px-4 py-2.5 text-xs font-medium text-muted-foreground">
        {tCommon('disclaimer')}
      </p>

      {/* University selector */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base">{t('selectUniversities')}</CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-2xl border border-input bg-background px-2.5">
                <Search className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.5} />
                <input
                  type="search"
                  value={uniFilterQuery}
                  onFocus={ensureFullIndex}
                  onChange={(e) => {
                    ensureFullIndex();
                    setUniFilterQuery(e.target.value);
                  }}
                  placeholder="OTM qidirish..."
                  className="h-9 w-40 bg-transparent text-xs focus:outline-none"
                />
              </div>
              <Button
                variant={selectAll ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  ensureFullIndex();
                  setSelectAll((v) => !v);
                }}
              >
                {t('selectAll')} ({totalCount})
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {selectorList.map((u) => {
            const active = selectAll || selectedSlugs.includes(u.slug);
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => toggleUniversity(u.slug)}
                className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-foreground hover:bg-muted'
                }`}
              >
                {u.rankPosition ? `#${u.rankPosition} ` : ''}
                {getLocalizedField(u, locale)}
              </button>
            );
          })}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* What-If Sliders & Dynamic Chart */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sliders className="h-4 w-4 text-primary" strokeWidth={1.5} />
                  {t('whatIfTitle')}
                </CardTitle>
                <button
                  type="button"
                  onClick={resetToProfile}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {tCommon('reset')}
                </button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-muted-foreground">{t('whatIfDesc')}</p>

              <div className="space-y-1">
                <label htmlFor="sim-major" className="text-xs font-semibold">
                  Yo&apos;nalish
                </label>
                <select
                  id="sim-major"
                  value={simMajor}
                  onChange={(e) => setSimMajor(e.target.value)}
                  className="min-h-[42px] w-full rounded-2xl border border-input bg-background px-3 text-xs font-semibold"
                >
                  <option value="ALL">Barchasi</option>
                  {MAJOR_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="sim-ielts">IELTS</label>
                  <span className="font-mono text-primary">{simIelts.toFixed(1)}</span>
                </div>
                <input
                  id="sim-ielts"
                  type="range"
                  min={4.0}
                  max={9.0}
                  step={0.5}
                  value={simIelts}
                  onChange={(e) => setSimIelts(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="sim-sat">SAT</label>
                  <span className="font-mono text-primary">{simSat}</span>
                </div>
                <input
                  id="sim-sat"
                  type="range"
                  min={800}
                  max={1600}
                  step={10}
                  value={simSat}
                  onChange={(e) => setSimSat(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="sim-dtm">DTM</label>
                  <span className="font-mono text-primary">{simDtm}</span>
                </div>
                <input
                  id="sim-dtm"
                  type="range"
                  min={50}
                  max={189}
                  step={1}
                  value={simDtm}
                  onChange={(e) => setSimDtm(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="sim-gpa">GPA (4.0)</label>
                  <span className="font-mono text-primary">{simGpa.toFixed(2)}</span>
                </div>
                <input
                  id="sim-gpa"
                  type="range"
                  min={1.5}
                  max={4.0}
                  step={0.05}
                  value={simGpa}
                  onChange={(e) => setSimGpa(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="sim-budget">Budget (USD/yr)</label>
                  <span className="font-mono text-primary">${simBudget.toLocaleString()}</span>
                </div>
                <input
                  id="sim-budget"
                  type="range"
                  min={0}
                  max={65000}
                  step={500}
                  value={simBudget}
                  onChange={(e) => setSimBudget(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">{t('chartTitle')}</CardTitle>
              {firstUni ? (
                <p className="text-xs text-muted-foreground">
                  Top match: {getLocalizedField(firstUni, locale)}
                </p>
              ) : null}
            </CardHeader>
            <CardContent className={showChart ? 'h-64' : undefined}>
              {showChart ? <CalculatorChart data={chartData} /> : (
                <Button type="button" variant="outline" onClick={() => setShowChart(true)}>
                  {localized(locale, 'Diagrammani ko‘rish', 'Показать диаграмму', 'Show chart')}
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Ranked results */}
        <div className="space-y-4 lg:col-span-2">
          {results.slice(0, 24).map(({ uni, fit, formulaEval }) => (
            <Card key={uni.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <UniversityAvatar
                      slug={uni.slug}
                      name={getLocalizedField(uni, locale)}
                      logoUrl={uni.logoUrl}
                      size="sm"
                    />
                    <div>
                      <Link
                        href={`/universities/${uni.slug}`}
                        className="text-lg font-bold text-foreground hover:text-primary"
                      >
                        {getLocalizedField(uni, locale)}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-mono">
                          {uni.city}, {uni.country}
                          {uni.rankPosition ? ` · QS #${uni.rankPosition}` : ''}
                        </span>
                        <DataStatusBadge
                          dataStatus={uni.dataStatus}
                          lastVerifiedAt={uni.lastVerifiedAt}
                        />
                      </div>
                    </div>
                  </div>
                  <FitBadge fit={fit.overallFit} />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {fit.portfolioUpgraded ? (
                  <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
                    {tFit('portfolioUpgraded')}
                  </div>
                ) : null}

                {/* Official scoring formula or fallback */}
                <div className="rounded-2xl border border-border bg-background p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="bento-label">
                      {formulaEval.hasOfficialFormula
                        ? formulaEval.formulaLabel ?? 'Rasmiy qabul formulasi'
                        : formulaEval.noFormulaMessage}
                    </span>
                    {formulaEval.calculatedScore !== null ? (
                      <span className="font-mono font-bold text-foreground">
                        {formulaEval.calculatedScore}
                        {formulaEval.maxFormulaScore ? ` / ${formulaEval.maxFormulaScore}` : ''}
                      </span>
                    ) : null}
                  </div>
                  {formulaEval.hasOfficialFormula ? (
                    <p className="mt-1 text-muted-foreground">{formulaEval.formulaDescription}</p>
                  ) : null}
                  {formulaEval.rules.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-2 border-t border-border pt-2">
                      {formulaEval.rules.map((r) => (
                        <a
                          key={`${r.criterion}-${r.academicYear ?? ''}`}
                          href={r.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2 py-0.5 font-mono text-[11px] hover:border-primary"
                        >
                          <span>
                            {r.criterion}: {r.minValue ?? '—'}
                            {r.academicYear ? ` (${r.academicYear})` : ''}
                          </span>
                          <ExternalLink className="h-3 w-3 text-primary" strokeWidth={1.5} />
                        </a>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  {fit.criteria
                    .filter((c) => c.applicable)
                    .map((c) => (
                      <RequirementRow key={c.key} item={c} />
                    ))}
                </div>

                {fit.improvements.length > 0 ? (
                  <div className="rounded-xl bg-muted/60 p-3">
                    <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-foreground">
                      <Lightbulb className="h-3.5 w-3.5 text-amber-500" strokeWidth={1.5} />
                      {tFit('howToImprove')}
                    </div>
                    <ul className="space-y-1 text-xs text-muted-foreground">
                      {fit.improvements.map((tip) => (
                        <li key={tip.code}>
                          •{' '}
                          {locale === 'ru'
                            ? tip.textRu
                            : locale === 'en'
                              ? tip.textEn
                              : tip.textUz}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
