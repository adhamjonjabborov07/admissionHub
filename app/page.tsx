import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ArrowUpRight, ShieldCheck, Globe2, GraduationCap } from 'lucide-react';
import { getCompactUniversityIndex } from '@/lib/universities-query';
import { HomeSearchBox } from '@/components/home/HomeSearchBox';
import { QuickCalculatorWidget } from '@/components/calculator/QuickCalculatorWidget';
import { UniversityCard } from '@/components/university/UniversityCard';

export const revalidate = 60;

export default async function HomePage() {
  const [t, tCommon, tNav, universities] = await Promise.all([
    getTranslations('home'),
    getTranslations('common'),
    getTranslations('nav'),
    getCompactUniversityIndex(),
  ]);

  const countriesCount = new Set(universities.map((u) => u.country)).size;
  const verifiedCount = universities.filter((u) => u.dataStatus === 'VERIFIED').length;
  const featured = universities.slice(0, 6);
  const calcSeed = universities.slice(0, 8);

  const faqs = [
    { q: t('faq1Q'), a: t('faq1A') },
    { q: t('faq2Q'), a: t('faq2A') },
    { q: t('faq3Q'), a: t('faq3A') },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: 'UniPath',
    description: t('heroSubtitle'),
    url: process.env.NEXTAUTH_URL || 'http://localhost:3000',
  };

  return (
    <div className="pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Neo-Swiss 12-col Hero: oversized left-aligned headline + live search + mini calculator tile */}
      <section className="border-b border-border py-10 sm:py-16">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-between gap-6 lg:col-span-7">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5">
                  <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                  <span className="bento-label text-foreground">
                    Bakalavriat · {universities.length} OTM · {t('heroBadge')}
                  </span>
                </div>

                <h1 className="font-display text-3xl font-extrabold leading-[1.03] tracking-tighter text-foreground sm:text-5xl lg:text-6xl">
                  {t('heroTitle')}
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                  {t('heroSubtitle')}
                </p>
              </div>

              <div className="space-y-3">
                <HomeSearchBox />
                <Link
                  href="/summer-programs"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-sm font-semibold hover:bg-muted"
                >
                  {tNav('summerPrograms')}
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </Link>
                <p className="font-mono text-xs text-muted-foreground">
                  {tCommon('disclaimer')}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <QuickCalculatorWidget
                universities={calcSeed}
                totalCount={universities.length}
                compact
              />
            </div>
          </div>
        </div>
      </section>

      {/* Bento Stats & Steps Section */}
      <section className="border-b border-border py-12">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bento-tile">
              <div className="flex items-center justify-between">
                <span className="bento-label">{t('statsUniversities')}</span>
                <GraduationCap className="h-4 w-4 text-primary" strokeWidth={1.5} />
              </div>
              <div className="mt-4 font-mono text-4xl font-bold tracking-tight text-foreground">
                {String(universities.length).padStart(2, '0')}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Faqat bakalavriat dasturlari</p>
            </div>

            <div className="bento-tile">
              <div className="flex items-center justify-between">
                <span className="bento-label">{t('statsCountries')}</span>
                <Globe2 className="h-4 w-4 text-primary" strokeWidth={1.5} />
              </div>
              <div className="mt-4 font-mono text-4xl font-bold tracking-tight text-foreground">
                {String(countriesCount).padStart(2, '0')}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">O‘zbekiston va xorijiy OTMlar</p>
            </div>

            <div className="bento-tile">
              <div className="flex items-center justify-between">
                <span className="bento-label">{t('statsVerified')}</span>
                <ShieldCheck className="h-4 w-4 text-emerald-600" strokeWidth={1.5} />
              </div>
              <div className="mt-4 font-mono text-4xl font-bold tracking-tight text-foreground">
                {String(verifiedCount).padStart(2, '0')}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Rasmiy manba havolasi bilan</p>
            </div>

            <Link
              href="/profile"
              className="bento-tile bento-tile-hover flex flex-col justify-between bg-foreground text-background"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-background/70">
                  {t('step1Title')}
                </span>
                <ArrowUpRight className="h-4 w-4 text-primary" strokeWidth={1.5} />
              </div>
              <div className="mt-4 font-display text-xl font-bold leading-snug tracking-tight">
                {t('step1Desc')}
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Universities Bento Grid */}
      <section className="border-b border-border py-12 [content-visibility:auto] [contain-intrinsic-size:1px_720px]">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 gap-4 pb-6 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <span className="bento-label">Katalog</span>
              <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                {t('featuredTitle')}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{t('featuredSubtitle')}</p>
            </div>
            <div className="md:col-span-4 md:text-right">
              <Link
                href="/universities"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-border bg-card px-4 text-sm font-semibold text-foreground hover:bg-muted"
              >
                <span>{t('ctaExplore')}</span>
                <ArrowUpRight className="h-4 w-4 text-primary" strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((uni) => (
              <UniversityCard key={uni.id} university={uni} />
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section in 12-col Neo-Swiss Grid */}
      <section className="py-12 [content-visibility:auto] [contain-intrinsic-size:1px_480px]">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="bento-label">Savol-javob</span>
              <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {t('faqTitle')}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Platformadagi ma&apos;lumotlar manbasi va hisoblash qoidalari haqida qisqa javoblar.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 lg:col-span-8">
              {faqs.map((faq, idx) => (
                <div key={faq.q} className="bento-tile">
                  <div className="bento-label font-mono">0{idx + 1}</div>
                  <h3 className="mt-1 font-display text-base font-bold text-foreground">
                    {faq.q}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
