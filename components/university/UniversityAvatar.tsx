'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

const PALETTE_SWATCHES = [
  'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950',
  'bg-stone-800 text-stone-50 dark:bg-stone-200 dark:text-stone-900',
  'bg-neutral-900 text-neutral-50 dark:bg-neutral-100 dark:text-neutral-950',
  'bg-slate-900 text-slate-50 dark:bg-slate-100 dark:text-slate-950',
];

function getInitials(name: string): string {
  const cleaned = name
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .trim();
  const words = cleaned
    .split(/\s+/)
    .filter((w) => w.length > 0 && !['of', 'and', 'in', 'at', 'for', 'the', 'university'].includes(w.toLowerCase()));
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  const fallback = cleaned.split(/\s+/).filter(Boolean);
  if (fallback.length >= 2) {
    return `${fallback[0][0]}${fallback[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase() || 'UN';
}

function getSwatchIndex(slug: string): number {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return hash % PALETTE_SWATCHES.length;
}

export function UniversityAvatar({
  slug,
  name,
  logoUrl,
  size = 'md',
  className,
}: {
  slug: string;
  name: string;
  logoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const [imgError, setImgError] = React.useState(false);

  const sizeClasses =
    size === 'lg'
      ? 'h-14 w-14 rounded-2xl text-base'
      : size === 'sm'
      ? 'h-9 w-9 rounded-xl text-xs'
      : 'h-11 w-11 rounded-2xl text-sm';

  if (logoUrl && !imgError) {
    return (
      <div
        className={cn(
          'flex shrink-0 items-center justify-center overflow-hidden border border-border bg-background p-1',
          sizeClasses,
          className
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={name}
          loading="lazy"
          decoding="async"
          onError={() => setImgError(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  const initials = getInitials(name);
  const swatch = PALETTE_SWATCHES[getSwatchIndex(slug)];

  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex shrink-0 select-none items-center justify-center border border-border font-mono font-bold tracking-tight',
        sizeClasses,
        swatch,
        className
      )}
    >
      {initials}
    </div>
  );
}
