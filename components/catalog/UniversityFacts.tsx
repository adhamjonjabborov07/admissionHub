import type { CompactUniversityIndexItem } from '@/lib/types';
import { formatAppFeeLines, formatDateShort, formatTuitionLines } from '@/lib/utils';
import { localized } from '@/lib/localized';
import { daysUntil } from '@/lib/personalization';
import { FactCitation } from './FactCitation';

export function UniversityFacts({ university: u, locale, today }: {
  university: CompactUniversityIndexItem; locale: 'uz' | 'ru' | 'en'; today?: string;
}) {
  const copy = (uz: string, ru: string, en: string) => localized(locale, uz, ru, en);
  const noData = copy("Ma’lumot yo‘q", 'Нет данных', 'No data');
  const money = (lines: ReturnType<typeof formatTuitionLines>) =>
    lines.map((line) => [line.value, line.academicYear].filter(Boolean).join(' · ')).join(' / ');
  const requirements = [
    ['IELTS', u.minIELTS], ['TOEFL', u.minTOEFL], ['SAT', u.minSAT], ['DTM', u.minDTM], ['GPA', u.minGPA],
  ].map(([test, score]) => `${test} ${score ?? '—'}`).join(' · ');
  const deadline = u.nextDeadlineAt ? [
    formatDateShort(u.nextDeadlineAt, locale),
    today ? copy(`${daysUntil(u.nextDeadlineAt, Date.parse(today))} kun`, `${daysUntil(u.nextDeadlineAt, Date.parse(today))} дн.`, `${daysUntil(u.nextDeadlineAt, Date.parse(today))} days left`) : null,
  ].filter(Boolean).join(' · ') : null;
  const facts = [
    [copy('Reyting', 'Рейтинг', 'Ranking'), u.rankPosition == null ? null : `${u.rankingName ?? ''} ${u.rankingYear ?? ''} #${u.rankPosition}`.trim(), 'ranking'],
    [copy('Kontrakt', 'Обучение', 'Tuition'), money(formatTuitionLines(u)), 'tuition'],
    [copy('Ariza to‘lovi', 'Сбор за заявку', 'Application fee'), money(formatAppFeeLines(u)), 'applicationFee'],
    [copy('Minimal ballar', 'Минимальные баллы', 'Minimum scores'), requirements, 'requirements'],
    [copy('Qabul foizi', 'Доля принятых', 'Acceptance rate'), u.acceptanceRate ? `${u.acceptanceRate.percent}% · ${u.acceptanceRate.academicYear}` : copy('Qabul foizi e’lon qilinmagan', 'Доля принятых не опубликована', 'Acceptance rate unpublished'), 'acceptanceRate'],
    [copy('Muddat', 'Срок', 'Deadline'), deadline, 'deadlines'],
    [copy('Talabalar soni', 'Число студентов', 'Student count'), u.studentsCount?.toLocaleString(locale), 'studentsCount'],
    [copy('Joylashuv', 'Местоположение', 'Location'), [u.city, u.country].filter(Boolean).join(', '), 'location'],
  ];
  return (
    <dl className="grid grid-cols-2 gap-3">
      {facts.map(([label, value, key]) => (
        <div key={key} className="min-w-0">
          <dt className="bento-label">{label}</dt>
          <dd className="mt-1 break-words text-xs font-semibold">{value || noData}</dd>
          <dd><FactCitation locale={locale} evidence={key === 'acceptanceRate' ? u.acceptanceRate :
            key === 'ranking' && !u.facts.ranking ? { status: 'UNVERIFIED', sourceUrl: u.rankingSourceUrl, retrievedAt: null } :
            key ? u.facts[key] : null} /></dd>
        </div>
      ))}
    </dl>
  );
}
