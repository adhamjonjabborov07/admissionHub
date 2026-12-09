import { NextResponse } from 'next/server';
import { getCompactUniversityIndex, queryUniversities } from '@/lib/universities-query';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    if (searchParams.get('compact') === '1') {
      const items = await getCompactUniversityIndex();
      const headers = {
        'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600',
        'Content-Type': 'application/json; charset=utf-8',
        Vary: 'Accept-Encoding',
      };
      const response = new Response(JSON.stringify({ items, total: items.length }), { headers });
      const acceptsGzip = req.headers.get('accept-encoding')?.split(',').some((entry) => {
        const [encoding, ...parameters] = entry.toLowerCase().split(';').map((part) => part.trim());
        return encoding === 'gzip' && !parameters.some((part) => /^q\s*=\s*0(?:\.0*)?$/.test(part));
      });
      if (!acceptsGzip || !response.body) return response;

      return new Response(response.body.pipeThrough(new CompressionStream('gzip')), {
        headers: { ...headers, 'Content-Encoding': 'gzip' },
      });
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
