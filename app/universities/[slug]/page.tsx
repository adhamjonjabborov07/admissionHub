import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import { getUniversityBySlug } from '@/lib/universities-query';
import { summerPrograms } from '@/lib/summer-programs';
import { getLocalizedField } from '@/lib/utils';
import { UniversityDetailClient, type DetailTabKey } from '@/components/university/UniversityDetailClient';

export const revalidate = 60;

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
  const university = await getUniversityBySlug(slug);
  if (!university) notFound();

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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {summerLabel && (
        <div className="container mx-auto max-w-7xl px-4 pt-4">
          <Link href={`/summer-programs?university=${encodeURIComponent(slug)}`} className="inline-flex min-h-11 items-center rounded-xl border border-border bg-card px-4 text-sm font-semibold hover:bg-muted">
            {summerLabel}
          </Link>
        </div>
      )}
      <UniversityDetailClient university={university} initialTab={tabParam} />
    </>
  );
}
