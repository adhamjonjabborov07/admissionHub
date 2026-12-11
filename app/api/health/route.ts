import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const count = await prisma.university.count();
    if (count === 0) {
      return NextResponse.json({ status: 'error', universities: count }, { status: 503 });
    }
    return NextResponse.json({ status: 'ok', universities: count });
  } catch (error) {
    const code = error instanceof Error && ('code' in error ? error.code : 'errorCode' in error ? error.errorCode : undefined);
    console.error('Catalog health check failed', { code: typeof code === 'string' ? code : undefined });
    return NextResponse.json({ status: 'error' }, { status: 503 });
  }
}
