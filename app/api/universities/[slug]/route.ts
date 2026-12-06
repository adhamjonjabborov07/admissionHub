import { NextResponse } from 'next/server';
import { getUniversityBySlug } from '@/lib/universities-query';

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const university = await getUniversityBySlug(slug);
  if (!university) {
    return NextResponse.json({ error: 'University not found' }, { status: 404 });
  }
  return NextResponse.json(university);
}
