import type { Metadata } from 'next';
import { getCompactUniversityIndex } from '@/lib/universities-query';
import { CompareClient } from '@/components/compare/CompareClient';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Universitetlarni solishtirish',
};

export default async function ComparePage() {
  const universities = await getCompactUniversityIndex();
  return <CompareClient universities={universities} />;
}
