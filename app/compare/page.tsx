import type { Metadata } from 'next';
import { getCompactUniversityIndex } from '@/lib/universities-query';
import { CompareClient } from '@/components/compare/CompareClient';
import { getScholarships } from '@/lib/catalog-query';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Universitetlarni solishtirish',
};

export default async function ComparePage() {
  const [universities, scholarships] = await Promise.all([getCompactUniversityIndex(), getScholarships()]);
  return <CompareClient universities={universities.slice(0, 12)} scholarships={scholarships} />;
}
