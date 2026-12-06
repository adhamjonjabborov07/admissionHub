import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { serializeUniversity } from '@/lib/universities-query';

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const format = searchParams.get('format') || 'json';

  const rows = await prisma.university.findMany({
    orderBy: { slug: 'asc' },
    include: {
      requirement: true,
      programs: true,
      deadlines: true,
      admissionSteps: true,
    },
  });

  const serialized = rows.map(serializeUniversity);

  if (format === 'csv') {
    const headers = [
      'slug',
      'nameEn',
      'country',
      'city',
      'type',
      'tuitionMinUSD',
      'tuitionMaxUSD',
      'tuitionDomesticUZS',
      'tuitionDomesticAcademicYear',
      'tuitionInternationalUSD',
      'tuitionInternationalAcademicYear',
      'applicationFeeUSD',
      'applicationFeeUSDAcademicYear',
      'applicationFeeUZS',
      'applicationFeeUZSAcademicYear',
      'minIELTS',
      'minSAT',
      'minDTM',
      'dataStatus',
      'sourceUrl',
      'lastVerifiedAt',
    ];
    const escape = (val: unknown) => {
      if (val === null || val === undefined) return '';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };
    const lines = [
      headers.join(','),
      ...serialized.map((u) =>
        [
          u.slug,
          u.nameEn,
          u.country,
          u.city,
          u.type,
          u.tuitionMinUSD,
          u.tuitionMaxUSD,
          u.tuitionDomesticUZS,
          u.tuitionDomesticAcademicYear,
          u.tuitionInternationalUSD,
          u.tuitionInternationalAcademicYear,
          u.applicationFeeUSD,
          u.applicationFeeUSDAcademicYear,
          u.applicationFeeUZS,
          u.applicationFeeUZSAcademicYear,
          u.requirement?.minIELTS,
          u.requirement?.minSAT,
          u.requirement?.minDTM,
          u.dataStatus,
          u.sourceUrl,
          u.lastVerifiedAt,
        ]
          .map(escape)
          .join(',')
      ),
    ];

    return new NextResponse(lines.join('\n'), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="unipath-universities.csv"',
      },
    });
  }

  return new NextResponse(JSON.stringify(serialized, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': 'attachment; filename="unipath-universities.json"',
    },
  });
}
