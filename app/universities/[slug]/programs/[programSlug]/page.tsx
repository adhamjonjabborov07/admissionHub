import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLocale } from 'next-intl/server';
import { getUniversityProgramBySlug } from '@/lib/universities-query';
import { getLocalizedField } from '@/lib/utils';
import { ProgramDetailClient } from '@/components/university/ProgramDetailClient';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; programSlug: string }>;
}): Promise<Metadata> {
  const { slug, programSlug } = await params;
  const data = await getUniversityProgramBySlug(slug, programSlug);
  if (!data) return { title: 'Program not found' };
  const locale = await getLocale();
  return {
    title: `${data.program.name} — ${getLocalizedField(data.university, locale)}`,
  };
}

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ slug: string; programSlug: string }>;
}) {
  const { slug, programSlug } = await params;
  const data = await getUniversityProgramBySlug(slug, programSlug);
  if (!data) notFound();

  return <ProgramDetailClient university={data.university} program={data.program} />;
}
