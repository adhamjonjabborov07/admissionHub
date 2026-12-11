'use client';

import * as React from 'react';
import Link from 'next/link';
import { useLocale } from '@/lib/client-locale';
import { ArrowUpRight } from 'lucide-react';
import type { UniversitySummary } from '@/lib/types';
import { calculateUniversityFit } from '@/lib/fit';
import { getLocalizedField } from '@/lib/utils';
import { FitBadge } from '@/components/university/FitBadge';

export function HomeMiniCalculator({
  universities,
}: {
  universities: UniversitySummary[];
}) {
  const locale = useLocale() as 'uz' | 'ru' | 'en';
  const [selectedSlug, setSelectedSlug] = React.useState(
    universities[0]?.slug ?? ''
  );
  const [ielts, setIelts] = React.useState(6.0);
  const [sat, setSat] = React.useState(1250);
  const [gpa5, setGpa5] = React.useState(4.5);

  const selectedUni =
    universities.find((u) => u.slug === selectedSlug) ?? universities[0];

  const fit = React.useMemo(() => {
    if (!selectedUni) return null;
    return calculateUniversityFit(
      {
        ieltsOverall: ielts,
        satTotal: sat,
        gpa: gpa5,
        gpaScale: 5,
      },
      selectedUni
    );
  }, [selectedUni, ielts, sat, gpa5]);

  if (!selectedUni || !fit) return null;

  return (
    <div className="bento-tile flex h-full flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
        <span className="bento-label">Tezkor moslik kalkulyatori</span>
        <FitBadge fit={fit.overallFit} />
      </div>

      <div className="space-y-3">
        <div>
          <label htmlFor="mini-uni" className="bento-label block pb-1">
            Universitet
          </label>
          <select
            id="mini-uni"
            value={selectedUni.slug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="min-h-[44px] w-full rounded-2xl border border-input bg-background px-3 text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {universities.map((u) => (
              <option key={u.id} value={u.slug}>
                {getLocalizedField(u, locale)}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label htmlFor="mini-ielts" className="bento-label block pb-1">
              IELTS
            </label>
            <input
              id="mini-ielts"
              type="number"
              min={4}
              max={9}
              step={0.5}
              value={ielts}
              onChange={(e) => setIelts(Number(e.target.value) || 0)}
              className="min-h-[44px] w-full rounded-2xl border border-input bg-background px-3 font-mono text-sm font-bold text-foreground"
            />
          </div>
          <div>
            <label htmlFor="mini-sat" className="bento-label block pb-1">
              SAT
            </label>
            <input
              id="mini-sat"
              type="number"
              min={400}
              max={1600}
              step={10}
              value={sat}
              onChange={(e) => setSat(Number(e.target.value) || 0)}
              className="min-h-[44px] w-full rounded-2xl border border-input bg-background px-3 font-mono text-sm font-bold text-foreground"
            />
          </div>
          <div>
            <label htmlFor="mini-gpa" className="bento-label block pb-1">
              GPA / 5.0
            </label>
            <input
              id="mini-gpa"
              type="number"
              min={1}
              max={5}
              step={0.1}
              value={gpa5}
              onChange={(e) => setGpa5(Number(e.target.value) || 0)}
              className="min-h-[44px] w-full rounded-2xl border border-input bg-background px-3 font-mono text-sm font-bold text-foreground"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
        <span className="text-[11px] text-muted-foreground">
          Taxminiy natija — rasmiy qaror OTMga bog‘liq
        </span>
        <Link
          href={`/calculator?uni=${selectedUni.slug}`}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-2xl bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
        >
          <span>To‘liq</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </Link>
      </div>
    </div>
  );
}
