'use client';

import type { UniversityCampusLifeSummary, UniversityMediaSummary } from '@/lib/types';
import { CampusImage, PhotoCredit } from '../CampusImage';
import { ExternalLink, Home, Shield, Trophy, Users, Utensils, CloudSun, Wallet } from 'lucide-react';

export function CampusLifeTab({
  campusLife,
  fallbackSourceUrl,
  photos = [],
  locale = 'uz',
}: {
  campusLife?: UniversityCampusLifeSummary | null;
  fallbackSourceUrl: string;
  photos?: UniversityMediaSummary[];
  locale?: 'uz' | 'ru' | 'en';
}) {
  const empty = "Ma'lumot yo'q";

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {photos.filter((photo) => photo.kind === 'PHOTO' && photo.storagePath).slice(0, 3).map((photo) => (
        <figure key={photo.id} className="bento-tile">
          <div data-motion="clip" className="relative aspect-[16/10] overflow-hidden rounded-xl bg-muted">
            <CampusImage asset={photo} path={photo.cardPath ?? photo.storagePath!}
              alt={locale === 'ru' ? photo.altTextRu : locale === 'en' ? photo.altTextEn : photo.altTextUz}
              sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 88vw"
              className="absolute inset-0 h-full w-full object-cover" />
          </div>
          <figcaption className="mt-2"><PhotoCredit title={photo.title ?? photo.caption} author={photo.authorCredit}
            license={photo.licenseName} licenseUrl={photo.licenseUrl} sourceUrl={photo.sourceUrl} /></figcaption>
        </figure>
      ))}
      <section className="bento-tile flex flex-col justify-between gap-2">
        <span className="bento-label flex items-center gap-1.5">
          <Home className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
          Yotoqxona (Xalqaro 1-kurs)
        </span>
        <div className="font-display text-lg font-bold text-foreground">
          {campusLife?.housingAvailable === true
            ? 'Mavjud'
            : campusLife?.housingAvailable === false
              ? 'Cheklangan / Mavjud emas'
              : empty}
        </div>
        <p className="text-xs text-muted-foreground">
          {campusLife?.housingCostNote
            ? `${campusLife.housingCostNote}${campusLife.housingAcademicYear ? ` (${campusLife.housingAcademicYear})` : ''}`
            : empty}
        </p>
        {campusLife?.housingUrl ? (
          <a
            href={campusLife.housingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-foreground underline decoration-primary underline-offset-4"
          >
            Yotoqxona sahifasi <ExternalLink className="h-3 w-3 text-primary" />
          </a>
        ) : null}
      </section>

      <section className="bento-tile flex flex-col justify-between gap-2">
        <span className="bento-label flex items-center gap-1.5">
          <Wallet className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
          Oylik yashash xarajati (Rasmiy)
        </span>
        <div className="font-mono text-lg font-bold text-foreground">
          {campusLife?.monthlyLivingCostNote ?? empty}
        </div>
        <div className="font-mono text-[11px] text-muted-foreground">
          {campusLife?.monthlyLivingAcademicYear ?? "O'quv yili ko'rsatilmagan"}
        </div>
      </section>

      <section className="bento-tile flex flex-col justify-between gap-2">
        <span className="bento-label flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
          Talabalar klublari
        </span>
        <div className="font-mono text-2xl font-bold text-foreground">
          {campusLife?.clubsCount != null ? `${campusLife.clubsCount}+` : empty}
        </div>
        <p className="text-xs text-muted-foreground">
          Faqat universitet rasmiy e&apos;lon qilgan ko&apos;rsatkichlar
        </p>
      </section>

      <section className="bento-tile space-y-2">
        <span className="bento-label flex items-center gap-1.5">
          <Utensils className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
          Ovqatlanish (Dining)
        </span>
        <p className="text-xs leading-relaxed text-foreground">
          {campusLife?.diningNote ?? empty}
        </p>
      </section>

      <section className="bento-tile space-y-2">
        <span className="bento-label flex items-center gap-1.5">
          <Trophy className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
          Sport va infratuzilma
        </span>
        <p className="text-xs leading-relaxed text-foreground">
          {campusLife?.sportsFacilities ?? empty}
        </p>
      </section>

      <section className="bento-tile space-y-2">
        <span className="bento-label flex items-center gap-1.5">
          <CloudSun className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
          Shahar iqlimi
        </span>
        <p className="text-xs leading-relaxed text-foreground">
          {campusLife?.cityClimateSummary ?? empty}
        </p>
      </section>

      <section className="bento-tile sm:col-span-2 space-y-2">
        <span className="bento-label flex items-center gap-1.5">
          <Shield className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
          Xavfsizlik va xalqaro talabalar qo&apos;llab-quvvatlovi
        </span>
        <p className="text-xs leading-relaxed text-foreground">
          {campusLife?.safetySupportServices ?? empty}
        </p>
      </section>

      <section className="bento-tile space-y-2">
        <span className="bento-label">O&apos;zbek / Markaziy Osiyo hamjamiyati</span>
        <p className="text-xs leading-relaxed text-foreground">
          {campusLife?.uzbekCommunityNote ?? empty}
        </p>
        {campusLife?.uzbekCommunityUrl ? (
          <a
            href={campusLife.uzbekCommunityUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-foreground underline decoration-primary underline-offset-4"
          >
            Hamjamiyat sahifasi <ExternalLink className="h-3 w-3 text-primary" />
          </a>
        ) : null}
        <div className="border-t border-border pt-2 font-mono text-[11px] text-muted-foreground">
          <a
            href={campusLife?.sourceUrl ?? fallbackSourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-primary underline-offset-2"
          >
            Manba
          </a>
        </div>
      </section>
    </div>
  );
}
