import { getLocale } from 'next-intl/server';
import { getScholarships } from '@/lib/catalog-query';
import { localized } from '@/lib/localized';
import { ScholarshipExplorer } from '@/components/catalog/ScholarshipExplorer';

export const metadata = { title: 'Grantlar · Scholarships' };

export default async function ScholarshipsPage() {
  const [locale, entries] = await Promise.all([getLocale(), getScholarships()]);
  return (
    <div className="container mx-auto max-w-7xl space-y-6 px-4 py-10">
      <h1 className="text-4xl font-extrabold">{localized(locale, 'Bakalavriat grantlari', 'Стипендии бакалавриата', 'Undergraduate scholarships')}</h1>
      <ScholarshipExplorer entries={entries} />
    </div>
  );
}
