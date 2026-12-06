'use client';

import * as React from 'react';
import Link from 'next/link';
import { CheckCircle2, ShieldCheck, Trash2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

interface AdminEssayItem {
  id: string;
  programName: string;
  intakeYear: number;
  promptText: string;
  essayText: string;
  admissionResult: string;
  anonymous: boolean;
  authorDisplayName: string | null;
  consentConfirmed: boolean;
  consentTimestamp: string | null;
  verified: boolean;
  status: string;
  isDemoSample: boolean;
  createdAt: string;
  author: { name: string; email: string };
  university: { slug: string; nameEn: string; nameUz: string };
}

export default function AdminEssaysPage() {
  const { toast } = useToast();
  const [items, setItems] = React.useState<AdminEssayItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/essays');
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
    const res = await fetch('/api/admin/essays', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    });
    if (!res.ok) {
      toast('Moderation failed', 'error');
      return;
    }
    toast(`Essay ${action.toLowerCase()}d`, 'success');
    await load();
  };

  const visible = items.filter((i) => statusFilter === 'ALL' || i.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="bento-label">Moderation Queue</p>
          <h1 className="font-display text-2xl font-bold">Essays ({items.length})</h1>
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
        <div className="bento-tile py-10 text-center text-sm text-muted-foreground">Loading essays...</div>
      ) : visible.length === 0 ? (
        <div className="bento-tile py-10 text-center text-sm text-muted-foreground">
          No essay submissions in this queue.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((e) => (
            <div key={e.id} className="bento-tile space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full border border-border px-2.5 py-0.5 font-mono font-semibold">
                      {e.status}
                    </span>
                    <span className="font-mono text-muted-foreground">
                      {e.admissionResult} · {e.intakeYear}
                    </span>
                    <span className="rounded-full border border-border px-2 py-0.5">
                      Consent: {e.consentConfirmed ? 'YES' : 'NO'}
                      {e.consentTimestamp ? ` (${new Date(e.consentTimestamp).toLocaleDateString()})` : ''}
                    </span>
                    <span className="rounded-full border border-border px-2 py-0.5">
                      {e.anonymous ? 'Anonymous' : 'Named'}
                    </span>
                    {e.isDemoSample && (
                      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-700 dark:text-amber-400">
                        Namuna
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/universities/${e.university.slug}?tab=essays`}
                    className="mt-1 inline-block font-display text-base font-bold hover:text-primary"
                  >
                    {e.university.nameEn} — {e.programName}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    Submitter account: {e.author.name} ({e.author.email})
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <Button size="sm" variant="outline" onClick={() => act(e.id, 'APPROVE')}>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Approve
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => act(e.id, 'VERIFY')}>
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    Verify
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => act(e.id, 'REJECT')}>
                    <XCircle className="h-3.5 w-3.5 text-amber-600" />
                    Reject
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => act(e.id, 'REMOVE')}>
                    <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                    Withdraw
                  </Button>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-muted/30 p-3 text-xs">
                <strong className="uppercase tracking-wide text-muted-foreground">Prompt:</strong>{' '}
                {e.promptText}
              </div>
              <p className="line-clamp-4 whitespace-pre-line text-sm text-foreground">{e.essayText}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
