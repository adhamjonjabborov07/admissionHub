export interface CampusMediaEvidence {
  title: string;
  sourceUrl: string;
  authorCredit: string;
  licenseName: string;
  licenseUrl: string;
  attributionRequired: boolean;
  permissionNote?: string;
}

export function openLicense(licenseName: string, licenseUrl: string) {
  if (/\b(?:nc|nd|non[ -]?commercial|no[ -]?derivatives|fair use|non[ -]?free)\b/i.test(licenseName)) return null;
  try {
    const parsed = new URL(licenseUrl);
    if (!['http:', 'https:'].includes(parsed.protocol) || !['creativecommons.org', 'www.creativecommons.org'].includes(parsed.hostname)) return null;
    const licensePath = parsed.pathname.replace(/\/(?:deed|legalcode)(?:\.[a-z-]+)?\/?$/i, '/');
    const match = licensePath.match(/^\/licenses\/(by(?:-sa)?)\/(\d\.\d)(?:\/[a-z-]+)?\/?$/i);
    if (match && /^CC BY(?:-SA)?(?:\s|$)/i.test(licenseName)) {
      const label = match[1].toUpperCase();
      if (licenseName.toUpperCase().includes('BY-SA') !== (label === 'BY-SA')) return null;
      return { name: `CC ${label} ${match[2]}`, attributionRequired: true };
    }
    if (/^(CC0|Public Domain)\b/i.test(licenseName) && /^\/publicdomain\/(zero|mark)\/1\.0\/?$/.test(licensePath)) {
      return { name: licensePath.includes('/zero/') ? 'CC0 1.0' : 'Public Domain', attributionRequired: false };
    }
  } catch { return null; }
  return null;
}

export function isCampusMediaEvidence(evidence: CampusMediaEvidence) {
  if (!evidence.title.trim() || !evidence.authorCredit.trim()) return false;
  try {
    const source = new URL(evidence.sourceUrl);
    const terms = new URL(evidence.licenseUrl);
    if (source.protocol !== 'https:') return false;
    const license = openLicense(evidence.licenseName, evidence.licenseUrl);
    if (source.hostname === 'commons.wikimedia.org') {
      return /^\/wiki\/File:/i.test(source.pathname) && !!license;
    }
    return !!license || (terms.protocol === 'https:' &&
      !!evidence.permissionNote?.trim() && /^(Official press kit|User upload)/i.test(evidence.licenseName));
  } catch { return false; }
}
