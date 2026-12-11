export interface FactEvidence {
  status: string;
  sourceUrl: string | null;
  retrievedAt: string | null;
  academicYear?: string | null;
}

export function factEvidence(groups: Record<string, unknown>, key: string): FactEvidence | null {
  const raw = groups[key];
  if (!raw || typeof raw !== 'object') return null;
  const group = raw as Record<string, unknown>;
  return {
    status: typeof group.status === 'string' ? group.status : 'UNVERIFIED',
    sourceUrl: typeof group.sourceUrl === 'string' && /^https:\/\//i.test(group.sourceUrl) ? group.sourceUrl : null,
    retrievedAt: typeof group.retrievedAt === 'string' ? group.retrievedAt : null,
    academicYear: typeof group.academicYear === 'string' ? group.academicYear : null,
  };
}

export function publishedAcceptance(percent: number | null, groups: Record<string, unknown>, website: string) {
  const evidence = factEvidence(groups, 'acceptanceRate');
  if (percent === null || !evidence?.sourceUrl || !evidence.academicYear ||
      !evidence.retrievedAt || evidence.status !== 'VERIFIED') return null;
  const institution = new URL(website).hostname.replace(/^www\./, '');
  const publisher = new URL(evidence.sourceUrl).hostname;
  const mitAdmissions = institution === 'mit.edu' && publisher === 'mitadmissions.org';
  if (publisher !== institution && !publisher.endsWith('.' + institution) && !mitAdmissions) return null;
  return { ...evidence, percent, sourceUrl: evidence.sourceUrl, academicYear: evidence.academicYear };
}
