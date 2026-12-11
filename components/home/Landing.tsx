import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { ArrowUpRight, GraduationCap, Scale, Send, CalendarDays, BookOpen, Calculator, Award, Search } from 'lucide-react';
import { getCompactUniversityIndex } from '@/lib/universities-query';
import { localized } from '@/lib/localized';
import { getLocalizedField } from '@/lib/utils';
import { HomeSearchBox } from '@/components/home/HomeSearchBox';
import { Onboarding } from '@/components/home/Onboarding';
import { QuickCalculatorWidget } from '@/components/calculator/QuickCalculatorWidget';
import { CampusPhoto } from '@/components/university/CampusPhoto';
import { CountUp, MotionWords } from '@/components/motion/MotionPrimitives';

export async function Landing() {
  const [t, nav, locale, items] = await Promise.all([getTranslations('home'), getTranslations('nav'), getLocale(), getCompactUniversityIndex()]);
  const copy = (uz: string, ru: string, en: string) => localized(locale, uz, ru, en);
  const countries = Array.from(new Set(items.map((item) => item.country))).sort();
  const majors = Array.from(new Set(items.flatMap((item) => item.majorCategories))).sort();
  const officialFacts = items.reduce((count, item) => count + Object.values(item.facts).filter((fact) =>
    fact.status === 'VERIFIED' && fact.sourceUrl && fact.retrievedAt).length, 0);
  const lastUpdated = items.reduce((latest, item) => item.lastVerifiedAt > latest ? item.lastVerifiedAt : latest, '');
  const steps = [
    { icon: GraduationCap, title: copy('Profil', 'Профиль', 'Profile'), description: copy('Ballar va rejalaringizni kiriting.', 'Добавьте баллы и планы.', 'Add your scores and study preferences.') },
    { icon: Scale, title: copy('Solishtirish', 'Сравнение', 'Compare'), description: copy('Talablar va xarajatlarni solishtiring.', 'Сравните требования и расходы.', 'Compare requirements and costs side by side.') },
    { icon: Send, title: copy('Ariza', 'Заявка', 'Apply'), description: copy('Muddatlarni kuzating va hujjatlarni tayyorlang.', 'Следите за сроками и готовьте документы.', 'Track deadlines and prepare your documents.') },
  ];
  const features = [
    [Calculator, '/calculator', copy('Kalkulyator', 'Калькулятор', 'Calculator'), 'IELTS · SAT · GPA'],
    [Scale, '/compare', copy('Solishtirish', 'Сравнение', 'Compare'), copy('4 tagacha universitet', 'До 4 университетов', 'Up to 4 universities')],
    [Award, '/scholarships', copy('Grantlar', 'Стипендии', 'Scholarships'), copy('Qamrov va talablar', 'Покрытие и условия', 'Coverage and eligibility')],
    [CalendarDays, '/deadlines', copy('Muddatlar', 'Сроки', 'Deadlines'), copy('Qabul kalendari', 'Календарь поступления', 'Admissions calendar')],
    [BookOpen, '/essays/submit', copy('Essaylar', 'Эссе', 'Essays'), copy('Essay yuborish', 'Отправить эссе', 'Submit an essay')],
    [Search, '/assistant', copy('Qabul yordamchisi', 'Помощник по поступлению', 'Admissions assistant'), copy('Hujjatlar va ariza bo‘yicha yo‘riqnoma', 'Подача заявки и документы', 'Application and document guidance')],
    [GraduationCap, '/majors', copy('Yo‘nalishlar', 'Направления', 'Majors'), copy('Bakalavriat dasturlari', 'Программы бакалавриата', 'Bachelor’s programs')],
  ] as const;
  const heading = 'font-display text-2xl font-extrabold tracking-tight sm:text-4xl';
  const primary = 'inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition-transform active:scale-95';
  return (
    <div className="unipath-landing container mx-auto max-w-7xl px-4 pb-20">
      <section className="motion-hero grid gap-6 border-b py-8 sm:py-14 lg:grid-cols-[1.2fr_1fr]">
        <div className="min-w-0 space-y-5">
          <h1 className="max-w-[14ch] font-display text-[clamp(2.65rem,6.8vw,6.2rem)] font-extrabold leading-[.99] tracking-[-.07em]"><MotionWords text={t('heroTitle')} /></h1>
          <p className="max-w-xl text-base text-muted-foreground sm:text-lg">{t('heroSubtitle')}</p>
          <div className="flex flex-wrap gap-2">
            <a href="#start" className={primary} data-start-quiz>{copy('Boshlash', 'Начать', 'Start')}</a>
            <Link className="inline-flex min-h-11 items-center rounded-xl border bg-card px-5 text-sm font-semibold" href="/universities">{t('ctaExplore')}</Link>
          </div>
          <HomeSearchBox />
          <Link href="/summer-programs" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border bg-card px-3 text-sm font-semibold">
            {nav('summerPrograms')}
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <Onboarding majors={majors} countries={countries} />
        </div>
        <div id="quick-fit" className="min-w-0">
          <QuickCalculatorWidget universities={items.slice(0, 8)} totalCount={items.length} compact />
        </div>
      </section>
      <section className="grid grid-cols-2 gap-3 border-b py-7 sm:grid-cols-4" aria-label={copy('Katalog statistikasi', 'Статистика каталога', 'Catalog statistics')}>
        {([[items.length, t('statsUniversities')], [countries.length, t('statsCountries')], [officialFacts, copy('Manbali faktlar', 'Факты с подтверждением', 'Officially sourced facts')]] as const).map(([count, label]) => (
          <div key={label} className="bento-tile"><div className="font-mono text-3xl font-bold"><CountUp value={count} /></div><div className="mt-1 text-sm text-muted-foreground">{label}</div></div>
        ))}
        <div className="bento-tile bg-foreground text-sm font-semibold text-background">
          {copy('Har bir tasdiqlangan raqamda manba havolasi bor.', 'У каждой подтверждённой цифры есть источник.', 'Every verified number links to a source.')}
          {lastUpdated && <p className="mt-2 text-xs font-normal">{copy('Yangilangan', 'Обновлено', 'Last updated')} <time dateTime={lastUpdated}>{lastUpdated.slice(0, 10)}</time></p>}
        </div>
      </section>
      <section className="space-y-5 border-b py-8 sm:py-12">
        <h2 className={heading}>{copy('Qanday ishlaydi', 'Как это работает', 'How it works')}</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, description }) => <div key={title} data-reveal className="bento-tile bento-tile-hover">
            <Icon aria-hidden="true" className="mb-4 size-10 rounded-xl bg-primary p-2 text-primary-foreground" />
            <h3 className="text-lg font-bold">{title}</h3><p className="mt-1 text-sm text-muted-foreground">{description}</p>
          </div>)}
        </div>
      </section>
      <section className="space-y-5 border-b py-8 sm:py-12">
        <h2 className={heading}>{copy('Ariza uchun vositalar', 'Инструменты для поступления', 'Application tools')}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(([Icon, href, title, preview], index) => <Link key={href} href={href} data-reveal className={`bento-tile bento-tile-hover flex min-h-32 flex-col justify-between ${index === 0 ? 'lg:col-span-2' : ''}`}>
            <div className="flex items-center justify-between"><Icon aria-hidden="true" className="size-5" /><ArrowUpRight aria-hidden="true" className="size-4" /></div>
            <div><h3 className="mt-3 font-bold">{title}</h3><p className="text-sm text-muted-foreground">{preview}</p></div>
          </Link>)}
        </div>
      </section>
      <section data-featured className="space-y-5 border-b py-8 sm:py-12">
        <h2 className={heading} id="featured-title">{t('featuredTitle')}</h2>
        <div className="featured-controls items-center justify-end gap-2">
          <button type="button" className="min-h-11 min-w-11 rounded-xl border bg-card" data-carousel-step={-1} aria-label={copy('Oldingi universitet', 'Предыдущий университет', 'Previous university')}>←</button>
          <span data-carousel-status aria-live="polite" className="min-w-12 text-center font-mono text-xs tabular-nums" />
          <button type="button" className="min-h-11 min-w-11 rounded-xl border bg-card" data-carousel-step={1} aria-label={copy('Keyingi universitet', 'Следующий университет', 'Next university')}>→</button>
        </div>
        <div tabIndex={0} role="region" aria-labelledby="featured-title" className="featured-window">
        <div className="featured-track flex snap-x snap-mandatory gap-3 overflow-x-auto rounded-xl pb-3">
          {items.slice(0, 8).map((item) => {
            const name = getLocalizedField(item, locale);
            return <article key={item.id} data-featured-card className="bento-tile min-w-0 w-[84%] shrink-0 snap-start sm:w-[44%] lg:w-[31%]">
              <div className="featured-flip-sheet min-h-48">
                <div data-featured-front>
                  <CampusPhoto photo={item.thumbnail} name={name} photoLabel={copy(`${name} kampusi`, `Кампус ${name}`, `${name} campus`)} href={`/universities/${item.slug}`} />
                  <h3 className="mt-3 font-bold"><a data-shared-link href={`/universities/${item.slug}`} className="underline underline-offset-4">{name}</a></h3>
                  <p className="mt-1 text-sm text-muted-foreground">{item.city}, {item.country}</p>
                </div>
                <div data-featured-back id={`featured-requirements-${item.slug}`} className="space-y-3 rounded-xl bg-background p-3">
                  <p className="font-semibold">{name}</p>
                  <dl className="grid grid-cols-2 gap-2 text-sm">
                    {([['IELTS', item.minIELTS], ['TOEFL', item.minTOEFL], ['SAT', item.minSAT], ['GPA', item.minGPA]] as const).map(([test, score]) =>
                      <div key={test}><dt className="text-muted-foreground">{test}</dt><dd className="font-mono">{score ?? '—'}</dd></div>)}
                  </dl>
                  <a data-shared-link href={`/universities/${item.slug}`} className="text-sm underline">{copy('Qabul shartlari', 'Условия поступления', 'Admissions requirements')}</a>
                </div>
              </div>
              <button type="button" data-featured-flip aria-pressed="false" aria-controls={`featured-requirements-${item.slug}`} className="mt-3 min-h-11 rounded-xl border px-3 text-xs font-semibold">
                {copy('Ko‘rinishni almashtirish', 'Сменить вид карточки', 'Flip card')}
              </button>
            </article>;
          })}
        </div>
        </div>
      </section>
      <section className="grid items-start gap-5 border-b py-8 md:grid-cols-2 sm:py-12 [content-visibility:auto] [contain-intrinsic-size:auto_450px]">
        <div><h2 className={heading}>{copy('Moslikni sinab ko‘ring', 'Попробуйте подбор', 'See your list re-rank')}</h2><p className="mt-2 text-sm text-muted-foreground">{copy('Yo‘nalish yoki byudjetni o‘zgartirib, mos variantlarni ko‘ring.', 'Измените направление или бюджет, чтобы увидеть подходящие варианты.', 'Change the major or budget to see matching options move up the list.')}</p></div>
        <QuickCalculatorWidget universities={items.slice(0, 8)} totalCount={items.length} compact />
      </section>
      <section className="space-y-4 border-b py-8 sm:py-12">
        <h2 className={heading}>{copy('Ma’lumotlarni qanday tekshiramiz', 'Как мы проверяем данные', 'How we verify the data')}</h2>
        <p className="max-w-3xl text-muted-foreground">{copy('Qabul ma’lumotlari universitetlarning rasmiy sahifalaridan olinadi. Rasmiy belgisi manba va tekshiruv sanasi borligini bildiradi. Tasdiqlanmagan ma’lumotni universitet bilan aniqlashtiring.', 'Данные о приёме берутся с официальных сайтов университетов. У подтверждённых сведений есть источник и дата проверки. Неподтверждённые сведения уточняйте в университете.', 'Admission facts come from official university pages. Official facts include a source and a verification date. Confirm unverified details with the university.')}</p>
        <Link href="/methodology" className="font-semibold underline">{copy('Metodologiya', 'Методология', 'Read the methodology')}</Link>
      </section>
      <section className="space-y-3 border-b py-8 sm:py-12">
        <h2 className={heading}>{t('faqTitle')}</h2>
        {([1, 2, 3] as const).map((id) => <details key={id} className="bento-tile">
          <summary className="cursor-pointer font-semibold">{t(`faq${id}Q`)}</summary>
          <p className="unipath-enter mt-3 text-sm text-muted-foreground">{t(`faq${id}A`)}</p>
        </details>)}
      </section>
      <section className="flex flex-wrap items-center justify-between gap-4 py-8">
        <h2 className={heading}>{copy('Universitetlar ro‘yxatini tuzing', 'Составьте список университетов', 'Build your university shortlist')}</h2>
        <a href="#start" className={primary} data-start-quiz>{copy('Boshlash', 'Начать', 'Start')}</a>
      </section>
    </div>
  );
}
