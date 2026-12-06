'use client';

import * as React from 'react';
import Link from 'next/link';
import { Trash2, FileText, MessageSquare } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

interface MyReviewItem {
  id: string;
  text: string;
  overallRating: number;
  status: string;
  university: { slug: string; nameUz: string; nameEn: string };
}

interface MyEssayItem {
  id: string;
  programName: string;
  intakeYear: number;
  status: string;
  university: { slug: string; nameUz: string; nameEn: string };
}

export function MyContentRemovalCard() {
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(true);
  const [reviews, setReviews] = React.useState<MyReviewItem[]>([]);
  const [essays, setEssays] = React.useState<MyEssayItem[]>([]);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    fetch('/api/my-content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setReviews(Array.isArray(data.reviews) ? data.reviews : []);
        setEssays(Array.isArray(data.essays) ? data.essays : []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const withdrawReview = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/reviews/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        toast("Sharhni o'chirib bo'lmadi", 'error');
        return;
      }
      setReviews((prev) => prev.filter((r) => r.id !== id));
      toast("Sharhingiz darhol o'chirildi", 'success');
    } catch {
      toast('Tarmoq xatosi', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const withdrawEssay = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/essays/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        toast("Essayni o'chirib bo'lmadi", 'error');
        return;
      }
      setEssays((prev) => prev.filter((e) => e.id !== id));
      toast("Essayingiz darhol olib tashlandi", 'success');
    } catch {
      toast('Tarmoq xatosi', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-base">
          <span>Mening kontentimni o&apos;chirish</span>
          <Link
            href="/essays/submit"
            className="text-xs font-semibold text-primary underline underline-offset-4"
          >
            + Yangi essay yuborish
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <p className="text-xs text-muted-foreground">Yuklanmoqda...</p>
        ) : reviews.length === 0 && essays.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Siz hali sharh yoki qabul essayi yubormagansiz. Yuborgan kontentingizni shu yerdan bir bosishda o&apos;chirishingiz mumkin.
          </p>
        ) : (
          <>
            {reviews.length > 0 && (
              <div className="space-y-2">
                <p className="bento-label">Yuborilgan sharhlar ({reviews.length})</p>
                {reviews.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border p-3 text-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/universities/${r.university.slug}?tab=reviews`}
                        className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:underline"
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
                        {r.university.nameUz}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">
                        Baho: {r.overallRating}/5 · Holat: {r.status} · {r.text}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={deletingId === r.id}
                      onClick={() => withdrawReview(r.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-rose-600" strokeWidth={1.5} />
                      O&apos;chirish
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {essays.length > 0 && (
              <div className="space-y-2">
                <p className="bento-label">Yuborilgan essaylar ({essays.length})</p>
                {essays.map((e) => (
                  <div
                    key={e.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border p-3 text-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/universities/${e.university.slug}?tab=essays`}
                        className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:underline"
                      >
                        <FileText className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
                        {e.university.nameUz} — {e.programName} ({e.intakeYear})
                      </Link>
                      <p className="text-xs text-muted-foreground">Holat: {e.status}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={deletingId === e.id}
                      onClick={() => withdrawEssay(e.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-rose-600" strokeWidth={1.5} />
                      Olib tashlash
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
