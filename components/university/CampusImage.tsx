import Image from 'next/image';
import { campusAssetUrl, campusPictureSources } from '@/lib/campus-media-paths';

export interface CampusImageData {
  assetKey?: string | null;
  width?: number | null;
  height?: number | null;
  blurDataURL?: string | null;
}

export function CampusImage({ asset, path, alt, sizes, priority = false, thumbnail = false, className }: {
  asset: CampusImageData;
  path: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  thumbnail?: boolean;
  className: string;
}) {
  if (!asset.assetKey) return <Image src={path} alt={alt} width={asset.width ?? 960} height={asset.height ?? 540}
    sizes={sizes} priority={priority} unoptimized className={className} />;
  const key = asset.assetKey;
  const sources = campusPictureSources(key);
  return (
    <picture>
      {priority && !thumbnail && <>
        <source media="(max-width: 639px)" type="image/avif" srcSet={campusAssetUrl(key, '480.avif')} />
        <source media="(max-width: 639px)" type="image/webp" srcSet={campusAssetUrl(key, '480.webp')} />
      </>}
      <source type="image/avif" srcSet={thumbnail ? campusAssetUrl(key, '480.avif') : sources.avif} sizes={sizes} />
      <source type="image/webp" srcSet={thumbnail ? campusAssetUrl(key, '480.webp') : sources.webp} sizes={sizes} />
      <Image src={campusAssetUrl(key, thumbnail ? '480.webp' : '960.webp')} alt={alt}
        width={asset.width ?? 960} height={asset.height ?? 540} sizes={sizes}
        loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} unoptimized
        placeholder={asset.blurDataURL ? 'blur' : 'empty'} blurDataURL={asset.blurDataURL ?? undefined}
        className={className} />
    </picture>
  );
}

export function PhotoCredit({ title, author, license, licenseUrl, sourceUrl }: {
  title?: string | null; author: string; license: string; licenseUrl: string; sourceUrl: string;
}) {
  let label = title || 'Photo source';
  if (!title && sourceUrl.includes('/wiki/File:')) {
    try { label = decodeURIComponent(new URL(sourceUrl).pathname.split('/wiki/File:')[1]).replace(/_/g, ' '); } catch {}
  }
  return <span className="break-words text-[11px] text-muted-foreground">
    <a href={sourceUrl} className="underline underline-offset-2">{label}</a>
    {' · '}{author}{' · '}<a href={licenseUrl} className="underline underline-offset-2">{license}</a>
  </span>;
}
