import { prisma } from '@/lib/db';
import { EssaySubmitClient } from '@/components/essays/EssaySubmitClient';

export const dynamic = 'force-dynamic';

export default async function EssaySubmitPage({
  searchParams,
}: {
  searchParams?: { university?: string };
}) {
  const rows = await prisma.university.findMany({
    orderBy: [{ rankPosition: 'asc' }, { nameUz: 'asc' }],
    select: {
      id: true,
      slug: true,
      nameUz: true,
      nameEn: true,
      programs: {
        select: { name: true },
        orderBy: { name: 'asc' },
      },
    },
  });

  const universities = rows.map((u) => ({
    id: u.id,
    slug: u.slug,
    nameUz: u.nameUz,
    nameEn: u.nameEn,
    programs: u.programs.map((p) => p.name),
  }));

  return (
    <div className="container mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div>
        <p className="bento-label">Talabalar tajribasi · Bakalavr</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
          Qabul essayini ulashish
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          O&apos;zingizning haqiqiy qabul essayingizni yuborib, keyingi o&apos;zbekistonlik abituriyentlarga ilhom bering.
        </p>
      </div>
      <EssaySubmitClient
        universities={universities}
        defaultSlug={searchParams?.university}
      />
    </div>
  );
}
