'use client';

import { useLocale, useTranslations } from '@/lib/client-locale';
import { ExternalLink, AlertTriangle, ShieldCheck } from 'lucide-react';
import { formatDateShort, isDataStale } from '@/lib/utils';

export function SourceBox({
  sourceUrl,
  lastVerifiedAt,
  dataStatus,
}: {
  sourceUrl: string;
  lastVerifiedAt: Date | string;
  dataStatus: string;
}) {
  const t = useTranslations('common');
  const locale = useLocale() as 'uz' | 'ru' | 'en';
  const stale = isDataStale(lastVerifiedAt);
  const unverified = dataStatus !== 'VERIFIED';

  return (
    <div className="rounded-3xl border border-border bg-card p-5 text-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="bento-label">{t('officialSource')}</span>
        <span className="font-mono text-xs text-muted-foreground">
          {t('lastVerified')}: {formatDateShort(lastVerifiedAt, locale)}
        </span>
      </div>

      <div className="flex items-center gap-2 font-semibold text-foreground">
        {unverified ? (
          <AlertTriangle className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.5} />
        ) : (
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" strokeWidth={1.5} />
        )}
        <span>{unverified ? t('unverifiedBadge') : t('verifiedBadge')}</span>
      </div>

      {stale ? (
        <p className="rounded-2xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-900 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
          {t('staleWarning')}
        </p>
      ) : null}

      <a
        href={sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[36px] items-center gap-1.5 font-mono text-xs font-medium text-foreground underline decoration-primary underline-offset-4 hover:opacity-80 break-all"
      >
        <span>{sourceUrl}</span>
        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={1.5} />
      </a>
    </div>
  );
}
