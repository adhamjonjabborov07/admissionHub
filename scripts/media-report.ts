import { writeFile } from 'node:fs/promises';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const universities = await prisma.university.findMany({
    orderBy: { slug: 'asc' },
    select: { slug: true, nameEn: true, media: { where: { kind: 'PHOTO' },
      select: { licenseName: true, approved: true, status: true, storagePath: true, authorCredit: true, licenseUrl: true } } },
  });
  const counts: Record<string, { approved: number; pending: number; hidden: number }> = {};
  const missing: string[] = [];
  let totalApproved = 0;
  let pendingTotal = 0;
  let atTarget = 0;
  const rows = universities.map(({ nameEn, slug, media }) => {
    let approved = 0;
    let pending = 0;
    for (const photo of media) {
      const label = photo.licenseName || 'Missing license';
      const count = counts[label] ??= { approved: 0, pending: 0, hidden: 0 };
      if (photo.approved && photo.status === 'APPROVED' && photo.storagePath && photo.authorCredit && photo.licenseUrl) {
        count.approved++; approved++;
      } else if (photo.status === 'PENDING') {
        count.pending++; pending++;
      } else count.hidden++;
    }
    if (!approved) missing.push(`- ${nameEn} (${slug})`);
    totalApproved += approved;
    pendingTotal += pending;
    if (approved >= 3) atTarget++;
    return `| ${nameEn.replace(/\|/g, '/')} | ${approved} | ${pending} | ${Math.max(0, 3 - approved)} |`;
  });
  const covered = universities.length - missing.length;
  const report = [
    '# Campus media report', '',
    `${covered} of ${universities.length} universities have an approved photo. ${totalApproved} photos are approved, and ${pendingTotal} are awaiting review.`,
    `${atTarget} universities meet the three-photo minimum.`,
    '', '## License breakdown', '', '| License | Approved | Pending | Hidden |', '| --- | ---: | ---: | ---: |',
    ...Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)).map(([label, count]) =>
      `| ${label.replace(/\|/g, '/')} | ${count.approved} | ${count.pending} | ${count.hidden} |`),
    '', '## Universities with no approved photo', '', ...(missing.length ? missing : ['All universities have at least one approved photo.']),
    '', '## University coverage', '', '| University | Approved | Pending | Missing from target of 3 |', '| --- | ---: | ---: | ---: |', ...rows, '',
  ].join('\n');
  await writeFile('docs/MEDIA_REPORT.md', report);
  console.log(report);
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
