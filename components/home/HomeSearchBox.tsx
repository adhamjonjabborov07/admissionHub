'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Search, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function HomeSearchBox() {
  const tHome = useTranslations('home');
  const tNav = useTranslations('nav');
  const router = useRouter();
  const [q, setQ] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = q.trim();
    router.push(trimmed ? `/universities?search=${encodeURIComponent(trimmed)}` : '/universities');
  };

  return (
    <form
      onSubmit={handleSubmit}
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
          onChange={(e) => setQ(e.target.value)}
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
  );
}
