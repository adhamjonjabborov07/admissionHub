/**
 * Generates an RFC 5545 compliant .ics calendar string for a university deadline.
 */
export function generateDeadlineIcs(params: {
  universityName: string;
  roundName: string;
  closesAt: Date | string;
  sourceUrl: string;
  notes?: string | null;
}): string {
  const dt = typeof params.closesAt === 'string' ? new Date(params.closesAt) : params.closesAt;
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  const dateStr = `${y}${m}${d}`;

  const nextDay = new Date(dt.getTime() + 86400000);
  const ny = nextDay.getUTCFullYear();
  const nm = String(nextDay.getUTCMonth() + 1).padStart(2, '0');
  const nd = String(nextDay.getUTCDate()).padStart(2, '0');
  const nextDateStr = `${ny}${nm}${nd}`;

  const escapeText = (val: string) =>
    val.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

  const summary = escapeText(`${params.universityName} — ${params.roundName} Deadline`);
  const description = escapeText(
    `${params.notes ? params.notes + '\n' : ''}Official source: ${params.sourceUrl}`
  );
  const uid = `${dateStr}-${params.roundName.replace(/\W+/g, '-').toLowerCase()}@unipath.uz`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//UniPath//Admissions Calendar//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dateStr}T090000Z`,
    `DTSTART;VALUE=DATE:${dateStr}`,
    `DTEND;VALUE=DATE:${nextDateStr}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `URL:${params.sourceUrl}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
