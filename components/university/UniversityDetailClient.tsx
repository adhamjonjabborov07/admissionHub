'use client';

import * as React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useSession } from '@/lib/session-client';
import { useLocale, useTranslations } from '@/lib/client-locale';
import {
  Bookmark,
  Scale,
  MapPin,
  Globe,
  Calendar,
  Download,
  CheckSquare,
  Square,
  Plus,
  Award,
  ArrowUpRight,
  ExternalLink,
  Mail,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import type { UniversitySummary } from '@/lib/types';
import { calculateUniversityFit } from '@/lib/fit';
import { evaluateUniversityScoreRules } from '@/lib/score-formulas';
import { generateDeadlineIcs } from '@/lib/ics';
import {
  loadGuestChecklist,
  saveGuestChecklist,
  type GuestChecklistEntry,
  recordRecentUniversity,
} from '@/lib/guest-storage';
import {
  daysUntil,
  formatAppFeeLines,
  formatDateShort,
  formatTuitionLines,
  formatUSD,
  getLocalizedField,
  safeJsonParseArray,
} from '@/lib/utils';
import { useUserState } from '@/components/layout/Providers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { FitBadge } from './FitBadge';
import { DataStatusBadge } from './DataStatusBadge';
import { RequirementRow } from './RequirementRow';
import { Timeline } from './Timeline';
import { SourceBox } from './SourceBox';
import { UniversityAvatar } from './UniversityAvatar';

export type DetailTabKey =
  | 'overview'
  | 'programs'
  | 'admissions'
  | 'costs'
  | 'campus'
  | 'location'
  | 'gallery'
  | 'reviews'
  | 'essays';

const TabSkeleton = () => <Skeleton className="h-72 w-full rounded-3xl" />;

const ProgramsTab = dynamic(
  () => import('./tabs/ProgramsTab').then((m) => m.ProgramsTab),
  { loading: TabSkeleton }
);
const CampusLifeTab = dynamic(
  () => import('./tabs/CampusLifeTab').then((m) => m.CampusLifeTab),
  { loading: TabSkeleton }
);
const LocationTab = dynamic(
  () => import('./tabs/LocationTab').then((m) => m.LocationTab),
  { loading: TabSkeleton }
);
const GalleryTab = dynamic(
  () => import('./tabs/GalleryTab').then((m) => m.GalleryTab),
  { loading: TabSkeleton }
);
const ReviewsTab = dynamic(
  () => import('./tabs/ReviewsTab').then((m) => m.ReviewsTab),
  { loading: TabSkeleton }
);
const EssaysTab = dynamic(
  () => import('./tabs/EssaysTab').then((m) => m.EssaysTab),
  { loading: TabSkeleton }
);

interface ChecklistRow extends GuestChecklistEntry {
  id?: string;
}

const TAB_ITEMS: Array<{ key: DetailTabKey; label: string }> = [
  { key: 'overview', label: "Umumiy ma'lumot" },
  { key: 'programs', label: "Yo'nalishlar" },
  { key: 'admissions', label: 'Qabul' },
  { key: 'costs', label: 'Narx va grantlar' },
  { key: 'campus', label: 'Hayot va kampus' },
  { key: 'location', label: 'Joylashuv' },
  { key: 'gallery', label: 'Fotogalereya' },
  { key: 'reviews', label: 'Sharhlar' },
  { key: 'essays', label: 'Essaylar' },
];

export function UniversityDetailClient({
  university,
  initialTab = 'overview',
  keyFacts,
}: {
  university: UniversitySummary;
  initialTab?: DetailTabKey;
  keyFacts?: React.ReactNode;
}) {
  const locale = useLocale() as 'uz' | 'ru' | 'en';
  const tCommon = useTranslations('common');
  const tDetail = useTranslations('detail');
  const tUni = useTranslations('universities');
  const tFit = useTranslations('fit');
  const { status } = useSession();
  const { profile, savedSlugs, toggleSave, compareSlugs, toggleCompare } = useUserState();
  React.useEffect(() => { recordRecentUniversity(university.slug); }, [university.slug]);

  const [activeTab, setActiveTab] = React.useState<DetailTabKey>(initialTab);
  const [livingEstimate, setLivingEstimate] = React.useState<number>(
    university.livingCostUSD ?? 4000
  );

  const switchTab = (tab: DetailTabKey) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (tab === 'overview') url.searchParams.delete('tab');
      else url.searchParams.set('tab', tab);
      window.history.replaceState(null, '', url.toString());
    }
  };

  const name = getLocalizedField(university, locale);
  const description =
    locale === 'ru'
      ? university.descriptionRu
      : locale === 'en'
        ? university.descriptionEn
        : university.descriptionUz;

  const isSaved = savedSlugs.includes(university.slug);
  const isCompared = compareSlugs.includes(university.slug);

  const fit = React.useMemo(
    () => calculateUniversityFit(profile ?? {}, university),
    [profile, university]
  );

  const defaultDocs = React.useMemo(
    () => safeJsonParseArray(university.requirement?.requiredDocuments),
    [university.requirement?.requiredDocuments]
  );
  const [checklist, setChecklist] = React.useState<ChecklistRow[]>(() =>
    defaultDocs.map((label) => ({ label, done: false }))
  );
  const [newDocLabel, setNewDocLabel] = React.useState('');

  React.useEffect(() => {
    const seedDefault = () => defaultDocs.map((label) => ({ label, done: false }));
    if (status === 'authenticated') {
      fetch(`/api/checklist?universityId=${encodeURIComponent(university.id)}`)
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data.items) && data.items.length > 0) {
            setChecklist(data.items);
          } else {
            setChecklist(seedDefault());
          }
        })
        .catch(() => setChecklist(seedDefault()));
    } else if (status === 'unauthenticated') {
      const local = loadGuestChecklist(university.id);
      setChecklist(local && local.length > 0 ? local : seedDefault());
    }
  }, [status, university.id, defaultDocs]);

  const toggleDoc = async (index: number) => {
    const item = checklist[index];
    if (!item) return;
    const updated = checklist.map((row, idx) =>
      idx === index ? { ...row, done: !row.done } : row
    );
    setChecklist(updated);

    if (status === 'authenticated') {
      const res = await fetch('/api/checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: item.id,
          universityId: university.id,
          label: item.label,
          done: !item.done,
        }),
      });
      if (res.ok) {
        const saved = await res.json();
        if (saved.item?.id) {
          setChecklist((prev) =>
            prev.map((r, idx) => (idx === index ? { ...r, id: saved.item.id } : r))
          );
        }
      }
    } else {
      saveGuestChecklist(university.id, updated);
    }
  };

  const addCustomDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    const label = newDocLabel.trim();
    if (!label) return;
    setNewDocLabel('');
    const updated = [...checklist, { label, done: false }];
    setChecklist(updated);

    if (status === 'authenticated') {
      const res = await fetch('/api/checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ universityId: university.id, label, done: false }),
      });
      if (res.ok) {
        const saved = await res.json();
        if (saved.item?.id) {
          setChecklist((prev) =>
            prev.map((r, idx) =>
              idx === prev.length - 1 ? { ...r, id: saved.item.id } : r
            )
          );
        }
      }
    } else {
      saveGuestChecklist(university.id, updated);
    }
  };

  const downloadIcs = (deadline: UniversitySummary['deadlines'][number]) => {
    const ics = generateDeadlineIcs({
      universityName: name,
      roundName: deadline.roundName,
      closesAt: deadline.closesAt,
      sourceUrl: university.sourceUrl,
      notes: deadline.notes,
    });
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${university.slug}-${deadline.roundName.toLowerCase().replace(/\W+/g, '-')}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tuitionLines = formatTuitionLines(university);
  const appFeeLines = formatAppFeeLines(university);
  const doneCount = checklist.filter((c) => c.done).length;
  const stepsLocalized = university.admissionSteps.map((s) => ({
    order: s.order,
    title: locale === 'ru' ? s.titleRu : locale === 'en' ? s.titleEn : s.titleUz,
    description:
      locale === 'ru' ? s.descriptionRu : locale === 'en' ? s.descriptionEn : s.descriptionUz,
  }));

  const req = university.requirement;
  const scoreEvaluation = React.useMemo(
    () =>
      evaluateUniversityScoreRules(
        (university.scoreRules ?? []).map((r) => ({ ...r })),
        {
          gpa: profile?.gpa,
          gpaScale: profile?.gpaScale,
          ieltsOverall: profile?.ieltsOverall,
          toeflTotal: profile?.toeflTotal,
          duolingo: profile?.duolingo,
          satTotal: profile?.satTotal,
          actScore: profile?.actScore,
          dtmScore: profile?.dtmScore,
        },
        locale
      ),
    [university.scoreRules, profile, locale]
  );

  const englishMain = req?.minIELTS
    ? `IELTS ${req.minIELTS}`
    : req?.minTOEFL
      ? `TOEFL ${req.minTOEFL}`
      : req?.minDuolingo
        ? `DET ${req.minDuolingo}`
        : req?.minCEFR
          ? `CEFR ${req.minCEFR}`
          : null;
  const englishSub = [
    req?.minIELTS ? `IELTS ${req.minIELTS}` : null,
    req?.minTOEFL ? `TOEFL ${req.minTOEFL}` : null,
    req?.minDuolingo ? `DET ${req.minDuolingo}` : null,
    req?.minCEFR ? `CEFR ${req.minCEFR}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const satValue = req?.minSAT
    ? `${req.minSAT}`
    : req?.minACT
      ? `ACT ${req.minACT}`
      : null;

  const baseTuitionUSD =
    university.tuitionInternationalUSD ?? university.tuitionMinUSD ?? 0;
  const estimatedTotalFirstYearUSD =
    baseTuitionUSD + livingEstimate + (university.applicationFeeUSD ?? 0);

  return (
    <div className="container mx-auto max-w-7xl space-y-6 px-4 py-8 pb-24 md:pb-12">
      {/* Top Bento Hero Header */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        <section className="bento-tile lg:col-span-3 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <UniversityAvatar
                slug={university.slug}
                name={name}
                logoUrl={university.logoUrl}
                size="lg"
              />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bento-label">Bakalavriat · {university.country}</span>
                  {university.rankingSourceUrl && (university.rankPosition || university.worldRankingNote) ? (
                    <a
                      href={university.rankingSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground hover:border-primary"
                    >
                      {university.worldRankingNote ??
                        [university.rankingName, university.rankingYear, `#${university.rankPosition}`].filter(Boolean).join(' ')}
                    </a>
                  ) : null}
                </div>
                <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-3xl">
                  {name}
                </h1>
              </div>
            </div>
            <DataStatusBadge
              dataStatus={university.dataStatus}
              lastVerifiedAt={university.lastVerifiedAt}
              showDate
            />
          </div>

          <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
                {university.city}, {university.country}
              </span>
              <a
                href={university.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-foreground underline decoration-primary underline-offset-4"
              >
                <Globe className="h-3.5 w-3.5" strokeWidth={1.5} />
                {university.website.replace(/^https?:\/\//, '')}
              </a>
              <span>{university.languageOfInstruction}</span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant={isSaved ? 'default' : 'outline'}
                aria-pressed={isSaved}
                data-motion-state={String(isSaved)}
                onClick={() => toggleSave(university.id, university.slug)}
              >
                <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} strokeWidth={1.5} />
                {isSaved ? tCommon('saved') : tCommon('save')}
              </Button>
              <Button
                size="sm"
                variant={isCompared ? 'default' : 'outline'}
                aria-pressed={isCompared}
                data-motion-state={String(isCompared)}
                onClick={() => toggleCompare(university.slug)}
              >
                <Scale className="h-4 w-4" strokeWidth={1.5} />
                {isCompared ? tCommon('compared') : tCommon('compare')}
              </Button>
            </div>
          </div>
        </section>

        {/* Fit Tile */}
        <section className="bento-tile flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="bento-label">{tFit('yourFit')}</span>
            <FitBadge fit={fit.overallFit} />
          </div>
          <p className="text-xs text-muted-foreground">
            {fit.portfolioUpgraded ? tFit('portfolioUpgraded') : tCommon('disclaimer')}
          </p>
          <div className="flex gap-2 border-t border-border pt-3">
            <Link
              href="/profile"
              className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-2xl bg-foreground px-3 text-xs font-semibold text-background hover:opacity-90"
            >
              Profil
            </Link>
            <Link
              href={`/calculator?uni=${university.slug}`}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-2xl border border-border px-3 text-xs font-semibold text-foreground hover:bg-muted"
            >
              <span>What-If</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
            </Link>
          </div>
        </section>
      </div>

      {keyFacts}
      {/* 9-Tab Sticky Navigation Bar */}
      <div
        role="tablist"
        aria-label="University sections"
        className="sticky top-16 z-20 flex gap-1.5 overflow-x-auto rounded-3xl border border-border bg-card p-1.5"
      >
        {TAB_ITEMS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => switchTab(tab.key)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[44px] shrink-0 rounded-2xl px-3.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Active Tab Body (ONLY active tab renders) */}
      <div role="tabpanel">
      {activeTab === 'overview' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <section className="bento-tile flex flex-col justify-between gap-2">
            <span className="bento-label">IELTS / TOEFL</span>
            <div className={`font-mono text-3xl font-bold tracking-tight ${englishMain ? 'text-foreground' : 'font-sans text-base font-medium text-muted-foreground'}`}>
              {englishMain ?? tCommon('unverifiedShort')}
            </div>
            <div className="text-xs text-muted-foreground">{englishSub || tCommon('unverifiedShort')}</div>
          </section>

          <section className="bento-tile flex flex-col justify-between gap-2">
            <span className="bento-label">SAT / ACT</span>
            <div className={`font-mono text-3xl font-bold tracking-tight ${satValue ? 'text-foreground' : 'font-sans text-base font-medium text-muted-foreground'}`}>
              {satValue ?? tCommon('unverifiedShort')}
            </div>
            <div className="text-xs text-muted-foreground">
              {req?.minACT ? `ACT min: ${req.minACT}` : 'Standart test talabi'}
            </div>
          </section>

          <section className="bento-tile flex flex-col justify-between gap-2">
            <span className="bento-label">MIN GPA (4.0)</span>
            <div className={`font-mono text-3xl font-bold tracking-tight ${req?.minGPA ? 'text-foreground' : 'font-sans text-base font-medium text-muted-foreground'}`}>
              {req?.minGPA ? req.minGPA.toFixed(2) : tCommon('unverifiedShort')}
            </div>
          </section>

          <section className="bento-tile flex flex-col justify-between gap-2">
            <span className="bento-label">{tUni('tuition')}</span>
            <div className="font-mono text-2xl font-bold text-foreground">
              {tuitionLines[0]?.value ?? tCommon('unverifiedShort')}
            </div>
            <div className="font-mono text-[11px] text-muted-foreground">
              {tuitionLines[0]?.academicYear ?? "O'quv yili ko'rsatilmagan"}
            </div>
          </section>

          {/* Official Information Block */}
          <section className="bento-tile sm:col-span-2 lg:col-span-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <span className="bento-label flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" strokeWidth={1.5} />
                Rasmiy ma&apos;lumotlar (Official Info)
              </span>
              <a
                href={university.officialInfoSourceUrl ?? university.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[11px] text-muted-foreground underline decoration-primary underline-offset-2"
              >
                Manba
              </a>
            </div>

            <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="bento-label">Tashkil etilgan / Turi</dt>
                <dd className="mt-1 font-semibold text-foreground">
                  {university.foundedYear ?? "Ma'lumot yo'q"} ·{' '}
                  {university.type === 'PUBLIC' ? tCommon('public') : tCommon('private')}
                </dd>
              </div>
              <div>
                <dt className="bento-label">Talabalar soni / Xalqaro ulush</dt>
                <dd className="mt-1 font-mono font-semibold text-foreground">
                  {university.studentsCount != null
                    ? `${university.studentsCount.toLocaleString()}${university.studentsCountYear ? ` (${university.studentsCountYear})` : ''}`
                    : "Ma'lumot yo'q"}
                  {university.internationalStudentShare != null
                    ? ` · ${university.internationalStudentShare}% int'l`
                    : ''}
                </dd>
              </div>
              <div>
                <dt className="bento-label">Akkreditatsiya</dt>
                <dd className="mt-1 text-foreground">
                  {university.accreditation ?? "Ma'lumot yo'q"}
                </dd>
              </div>
              <div>
                <dt className="bento-label">Aloqa manzili</dt>
                <dd className="mt-1 text-foreground">
                  {university.contactAddress ?? `${university.city}, ${university.country}`}
                </dd>
              </div>
              <div>
                <dt className="bento-label flex items-center gap-1">
                  <Mail className="h-3 w-3 text-primary" /> Qabul email
                </dt>
                <dd className="mt-1 font-mono text-foreground">
                  {university.admissionsEmail ?? "Ma'lumot yo'q"}
                </dd>
              </div>
              <div>
                <dt className="bento-label flex items-center gap-1">
                  <Phone className="h-3 w-3 text-primary" /> Telefon
                </dt>
                <dd className="mt-1 font-mono text-foreground">
                  {university.admissionsPhone ?? "Ma'lumot yo'q"}
                </dd>
              </div>
              <div className="sm:col-span-2 flex flex-wrap items-center gap-2">
                {university.internationalOfficeUrl ? (
                  <a
                    href={university.internationalOfficeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-border bg-background px-3 py-1.5 font-semibold hover:border-primary"
                  >
                    Xalqaro bo&apos;lim <ExternalLink className="h-3 w-3 text-primary" />
                  </a>
                ) : null}
                {university.visaInfoUrl ? (
                  <a
                    href={university.visaInfoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-border bg-background px-3 py-1.5 font-semibold hover:border-primary"
                  >
                    Viza / Immigratsiya <ExternalLink className="h-3 w-3 text-primary" />
                  </a>
                ) : null}
                {university.housingUrl ? (
                  <a
                    href={university.housingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-border bg-background px-3 py-1.5 font-semibold hover:border-primary"
                  >
                    Yotoqxona <ExternalLink className="h-3 w-3 text-primary" />
                  </a>
                ) : null}
                {university.scholarshipPageUrl ? (
                  <a
                    href={university.scholarshipPageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-border bg-background px-3 py-1.5 font-semibold hover:border-primary"
                  >
                    Grantlar <ExternalLink className="h-3 w-3 text-primary" />
                  </a>
                ) : null}
              </div>
            </dl>
          </section>

          <div className="sm:col-span-2 lg:col-span-4">
            <SourceBox
              sourceUrl={university.sourceUrl}
              lastVerifiedAt={university.lastVerifiedAt}
              dataStatus={university.dataStatus}
            />
          </div>
        </div>
      ) : null}

      {activeTab === 'programs' ? (
        <div className="space-y-4">
          <ProgramsTab
            uniSlug={university.slug}
            programs={university.programs}
            degreeBachelorLabel={tDetail('degreeBachelor')}
            yearsLabel={tDetail('years')}
            unverifiedLabel={tCommon('unverifiedShort')}
          />
          <SourceBox
            sourceUrl={university.sourceUrl}
            lastVerifiedAt={university.lastVerifiedAt}
            dataStatus={university.dataStatus}
          />
        </div>
      ) : null}

      {activeTab === 'admissions' ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
          {/* Deadlines */}
          <section id="deadlines" className="bento-tile lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <span className="bento-label flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
                {tDetail('tabs.deadlines')}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {university.deadlines.length} ta muddat
              </span>
            </div>

            {university.deadlines.length === 0 ? (
              <div className="text-sm font-medium text-muted-foreground">{tCommon('unverifiedShort')}</div>
            ) : (
              <div className="space-y-2.5">
                {university.deadlines.map((d) => {
                  const days = daysUntil(d.closesAt);
                  return (
                    <div
                      key={d.id}
                      className="flex flex-col justify-between gap-2 rounded-2xl border border-border bg-background p-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-foreground">{d.roundName}</span>
                          <Badge variant={days > 0 ? 'emerald' : 'slate'}>
                            {days > 0 ? `${days} ${tDetail('daysLeft')}` : tDetail('passed')}
                          </Badge>
                        </div>
                        <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                          {formatDateShort(d.closesAt, locale)}
                          {d.notes ? ` · ${d.notes}` : ''}
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => downloadIcs(d)}>
                        <Download className="h-4 w-4" strokeWidth={1.5} />
                        .ics
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Requirements & Official Scoring Formula */}
          <section className="bento-tile lg:col-span-2 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="bento-label">{tDetail('tabs.requirements')}</span>
              {scoreEvaluation.hasOfficialFormula && scoreEvaluation.formulaLabel ? (
                <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
                  {scoreEvaluation.formulaLabel}
                </span>
              ) : null}
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {fit.criteria.slice(0, 4).map((c) => (
                <RequirementRow key={c.key} item={c} />
              ))}
            </div>
            <div className="rounded-2xl border border-border bg-background p-3 text-xs text-muted-foreground">
              {scoreEvaluation.hasOfficialFormula ? (
                <p className="font-semibold text-foreground">{scoreEvaluation.formulaDescription}</p>
              ) : (
                <p>{scoreEvaluation.noFormulaMessage}</p>
              )}
              {scoreEvaluation.rules.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-2 border-t border-border pt-2">
                  {scoreEvaluation.rules.map((r) => (
                    <a
                      key={`${r.criterion}-${r.academicYear ?? ''}`}
                      href={r.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-[11px] underline decoration-primary underline-offset-2 hover:text-foreground"
                    >
                      {r.criterion} {r.minValue !== null ? `>= ${r.minValue}` : ''}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          </section>

          {/* Admission steps timeline */}
          <section className="bento-tile lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="bento-label">{tDetail('tabs.steps')}</span>
              <span className="font-mono text-xs text-muted-foreground">
                {stepsLocalized.length} bosqich
              </span>
            </div>
            {stepsLocalized.length === 0 ? (
              <div className="text-sm font-medium text-muted-foreground">{tCommon('unverifiedShort')}</div>
            ) : (
              <Timeline steps={stepsLocalized} />
            )}
          </section>

          {/* Documents Checklist */}
          <section className="bento-tile lg:col-span-2 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <span className="bento-label">{tDetail('tabs.documents')}</span>
                <span className="font-mono text-xs font-bold text-foreground">
                  {doneCount}/{checklist.length}
                </span>
              </div>
              {checklist.length === 0 ? (
                <div className="text-sm font-medium text-muted-foreground">{tCommon('unverifiedShort')}</div>
              ) : (
                <div className="space-y-2">
                  {checklist.map((item, idx) => (
                    <button
                      key={`${item.label}-${idx}`}
                      type="button"
                      onClick={() => toggleDoc(idx)}
                      className="flex min-h-[44px] w-full items-center gap-2.5 rounded-2xl border border-border bg-background px-3 py-2 text-left text-xs transition-colors hover:bg-muted"
                    >
                      {item.done ? (
                        <CheckSquare className="h-4 w-4 shrink-0 text-emerald-600" strokeWidth={1.5} />
                      ) : (
                        <Square className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
                      )}
                      <span className={item.done ? 'line-through text-muted-foreground' : 'font-medium'}>
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={addCustomDoc} className="flex gap-2 border-t border-border pt-3">
              <Input
                value={newDocLabel}
                onChange={(e) => setNewDocLabel(e.target.value)}
                placeholder={tDetail('addCustomDoc')}
                className="text-xs"
              />
              <Button type="submit" size="icon" variant="secondary" aria-label={tCommon('add')}>
                <Plus className="h-4 w-4" strokeWidth={1.5} />
              </Button>
            </form>
          </section>

          {(university.essayPrompts?.length ?? 0) > 0 ? (
            <section className="bento-tile lg:col-span-4 space-y-3">
              <span className="bento-label">Essay talablari (Qabul)</span>
              <div className="grid gap-3 md:grid-cols-2">
                {university.essayPrompts!.map((p) => (
                  <div key={p.id} className="rounded-2xl border border-border bg-background p-3.5 text-xs">
                    <div className="font-bold text-foreground">{p.title}</div>
                    <p className="mt-1 text-muted-foreground">{p.promptText}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <div className="lg:col-span-4">
            <SourceBox
              sourceUrl={university.sourceUrl}
              lastVerifiedAt={university.lastVerifiedAt}
              dataStatus={university.dataStatus}
            />
          </div>
        </div>
      ) : null}

      {activeTab === 'costs' ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <section className="bento-tile space-y-3">
            <span className="bento-label">{tUni('tuition')}</span>
            {tuitionLines.length > 0 ? (
              <div className="space-y-2">
                {tuitionLines.map((line) => (
                  <div key={`${line.label}-${line.value}`}>
                    <div className="font-mono text-2xl font-bold text-foreground">{line.value}</div>
                    <div className="font-mono text-[11px] text-muted-foreground">
                      {line.label} · {line.academicYear ?? "O'quv yili ko'rsatilmagan"}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">{tCommon('unverifiedShort')}</div>
            )}
            <div className="border-t border-border pt-3">
              <span className="bento-label block pb-1">{tUni('appFee')}</span>
              {appFeeLines.length > 0 ? (
                appFeeLines.map((line) => (
                  <div key={`${line.label}-${line.value}`} className="font-mono text-sm font-bold">
                    {line.value} {line.academicYear ? `(${line.academicYear})` : ''}
                  </div>
                ))
              ) : (
                <div className="text-xs text-muted-foreground">{tCommon('unverifiedShort')}</div>
              )}
            </div>
          </section>

          <section className="bento-tile space-y-4">
            <span className="bento-label">{tDetail('yearlyCostEstimator')}</span>
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <label htmlFor="living-est">{tDetail('livingLabel')}</label>
                <span className="font-mono text-primary">{formatUSD(livingEstimate)}</span>
              </div>
              <input
                id="living-est"
                type="range"
                min={1000}
                max={30000}
                step={500}
                value={livingEstimate}
                onChange={(e) => setLivingEstimate(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
            <div className="rounded-2xl border border-border bg-background p-3.5">
              <span className="bento-label">{tDetail('estimatedTotal')}</span>
              <div className="mt-1 font-mono text-2xl font-bold text-foreground">
                {baseTuitionUSD > 0 ? formatUSD(estimatedTotalFirstYearUSD) : tCommon('unverifiedShort')}
              </div>
            </div>
          </section>

          <section className="bento-tile space-y-3">
            <span className="bento-label flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
              {tDetail('scholarshipsTitle')}
            </span>
            <p className="text-xs leading-relaxed text-foreground">
              {university.scholarshipsText ?? tCommon('unverifiedShort')}
            </p>
            {university.scholarshipPageUrl ? (
              <a
                href={university.scholarshipPageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold underline decoration-primary underline-offset-4"
              >
                Rasmiy grant sahifasi <ExternalLink className="h-3 w-3 text-primary" />
              </a>
            ) : null}
          </section>

          <div className="lg:col-span-3">
            <SourceBox
              sourceUrl={university.sourceUrl}
              lastVerifiedAt={university.lastVerifiedAt}
              dataStatus={university.dataStatus}
            />
          </div>
        </div>
      ) : null}

      {activeTab === 'campus' ? (
        <div className="space-y-4">
          <CampusLifeTab
            campusLife={university.campusLife}
            fallbackSourceUrl={university.sourceUrl}
            photos={university.media}
            locale={locale}
          />
          <SourceBox
            sourceUrl={university.campusLife?.sourceUrl ?? university.sourceUrl}
            lastVerifiedAt={university.campusLife?.retrievedAt ?? university.lastVerifiedAt}
            dataStatus={university.dataStatus}
          />
        </div>
      ) : null}

      {activeTab === 'location' ? (
        <div className="space-y-4">
          <LocationTab
            name={name}
            city={university.city}
            country={university.country}
            location={university.location}
            fallbackSourceUrl={university.sourceUrl}
          />
          <SourceBox
            sourceUrl={university.location?.sourceUrl ?? university.sourceUrl}
            lastVerifiedAt={university.location?.retrievedAt ?? university.lastVerifiedAt}
            dataStatus={university.dataStatus}
          />
        </div>
      ) : null}

      {activeTab === 'gallery' ? (
        <div className="space-y-4">
          <GalleryTab
            slug={university.slug}
            name={name}
            website={university.campusLife?.sourceUrl ?? university.website}
            media={university.media ?? []}
            locale={locale}
          />
          <SourceBox
            sourceUrl={university.sourceUrl}
            lastVerifiedAt={university.lastVerifiedAt}
            dataStatus={university.dataStatus}
          />
        </div>
      ) : null}

      {activeTab === 'reviews' ? (
        <div className="space-y-4">
          <ReviewsTab universityId={university.id} locale={locale} />
          <SourceBox
            sourceUrl={university.sourceUrl}
            lastVerifiedAt={university.lastVerifiedAt}
            dataStatus={university.dataStatus}
          />
        </div>
      ) : null}

      {activeTab === 'essays' ? (
        <div className="space-y-4">
          <EssaysTab
            universityId={university.id}
            slug={university.slug}
            prompts={university.essayPrompts ?? []}
            samples={university.essaySamples ?? []}
            locale={locale}
          />
          <SourceBox
            sourceUrl={university.sourceUrl}
            lastVerifiedAt={university.lastVerifiedAt}
            dataStatus={university.dataStatus}
          />
        </div>
      ) : null}
      </div>
    </div>
  );
}
