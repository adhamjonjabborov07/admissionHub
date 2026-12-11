import Link from 'next/link';
import { getLocale } from 'next-intl/server';
import { getScholarships } from '@/lib/catalog-query';
import { getCompactUniversityIndex } from '@/lib/universities-query';
import { getLocalizedField } from '@/lib/utils';
import { localized } from '@/lib/localized';
import { similarUniversities } from '@/lib/personalization';
import { FactCitation } from '@/components/catalog/FactCitation';

export async function UniversityExtras({ slug }: { slug: string }) {
  const [locale, index, scholarships] = await Promise.all([getLocale(), getCompactUniversityIndex(), getScholarships()]);
  const current = index.find((item) => item.slug === slug);
  if (!current) return null;
  const copy = (uz: string, ru: string, en: string) => localized(locale, uz, ru, en);
  const similar = similarUniversities(current, index);
  const awards = scholarships.filter(({ university }) => university.slug === slug);
  return (
    <div className="container mx-auto grid max-w-7xl gap-4 px-4 pb-24 md:grid-cols-2">
      <section className="bento-tile">
        <h2 className="text-xl font-bold">{copy('Grantlar', 'Стипендии', 'Scholarships')}</h2>
        {awards.length ? <ul className="mt-4 space-y-4">{awards.map((award) => (
          <li key={award.id}>
            <h3 className="font-semibold">{award.name}</h3>
            <p className="text-sm">{award.coverageText}</p>
            <p className="mt-1 text-sm text-muted-foreground">{award.eligibilityText}</p>
            {award.deadline && <time dateTime={award.deadline}>{award.deadline.slice(0, 10)}</time>}
            {award.academicYear && <p className="text-sm">{award.academicYear}</p>}
            <FactCitation locale={locale} evidence={{ status: 'VERIFIED', sourceUrl: award.sourceUrl, retrievedAt: award.lastVerifiedAt }} />
          </li>
        ))}</ul> : <p className="mt-3 text-sm text-muted-foreground">{copy("Ma’lumot yo‘q", 'Нет данных', 'No published scholarship in the catalog')}</p>}
      </section>
      <section className="bento-tile">
        <h2 className="text-xl font-bold">{copy("O‘xshash universitetlar", 'Похожие университеты', 'Similar universities')}</h2>
        <ul className="mt-4 space-y-3">{similar.map(({ university, major, similarCost, sameCountry, similarEnglish }) => (
          <li key={university.id}>
            <Link className="font-semibold underline underline-offset-4" href={`/universities/${university.slug}`}>{getLocalizedField(university, locale)}</Link>
            <p className="text-sm text-muted-foreground">{[
              major, similarCost && copy("O‘xshash kontrakt", 'Сопоставимая плата', 'Similar tuition'),
              sameCountry && university.country, similarEnglish && copy("O‘xshash IELTS talabi", 'Схожий порог IELTS', 'Similar IELTS minimum'),
            ].filter(Boolean).join(' · ')}</p>
          </li>
        ))}</ul>
      </section>
    </div>
  );
}
