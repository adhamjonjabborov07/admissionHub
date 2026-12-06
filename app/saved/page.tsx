import type { Metadata } from 'next';
import { getCompactUniversityIndex } from '@/lib/universities-query';
import { SavedDashboardClient } from '@/components/saved/SavedDashboardClient';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Saqlangan universitetlar',
};

export default async function SavedPage() {
  const universities = await getCompactUniversityIndex();
  return <SavedDashboardClient universities={universities} />;
}
