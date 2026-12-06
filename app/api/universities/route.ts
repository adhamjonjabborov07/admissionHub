import { NextResponse } from 'next/server';
import { getCompactUniversityIndex, queryUniversities } from '@/lib/universities-query';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    if (searchParams.get('compact') === '1') {
      const items = await getCompactUniversityIndex();
      return NextResponse.json(
        { items, total: items.length },
        { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } }
      );
    }
    const num = (key: string) => {
      const v = searchParams.get(key);
      if (!v) return undefined;
      const n = Number(v);
      return Number.isNaN(n) ? undefined : n;
    };

    const result = await queryUniversities({
      search: searchParams.get('search') ?? undefined,
      country: searchParams.get('country') ?? undefined,
      city: searchParams.get('city') ?? undefined,
      type: searchParams.get('type') ?? undefined,
      major: searchParams.get('major') ?? undefined,
      maxTuition: num('maxTuition'),
      maxAppFee: num('maxAppFee'),
      myIelts: num('myIelts'),
      scholarship: searchParams.get('scholarship') === 'true',
      language: searchParams.get('language') ?? undefined,
      dataStatus: searchParams.get('dataStatus') ?? undefined,
      sort: searchParams.get('sort') ?? undefined,
      page: num('page') ?? 1,
      limit: num('limit') ?? 12,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error('GET /api/universities error:', err);
    return NextResponse.json({ error: 'Failed to load universities' }, { status: 500 });
  }
}
