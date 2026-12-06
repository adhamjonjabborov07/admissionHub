'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { MapPin, Plane, Train, Building2, ExternalLink } from 'lucide-react';
import type { UniversityLocationSummary } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

const UniversityLeafletMap = dynamic(
  () => import('@/components/map/UniversityLeafletMap').then((m) => m.UniversityLeafletMap),
  {
    ssr: false,
    loading: () => <Skeleton className="h-80 w-full rounded-2xl" />,
  }
);

export function LocationTab({
  name,
  city,
  country,
  location,
  fallbackSourceUrl,
}: {
  name: string;
  city: string;
  country: string;
  location?: UniversityLocationSummary | null;
  fallbackSourceUrl: string;
}) {
  const hasCoords = location?.latitude != null && location?.longitude != null;
  const openMapsUrl = hasCoords
    ? `https://www.openstreetmap.org/?mlat=${location!.latitude}&mlon=${location!.longitude}#map=15/${location!.latitude}/${location!.longitude}`
    : `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${name}, ${city}, ${country}`)}`;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="bento-tile space-y-4 lg:col-span-5">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <span className="bento-label flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
            Joylashuv ma&apos;lumotlari
          </span>
          <Link
            href="/map"
            className="text-xs font-semibold text-primary hover:underline"
          >
            Barcha OTM xaritasi →
          </Link>
        </div>

        <dl className="space-y-3 text-xs">
          <div>
            <dt className="bento-label">Manzil</dt>
            <dd className="mt-1 font-medium text-foreground">
              {location?.address ?? `${city}, ${country}`}
            </dd>
          </div>
          <div>
            <dt className="bento-label flex items-center gap-1">
              <Building2 className="h-3 w-3 text-primary" strokeWidth={1.5} />
              Kampus turi
            </dt>
            <dd className="mt-1 font-mono font-semibold text-foreground">
              {location?.campusType ?? "Ma'lumot yo'q"}
            </dd>
          </div>
          <div>
            <dt className="bento-label flex items-center gap-1">
              <Plane className="h-3 w-3 text-primary" strokeWidth={1.5} />
              Yaqin aeroport
            </dt>
            <dd className="mt-1 text-foreground">
              {location?.nearestAirport ?? "Ma'lumot yo'q"}
            </dd>
          </div>
          <div>
            <dt className="bento-label flex items-center gap-1">
              <Train className="h-3 w-3 text-primary" strokeWidth={1.5} />
              Yetib borish / Transport
            </dt>
            <dd className="mt-1 text-foreground">
              {location?.gettingThereNotes ?? "Ma'lumot yo'q"}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <a
            href={openMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl bg-foreground px-4 text-xs font-semibold text-background hover:opacity-90"
          >
            <span>Xaritada ochish</span>
            <ExternalLink className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
          </a>
          <a
            href={location?.sourceUrl ?? fallbackSourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[11px] text-muted-foreground underline decoration-primary underline-offset-2"
          >
            Manba
          </a>
        </div>
      </div>

      <div className="bento-tile space-y-3 lg:col-span-7">
        <div className="flex items-center justify-between">
          <span className="bento-label">Interaktiv xarita (OpenStreetMap)</span>
          {hasCoords ? (
            <span className="font-mono text-[11px] text-muted-foreground">
              {location!.latitude!.toFixed(4)}, {location!.longitude!.toFixed(4)}
            </span>
          ) : null}
        </div>
        {hasCoords && location ? (
          <UniversityLeafletMap name={name} location={location} />
        ) : (
          <div className="flex h-80 items-center justify-center rounded-2xl border border-dashed border-border bg-background text-sm text-muted-foreground">
            Koordinatalar hali tasdiqlanmagan
          </div>
        )}
      </div>
    </div>
  );
}
