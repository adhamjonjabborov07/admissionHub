'use client';

import * as React from 'react';
import Link from 'next/link';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

interface AdminReportItem {
  id: string;
  targetType: string;
  targetId: string | null;
  reporterEmail: string | null;
  reason: string;
  details: string | null;
  sourceUrl: string | null;
  status: string;
  createdAt: string;
  university: { slug: string; nameEn: string; nameUz: string } | null;
}

export default function AdminReportsPage() {
  const { toast } = useToast();
  const [items, setItems] = React.useState<AdminReportItem[]>([]);
  const [loading, setLoading] = React.useState(true);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/reports');
      const data = await res.json();
      if (Array.isArray(data.items)) setItems(data.items);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  const act = async (id: string, action: 'APPROVE' | 'REJECT') => {
    const res = await fetch('/api/admin/reports', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    });
    if (!res.ok) {
      toast('Failed to update report', 'error');
      return;
    }
    toast(action === 'APPROVE' ? 'Report marked RESOLVED' : 'Report dismissed', 'success');
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="bento-label">Moderation &amp; Copyright Inbox</p>
        <h1 className="font-display text-2xl font-bold">Content Reports ({items.length})</h1>
      </div>

      {loading ? (
        <div className="bento-tile py-10 text-center text-sm text-muted-foreground">Loading reports...</div>
      ) : items.length === 0 ? (
        <div className="bento-tile py-10 text-center text-sm text-muted-foreground">
          No content or copyright reports yet.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((r) => (
            <div key={r.id} className="bento-tile space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full border border-border px-2.5 py-0.5 font-mono font-semibold">
                      {r.status}
                    </span>
                    <span className="rounded-full bg-primary/15 px-2.5 py-0.5 font-mono font-semibold text-primary">
                      {r.targetType}
                    </span>
                    {r.reporterEmail && (
                      <span className="text-muted-foreground">{r.reporterEmail}</span>
                    )}
                  </div>
                  <p className="mt-1 font-display text-base font-bold">{r.reason}</p>
                  {r.university && (
                    <Link
                      href={`/universities/${r.university.slug}`}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      {r.university.nameEn}
                    </Link>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => act(r.id, 'APPROVE')}>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Resolve
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => act(r.id, 'REJECT')}>
                    <XCircle className="h-3.5 w-3.5 text-amber-600" />
                    Dismiss
                  </Button>
                </div>
              </div>
              {r.details && <p className="text-sm text-muted-foreground">{r.details}</p>}
              {r.sourceUrl && (
                <a
                  href={r.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-xs underline decoration-primary"
                >
                  {r.sourceUrl}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
