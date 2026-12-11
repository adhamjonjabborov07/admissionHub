'use client';

import { loadCatalog } from '@/lib/client-catalog';

import * as React from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from '@/lib/client-locale';
import {
  ArrowUpRight,
  Award,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Search,
} from 'lucide-react';
import type { CompactUniversityIndexItem } from '@/lib/types';
import { MAJOR_CATEGORIES } from '@/lib/major-categories';
import {
  calculateFitForItem,
  getDisplayEnglishIelts,
  getDisplayTuitionUSD,
} from '@/lib/compact-fit';
import { formatDateShort, formatTuitionLines, getLocalizedField } from '@/lib/utils';
import { useUserState } from '@/components/layout/Providers';
import { UniversityAvatar } from '@/components/university/UniversityAvatar';
import { FitBadge } from '@/components/university/FitBadge';
import { DataStatusBadge } from '@/components/university/DataStatusBadge';

type MajorSortKey = 'rank' | 'fit' | 'tuition' | 'english' | 'deadline';
const ITEMS_PER_PAGE = 24;

export function MajorsClient({
  initialItems,
  totalCount,
  initialCategoryCounts,
  initialCategory = 'ALL',
}: {
  initialItems: CompactUniversityIndexItem[];
  totalCount: number;
  initialCategoryCounts: Record<string, number>;
  initialCategory?: string;
}) {
  const locale = useLocale() as 'uz' | 'ru' | 'en';
  const t = useTranslations('majors');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');
  const { profile, savedSlugs, toggleSave } = useUserState();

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
    const timer = setTimeout(ensureFullIndex, 3500);
    return () => clearTimeout(timer);
  }, [ensureFullIndex]);

  const [selectedCategory, setSelectedCategory] = React.useState<string>(initialCategory);
  const [sortBy, setSortBy] = React.useState<MajorSortKey>('rank');
  const [query, setQuery] = React.useState('');
  const [page, setPage] = React.useState(1);

  React.useEffect(() => {
    if (
      initialCategory === 'ALL' &&
      profile?.intendedMajors &&
      profile.intendedMajors.length > 0
    ) {
      const matched = MAJOR_CATEGORIES.find((cat) =>
        profile.intendedMajors?.some(
          (m) => m.toLowerCase() === cat.toLowerCase()
        )
      );
      if (matched) setSelectedCategory(matched);
    }
  }, [initialCategory, profile?.intendedMajors]);

  const handleSelectCategory = (cat: string) => {
    ensureFullIndex();
    setSelectedCategory(cat);
    setPage(1);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (cat === 'ALL') {
        url.searchParams.delete('category');
      } else {
        url.searchParams.set('category', cat);
      }
      window.history.replaceState(null, '', url.toString());
    }
  };

  const categoryCounts = React.useMemo(() => {
    if (!fullLoadedRef.current && universities.length === initialItems.length) {
      return new Map<string, number>(Object.entries(initialCategoryCounts));
    }
    const counts = new Map<string, number>();
    for (const cat of MAJOR_CATEGORIES) {
      counts.set(cat, 0);
    }
    for (const u of universities) {
      for (const cat of u.majorCategories) {
        counts.set(cat, (counts.get(cat) ?? 0) + 1);
      }
    }
    return counts;
  }, [universities, initialItems.length, initialCategoryCounts]);

  const fitProfile = React.useMemo(
    () => ({
      ...(profile ?? {}),
      intendedMajor:
        selectedCategory !== 'ALL' ? selectedCategory : profile?.intendedMajor,
      intendedMajors:
        selectedCategory !== 'ALL'
          ? [selectedCategory, ...(profile?.intendedMajors ?? [])].slice(0, 3)
          : profile?.intendedMajors,
    }),
    [profile, selectedCategory]
  );

  const enriched = React.useMemo(() => {
    const q = query.trim().toLowerCase();

    return universities
      .filter((u) => {
        if (selectedCategory !== 'ALL') {
          const matchesCat =
            u.majorCategories.includes(selectedCategory) ||
            u.programs.some(
              (p) =>
                p.majorCategory === selectedCategory ||
                p.name.toLowerCase().includes(selectedCategory.toLowerCase())
            );
          if (!matchesCat) return false;
        }
        if (q) {
          const nameHit =
            u.nameUz.toLowerCase().includes(q) ||
            u.nameRu.toLowerCase().includes(q) ||
            u.nameEn.toLowerCase().includes(q) ||
            u.city.toLowerCase().includes(q) ||
            u.programs.some((p) => p.name.toLowerCase().includes(q));
          if (!nameHit) return false;
        }
        return true;
      })
      .map((u) => {
        const fit = sortBy === 'fit' ? calculateFitForItem(fitProfile, u) : null;
        const matchingPrograms =
          selectedCategory === 'ALL'
            ? u.programs
            : u.programs.filter(
                (p) =>
                  p.majorCategory === selectedCategory ||
                  p.name.toLowerCase().includes(selectedCategory.toLowerCase())
              );
        const strongProgram = matchingPrograms.find(
          (p) => p.isStrongIn && Boolean(p.subjectRankNote)
        );
        return {
          uni: u,
          fit,
          matchingPrograms: matchingPrograms.slice(0, 3),
          strongProgram,
          displayTuition: getDisplayTuitionUSD(u),
          displayEnglish: getDisplayEnglishIelts(u),
        };
      })
      .sort((a, b) => {
        if (sortBy === 'fit' && a.fit && b.fit) {
          if (b.fit.sortScore !== a.fit.sortScore) return b.fit.sortScore - a.fit.sortScore;
          return (a.uni.rankPosition ?? 9999) - (b.uni.rankPosition ?? 9999);
        }
        if (sortBy === 'tuition') {
          const at = a.displayTuition ?? Number.MAX_SAFE_INTEGER;
          const bt = b.displayTuition ?? Number.MAX_SAFE_INTEGER;
          if (at !== bt) return at - bt;
          return (a.uni.rankPosition ?? 9999) - (b.uni.rankPosition ?? 9999);
        }
        if (sortBy === 'english') {
          const ae = a.displayEnglish ?? Number.MAX_SAFE_INTEGER;
          const be = b.displayEnglish ?? Number.MAX_SAFE_INTEGER;
          if (ae !== be) return ae - be;
          return (a.uni.rankPosition ?? 9999) - (b.uni.rankPosition ?? 9999);
        }
        if (sortBy === 'deadline') {
          const ad = a.uni.nextDeadlineAt
            ? new Date(a.uni.nextDeadlineAt).getTime()
            : Number.MAX_SAFE_INTEGER;
          const bd = b.uni.nextDeadlineAt
            ? new Date(b.uni.nextDeadlineAt).getTime()
            : Number.MAX_SAFE_INTEGER;
          if (ad !== bd) return ad - bd;
          return (a.uni.rankPosition ?? 9999) - (b.uni.rankPosition ?? 9999);
        }
        return (a.uni.rankPosition ?? 9999) - (b.uni.rankPosition ?? 9999);
      });
  }, [universities, selectedCategory, query, fitProfile, sortBy]);

  const totalPages = Math.max(1, Math.ceil(enriched.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginated = React.useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return enriched.slice(start, start + ITEMS_PER_PAGE).map((entry) => ({
      ...entry,
      fit: entry.fit ?? (profile ? calculateFitForItem(fitProfile, entry.uni) : null),
    }));
  }, [enriched, safePage, profile, fitProfile]);

  return (
    <div
      onFocusCapture={ensureFullIndex}
      onPointerDown={ensureFullIndex}
      className="container mx-auto max-w-7xl space-y-6 px-4 py-8 pb-24 md:pb-12"
    >
      <div className="border-b border-border pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1">
          <Compass className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
          <span className="bento-label">Bakalavriat · Yo&apos;nalishlar</span>
        </div>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
          {t('title')}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {t('subtitle')}
        </p>
      </div>

      {/* Category Bento Selector */}
      <section aria-label="Major categories">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <button
            type="button"
            onClick={() => handleSelectCategory('ALL')}
            className={`flex min-h-[76px] flex-col justify-between rounded-3xl border p-4 text-left transition-colors ${
              selectedCategory === 'ALL'
                ? 'border-foreground bg-foreground text-background'
                : 'border-border bg-card text-foreground hover:border-foreground/50'
            }`}
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider opacity-75">
              {t('allCategories')}
            </span>
            <span className="font-mono text-xl font-bold">{totalCount}</span>
          </button>

          {MAJOR_CATEGORIES.map((cat) => {
            const count = categoryCounts.get(cat) ?? 0;
            const active = selectedCategory === cat;
            const inProfile = profile?.intendedMajors?.some(
              (m) => m.toLowerCase() === cat.toLowerCase()
            );
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleSelectCategory(cat)}
                className={`flex min-h-[76px] flex-col justify-between rounded-3xl border p-4 text-left transition-colors ${
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-foreground hover:border-foreground/50'
                }`}
              >
                <div className="flex items-start justify-between gap-1">
                  <span className="line-clamp-2 text-xs font-bold leading-tight">
                    {cat}
                  </span>
                  {inProfile ? (
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        active ? 'bg-primary-foreground' : 'bg-primary'
                      }`}
                      title="Tanlangan yo'nalish"
                    />
                  ) : null}
                </div>
                <span className="font-mono text-lg font-bold">{count}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filter & Sort Controls */}
      <div className="bento-tile flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 items-center gap-2 rounded-2xl border border-input bg-background px-3">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tNav('searchPlaceholder')}
            className="min-h-[44px] w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-muted-foreground">
            {enriched.length} {t('programsFound')}
          </span>
          <label htmlFor="majors-sort" className="sr-only">
            Sort
          </label>
          <select
            id="majors-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as MajorSortKey)}
            className="min-h-[44px] rounded-2xl border border-input bg-background px-3 text-xs font-semibold text-foreground"
          >
            <option value="rank">{t('sortRank')}</option>
            <option value="fit">{t('sortFit')}</option>
            <option value="tuition">{t('sortTuition')}</option>
            <option value="english">{t('sortEnglish')}</option>
            <option value="deadline">{t('sortDeadline')}</option>
          </select>
        </div>
      </div>

      {/* Results Bento Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {paginated.map(({ uni, fit, matchingPrograms, strongProgram, displayEnglish }) => {
          const tuitionLines = formatTuitionLines(uni);
          const isSaved = savedSlugs.includes(uni.slug);
          return (
            <article
              key={uni.id}
              className="bento-tile bento-tile-hover flex flex-col justify-between gap-4 [content-visibility:auto] [contain-intrinsic-size:1px_360px]"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <UniversityAvatar
                      slug={uni.slug}
                      name={getLocalizedField(uni, locale)}
                      logoUrl={uni.logoUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-bold">
                          {uni.country}
                        </span>
                        {uni.rankPosition ? (
                          <a
                            href={uni.rankingSourceUrl ?? '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground hover:border-primary"
                          >
                            Reyting: {uni.rankingName?.startsWith('QS') ? 'QS' : (uni.rankingName ?? 'QS')} {uni.rankingYear ?? 2026}, #{uni.rankPosition}
                          </a>
                        ) : null}
                      </div>
                      <Link
                        href={`/universities/${uni.slug}`}
                        className="mt-1 block truncate font-display text-base font-bold text-foreground hover:text-primary"
                      >
                        {getLocalizedField(uni, locale)}
                      </Link>
                    </div>
                  </div>
                  {fit ? <FitBadge fit={fit.overallFit} /> : null}
                </div>

                <DataStatusBadge
                  dataStatus={uni.dataStatus}
                  lastVerifiedAt={uni.lastVerifiedAt}
                  showDate
                />

                {strongProgram && strongProgram.subjectRankNote ? (
                  <div className="flex items-center gap-1.5 rounded-2xl border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                    <Award className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                    <span className="truncate">
                      {t('strongIn')}: {strongProgram.subjectRankNote}
                    </span>
                  </div>
                ) : null}

                {matchingPrograms.length > 0 ? (
                  <div className="space-y-1">
                    <span className="bento-label">Dasturlar</span>
                    <ul className="space-y-1 text-xs text-foreground">
                      {matchingPrograms.map((prog) => (
                        <li key={prog.name} className="truncate font-medium">
                          · {prog.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <dl className="grid grid-cols-3 gap-2 border-t border-border pt-3 text-xs">
                  <div>
                    <dt className="bento-label">Kontrakt</dt>
                    <dd className="mt-0.5 font-mono font-bold text-foreground">
                      {tuitionLines[0]?.value ?? tCommon('unverifiedShort')}
                    </dd>
                  </div>
                  <div>
                    <dt className="bento-label">Min. IELTS</dt>
                    <dd className="mt-0.5 font-mono font-bold text-foreground">
                      {displayEnglish !== null
                        ? `${displayEnglish}`
                        : tCommon('unverifiedShort')}
                    </dd>
                  </div>
                  <div>
                    <dt className="bento-label">Muddat</dt>
                    <dd className="mt-0.5 font-mono font-bold text-foreground">
                      {uni.nextDeadlineAt
                        ? formatDateShort(uni.nextDeadlineAt, locale)
                        : tCommon('unverifiedShort')}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex items-center gap-2 border-t border-border pt-3">
                <Link
                  href={`/universities/${uni.slug}?tab=programs`}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-2xl bg-foreground px-3 text-xs font-semibold text-background hover:opacity-90"
                >
                  <span>Dasturlar</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
                </Link>
                <a
                  href={uni.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={tCommon('officialSource')}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <ExternalLink className="h-4 w-4" strokeWidth={1.5} />
                </a>
                <button
                  type="button"
                  onClick={() => toggleSave(uni.id, uni.slug)}
                  aria-label={isSaved ? tCommon('saved') : tCommon('save')}
                  aria-pressed={isSaved}
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border transition-colors ${
                    isSaved
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} strokeWidth={1.5} />
                </button>
              </div>
            </article>
          );
        })}
      </div>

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
  );
}
