'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Globe2, MapPin, Filter, ArrowUpRight, Search } from 'lucide-react';
import { useLocale } from '@/lib/client-locale';
import type { UniversityMapMarker } from '@/lib/types';
import { MAJOR_CATEGORIES } from '@/lib/major-categories';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

const LeafletClusterMap = dynamic(
  () => import('@/components/map/LeafletClusterMap').then((m) => m.LeafletClusterMap),
  {
    ssr: false,
    loading: () => (
      <div data-motion="sweep" className="motion-sweep h-[540px] w-full rounded-3xl border border-border bg-muted sm:h-[620px]" />
    ),
  }
);

export function GlobalMapClient({ markers }: { markers: UniversityMapMarker[] }) {
  const rawLocale = useLocale();
  const locale: 'uz' | 'ru' | 'en' =
    rawLocale === 'ru' ? 'ru' : rawLocale === 'en' ? 'en' : 'uz';

  const [country, setCountry] = React.useState('');
  const [major, setMajor] = React.useState('');
  const [query, setQuery] = React.useState('');

  const countries = React.useMemo(
    () => Array.from(new Set(markers.map((m) => m.country))).sort(),
    [markers]
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return markers.filter((m) => {
      if (country && m.country !== country) return false;
      if (major && !m.majorCategories.includes(major)) return false;
      if (q) {
        const hay = `${m.nameUz} ${m.nameRu} ${m.nameEn} ${m.city} ${m.country}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [markers, country, major, query]);

  return (
    <div className="space-y-6">
      <div className="bento-tile space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="bento-label">
              {locale === 'ru'
                ? 'Глобальная карта кампусов'
                : locale === 'en'
                  ? 'Global campus map'
                  : "Global kampus xaritasi"}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {locale === 'ru'
                ? 'Университеты мира на карте'
                : locale === 'en'
                  ? 'World universities on the map'
                  : "Dunyo universitetlari xaritada"}
            </h1>
          </div>
          <div className="rounded-2xl border border-border bg-muted/40 px-4 py-2 font-mono text-sm">
            <span className="font-bold text-foreground">{filtered.length}</span>
            <span className="text-muted-foreground"> / {markers.length} kampus</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                locale === 'ru'
                  ? 'Поиск города или вуза...'
                  : locale === 'en'
                    ? 'Search university or city...'
                    : "Universitet yoki shahar qidirish..."
              }
              className="pl-9"
            />
          </div>

          <Select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            aria-label="Filter by country"
          >
            <option value="">
              {locale === 'ru'
                ? 'Все страны'
                : locale === 'en'
                  ? 'All countries'
                  : "Barcha davlatlar"}
            </option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>

          <Select
            value={major}
            onChange={(e) => setMajor(e.target.value)}
            aria-label="Filter by major category"
          >
            <option value="">
              {locale === 'ru'
                ? 'Все направления (бакалавриат)'
                : locale === 'en'
                  ? "All bachelor's majors"
                  : "Barcha bakalavr yo'nalishlari"}
            </option>
            {MAJOR_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>

          <Button
            variant="outline"
            onClick={() => {
              setCountry('');
              setMajor('');
              setQuery('');
            }}
            className="w-full"
          >
            <Filter className="h-4 w-4" strokeWidth={1.5} />
            {locale === 'ru' ? 'Сбросить' : locale === 'en' ? 'Reset' : "Tozalash"}
          </Button>
        </div>
      </div>

      <div className="min-w-0 max-w-full overflow-hidden rounded-3xl">
        <LeafletClusterMap markers={filtered} locale={locale} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Globe2 className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
          Xarita OpenStreetMap ma&apos;lumotlari asosida ishlaydi (API kalitsiz). Koordinatalar OpenStreetMap Nominatim va rasmiy kampus manzillari orqali olingan.
        </span>
        <Link
          href="/universities"
          className="inline-flex items-center gap-1 font-semibold text-foreground underline decoration-primary underline-offset-4"
        >
          Ro&apos;yxat ko&apos;rinishi <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="bento-tile space-y-3">
        <p className="bento-label">Xaritadagi universitetlar (birinchi 24 tasi)</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.slice(0, 24).map((m) => (
            <Link
              key={m.id}
              href={`/universities/${m.slug}`}
              className="flex items-start justify-between gap-2 rounded-2xl border border-border bg-background p-3 transition-colors hover:border-foreground"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {locale === 'ru' ? m.nameRu : locale === 'en' ? m.nameEn : m.nameUz}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3 text-primary" strokeWidth={1.5} />
                  {m.city}, {m.country}
                </p>
              </div>
              {m.rankPosition && (
                <span className="shrink-0 font-mono text-xs font-semibold text-muted-foreground">
                  #{m.rankPosition}
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
