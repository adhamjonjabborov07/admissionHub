import Link from 'next/link';
import { getLocale } from 'next-intl/server';
import { getCatalogDeadlines } from '@/lib/catalog-query';
import { localized } from '@/lib/localized';
import { MotionLine } from '@/components/motion/MotionPrimitives';
import { daysUntil } from '@/lib/personalization';
import { getLocalizedField } from '@/lib/utils';
import { FactCitation } from '@/components/catalog/FactCitation';

export const metadata = { title: 'Qabul muddatlari · Deadlines' };

export default async function DeadlinesPage({ searchParams }: { searchParams: { month?: string } }) {
  const requested = typeof searchParams.month === 'string' && /^20\d\d-(0[1-9]|1[0-2])$/.test(searchParams.month) ? searchParams.month : null;
  const now = new Date();
  const month = requested ?? now.toISOString().slice(0, 7);
  const start = new Date(`${month}-01T00:00:00.000Z`);
  const shift = (offset: number) => new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + offset, 1)).toISOString();
  const [entries, locale] = await Promise.all([getCatalogDeadlines(start.toISOString(), shift(1)), getLocale()]);
  const copy = (uz: string, ru: string, en: string) => localized(locale, uz, ru, en);
  const grouped = new Map<string, typeof entries>();
  for (const entry of entries) {
    const day = entry.date.slice(0, 10);
    grouped.set(day, [...(grouped.get(day) ?? []), entry]);
  }
  const format = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const dayLabel = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const leadingDays = (start.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.parse(shift(1)) - 86_400_000).getUTCDate();
  const cells = Math.ceil((leadingDays + daysInMonth) / 7) * 7;
  return (
    <div className="container mx-auto max-w-5xl space-y-6 px-4 py-10">
      <h1 className="text-4xl font-extrabold">{copy('Qabul muddatlari', 'Календарь поступления', 'Admissions calendar')}</h1>
      <nav aria-label={copy('Oylar', 'Месяцы', 'Calendar months')} className="bento-tile flex items-center justify-between gap-2">
        <Link className="rounded-xl border px-3 py-2" href={`?month=${shift(-1).slice(0, 7)}`} aria-label={copy('Oldingi oy', 'Предыдущий месяц', 'Previous month')}>←</Link>
        <h2 className="text-center text-lg font-semibold">{format.format(start)}</h2>
        <Link className="rounded-xl border px-3 py-2" href={`?month=${shift(1).slice(0, 7)}`} aria-label={copy('Keyingi oy', 'Следующий месяц', 'Next month')}>→</Link>
      </nav>
      <div className="bento-tile p-3 sm:p-5">
        <table className="w-full table-fixed text-center">
          <caption className="sr-only">{format.format(start)}</caption>
          <thead><tr>{Array.from({ length: 7 }, (_, offset) => (
            <th key={offset} scope="col" className="pb-2 text-xs font-semibold text-muted-foreground">
              {weekday.format(new Date(Date.UTC(2026, 0, 5 + offset)))}
            </th>
          ))}</tr></thead>
          <tbody>
            {Array.from({ length: cells / 7 }, (_, row) => (
              <tr key={row}>
                {Array.from({ length: 7 }, (_, column) => {
                  const day = row * 7 + column - leadingDays + 1;
                  if (day < 1 || day > daysInMonth) return <td key={column} />;
                  const date = `${month}-${String(day).padStart(2, '0')}`;
                  const count = grouped.get(date)?.length ?? 0;
                  return <td key={column} className="p-0.5">
                    {count ? <a className="flex min-h-11 flex-col items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground" href={`#date-${date}`} aria-label={`${dayLabel.format(new Date(date))}, ${count} ${copy('muddat', 'сроков', 'deadlines')}`}>
                      {day}<span className="text-[10px] font-medium">{count}</span>
                    </a> : <span className="grid min-h-11 place-items-center rounded-xl bg-muted text-sm">{day}</span>}
                  </td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!grouped.size && <p className="bento-tile">{copy('Bu oy uchun muddatlar topilmadi.', 'На этот месяц сроков нет.', 'No published deadlines for this month.')}</p>}
      {grouped.size > 0 && <MotionLine />}
      {Array.from(grouped).map(([date, events]) => (
        <section key={date} id={`date-${date}`} className="bento-tile grid scroll-mt-20 gap-4 sm:grid-cols-[9rem_1fr]">
          <h3 className="font-bold"><time dateTime={date}>{dayLabel.format(new Date(date))}</time></h3>
          <ul className="space-y-4">
            {events.map((item) => <li key={item.kind + item.id}>
              <Link className="font-semibold underline" href={`/universities/${item.university.slug}`}>{getLocalizedField(item.university, locale)}</Link>
              <p className="text-sm">{item.name}{item.academicYear && ` · ${item.academicYear}`} · {item.date >= now.toISOString()
                ? copy(`${daysUntil(item.date, now.getTime())} kun qoldi`, `Осталось дней: ${daysUntil(item.date, now.getTime())}`, `${daysUntil(item.date, now.getTime())} days left`)
                : copy('Yopilgan', 'Закрыто', 'Closed')}</p>
              <FactCitation evidence={{ status: item.official ? 'VERIFIED' : 'UNVERIFIED', sourceUrl: item.sourceUrl, retrievedAt: item.lastVerifiedAt }} locale={locale} />
            </li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}
