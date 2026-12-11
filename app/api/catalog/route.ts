import { NextResponse } from 'next/server';
import { getCompactUniversityIndex } from '@/lib/universities-query';

export const revalidate = 300;

export async function GET() {
  const items = await getCompactUniversityIndex();
  const lastUpdated = items.reduce((latest, item) => item.lastVerifiedAt > latest ? item.lastVerifiedAt : latest, '');
  return NextResponse.json({ items, total: items.length, lastUpdated });
}
