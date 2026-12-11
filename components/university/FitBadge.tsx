'use client';

import { useTranslations } from '@/lib/client-locale';
import { CheckCircle2, AlertCircle, XCircle, HelpCircle } from 'lucide-react';
import type { OverallFit } from '@/lib/fit';
import { cn } from '@/lib/utils';

export function FitBadge({
  fit,
  className,
}: {
  fit: OverallFit;
  className?: string;
}) {
  const t = useTranslations('fit');

  const config: Record<
    OverallFit,
    { label: string; classes: string; Icon: typeof CheckCircle2 }
  > = {
    STRONG: {
      label: t('STRONG'),
      classes:
        'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800',
      Icon: CheckCircle2,
    },
    BORDERLINE: {
      label: t('BORDERLINE'),
      classes:
        'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800',
      Icon: AlertCircle,
    },
    LOW: {
      label: t('LOW'),
      classes:
        'bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800',
      Icon: XCircle,
    },
    INSUFFICIENT_DATA: {
      label: t('INSUFFICIENT_DATA'),
      classes:
        'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
      Icon: HelpCircle,
    },
  };

  const { label, classes, Icon } = config[fit];

  return (
    <span
      data-motion-state={fit}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.05em]',
        classes,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
