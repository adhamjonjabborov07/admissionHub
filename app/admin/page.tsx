import Link from 'next/link';
import { prisma } from '@/lib/db';
import { formatDateShort, isDataStale } from '@/lib/utils';
import { DataStatusBadge } from '@/components/university/DataStatusBadge';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const [
    universities,
    usersCount,
    pendingReviews,
    pendingEssays,
    pendingMedia,
    openReports,
    logs,
  ] = await Promise.all([
    prisma.university.findMany({
      orderBy: [{ rankPosition: 'asc' }, { nameEn: 'asc' }],
      select: {
        id: true,
        slug: true,
        nameEn: true,
        country: true,
        dataStatus: true,
        lastVerifiedAt: true,
        sourceUrl: true,
        officialInfoSourceUrl: true,
        tuitionInternationalUSD: true,
        tuitionDomesticUZS: true,
        tuitionMinUSD: true,
        scholarshipsText: true,
        _count: {
          select: {
            programs: true,
            deadlines: true,
            media: true,
            reviews: true,
            essayPrompts: true,
            essaySamples: true,
            essaySubmissions: true,
          },
        },
        requirement: { select: { id: true } },
        campusLife: { select: { id: true } },
        location: { select: { latitude: true, longitude: true } },
      },
    }),
    prisma.user.count(),
    prisma.review.count({ where: { status: 'PENDING', deletedAt: null } }),
    prisma.essaySubmission.count({ where: { status: 'PENDING', withdrawnAt: null } }),
    prisma.universityMedia.count({ where: { status: 'PENDING' } }),
    prisma.contentReport.count({ where: { status: 'OPEN' } }),
    prisma.dataChangeLog.findMany({
      take: 15,
      orderBy: { changedAt: 'desc' },
      include: { university: { select: { nameEn: true, slug: true } } },
    }),
  ]);

  const staleUnis = universities.filter((u) => isDataStale(u.lastVerifiedAt));
  const unverifiedUnis = universities.filter((u) => u.dataStatus !== 'VERIFIED');

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bento-tile">
          <div className="bento-label">Universities</div>
          <div className="mt-2 font-mono text-3xl font-extrabold">{universities.length}</div>
          <p className="mt-1 text-xs text-muted-foreground">
            {unverifiedUnis.length} unverified · {staleUnis.length} stale
          </p>
        </div>
        <Link href="/admin/reviews" className="bento-tile hover:border-foreground">
          <div className="bento-label">Pending Reviews</div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-amber-600">{pendingReviews}</div>
          <p className="mt-1 text-xs text-muted-foreground">Click to moderate →</p>
        </Link>
        <Link href="/admin/essays" className="bento-tile hover:border-foreground">
          <div className="bento-label">Pending Essays</div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-amber-600">{pendingEssays}</div>
          <p className="mt-1 text-xs text-muted-foreground">Click to moderate →</p>
        </Link>
        <Link href="/admin/reports" className="bento-tile hover:border-foreground">
          <div className="bento-label">Open Reports / Media Pending</div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-primary">
            {openReports} / {pendingMedia}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{usersCount} registered users</p>
        </Link>
      </div>

      <div className="bento-tile space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight">
              9-Tab University Completeness Dashboard
            </h2>
            <p className="text-xs text-muted-foreground">
              Per-tab official coverage across all {universities.length} universities
            </p>
          </div>
          <Link
            href="/admin/universities"
            className="text-xs font-semibold text-foreground underline decoration-primary underline-offset-4"
          >
            Manage all →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
              <tr>
                <th className="py-2 pr-3">University</th>
                <th className="py-2 pr-2">Status</th>
                <th className="py-2 pr-2">Umumiy</th>
                <th className="py-2 pr-2">Yo&apos;nalish</th>
                <th className="py-2 pr-2">Qabul</th>
                <th className="py-2 pr-2">Narx</th>
                <th className="py-2 pr-2">Kampus</th>
                <th className="py-2 pr-2">Joylashuv</th>
                <th className="py-2 pr-2">Foto</th>
                <th className="py-2 pr-2">Sharh</th>
                <th className="py-2 pr-2">Essay</th>
                <th className="py-2">Verified</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {universities.map((u) => {
                const t1 = Boolean(u.officialInfoSourceUrl);
                const t2 = u._count.programs > 0;
                const t3 = Boolean(u.requirement) && u._count.deadlines > 0;
                const t4 =
                  (u.tuitionInternationalUSD != null ||
                    u.tuitionDomesticUZS != null ||
                    u.tuitionMinUSD != null) &&
                  Boolean(u.scholarshipsText);
                const t5 = Boolean(u.campusLife);
                const t6 = u.location?.latitude != null && u.location?.longitude != null;
                const t7 = u._count.media > 0;
                const t8 = u._count.reviews > 0;
                const t9 =
                  u._count.essayPrompts > 0 ||
                  u._count.essaySamples > 0 ||
                  u._count.essaySubmissions > 0;

                const mark = (ok: boolean) =>
                  ok ? (
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">✓</span>
                  ) : (
                    <span className="font-mono text-muted-foreground">—</span>
                  );

                return (
                  <tr key={u.id}>
                    <td className="py-2 pr-3 font-medium">
                      <Link href={`/universities/${u.slug}`} className="hover:text-primary">
                        {u.nameEn}
                      </Link>
                      <span className="ml-1.5 text-[11px] text-muted-foreground">({u.country})</span>
                    </td>
                    <td className="py-2 pr-2">
                      <DataStatusBadge
                        dataStatus={u.dataStatus}
                        lastVerifiedAt={u.lastVerifiedAt}
                      />
                    </td>
                    <td className="py-2 pr-2">{mark(t1)}</td>
                    <td className="py-2 pr-2">{mark(t2)} ({u._count.programs})</td>
                    <td className="py-2 pr-2">{mark(t3)}</td>
                    <td className="py-2 pr-2">{mark(t4)}</td>
                    <td className="py-2 pr-2">{mark(t5)}</td>
                    <td className="py-2 pr-2">{mark(t6)}</td>
                    <td className="py-2 pr-2">{mark(t7)}</td>
                    <td className="py-2 pr-2">{mark(t8)} ({u._count.reviews})</td>
                    <td className="py-2 pr-2">{mark(t9)}</td>
                    <td className="py-2 font-mono text-muted-foreground">
                      {formatDateShort(u.lastVerifiedAt, 'en')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bento-tile space-y-4">
        <h2 className="font-display text-lg font-bold tracking-tight">
          Recent Audit Log (DataChangeLog)
        </h2>
        <div className="space-y-2 text-xs">
          {logs.length === 0 ? (
            <p className="text-muted-foreground">No admin edits logged yet.</p>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-background p-3"
              >
                <div>
                  <span className="font-semibold">{log.university.nameEn}</span> ·{' '}
                  <span className="font-mono text-primary">{log.field}</span>:{' '}
                  <span className="text-muted-foreground">{log.oldValue ?? '—'}</span> →{' '}
                  <span className="font-medium">{log.newValue ?? '—'}</span>
                </div>
                <div className="font-mono text-muted-foreground">
                  {log.changedBy} · {formatDateShort(log.changedAt, 'en')}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
