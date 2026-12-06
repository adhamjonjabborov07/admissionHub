import type { Metadata } from 'next';
import { getCompactUniversityIndex } from '@/lib/universities-query';
import { MAJOR_CATEGORIES } from '@/lib/university-data-schema';
import { MajorsClient } from '@/components/majors/MajorsClient';

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Yo'nalishlar (Bakalavriat)",
  description:
    "Bakalavriat yo'nalishlari bo'yicha OTMlar, QS 2026 reytingi, kontrakt narxlari va minimal kirish talablari.",
};

interface MajorsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function MajorsPage({ searchParams }: MajorsPageProps) {
  const sp = await searchParams;
  const category = typeof sp.category === 'string' ? sp.category : 'ALL';
  const items = await getCompactUniversityIndex();

  const categoryCounts: Record<string, number> = {};
  for (const cat of MAJOR_CATEGORIES) categoryCounts[cat] = 0;
  for (const u of items) {
    for (const cat of u.majorCategories) {
      categoryCounts[cat] = (categoryCounts[cat] ?? 0) + 1;
    }
  }

  const initialItems =
    category === 'ALL'
      ? items.slice(0, 24)
      : items
          .filter(
            (u) =>
              u.majorCategories.includes(category) ||
              u.programs.some(
                (p) =>
                  p.majorCategory === category ||
                  p.name.toLowerCase().includes(category.toLowerCase())
              )
          )
          .slice(0, 24);

  return (
    <MajorsClient
      initialItems={initialItems}
      totalCount={items.length}
      initialCategoryCounts={categoryCounts}
      initialCategory={category}
    />
  );
}
