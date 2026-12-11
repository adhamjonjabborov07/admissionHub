'use client';

import * as React from 'react';
import { CampusImage, PhotoCredit } from '../CampusImage';
import Link from 'next/link';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Flag,
  Play,
  X,
} from 'lucide-react';
import type { UniversityMediaSummary } from '@/lib/types';
import { UniversityAvatar } from '@/components/university/UniversityAvatar';

export function GalleryTab({
  slug,
  name,
  media,
  locale,
  website,
}: {
  slug: string;
  name: string;
  media: UniversityMediaSummary[];
  locale: 'uz' | 'ru' | 'en';
  website?: string;
}) {
  const photos = React.useMemo(
    () =>
      media.filter(
        (m) =>
          m.kind === 'PHOTO' &&
          m.approved &&
          Boolean(m.licenseName && m.licenseUrl && (m.cardPath || m.storagePath))
      ),
    [media]
  );
  const videos = React.useMemo(
    () =>
      media.filter(
        (m) =>
          m.kind === 'OFFICIAL_VIDEO_EMBED' &&
          m.approved &&
          Boolean(m.embedUrl && m.licenseName && m.licenseUrl)
      ),
    [media]
  );

  const [lightboxIdx, setLightboxIdx] = React.useState<number | null>(null);
  const [loadedVideoIds, setLoadedVideoIds] = React.useState<Set<string>>(new Set());

  React.useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % photos.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, photos.length]);

  const getAlt = (m: UniversityMediaSummary) =>
    locale === 'ru' ? m.altTextRu : locale === 'en' ? m.altTextEn : m.altTextUz;

  return (
    <div className="space-y-4">
      <div className="bento-tile space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-primary" strokeWidth={1.5} />
            <span className="bento-label">
              Litsenziyalangan fotogalereya ({photos.length})
            </span>
          </div>
          <Link
            href={`/report-copyright?uni=${slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <Flag className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
            Mualliflik huquqi haqida xabar berish
          </Link>
        </div>

        {photos.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-background px-4 py-10 text-center">
            <UniversityAvatar slug={slug} name={name} size="lg" />
            <p className="text-sm font-medium text-muted-foreground">
              Hozircha tasdiqlangan litsenziyali fotosurat qo&apos;shilmagan.
            </p>
            {website && <a className="text-sm underline" href={website}>Rasmiy kampus sahifasi</a>}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {photos.map((m, idx) => {
              const src = m.cardPath || m.storagePath || '';
              return (
                <figure
                  key={m.id}
                  className="overflow-hidden rounded-2xl border border-border bg-background"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    aria-label={`${getAlt(m)} kattalashtirish`}
                    data-motion="clip"
                    className="group relative block aspect-[16/10] w-full overflow-hidden bg-muted focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <CampusImage
                      path={src}
                      asset={m}
                      alt={getAlt(m)}
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  </button>
                  <figcaption className="space-y-1 p-3 text-xs">
                    {m.caption ? (
                      <p className="font-medium text-foreground">{m.caption}</p>
                    ) : null}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                      <PhotoCredit title={m.title ?? m.caption} author={m.authorCredit} license={m.licenseName} licenseUrl={m.licenseUrl} sourceUrl={m.sourceUrl} />
                      <div className="flex items-center gap-2 font-mono">
                        <a
                          href={m.licenseUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-primary underline-offset-2 hover:text-foreground"
                        >
                          {m.licenseName}
                        </a>
                        <a
                          href={m.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 underline decoration-primary underline-offset-2 hover:text-foreground"
                        >
                          Manba <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        )}
      </div>

      {videos.length > 0 ? (
        <div className="bento-tile space-y-3">
          <span className="bento-label">Rasmiy videolar (bosilganda yuklanadi)</span>
          <div className="grid gap-4 md:grid-cols-2">
            {videos.map((v) => {
              const active = loadedVideoIds.has(v.id);
              return (
                <div key={v.id} className="overflow-hidden rounded-2xl border border-border bg-background">
                  <div className="relative aspect-video w-full bg-muted">
                    {active && v.embedUrl ? (
                      <iframe
                        src={v.embedUrl}
                        title={getAlt(v)}
                        loading="lazy"
                        allow="encrypted-media; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setLoadedVideoIds((prev) => new Set(prev).add(v.id))}
                        className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center hover:bg-muted/80"
                      >
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Play className="h-5 w-5" strokeWidth={1.5} />
                        </span>
                        <span className="text-xs font-semibold text-foreground">{getAlt(v)}</span>
                        <span className="text-[11px] text-muted-foreground">
                          Yuklash va ko&apos;rish uchun bosing
                        </span>
                      </button>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 p-3 text-[11px] text-muted-foreground">
                    <span>{v.authorCredit}</span>
                    <a href={v.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">
                      {v.licenseName}
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {lightboxIdx !== null && photos[lightboxIdx] ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={getAlt(photos[lightboxIdx])}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        >
          <div className="relative flex w-full max-w-4xl flex-col gap-3 rounded-3xl border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-muted-foreground">
                {lightboxIdx + 1} / {photos.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close gallery"
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-background hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div key={photos[lightboxIdx].id} data-motion="clip" className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-black">
              <CampusImage
                asset={photos[lightboxIdx]}
                path={photos[lightboxIdx].storagePath || photos[lightboxIdx].cardPath || ''}
                alt={getAlt(photos[lightboxIdx])}
                sizes="(min-width: 900px) 860px, 92vw"
                className="absolute inset-0 h-full w-full object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                <PhotoCredit title={photos[lightboxIdx].title ?? photos[lightboxIdx].caption}
                  author={photos[lightboxIdx].authorCredit} license={photos[lightboxIdx].licenseName}
                  licenseUrl={photos[lightboxIdx].licenseUrl} sourceUrl={photos[lightboxIdx].sourceUrl} />
              </span>
              {photos.length > 1 ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((lightboxIdx - 1 + photos.length) % photos.length)
                    }
                    aria-label="Previous photo"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background hover:bg-muted"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % photos.length)}
                    aria-label="Next photo"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background hover:bg-muted"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
