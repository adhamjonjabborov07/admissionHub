import Link from 'next/link';
import { getLocale } from 'next-intl/server';
import { localized } from '@/lib/localized';
import { AssistantLauncher } from '@/components/motion/AssistantLauncher';

export default async function AdmissionsAssistant() {
  const locale = await getLocale();
  const copy = (uz: string, ru: string, en: string) => localized(locale, uz, ru, en);
  const topics = [
    ['/universities', copy('Universitetga qanday hujjatlar kerak?', 'Какие документы нужны университету?', 'Which documents do I need?'), copy('Universitet sahifasining Qabul bo‘limida hujjatlar ro‘yxati va manbasini tekshiring.', 'Откройте раздел поступления в карточке университета и проверьте список и источник.', 'Open a university’s admissions tab to check the document list and its source.')],
    ['/calculator', copy('Ballarim yetarlimi?', 'Хватает ли моих баллов?', 'Do my scores meet the minimums?'), copy('Kalkulyator ballaringizni e’lon qilingan minimal talablar bilan solishtiradi.', 'Калькулятор сравнит ваши баллы с опубликованными минимумами.', 'The calculator compares your scores with published requirements.')],
    ['/scholarships', copy('Grantni qayerdan topaman?', 'Где найти стипендию?', 'Where can I find scholarships?'), copy('Grantlar katalogida qamrov, mezonlar va rasmiy ariza havolasini ko‘ring.', 'В каталоге есть покрытие, условия и официальные ссылки.', 'The scholarship catalog lists coverage, criteria, and official links.')],
    ['/deadlines', copy('Qachongacha ariza berishim kerak?', 'Когда подавать заявку?', 'When should I apply?'), copy('E’lon qilingan bakalavriat muddatlarini kalendardan ko‘ring.', 'Проверьте опубликованные сроки в календаре.', 'Check the calendar for published undergraduate deadlines.')],
  ] as const;
  return <div className="container mx-auto max-w-3xl space-y-4 px-4 py-10 pb-24">
    <h1 className="text-4xl font-extrabold">{copy('Qabul yordamchisi', 'Помощник по поступлению', 'Admissions assistant')}</h1>
    <AssistantLauncher topics={[...topics]} label={copy('Qabul haqida savol bering', 'Задать вопрос о поступлении', 'Ask an admissions question')} />
    {topics.map(([href, question, answer]) => <details key={href} className="bento-tile">
      <summary className="cursor-pointer font-semibold">{question}</summary>
      <p className="mt-3 text-sm text-muted-foreground">{answer}</p>
      <Link href={href} className="mt-2 inline-block text-sm font-semibold underline">{copy('Ochish', 'Открыть', 'Open tool')}</Link>
    </details>)}
  </div>;
}
