import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const count = await prisma.university.count();
    return NextResponse.json({ status: 'ok', universities: count });
  } catch {
    return NextResponse.json({ status: 'error' }, { status: 500 });
  }
}
