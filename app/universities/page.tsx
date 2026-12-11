import type { Metadata } from 'next';
import { getCompactUniversityIndex } from '@/lib/universities-query';
import { UniversitiesExplorer } from '@/components/university/UniversitiesExplorer';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Universitetlar katalogi',
  description:
    'O‘zbekiston va QS 2027 reytingidagi xorijiy universitetlar — rasmiy qabul talablari, kontrakt narxlari va muddatlari.',
};

interface UniversitiesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function UniversitiesPage({ searchParams }: UniversitiesPageProps) {
  const [sp, allItems] = await Promise.all([searchParams, getCompactUniversityIndex()]);

  const initialQuery: Record<string, string> = {};
  for (const [k, v] of Object.entries(sp)) {
    if (typeof v === 'string' && v.trim()) {
      initialQuery[k] = v;
    }
  }

  const countries = Array.from(new Set(allItems.map((u) => u.country))).sort();
  const cities = Array.from(
    new Set(
      allItems
        .filter((u) => (!initialQuery.country ? true : u.country === initialQuery.country))
        .map((u) => u.city)
    )
  ).sort();
  const languages = Array.from(
    new Set(
      allItems
        .flatMap((u) => u.languageOfInstruction.split(/[,/]/).map((s) => s.trim()))
        .filter(Boolean)
    )
  ).sort();

  const q = initialQuery.search?.trim().toLowerCase() ?? '';
  const initialMatched = q
    ? allItems.filter(
        (u) =>
          u.nameUz.toLowerCase().includes(q) ||
          u.nameRu.toLowerCase().includes(q) ||
          u.nameEn.toLowerCase().includes(q) ||
          u.city.toLowerCase().includes(q) ||
          u.country.toLowerCase().includes(q)
      )
    : allItems;

  return (
    <UniversitiesExplorer
      initialItems={initialMatched.slice(0, 12)}
      totalCount={allItems.length}
      initialFacets={{ countries, cities, languages }}
      initialQuery={initialQuery}
    />
  );
}
