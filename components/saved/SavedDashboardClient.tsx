'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSession } from '@/lib/session-client';
import { useLocale, useTranslations } from '@/lib/client-locale';
import { Bookmark, Calendar, CheckSquare, Lightbulb } from 'lucide-react';
import type { CompactUniversityIndexItem } from '@/lib/types';
import { calculateFitForItem } from '@/lib/compact-fit';
import { loadGuestChecklist } from '@/lib/guest-storage';
import { daysUntil, formatDateShort, getLocalizedField } from '@/lib/utils';
import { useUserState } from '@/components/layout/Providers';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { FitBadge } from '@/components/university/FitBadge';

export function SavedDashboardClient({
  universities,
}: {
  universities: CompactUniversityIndexItem[];
}) {
  const t = useTranslations('saved');
  const tCommon = useTranslations('common');
  const locale = useLocale() as 'uz' | 'ru' | 'en';
  const { status } = useSession();
  const { profile, savedSlugs, toggleSave } = useUserState();

  const savedUnis = React.useMemo(
    () => universities.filter((u) => savedSlugs.includes(u.slug)),
    [universities, savedSlugs]
  );

  const [cloudChecklists, setCloudChecklists] = React.useState<
    Record<string, Array<{ label: string; done: boolean }>>
  >({});

  React.useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/checklist')
        .then((r) => r.json())
        .then((data) => {
          if (!Array.isArray(data.items)) return;
          const grouped: Record<string, Array<{ label: string; done: boolean }>> = {};
          for (const item of data.items) {
            if (!grouped[item.universityId]) grouped[item.universityId] = [];
            grouped[item.universityId].push({ label: item.label, done: item.done });
          }
          setCloudChecklists(grouped);
        })
        .catch(() => {});
    }
  }, [status]);

  const upcomingDeadlines = React.useMemo(() => {
    return savedUnis
      .filter((u) => Boolean(u.nextDeadlineAt))
      .map((u) => ({
        university: u,
        roundName: u.nextDeadlineRound ?? 'Deadline',
        closesAt: u.nextDeadlineAt as string,
        days: daysUntil(u.nextDeadlineAt as string),
      }))
      .sort(
        (a, b) => new Date(a.closesAt).getTime() - new Date(b.closesAt).getTime()
      );
  }, [savedUnis]);

  const nextActions = React.useMemo(() => {
    const tips: Array<{ uniName: string; text: string; slug: string }> = [];
    for (const u of savedUnis) {
      const fit = calculateFitForItem(profile ?? {}, u);
      for (const imp of fit.improvements.slice(0, 2)) {
        tips.push({
          uniName: getLocalizedField(u, locale),
          slug: u.slug,
          text: locale === 'ru' ? imp.textRu : locale === 'en' ? imp.textEn : imp.textUz,
        });
      }
    }
    return tips.slice(0, 6);
  }, [savedUnis, profile, locale]);

  return (
    <div className="container mx-auto max-w-7xl space-y-6 px-4 py-8 pb-24 md:pb-12">
      <div className="border-b border-border pb-6">
        <span className="bento-label">Bento Dashboard · Bakalavriat</span>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          {t('title')}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
      </div>

      {savedUnis.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title={t('title')}
          description={t('empty')}
          action={
            <Link
              href="/universities"
              className="inline-flex min-h-[44px] items-center rounded-2xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Universitetlarni ko‘rish
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
          <div className="bento-tile">
            <span className="bento-label">{t('savedList')}</span>
            <div className="mt-3 font-mono text-4xl font-bold">
              {String(savedUnis.length).padStart(2, '0')}
            </div>
          </div>
          <div className="bento-tile">
            <span className="bento-label">{t('upcomingDeadlines')}</span>
            <div className="mt-3 font-mono text-4xl font-bold">
              {String(upcomingDeadlines.length).padStart(2, '0')}
            </div>
          </div>
          <div className="bento-tile sm:col-span-2">
            <span className="bento-label flex items-center gap-1.5">
              <Lightbulb className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
              {t('nextActions')}
            </span>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {nextActions.length === 0 ? (
                <p className="text-xs text-muted-foreground">{tCommon('noData')}</p>
              ) : (
                nextActions.slice(0, 2).map((act, idx) => (
                  <Link
                    key={idx}
                    href={`/universities/${act.slug}`}
                    className="rounded-2xl border border-border bg-background p-3 text-xs hover:bg-muted"
                  >
                    <div className="font-semibold text-foreground">{act.uniName}</div>
                    <div className="mt-0.5 text-muted-foreground">{act.text}</div>
                  </Link>
                ))
              )}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-2">
            {savedUnis.map((u) => {
              const fit = profile ? calculateFitForItem(profile, u) : null;
              const items =
                status === 'authenticated'
                  ? cloudChecklists[u.id] ?? []
                  : loadGuestChecklist(u.id) ?? [];
              const totalDocs = items.length;
              const doneDocs = items.filter((i) => i.done).length;
              const pct = totalDocs > 0 ? Math.round((doneDocs / totalDocs) * 100) : 0;

              return (
                <div key={u.id} className="bento-tile space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/universities/${u.slug}`}
                        className="font-display text-lg font-bold hover:text-primary"
                      >
                        {getLocalizedField(u, locale)}
                      </Link>
                      <div className="text-xs text-muted-foreground">
                        {u.city}, {u.country}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {fit ? <FitBadge fit={fit.overallFit} /> : null}
                      <button
                        type="button"
                        onClick={() => toggleSave(u.id, u.slug)}
                        className="rounded-2xl border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted"
                      >
                        {tCommon('delete')}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 border-t border-border pt-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-muted-foreground">
                        <CheckSquare className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
                        {t('checklistProgress')}
                      </span>
                      <span className="font-mono font-bold">
                        {doneDocs}/{totalDocs} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bento-tile lg:col-span-2 space-y-3">
            <span className="bento-label flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
              {t('upcomingDeadlines')}
            </span>
            {upcomingDeadlines.length === 0 ? (
              <p className="text-xs text-muted-foreground">{tCommon('noData')}</p>
            ) : (
              <div className="space-y-2.5">
                {upcomingDeadlines.map(({ university, roundName, closesAt, days }) => (
                  <div
                    key={`${university.id}-${roundName}`}
                    className="rounded-2xl border border-border bg-background p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={`/universities/${university.slug}#deadlines`}
                        className="font-display text-sm font-bold text-foreground hover:text-primary"
                      >
                        {getLocalizedField(university, locale)}
                      </Link>
                      <Badge variant={days > 0 ? 'amber' : 'slate'}>
                        {days > 0 ? `${days}d` : 'Passed'}
                      </Badge>
                    </div>
                    <div className="mt-1 font-mono text-muted-foreground">
                      {roundName} · {formatDateShort(closesAt, locale)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
