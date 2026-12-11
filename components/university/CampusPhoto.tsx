import type { CampusThumbnail } from '@/lib/types';
import { CampusImage, PhotoCredit } from './CampusImage';

export function CampusPhoto({ photo, name, photoLabel, priority = false, href }: {
  photo: CampusThumbnail | null;
  name: string;
  photoLabel: string;
  priority?: boolean;
  href?: string;
}) {
  const visual = photo ? (
    <div data-motion="clip" data-shared-photo={priority ? 'active' : ''} className="aspect-[2/1] overflow-hidden rounded-2xl bg-muted">
      <CampusImage asset={photo} path={photo.path} alt={photoLabel} priority={priority} thumbnail={!priority}
        sizes={priority ? '(min-width: 1024px) 440px, 92vw' : '(min-width: 1024px) 350px, (min-width: 640px) 45vw, 85vw'}
        className="block h-full w-full object-cover" />
    </div>
  ) : (
    <div aria-hidden="true" className="grid aspect-[2/1] place-items-center rounded-2xl bg-muted font-display text-5xl font-extrabold tracking-tighter">
      {name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('')}
    </div>
  );
  return <figure className={priority ? 'motion-fade' : undefined}>
    {href ? <a data-shared-link href={href} aria-label={name} className="block rounded-2xl">{visual}</a> : visual}
    {photo && <figcaption className="mt-1.5 leading-tight">
      <PhotoCredit title={photo.title} author={photo.credit} license={photo.licenseName} licenseUrl={photo.licenseUrl} sourceUrl={photo.sourceUrl} />
    </figcaption>}
  </figure>;
}
