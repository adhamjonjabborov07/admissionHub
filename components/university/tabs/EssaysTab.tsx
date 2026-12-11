'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSession } from '@/lib/session-client';
import {
  AlertTriangle,
  BookOpen,
  ExternalLink,
  FileText,
  Flag,
  Plus,
  ThumbsUp,
} from 'lucide-react';
import type {
  UniversityEssayPromptSummary,
  UniversityEssaySampleSummary,
  UniversityEssaySubmissionSummary,
} from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

interface EssaysResponse {
  items: UniversityEssaySubmissionSummary[];
  nextCursor: string | null;
}

export function EssaysTab({
  universityId,
  slug,
  prompts,
  samples,
  locale,
}: {
  universityId: string;
  slug: string;
  prompts: UniversityEssayPromptSummary[];
  samples: UniversityEssaySampleSummary[];
  locale: 'uz' | 'ru' | 'en';
}) {
  const { status } = useSession();
  const { toast } = useToast();

  const [programFilter, setProgramFilter] = React.useState('');
  const [yearFilter, setYearFilter] = React.useState('');
  const [resultFilter, setResultFilter] = React.useState('');

  const [data, setData] = React.useState<EssaysResponse>({ items: [], nextCursor: null });
  const [loading, setLoading] = React.useState(true);
  const [helpfulIds, setHelpfulIds] = React.useState<Set<string>>(new Set());

  const fetchEssays = React.useCallback(
    async (cursor?: string | null) => {
      const params = new URLSearchParams({ universityId });
      if (programFilter.trim()) params.set('program', programFilter.trim());
      if (yearFilter.trim()) params.set('year', yearFilter.trim());
      if (resultFilter) params.set('result', resultFilter);
      if (cursor) params.set('cursor', cursor);

      const res = await fetch(`/api/essays?${params.toString()}`);
      if (!res.ok) return;
      const json = (await res.json()) as EssaysResponse;
      if (cursor) {
        setData((prev) => ({
          items: [...prev.items, ...json.items],
          nextCursor: json.nextCursor,
        }));
      } else {
        setData(json);
      }
    },
    [universityId, programFilter, yearFilter, resultFilter]
  );

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    fetchEssays()
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchEssays]);

  const handleHelpful = async (essayId: string) => {
    if (status !== 'authenticated') {
      toast('Ovoz berish uchun tizimga kiring', 'info');
      return;
    }
    const already = helpfulIds.has(essayId);
    setHelpfulIds((prev) => {
      const next = new Set(prev);
      if (already) next.delete(essayId);
      else next.add(essayId);
      return next;
    });
    setData((prev) => ({
      ...prev,
      items: prev.items.map((e) =>
        e.id === essayId
          ? { ...e, helpfulCount: Math.max(0, e.helpfulCount + (already ? -1 : 1)) }
          : e
      ),
    }));
    await fetch(`/api/essays/${essayId}/helpful`, { method: 'POST' });
  };

  const handleReport = async (essayId: string) => {
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetType: 'ESSAY',
        targetId: essayId,
        universityId,
        reason: 'User flagged essay submission',
      }),
    });
    if (res.ok) {
      toast('Xabar moderatorga yuborildi', 'success');
    }
  };

  return (
    <div className="space-y-4">
      {/* Bold Anti-Plagiarism Notice */}
      <div className="flex items-start gap-3 rounded-3xl border border-amber-300 bg-amber-50 p-4 text-xs font-bold text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
        <p>
          O&apos;rganing, ko&apos;chirmang. Boshqa birovning essayini topshirish plagiat hisoblanadi va arizangiz rad etilishi mumkin.
        </p>
      </div>

      {/* Official Prompts & Official Sample Links */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="bento-tile space-y-3">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <span className="bento-label flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
              Rasmiy essay savollari (Prompts)
            </span>
            <span className="font-mono text-xs text-muted-foreground">{prompts.length}</span>
          </div>

          {prompts.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Rasmiy qo&apos;shimcha essay savollari hali qo&apos;shilmagan.
            </p>
          ) : (
            <div className="space-y-3">
              {prompts.map((p) => (
                <div key={p.id} className="rounded-2xl border border-border bg-background p-3.5 text-xs space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-foreground">{p.title}</span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {p.wordLimit ? `${p.wordLimit} so'z` : 'Chegara ko‘rsatilmagan'}
                      {p.academicYear ? ` · ${p.academicYear}` : ''}
                    </span>
                  </div>
                  <p className="leading-relaxed text-muted-foreground">{p.promptText}</p>
                  <a
                    href={p.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] underline decoration-primary underline-offset-2"
                  >
                    Rasmiy manba <ExternalLink className="h-3 w-3 text-primary" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bento-tile space-y-3">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <span className="bento-label flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
              Rasmiy namunaviy essay havolalari
            </span>
            <span className="font-mono text-xs text-muted-foreground">{samples.length}</span>
          </div>

          {samples.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Universitet saytida e&apos;lon qilingan ochiq essay namunalari havolalari topilmadi.
            </p>
          ) : (
            <div className="space-y-3">
              {samples.map((s) => {
                const summary =
                  locale === 'ru' ? s.summaryRu : locale === 'en' ? s.summaryEn : s.summaryUz;
                return (
                  <div key={s.id} className="rounded-2xl border border-border bg-background p-3.5 text-xs space-y-1.5">
                    <div className="font-bold text-foreground">{s.title}</div>
                    <p className="leading-relaxed text-muted-foreground">{summary}</p>
                    {s.commentaryNote ? (
                      <p className="rounded-xl bg-muted/60 p-2 text-[11px] text-foreground">
                        {s.commentaryNote}
                      </p>
                    ) : null}
                    <a
                      href={s.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-foreground underline decoration-primary underline-offset-4"
                    >
                      Rasmiy sahifada o&apos;qish <ExternalLink className="h-3 w-3 text-primary" />
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Admitted Student Essays */}
      <section className="bento-tile space-y-4">
        <div className="flex flex-col gap-3 border-b border-border pb-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="bento-label">Qabul qilingan talabalar essaylari</span>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Muallif roziligi va moderatsiya bilan e&apos;lon qilingan
            </p>
          </div>

          <Link
            href={`/essays/submit?uni=${slug}`}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            Essay yuborish
          </Link>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Input
            value={programFilter}
            onChange={(e) => setProgramFilter(e.target.value)}
            placeholder="Yo'nalish bo'yicha filtr..."
            className="h-10 text-xs"
          />
          <Input
            type="number"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            placeholder="Yil (masalan 2025)"
            className="h-10 font-mono text-xs"
          />
          <select
            aria-label="Result filter"
            value={resultFilter}
            onChange={(e) => setResultFilter(e.target.value)}
            className="h-10 rounded-2xl border border-input bg-background px-3 text-xs font-semibold"
          >
            <option value="">Barcha natijalar</option>
            <option value="ADMITTED">Qabul qilingan</option>
            <option value="SCHOLARSHIP">Grant yutgan</option>
            <option value="ADMITTED_WITH_AID">Moliyaviy yordam bilan</option>
          </select>
        </div>

        {loading ? (
          <div className="text-xs text-muted-foreground">Yuklanmoqda...</div>
        ) : data.items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-background px-4 py-8 text-center">
            <p className="font-display text-base font-bold text-foreground">
              Hali essay yo&apos;q, birinchi bo&apos;ling
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Agar ushbu universitetga qabul qilingan bo&apos;lsangiz, roziligingiz bilan essayingizni ulashing.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {data.items.map((essay) => {
              const voted = helpfulIds.has(essay.id);
              return (
                <article
                  key={essay.id}
                  className="space-y-3 rounded-2xl border border-border bg-background p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-foreground">
                        {essay.authorDisplayName ?? 'Anonim talaba'}
                      </span>
                      <span className="rounded-md border border-border bg-muted px-2 py-0.5 font-mono text-[10px]">
                        {essay.programName} · {essay.intakeYear}
                      </span>
                      <span className="rounded-md border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
                        {essay.admissionResult}
                      </span>
                      {essay.isDemoSample ? (
                        <span className="rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          Namuna
                        </span>
                      ) : null}
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      ~{essay.readingMinutes} daq. o&apos;qish
                    </span>
                  </div>

                  <p className="text-xs font-semibold italic text-muted-foreground">
                    Savol: {essay.promptText}
                  </p>

                  <div className="max-w-prose whitespace-pre-line font-sans text-sm leading-7 text-foreground">
                    {essay.essayText}
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-2.5">
                    <button
                      type="button"
                      onClick={() => handleHelpful(essay.id)}
                      aria-pressed={voted}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors active:scale-95 ${
                        voted
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-card text-foreground hover:bg-muted'
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Foydali ({essay.helpfulCount})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReport(essay.id)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-border bg-card px-2.5 text-xs text-muted-foreground hover:text-foreground"
                    >
                      <Flag className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Shikoyat</span>
                    </button>
                  </div>
                </article>
              );
            })}

            {data.nextCursor ? (
              <Button variant="outline" onClick={() => fetchEssays(data.nextCursor)}>
                Ko&apos;proq yuklash
              </Button>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
