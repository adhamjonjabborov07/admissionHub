import { getAllUniversities } from '@/lib/universities-query';
import { AdminUniversitiesClient } from '@/components/admin/AdminUniversitiesClient';

export const dynamic = 'force-dynamic';

export default async function AdminUniversitiesPage() {
  const items = await getAllUniversities();
  return <AdminUniversitiesClient initialItems={items} />;
}
