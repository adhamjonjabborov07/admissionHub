'use client';

import * as React from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import {
  Search,
  LayoutGrid,
  Table as TableIcon,
  SlidersHorizontal,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Scale,
  Calculator,
  X,
} from 'lucide-react';
import type { CompactUniversityIndexItem } from '@/lib/types';
import { MAJOR_CATEGORIES } from '@/lib/university-data-schema';
import {
  calculateFitForItem,
  getDisplayEnglishIelts,
  getDisplayTuitionUSD,
} from '@/lib/compact-fit';
import {
  formatDateShort,
  formatTuitionLines,
  getLocalizedField,
} from '@/lib/utils';
import { useUserState } from '@/components/layout/Providers';
import { EmptyState } from '@/components/ui/empty-state';
import { UniversityCard } from './UniversityCard';
import { FitBadge } from './FitBadge';
import { DataStatusBadge } from './DataStatusBadge';
import { UniversityAvatar } from './UniversityAvatar';
import { QuickCalculatorWidget } from '@/components/calculator/QuickCalculatorWidget';

const ITEMS_PER_PAGE = 24;

interface ExplorerProps {
  initialItems: CompactUniversityIndexItem[];
  totalCount: number;
  initialFacets: {
    countries: string[];
    cities: string[];
    languages: string[];
  };
  initialQuery?: Record<string, string>;
}

export function UniversitiesExplorer({
  initialItems,
  totalCount,
  initialFacets,
  initialQuery = {},
}: ExplorerProps) {
  const t = useTranslations('universities');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');
  const tMajors = useTranslations('majors');
  const locale = useLocale() as 'uz' | 'ru' | 'en';
  const { profile, savedSlugs, toggleSave, compareSlugs, toggleCompare } = useUserState();

  const [allItems, setAllItems] = React.useState<CompactUniversityIndexItem[]>(initialItems);
  const fullLoadedRef = React.useRef(initialItems.length >= totalCount);

  const ensureFullIndex = React.useCallback(() => {
    if (fullLoadedRef.current) return;
    fullLoadedRef.current = true;
    fetch('/api/universities?compact=1')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.items) && data.items.length > 0) {
          React.startTransition(() => setAllItems(data.items));
        }
      })
      .catch(() => {});
  }, []);

  React.useEffect(() => {
    if (fullLoadedRef.current) return;
    const timer = setTimeout(ensureFullIndex, 3500);
    return () => clearTimeout(timer);
  }, [ensureFullIndex]);

  const [view, setView] = React.useState<'cards' | 'table'>('cards');
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [quickCalcOpen, setQuickCalcOpen] = React.useState(false);

  const [searchInput, setSearchInput] = React.useState(initialQuery.search ?? '');
  const [debouncedSearch, setDebouncedSearch] = React.useState(initialQuery.search ?? '');
  const [country, setCountry] = React.useState(initialQuery.country ?? '');
  const [city, setCity] = React.useState(initialQuery.city ?? '');
  const [uniType, setUniType] = React.useState(initialQuery.type ?? '');
  const [major, setMajor] = React.useState(initialQuery.major ?? '');
  const [language, setLanguage] = React.useState(initialQuery.language ?? '');
  const [dataStatusFilter, setDataStatusFilter] = React.useState(initialQuery.dataStatus ?? '');
  const [scholarshipOnly, setScholarshipOnly] = React.useState(initialQuery.scholarship === 'true');
  const [maxTuition, setMaxTuition] = React.useState(initialQuery.maxTuition ?? '');
  const [myIelts, setMyIelts] = React.useState(initialQuery.myIelts ?? '');
  const [sortBy, setSortBy] = React.useState(initialQuery.sort ?? 'rank');
  const [page, setPage] = React.useState(() => {
    const p = Number(initialQuery.page);
    return Number.isFinite(p) && p >= 1 ? Math.floor(p) : 1;
  });

  // Fast 150ms search debounce — never hits server
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 150);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Sync query params cleanly without triggering Next.js RSC reload
  React.useEffect(() => {
    if (
      debouncedSearch ||
      country ||
      city ||
      uniType ||
      major ||
      language ||
      dataStatusFilter ||
      scholarshipOnly ||
      maxTuition ||
      myIelts ||
      (sortBy && sortBy !== 'rank') ||
      page > 1
    ) {
      ensureFullIndex();
    }
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (debouncedSearch) params.set('search', debouncedSearch);
    if (country) params.set('country', country);
    if (city) params.set('city', city);
    if (uniType) params.set('type', uniType);
    if (major) params.set('major', major);
    if (language) params.set('language', language);
    if (dataStatusFilter) params.set('dataStatus', dataStatusFilter);
    if (scholarshipOnly) params.set('scholarship', 'true');
    if (maxTuition) params.set('maxTuition', maxTuition);
    if (myIelts) params.set('myIelts', myIelts);
    if (sortBy && sortBy !== 'rank') params.set('sort', sortBy);
    if (page > 1) params.set('page', String(page));

    const qs = params.toString();
    const target = qs ? `/universities?${qs}` : '/universities';
    window.history.replaceState(null, '', target);
  }, [
    debouncedSearch,
    country,
    city,
    uniType,
    major,
    language,
    dataStatusFilter,
    scholarshipOnly,
    maxTuition,
    myIelts,
    sortBy,
    page,
    ensureFullIndex,
  ]);

  const facets = React.useMemo(() => {
    if (!fullLoadedRef.current && allItems.length === initialItems.length) {
      return initialFacets;
    }
    const countries = Array.from(new Set(allItems.map((u) => u.country))).sort();
    const cities = Array.from(
      new Set(
        allItems
          .filter((u) => (!country ? true : u.country === country))
          .map((u) => u.city)
      )
    ).sort();
    const languages = Array.from(
      new Set(
        allItems
          .flatMap((u) => u.languageOfInstruction.split(/[,/]/).map((s) => s.trim()))
          .filter(Boolean)
      )
    ).sort();
    return { countries, cities, languages };
  }, [allItems, country, initialFacets, initialItems.length]);

  const filteredAndSorted = React.useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    const maxTuitionNum = maxTuition ? Number(maxTuition) : null;
    const myIeltsNum = myIelts ? Number(myIelts) : null;

    const filtered = allItems.filter((u) => {
      if (q) {
        const hit =
          u.nameUz.toLowerCase().includes(q) ||
          u.nameRu.toLowerCase().includes(q) ||
          u.nameEn.toLowerCase().includes(q) ||
          u.city.toLowerCase().includes(q) ||
          u.country.toLowerCase().includes(q) ||
          u.programs.some(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              (p.majorCategory && p.majorCategory.toLowerCase().includes(q))
          );
        if (!hit) return false;
      }
      if (country && u.country !== country) return false;
      if (city && u.city !== city) return false;
      if (uniType && u.type !== uniType) return false;
      if (dataStatusFilter && u.dataStatus !== dataStatusFilter) return false;
      if (scholarshipOnly && !u.financialAidAvailable) return false;
      if (language && !u.languageOfInstruction.toLowerCase().includes(language.toLowerCase())) {
        return false;
      }
      if (major) {
        const majorLower = major.toLowerCase();
        const hasMajor =
          u.majorCategories.some((c) => c.toLowerCase() === majorLower) ||
          u.programs.some(
            (p) =>
              p.name.toLowerCase().includes(majorLower) ||
              (p.majorCategory && p.majorCategory.toLowerCase() === majorLower)
          );
        if (!hasMajor) return false;
      }
      if (maxTuitionNum !== null && !Number.isNaN(maxTuitionNum)) {
        const tuitionUSD = getDisplayTuitionUSD(u);
        if (tuitionUSD !== null && tuitionUSD > maxTuitionNum) return false;
      }
      if (myIeltsNum !== null && !Number.isNaN(myIeltsNum)) {
        const reqIelts = getDisplayEnglishIelts(u);
        if (reqIelts !== null && reqIelts > myIeltsNum) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'fit' && profile) {
      sorted.sort((a, b) => {
        const fa = calculateFitForItem(profile, a).sortScore;
        const fb = calculateFitForItem(profile, b).sortScore;
        if (fb !== fa) return fb - fa;
        return (a.rankPosition ?? 9999) - (b.rankPosition ?? 9999);
      });
    } else if (sortBy === 'tuition') {
      sorted.sort((a, b) => {
        const at = getDisplayTuitionUSD(a) ?? Number.MAX_SAFE_INTEGER;
        const bt = getDisplayTuitionUSD(b) ?? Number.MAX_SAFE_INTEGER;
        if (at !== bt) return at - bt;
        return (a.rankPosition ?? 9999) - (b.rankPosition ?? 9999);
      });
    } else if (sortBy === 'deadline') {
      sorted.sort((a, b) => {
        const ad = a.nextDeadlineAt ? new Date(a.nextDeadlineAt).getTime() : Number.MAX_SAFE_INTEGER;
        const bd = b.nextDeadlineAt ? new Date(b.nextDeadlineAt).getTime() : Number.MAX_SAFE_INTEGER;
        if (ad !== bd) return ad - bd;
        return (a.rankPosition ?? 9999) - (b.rankPosition ?? 9999);
      });
    } else if (sortBy === 'name') {
      sorted.sort((a, b) =>
        getLocalizedField(a, locale).localeCompare(getLocalizedField(b, locale))
      );
    } else {
      sorted.sort((a, b) => (a.rankPosition ?? 9999) - (b.rankPosition ?? 9999));
    }

    return sorted;
  }, [
    allItems,
    debouncedSearch,
    country,
    city,
    uniType,
    dataStatusFilter,
    scholarshipOnly,
    language,
    major,
    maxTuition,
    myIelts,
    sortBy,
    profile,
    locale,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = React.useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredAndSorted.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredAndSorted, safePage]);

  const resetAll = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setCountry('');
    setCity('');
    setUniType('');
    setMajor('');
    setLanguage('');
    setDataStatusFilter('');
    setScholarshipOnly(false);
    setMaxTuition('');
    setMyIelts('');
    setSortBy('rank');
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    debouncedSearch ||
      country ||
      city ||
      uniType ||
      major ||
      language ||
      dataStatusFilter ||
      scholarshipOnly ||
      maxTuition ||
      myIelts
  );

  return (
    <div
      onFocusCapture={ensureFullIndex}
      onPointerDown={ensureFullIndex}
      className="container mx-auto max-w-7xl space-y-6 px-4 py-8 pb-24 md:pb-12"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="bento-label">Bakalavriat · Katalog · QS 2026 Top 100 + UZ</span>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            {t('title')}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setQuickCalcOpen((v) => !v)}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl border px-3.5 text-xs font-semibold transition-colors ${
              quickCalcOpen
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-foreground hover:bg-muted'
            }`}
          >
            <Calculator className="h-4 w-4" strokeWidth={1.5} />
            <span>Tezkor kalkulyator</span>
          </button>

          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-border bg-card px-3.5 text-xs font-semibold text-foreground hover:bg-muted lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
            <span>{t('filters')}</span>
          </button>

          <div className="inline-flex rounded-2xl border border-border bg-card p-1">
            <button
              type="button"
              onClick={() => setView('cards')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${
                view === 'cards'
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.5} />
              {t('cardView')}
            </button>
            <button
              type="button"
              onClick={() => setView('table')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${
                view === 'table'
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <TableIcon className="h-3.5 w-3.5" strokeWidth={1.5} />
              {t('tableView')}
            </button>
          </div>
        </div>
      </div>

      {/* Inline Instant Quick Calculator Drawer */}
      {quickCalcOpen ? <QuickCalculatorWidget universities={allItems} /> : null}

      {/* Main Filter + Grid Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside
          className={`space-y-4 lg:col-span-3 ${filtersOpen ? 'block' : 'hidden lg:block'}`}
        >
          <div className="bento-tile space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="bento-label">{t('filters')}</span>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {tCommon('reset')}
                </button>
              ) : null}
            </div>

            <div>
              <label htmlFor="uni-search" className="bento-label block pb-1.5">
                Qidiruv
              </label>
              <div className="flex items-center gap-2 rounded-2xl border border-input bg-background px-3">
                <Search className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                <input
                  id="uni-search"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={tNav('searchPlaceholder')}
                  className="min-h-[42px] w-full bg-transparent text-sm focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="filter-country" className="bento-label block pb-1.5">
                Mamlakat
              </label>
              <select
                id="filter-country"
                value={country}
                onChange={(e) => {
                  setCountry(e.target.value);
                  setCity('');
                  setPage(1);
                }}
                className="min-h-[44px] w-full rounded-2xl border border-input bg-background px-3 text-sm"
              >
                <option value="">{t('allCountries')}</option>
                {facets.countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-major" className="bento-label block pb-1.5">
                Yo&apos;nalish
              </label>
              <select
                id="filter-major"
                value={major}
                onChange={(e) => {
                  setMajor(e.target.value);
                  setPage(1);
                }}
                className="min-h-[44px] w-full rounded-2xl border border-input bg-background px-3 text-sm"
              >
                <option value="">Barchasi</option>
                {MAJOR_CATEGORIES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-city" className="bento-label block pb-1.5">
                Shahar
              </label>
              <select
                id="filter-city"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setPage(1);
                }}
                className="min-h-[44px] w-full rounded-2xl border border-input bg-background px-3 text-sm"
              >
                <option value="">{t('allCities')}</option>
                {facets.cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="filter-tuition" className="bento-label block pb-1.5">
                  Max ($)
                </label>
                <input
                  id="filter-tuition"
                  type="number"
                  min={0}
                  step={1000}
                  placeholder="25000"
                  value={maxTuition}
                  onChange={(e) => {
                    setMaxTuition(e.target.value);
                    setPage(1);
                  }}
                  className="min-h-[44px] w-full rounded-2xl border border-input bg-background px-3 font-mono text-sm"
                />
              </div>
              <div>
                <label htmlFor="filter-ielts" className="bento-label block pb-1.5">
                  Mening IELTS
                </label>
                <input
                  id="filter-ielts"
                  type="number"
                  min={4}
                  max={9}
                  step={0.5}
                  placeholder="6.5"
                  value={myIelts}
                  onChange={(e) => {
                    setMyIelts(e.target.value);
                    setPage(1);
                  }}
                  className="min-h-[44px] w-full rounded-2xl border border-input bg-background px-3 font-mono text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="filter-type" className="bento-label block pb-1.5">
                Turi
              </label>
              <select
                id="filter-type"
                value={uniType}
                onChange={(e) => {
                  setUniType(e.target.value);
                  setPage(1);
                }}
                className="min-h-[44px] w-full rounded-2xl border border-input bg-background px-3 text-sm"
              >
                <option value="">{t('allTypes')}</option>
                <option value="PUBLIC">{tCommon('public')}</option>
                <option value="PRIVATE">{tCommon('private')}</option>
              </select>
            </div>

            <div>
              <label htmlFor="filter-status" className="bento-label block pb-1.5">
                Manba holati
              </label>
              <select
                id="filter-status"
                value={dataStatusFilter}
                onChange={(e) => {
                  setDataStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="min-h-[44px] w-full rounded-2xl border border-input bg-background px-3 text-sm"
              >
                <option value="">Barchasi</option>
                <option value="VERIFIED">{tCommon('verifiedBadge')}</option>
                <option value="UNVERIFIED">Tasdiqlanmagan</option>
              </select>
            </div>

            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-2xl border border-border bg-background px-3 py-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={scholarshipOnly}
                onChange={(e) => {
                  setScholarshipOnly(e.target.checked);
                  setPage(1);
                }}
                className="h-4 w-4 accent-primary"
              />
              <span>{t('scholarshipOnly')}</span>
            </label>
          </div>
        </aside>

        {/* Results */}
        <div className="space-y-4 lg:col-span-9">
          <div className="bento-tile flex flex-wrap items-center justify-between gap-3">
            <div className="font-mono text-xs text-muted-foreground">
              <strong className="text-foreground">{filteredAndSorted.length}</strong> / {allItems.length} OTM
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="uni-sort" className="bento-label">
                {t('sortBy')}
              </label>
              <select
                id="uni-sort"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="min-h-[44px] rounded-2xl border border-input bg-background px-3 text-xs font-semibold"
              >
                <option value="rank">QS 2026 Reyting</option>
                <option value="fit">{t('sortFit')}</option>
                <option value="tuition">{t('sortTuition')}</option>
                <option value="deadline">{tMajors('sortDeadline')}</option>
                <option value="name">{t('sortName')}</option>
              </select>
            </div>
          </div>

          {paginatedItems.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title={t('emptyTitle')}
              description={t('emptyDesc')}
              action={
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex min-h-[44px] items-center rounded-2xl bg-primary px-4 text-xs font-semibold text-primary-foreground"
                >
                  {tCommon('reset')}
                </button>
              }
            />
          ) : view === 'cards' ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {paginatedItems.map((item) => (
                <UniversityCard key={item.id} university={item} />
              ))}
            </div>
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {paginatedItems.map((u) => {
                  const name = getLocalizedField(u, locale);
                  const fit = profile ? calculateFitForItem(profile, u) : null;
                  const tuitionLines = formatTuitionLines(u);
                  return (
                    <div key={u.id} className="bento-tile space-y-2.5 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <UniversityAvatar slug={u.slug} name={name} logoUrl={u.logoUrl} size="sm" />
                          <div>
                            <Link
                              href={`/universities/${u.slug}`}
                              className="font-display text-sm font-bold text-foreground"
                            >
                              {name}
                            </Link>
                            <div className="font-mono text-[11px] text-muted-foreground">
                              {u.country} {u.rankPosition ? `· QS #${u.rankPosition}` : ''}
                            </div>
                          </div>
                        </div>
                        {fit ? <FitBadge fit={fit.overallFit} /> : null}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <DataStatusBadge dataStatus={u.dataStatus} />
                        <span className="font-mono font-semibold">
                          {tuitionLines[0]?.value ?? tCommon('unverifiedShort')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="bento-tile hidden overflow-x-auto p-0 md:block">
                <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="border-b border-border bg-muted/40">
                  <tr>
                    <th className="p-3.5 bento-label">QS</th>
                    <th className="p-3.5 bento-label">Universitet</th>
                    <th className="p-3.5 bento-label">Holat / Moslik</th>
                    <th className="p-3.5 bento-label">{t('tuition')}</th>
                    <th className="p-3.5 bento-label">IELTS / SAT</th>
                    <th className="p-3.5 bento-label">{t('nextDeadline')}</th>
                    <th className="p-3.5 bento-label text-right">Amal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginatedItems.map((u) => {
                    const name = getLocalizedField(u, locale);
                    const fit = profile ? calculateFitForItem(profile, u) : null;
                    const tuitionLines = formatTuitionLines(u);
                    const isSaved = savedSlugs.includes(u.slug);
                    const isCompared = compareSlugs.includes(u.slug);
                    return (
                      <tr key={u.id} className="hover:bg-muted/30">
                        <td className="p-3.5 font-mono font-bold">
                          {u.rankPosition ? `#${u.rankPosition}` : '—'}
                        </td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-2.5">
                            <UniversityAvatar slug={u.slug} name={name} logoUrl={u.logoUrl} size="sm" />
                            <div>
                              <Link
                                href={`/universities/${u.slug}`}
                                className="font-display font-bold text-foreground hover:text-primary"
                              >
                                {name}
                              </Link>
                              <div className="text-[11px] text-muted-foreground">
                                {u.country} · {u.city}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5">
                          <div className="flex flex-col gap-1">
                            <DataStatusBadge dataStatus={u.dataStatus} />
                            {fit ? <FitBadge fit={fit.overallFit} /> : null}
                          </div>
                        </td>
                        <td className="p-3.5 font-mono font-semibold">
                          {tuitionLines[0]?.value ?? tCommon('unverifiedShort')}
                        </td>
                        <td className="p-3.5 font-mono">
                          {u.minIELTS ? `IELTS ${u.minIELTS}` : ''}
                          {u.minIELTS && u.minSAT ? ' · ' : ''}
                          {u.minSAT ? `SAT ${u.minSAT}` : ''}
                          {!u.minIELTS && !u.minSAT ? tCommon('unverifiedShort') : ''}
                        </td>
                        <td className="p-3.5 font-mono">
                          {u.nextDeadlineAt ? formatDateShort(u.nextDeadlineAt, locale) : '—'}
                        </td>
                        <td className="p-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => toggleSave(u.id, u.slug)}
                              aria-label={tCommon('save')}
                              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border ${
                                isSaved
                                  ? 'border-primary bg-primary text-primary-foreground'
                                  : 'border-border bg-background text-muted-foreground'
                              }`}
                            >
                              <Bookmark className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleCompare(u.slug)}
                              aria-label={tCommon('compare')}
                              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border ${
                                isCompared
                                  ? 'border-primary bg-primary text-primary-foreground'
                                  : 'border-border bg-background text-muted-foreground'
                              }`}
                            >
                              <Scale className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              </div>
            </>
          )}

          {/* Pagination */}
          {totalPages > 1 ? (
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-2xl border border-border bg-card px-4 text-xs font-semibold disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
                Oldingi
              </button>
              <span className="font-mono text-xs text-muted-foreground">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-2xl border border-border bg-card px-4 text-xs font-semibold disabled:opacity-40"
              >
                Keyingi
                <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
