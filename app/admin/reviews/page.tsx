'use client';

import * as React from 'react';
import Link from 'next/link';
import { CheckCircle2, ShieldCheck, Trash2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

interface AdminReviewItem {
  id: string;
  teachingRating: number;
  campusLifeRating: number;
  intlSupportRating: number;
  valueRating: number;
  admissionsClarityRating: number;
  overallRating: number;
  text: string;
  relationship: string;
  intakeYear: number;
  verified: boolean;
  status: string;
  isDemoSample: boolean;
  createdAt: string;
  user: { name: string; email: string };
  university: { slug: string; nameEn: string; nameUz: string };
}

export default function AdminReviewsPage() {
  const { toast } = useToast();
  const [items, setItems] = React.useState<AdminReviewItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/reviews');
      const data = await res.json();
      if (Array.isArray(data.items)) setItems(data.items);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  const act = async (id: string, action: 'APPROVE' | 'VERIFY' | 'REJECT' | 'REMOVE') => {
    const res = await fetch('/api/admin/reviews', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    });
    if (!res.ok) {
      toast('Moderation failed', 'error');
      return;
    }
    toast(`Review ${action.toLowerCase()}d`, 'success');
    await load();
  };

  const visible = items.filter((i) => statusFilter === 'ALL' || i.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="bento-label">Moderation Queue</p>
          <h1 className="font-display text-2xl font-bold">Reviews ({items.length})</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((s) => (
            <Button
              key={s}
              size="sm"
              variant={statusFilter === s ? 'default' : 'outline'}
              onClick={() => setStatusFilter(s)}
            >
              {s}
            </Button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="bento-tile py-10 text-center text-sm text-muted-foreground">Loading reviews...</div>
      ) : visible.length === 0 ? (
        <div className="bento-tile py-10 text-center text-sm text-muted-foreground">
          No reviews in this queue.
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((r) => (
            <div key={r.id} className="bento-tile space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full border border-border px-2.5 py-0.5 font-mono font-semibold">
                      {r.status}
                    </span>
                    <span className="font-mono font-semibold text-primary">
                      {r.overallRating.toFixed(1)}/5
                    </span>
                    {r.verified && (
                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-400">
                        Verified
                      </span>
                    )}
                    {r.isDemoSample && (
                      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-700 dark:text-amber-400">
                        Namuna
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/universities/${r.university.slug}?tab=reviews`}
                    className="mt-1 inline-block font-display text-base font-bold hover:text-primary"
                  >
                    {r.university.nameEn}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    By {r.user.name} ({r.user.email}) · {r.relationship} · Intake {r.intakeYear}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <Button size="sm" variant="outline" onClick={() => act(r.id, 'APPROVE')}>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Approve
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => act(r.id, 'VERIFY')}>
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    Approve + Verify
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => act(r.id, 'REJECT')}>
                    <XCircle className="h-3.5 w-3.5 text-amber-600" />
                    Reject
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => act(r.id, 'REMOVE')}>
                    <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                    Remove
                  </Button>
                </div>
              </div>
              <p className="text-sm text-foreground">{r.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
