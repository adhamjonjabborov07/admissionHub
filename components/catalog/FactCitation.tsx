import type { FactEvidence } from '@/lib/catalog-evidence';
import { localized } from '@/lib/localized';

export function FactCitation({ evidence, locale }: { evidence: FactEvidence | null | undefined; locale: string }) {
  const official = evidence?.status === 'VERIFIED' && evidence.sourceUrl && evidence.retrievedAt;
  return (
    <span className="mt-1 flex flex-wrap gap-x-2 text-[11px] font-medium text-muted-foreground">
      <span>{official ? localized(locale, 'Rasmiy', 'Официально', 'Official') : localized(locale, 'Tasdiqlanmagan', 'Не подтверждено', 'Unverified')}</span>
      {evidence?.retrievedAt && <time dateTime={evidence.retrievedAt.slice(0, 10)}>{evidence.retrievedAt.slice(0, 10)}</time>}
      {evidence?.sourceUrl && <a href={evidence.sourceUrl} className="underline underline-offset-2">{localized(locale, 'Manba', 'Источник', 'Source')}</a>}
    </span>
  );
}
