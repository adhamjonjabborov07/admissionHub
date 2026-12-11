'use client';

import { useTranslations, useLocale } from '@/lib/client-locale';
import { ShieldCheck, ShieldAlert, Clock } from 'lucide-react';
import { isDataStale, formatDateShort, cn } from '@/lib/utils';

export function DataStatusBadge({
  dataStatus,
  lastVerifiedAt,
  showDate = false,
  className,
}: {
  dataStatus: string;
  lastVerifiedAt?: Date | string | null;
  showDate?: boolean;
  className?: string;
}) {
  const t = useTranslations('common');
  const locale = useLocale() as 'uz' | 'ru' | 'en';
  const verified = dataStatus === 'VERIFIED';
  const stale = lastVerifiedAt ? isDataStale(lastVerifiedAt) : false;

  return (
    <div className={cn('inline-flex flex-wrap items-center gap-1.5', className)}>
      {verified ? (
        <span data-motion="sweep" className="motion-sweep inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
          <ShieldCheck className="h-3 w-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>{t('verifiedBadge')}</span>
        </span>
      ) : (
        <span
          title={t('checkOfficialSite')}
          className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground"
        >
          <ShieldAlert className="h-3 w-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>{t('unverifiedBadge')}</span>
        </span>
      )}
      {showDate && lastVerifiedAt ? (
        <span className="font-mono text-[11px] text-muted-foreground">
          {formatDateShort(lastVerifiedAt, locale)}
        </span>
      ) : null}
      {stale ? (
        <span
          title={t('staleWarning')}
          className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-50 px-2 py-0.5 font-mono text-[11px] font-medium text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
        >
          <Clock className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
          &gt;6m
        </span>
      ) : null}
    </div>
  );
}
