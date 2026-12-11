import { getAppSession } from '@/lib/auth';
import { getCompactUniversityIndex } from '@/lib/universities-query';
import { getCatalogDeadlines, getScholarships } from '@/lib/catalog-query';
import { Landing } from '@/components/home/Landing';
import { Dashboard } from '@/components/home/Dashboard';

export default async function HomePage() {
  const session = await getAppSession();
  if (!session?.user) return <Landing />;
  const today = new Date();
  const end = new Date(today.getTime() + 366 * 86_400_000);
  const [items, scholarships, deadlines] = await Promise.all([
    getCompactUniversityIndex(), getScholarships(), getCatalogDeadlines(today.toISOString().slice(0, 10), end.toISOString().slice(0, 10)),
  ]);
  return <Dashboard initialItems={items.slice(0, 8)} scholarships={scholarships} deadlines={deadlines.filter((item) => item.date >= today.toISOString()).slice(0, 40)} today={today.toISOString()} />;
}
