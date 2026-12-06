'use client';

import * as React from 'react';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import type { UniversityMapMarker } from '@/lib/types';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function LeafletClusterMap({
  markers,
  locale,
}: {
  markers: UniversityMapMarker[];
  locale: 'uz' | 'ru' | 'en';
}) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!containerRef.current) return;
    let mapInstance: import('leaflet').Map | null = null;
    let cancelled = false;

    (async () => {
      const L = (await import('leaflet')).default ?? (await import('leaflet'));
      (window as unknown as { L?: unknown }).L = L;
      const mc = (await import('leaflet.markercluster')) as unknown as {
        MarkerClusterGroup?: new (opts?: Record<string, unknown>) => import('leaflet').LayerGroup;
      };
      if (cancelled || !containerRef.current) return;

      const map = L.map(containerRef.current, {
        center: [34, 24],
        zoom: 2,
        minZoom: 2,
        scrollWheelZoom: true,
      });
      mapInstance = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18,
      }).addTo(map);

      const LWithCluster = L as unknown as typeof L & {
        markerClusterGroup?: (opts?: Record<string, unknown>) => import('leaflet').LayerGroup;
      };

      const clusterGroup = mc.MarkerClusterGroup
        ? new mc.MarkerClusterGroup({
            chunkedLoading: true,
            maxClusterRadius: 48,
            showCoverageOnHover: false,
          })
        : LWithCluster.markerClusterGroup
          ? LWithCluster.markerClusterGroup({
              chunkedLoading: true,
              maxClusterRadius: 48,
              showCoverageOnHover: false,
            })
          : L.layerGroup();

      for (const m of markers) {
        const displayName =
          locale === 'ru' ? m.nameRu : locale === 'en' ? m.nameEn : m.nameUz;
        const icon = L.divIcon({
          className: 'unipath-map-pin',
          html: `<div style="width:14px;height:14px;border-radius:9999px;background:#FF4F1F;border:2px solid #0E0E0E;box-shadow:0 1px 2px rgba(0,0,0,0.25);"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });

        const marker = L.marker([m.latitude, m.longitude], { icon });
        const rankLabel = m.rankPosition ? `QS #${m.rankPosition}` : '';
        const statusLabel =
          m.dataStatus === 'VERIFIED' ? 'Rasmiy' : 'Tasdiqlanmagan';
        const thumbHtml = m.thumbPath
          ? `<img src="${escapeHtml(m.thumbPath)}" alt="" style="width:100%;height:72px;object-fit:cover;border-radius:8px;margin-bottom:6px;" />`
          : '';

        marker.bindPopup(
          `<div style="min-width:190px;max-width:240px;font-family:Inter,sans-serif;">
            ${thumbHtml}
            <div style="font-size:11px;font-family:'JetBrains Mono',monospace;color:#666;margin-bottom:2px;">
              ${escapeHtml(rankLabel)} ${rankLabel ? '·' : ''} ${escapeHtml(statusLabel)}
            </div>
            <div style="font-weight:700;font-size:13px;line-height:1.25;margin-bottom:2px;">
              ${escapeHtml(displayName)}
            </div>
            <div style="font-size:12px;color:#555;margin-bottom:8px;">
              ${escapeHtml(m.city)}, ${escapeHtml(m.country)}
            </div>
            <a href="/universities/${escapeHtml(m.slug)}" style="display:inline-block;padding:6px 10px;border-radius:10px;background:#0E0E0E;color:#F6F5F1;font-size:11px;font-weight:600;text-decoration:none;">
              Profilni ochish →
            </a>
          </div>`
        );
        clusterGroup.addLayer(marker);
      }

      map.addLayer(clusterGroup);
    })();

    return () => {
      cancelled = true;
      if (mapInstance) mapInstance.remove();
    };
  }, [markers, locale]);

  return (
    <div
      ref={containerRef}
      className="h-[540px] w-full overflow-hidden rounded-3xl border border-border bg-muted sm:h-[620px]"
      aria-label="Global universities interactive map"
    />
  );
}
