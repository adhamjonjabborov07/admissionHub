import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getCompactUniversityIndex } from '@/lib/universities-query';
import { CalculatorClient } from '@/components/calculator/CalculatorClient';
import { Skeleton } from '@/components/ui/skeleton';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Moslik kalkulyatori',
};

interface CalculatorPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CalculatorPage({ searchParams }: CalculatorPageProps) {
  const [sp, all] = await Promise.all([searchParams, getCompactUniversityIndex()]);
  const uniParam = typeof sp.uni === 'string' ? sp.uni : '';
  const requestedSlugs = uniParam
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const requestedItems =
    requestedSlugs.length > 0
      ? all.filter((u) => requestedSlugs.includes(u.slug))
      : [];
  const head = all.slice(0, 24);
  const initialItems = [
    ...requestedItems,
    ...head.filter((h) => !requestedSlugs.includes(h.slug)),
  ].slice(0, 24);

  return (
    <Suspense
      fallback={
        <div className="container mx-auto max-w-7xl space-y-4 px-4 py-8">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <CalculatorClient initialItems={initialItems} totalCount={all.length} />
    </Suspense>
  );
}
