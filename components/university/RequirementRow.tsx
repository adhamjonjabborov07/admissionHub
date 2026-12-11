'use client';

import { useTranslations } from '@/lib/client-locale';
import { CheckCircle2, AlertCircle, XCircle, MinusCircle } from 'lucide-react';
import type { CriterionBreakdown } from '@/lib/fit';
import { cn } from '@/lib/utils';

export function RequirementRow({ item }: { item: CriterionBreakdown }) {
  const t = useTranslations('fit');
  const tCommon = useTranslations('common');

  const statusMap = {
    MET: {
      Icon: CheckCircle2,
      text: t('MET'),
      badge: 'text-emerald-700 bg-emerald-50 border-emerald-300 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800',
    },
    CLOSE: {
      Icon: AlertCircle,
      text: t('CLOSE'),
      badge: 'text-amber-700 bg-amber-50 border-amber-300 dark:text-amber-300 dark:bg-amber-950/60 dark:border-amber-800',
    },
    NOT_MET: {
      Icon: XCircle,
      text: t('NOT_MET'),
      badge: 'text-rose-700 bg-rose-50 border-rose-300 dark:text-rose-300 dark:bg-rose-950/60 dark:border-rose-800',
    },
    UNKNOWN: {
      Icon: MinusCircle,
      text: t('UNKNOWN'),
      badge: 'text-slate-600 bg-slate-100 border-slate-300 dark:text-slate-300 dark:bg-slate-800 dark:border-slate-700',
    },
  };

  const s = statusMap[item.status];
  const Icon = s.Icon;

  return (
    <div className="flex flex-col justify-between gap-2 rounded-2xl border border-border bg-background p-3.5 sm:flex-row sm:items-center">
      <div className="space-y-0.5">
        <div className="text-sm font-semibold text-foreground">
          {t(`criteria.${item.key}`)}
        </div>
        <div className="font-mono text-xs text-muted-foreground">
          <span>
            {item.requiredValue ? `Min: ${item.requiredValue}` : tCommon('unverifiedShort')}
          </span>
          {item.studentValue ? (
            <span className="ml-2 font-semibold text-foreground">
              · Sizda: {item.studentValue}
            </span>
          ) : null}
        </div>
      </div>
      <span
        className={cn(
          'inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.04em]',
          s.badge
        )}
      >
        <Icon className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
        {s.text}
      </span>
    </div>
  );
}
