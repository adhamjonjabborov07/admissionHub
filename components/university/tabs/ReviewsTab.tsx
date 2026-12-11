'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSession } from '@/lib/session-client';
import { Flag, MessageSquare, ShieldCheck, Star, ThumbsUp } from 'lucide-react';
import type { UniversityReviewSummary } from '@/lib/types';
import { formatDateShort } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

interface ReviewsResponse {
  count: number;
  showAverages: boolean;
  averages: {
    overall: number | null;
    teaching: number | null;
    campusLife: number | null;
    intlSupport: number | null;
    value: number | null;
    admissionsClarity: number | null;
  } | null;
  distribution: Record<number, number>;
  items: UniversityReviewSummary[];
  nextCursor: string | null;
}

export function ReviewsTab({
  universityId,
  locale,
}: {
  universityId: string;
  locale: 'uz' | 'ru' | 'en';
}) {
  const { status } = useSession();
  const { toast } = useToast();

  const [data, setData] = React.useState<ReviewsResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [loadingMore, setLoadingMore] = React.useState(false);

  const [helpfulIds, setHelpfulIds] = React.useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = React.useState(false);

  const [teachingRating, setTeachingRating] = React.useState(5);
  const [campusLifeRating, setCampusLifeRating] = React.useState(5);
  const [intlSupportRating, setIntlSupportRating] = React.useState(5);
  const [valueRating, setValueRating] = React.useState(4);
  const [admissionsClarityRating, setAdmissionsClarityRating] = React.useState(4);
  const [relationship, setRelationship] = React.useState<'STUDENT' | 'ALUMNI' | 'APPLICANT'>('STUDENT');
  const [intakeYear, setIntakeYear] = React.useState(2025);
  const [text, setText] = React.useState('');

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/reviews?universityId=${encodeURIComponent(universityId)}`)
      .then((r) => r.json())
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [universityId]);

  const loadMore = async () => {
    if (!data?.nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await fetch(
        `/api/reviews?universityId=${encodeURIComponent(universityId)}&cursor=${encodeURIComponent(data.nextCursor)}`
      );
      const next = (await res.json()) as ReviewsResponse;
      setData((prev) =>
        prev
          ? {
              ...next,
              items: [...prev.items, ...next.items],
            }
          : next
      );
    } finally {
      setLoadingMore(false);
    }
  };

  const handleHelpful = async (reviewId: string) => {
    if (status !== 'authenticated') {
      toast("Ovoz berish uchun hisobga kiring", 'info');
      return;
    }
    const already = helpfulIds.has(reviewId);
    setHelpfulIds((prev) => {
      const next = new Set(prev);
      if (already) next.delete(reviewId);
      else next.add(reviewId);
      return next;
    });
    setData((prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.map((r) =>
              r.id === reviewId
                ? { ...r, helpfulCount: Math.max(0, r.helpfulCount + (already ? -1 : 1)) }
                : r
            ),
          }
        : prev
    );

    await fetch(`/api/reviews/${reviewId}/helpful`, { method: 'POST' });
  };

  const handleReport = async (reviewId: string) => {
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetType: 'REVIEW',
        targetId: reviewId,
        universityId,
        reason: 'User flagged review for moderation',
      }),
    });
    if (res.ok) {
      toast('Shikoyat moderatorga yuborildi', 'success');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          universityId,
          teachingRating,
          campusLifeRating,
          intlSupportRating,
          valueRating,
          admissionsClarityRating,
          relationship,
          intakeYear,
          text,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || 'Xatolik yuz berdi', 'error');
        return;
      }
      setText('');
      toast("Sharhingiz moderatsiyaga yuborildi (PENDING)", 'success');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Disclaimer banner */}
      <div className="rounded-2xl border border-border bg-card px-4 py-3 text-xs font-medium text-muted-foreground">
        Foydalanuvchilar fikri, rasmiy ma&apos;lumot emas. Faqat kamida 5 ta tasdiqlangan sharh bo&apos;lganda o&apos;rtacha ball ko&apos;rsatiladi.
      </div>

      {/* Ratings Summary Bento */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="bento-tile space-y-3">
          <span className="bento-label">O&apos;rtacha baho</span>
          {loading ? (
            <div className="text-sm text-muted-foreground">Yuklanmoqda...</div>
          ) : data && data.showAverages && data.averages ? (
            <>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-4xl font-bold text-foreground">
                  {data.averages.overall?.toFixed(1)}
                </span>
                <span className="font-mono text-xs text-muted-foreground">/ 5.0 ({data.count} sharh)</span>
              </div>
              <dl className="space-y-1.5 border-t border-border pt-2.5 text-xs">
                <div className="flex justify-between"><span>Ta&apos;lim sifati</span><span className="font-mono font-bold">{data.averages.teaching}</span></div>
                <div className="flex justify-between"><span>Kampus hayoti</span><span className="font-mono font-bold">{data.averages.campusLife}</span></div>
                <div className="flex justify-between"><span>Xalqaro talaba ko&apos;magi</span><span className="font-mono font-bold">{data.averages.intlSupport}</span></div>
                <div className="flex justify-between"><span>Narx / Sifat</span><span className="font-mono font-bold">{data.averages.value}</span></div>
                <div className="flex justify-between"><span>Qabul aniqligi</span><span className="font-mono font-bold">{data.averages.admissionsClarity}</span></div>
              </dl>
            </>
          ) : (
            <div className="space-y-1">
              <div className="font-display text-lg font-bold text-foreground">
                Hali yetarli sharh yo&apos;q
              </div>
              <p className="text-xs text-muted-foreground">
                Hozircha {data?.count ?? 0} ta tasdiqlangan sharh (minimal chegara: 5).
              </p>
            </div>
          )}
        </div>

        {/* Distribution */}
        <div className="bento-tile lg:col-span-2 space-y-3">
          <span className="bento-label">Baholar taqsimoti</span>
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((star) => {
              const cnt = data?.distribution?.[star] ?? 0;
              const pct = data?.count ? Math.round((cnt / data.count) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-3 text-xs">
                  <span className="inline-flex w-10 items-center gap-1 font-mono font-bold">
                    {star} <Star className="h-3 w-3 text-primary" />
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-10 text-right font-mono text-muted-foreground">{cnt}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Review List */}
      <div className="bento-tile space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <span className="bento-label flex items-center gap-1.5">
            <MessageSquare className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
            Sharhlar ({data?.count ?? 0})
          </span>
        </div>

        {!loading && (data?.items.length ?? 0) === 0 ? (
          <p className="py-4 text-sm text-muted-foreground">
            Hali sharh yo&apos;q — birinchi bo&apos;lib tajribangizni ulashing.
          </p>
        ) : (
          <div className="space-y-3">
            {data?.items.map((rev) => {
              const voted = helpfulIds.has(rev.id);
              return (
                <article
                  key={rev.id}
                  className="space-y-2 rounded-2xl border border-border bg-background p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-foreground">{rev.authorName}</span>
                      <span className="rounded-md border border-border bg-muted px-2 py-0.5 font-mono text-[10px]">
                        {rev.relationship} · {rev.intakeYear}
                      </span>
                      {rev.verified ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
                          <ShieldCheck className="h-3 w-3" /> Tasdiqlangan
                        </span>
                      ) : null}
                      {rev.isDemoSample ? (
                        <span className="rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          Namuna
                        </span>
                      ) : null}
                    </div>
                    <span className="font-mono text-sm font-bold text-foreground">
                      {rev.overallRating.toFixed(1)} / 5
                    </span>
                  </div>

                  <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
                    {rev.text}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
                    <span className="font-mono text-[11px]">
                      {formatDateShort(rev.createdAt, locale)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleHelpful(rev.id)}
                        aria-pressed={voted}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors active:scale-95 ${
                          voted
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-card text-foreground hover:bg-muted'
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Foydali ({rev.helpfulCount})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReport(rev.id)}
                        aria-label="Report review"
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-border bg-card px-2.5 text-xs text-muted-foreground hover:text-foreground"
                      >
                        <Flag className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Shikoyat</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {data?.nextCursor ? (
              <Button variant="outline" onClick={loadMore} disabled={loadingMore}>
                {loadingMore ? 'Yuklanmoqda...' : "Ko'proq yuklash"}
              </Button>
            ) : null}
          </div>
        )}
      </div>

      {/* Write Review Form */}
      <div className="bento-tile space-y-4">
        <span className="bento-label">Sharh qoldirish</span>
        {status !== 'authenticated' ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-background p-4 text-xs">
            <span>Sharh qoldirish uchun tizimga kiring (1 ta universitetga 1 ta sharh).</span>
            <Link
              href="/auth/login"
              className="inline-flex min-h-[40px] items-center rounded-2xl bg-primary px-4 font-semibold text-primary-foreground"
            >
              Kirish
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                { label: "Ta'lim", val: teachingRating, set: setTeachingRating },
                { label: 'Kampus', val: campusLifeRating, set: setCampusLifeRating },
                { label: "Xalqaro ko'mak", val: intlSupportRating, set: setIntlSupportRating },
                { label: 'Narx / Sifat', val: valueRating, set: setValueRating },
                { label: 'Qabul aniqligi', val: admissionsClarityRating, set: setAdmissionsClarityRating },
              ].map((item) => (
                <div key={item.label}>
                  <label className="bento-label block pb-1">{item.label}</label>
                  <select
                    value={item.val}
                    onChange={(e) => item.set(Number(e.target.value))}
                    className="min-h-[42px] w-full rounded-2xl border border-input bg-background px-2.5 font-mono text-xs font-bold"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="bento-label block pb-1">Maqomingiz</label>
                <select
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value as 'STUDENT' | 'ALUMNI' | 'APPLICANT')}
                  className="min-h-[42px] w-full rounded-2xl border border-input bg-background px-3 text-xs font-semibold"
                >
                  <option value="STUDENT">Talaba (Student)</option>
                  <option value="ALUMNI">Bitiruvchi (Alumni)</option>
                  <option value="APPLICANT">Abituriyent (Applicant)</option>
                </select>
              </div>
              <div>
                <label className="bento-label block pb-1">Yil</label>
                <input
                  type="number"
                  min={2010}
                  max={2030}
                  value={intakeYear}
                  onChange={(e) => setIntakeYear(Number(e.target.value) || 2025)}
                  className="min-h-[42px] w-full rounded-2xl border border-input bg-background px-3 font-mono text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <label className="bento-label block pb-1">Fikringiz (shaxsiy telefon/email yozmang)</label>
              <Textarea
                required
                minLength={20}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Universitet o'quv jarayoni, kampus va xalqaro abituriyentlar uchun sharoitlar haqida yozing..."
              />
            </div>

            <Button type="submit" disabled={submitting}>
              {submitting ? 'Yuborilmoqda...' : 'Sharhni yuborish'}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
