import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getUniversitySlugs } from '@/lib/catalog-query';
import { UniversityExtras } from '@/components/university/UniversityExtras';
import { getLocale, getTranslations } from 'next-intl/server';
import { getCompactUniversityIndex, getUniversityBySlug } from '@/lib/universities-query';
import { CampusPhoto } from '@/components/university/CampusPhoto';
import { PhotoCredit } from '@/components/university/CampusImage';
import { UniversityFacts } from '@/components/catalog/UniversityFacts';
import { localized } from '@/lib/localized';
import { summerPrograms } from '@/lib/summer-programs';
import { getLocalizedField } from '@/lib/utils';
import { UniversityDetailClient, type DetailTabKey } from '@/components/university/UniversityDetailClient';

export const revalidate = 3600;
export const generateStaticParams = getUniversitySlugs;

const VALID_TABS: ReadonlySet<string> = new Set([
  'overview',
  'programs',
  'admissions',
  'costs',
  'campus',
  'location',
  'gallery',
  'reviews',
  'essays',
]);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const university = await getUniversityBySlug(slug);
  if (!university) return { title: 'University not found' };

  const locale = await getLocale();
  const title = getLocalizedField(university, locale);
  const desc =
    locale === 'ru'
      ? university.descriptionRu
      : locale === 'en'
        ? university.descriptionEn
        : university.descriptionUz;

  return {
    title,
    description: desc,
  };
}

export default async function UniversityDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const [university, index, locale] = await Promise.all([getUniversityBySlug(slug), getCompactUniversityIndex(), getLocale()]);
  if (!university) notFound();
  const indexed = index.find((item) => item.slug === slug);
  const name = getLocalizedField(university, locale);
  const photos = university.media?.filter((item) => item.kind === 'PHOTO' && item.storagePath) ?? [];

  const hasSummerPrograms = summerPrograms.some((program) => program.universitySlug === slug);
  const summerLabel = hasSummerPrograms ? (await getTranslations('nav'))('summerPrograms') : null;
  const tabParam = typeof sp.tab === 'string' && VALID_TABS.has(sp.tab) ? (sp.tab as DetailTabKey) : 'overview';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollegeOrUniversity',
    name: university.nameEn,
    url: university.website,
    address: {
      '@type': 'PostalAddress',
      addressLocality: university.city,
      addressCountry: university.country,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      {summerLabel && (
        <div className="container mx-auto max-w-7xl px-4 pt-4">
          <Link href={`/summer-programs?university=${encodeURIComponent(slug)}`} className="inline-flex min-h-11 items-center rounded-xl border border-border bg-card px-4 text-sm font-semibold hover:bg-muted">
            {summerLabel}
          </Link>
        </div>
      )}
      <UniversityDetailClient university={university} initialTab={tabParam} keyFacts={indexed && (
        <section className="rounded-3xl border bg-card p-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-6">
          <div>
            <CampusPhoto photo={indexed.thumbnail} name={name} photoLabel={localized(locale, `${name} kampusi`, `Кампус ${name}`, `${name} campus`)} priority />
            {!indexed.thumbnail && <a href={university.campusLife?.sourceUrl ?? university.website} className="mt-2 inline-block text-xs underline">{localized(locale, 'Rasmiy kampus sahifasi', 'Официальная страница кампуса', 'Official campus site')}</a>}
          </div>
          <div className="mt-4 lg:mt-0">
            <h2 className="mb-3 text-lg font-bold">{localized(locale, 'Asosiy ma’lumotlar', 'Основные сведения', 'Key facts')}</h2>
            <UniversityFacts university={indexed} locale={locale as 'uz' | 'ru' | 'en'} today={new Date().toISOString()} />
          </div>
        </section>
      )} />
      <Suspense fallback={null}><UniversityExtras slug={slug} /></Suspense>
      {photos.length > 0 && <footer className="container mx-auto max-w-7xl space-y-2 px-4 pb-24">
        <p className="text-sm font-semibold">{localized(locale, 'Surat mualliflari', 'Авторы фотографий', 'Photo credits')}</p>
        <ul className="space-y-1">{photos.map((photo) => <li key={photo.id}>
          <PhotoCredit title={photo.title ?? photo.caption} author={photo.authorCredit} license={photo.licenseName}
            licenseUrl={photo.licenseUrl} sourceUrl={photo.sourceUrl} />
        </li>)}</ul>
      </footer>}
    </>
  );
}
