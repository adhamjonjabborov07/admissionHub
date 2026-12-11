'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from '@/lib/client-locale';
import Link from 'next/link';
import { loadCatalog } from '@/lib/client-catalog';
import { getLocalizedField } from '@/lib/utils';
import type { CompactUniversityIndexItem } from '@/lib/types';
import { Search, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function HomeSearchBox() {
  const tHome = useTranslations('home');
  const tNav = useTranslations('nav');
  const router = useRouter();
  const locale = useLocale();
  const [q, setQ] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const [matches, setMatches] = React.useState<CompactUniversityIndexItem[]>([]);
  React.useEffect(() => {
    const query = q.trim().toLowerCase();
    if (!query || !open) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      loadCatalog().then(({ items }) => {
        if (!cancelled) setMatches(items.filter((item) =>
          [item.nameEn, item.nameRu, item.nameUz, item.city, item.country].some((value) => value.toLowerCase().includes(query))
        ).slice(0, 5));
      }).catch(() => {});
    }, 150);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [q, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = q.trim();
    router.push(trimmed ? `/universities?search=${encodeURIComponent(trimmed)}` : '/universities');
  };

  return (
    <div className="relative">
    <form
      onSubmit={handleSubmit}
      onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false); }}
      onBlur={(event) => { if (!event.currentTarget.parentElement?.contains(event.relatedTarget)) setOpen(false); }}
      className="flex w-full flex-col gap-2 rounded-3xl border border-border bg-card p-2 sm:flex-row sm:items-center"
      role="search"
    >
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground"
          strokeWidth={1.5}
        />
        <Input
          value={q}
          onChange={(e) => { setQ(e.target.value); setMatches([]); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder={tNav('searchPlaceholder')}
          aria-label={tNav('searchPlaceholder')}
          className="border-0 bg-transparent pl-10 focus-visible:ring-0"
        />
      </div>
      <Button type="submit" size="lg" className="w-full rounded-2xl sm:w-auto">
        <span>{tHome('searchButton')}</span>
        <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
      </Button>
    </form>
    {open && q.trim() && matches.length > 0 && (
      <ul className="absolute inset-x-0 top-full z-30 mt-1 rounded-2xl border bg-card p-2 shadow-sm"
        onBlur={(event) => { if (!event.currentTarget.parentElement?.contains(event.relatedTarget)) setOpen(false); }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setOpen(false);
            event.currentTarget.parentElement?.querySelector('input')?.focus();
          }
        }}>
        {matches.map((item) => <li key={item.id}><Link className="block rounded-xl px-3 py-2 text-sm hover:bg-muted" href={`/universities/${item.slug}`}>{getLocalizedField(item, locale)}</Link></li>)}
      </ul>
    )}
    </div>
  );
}
