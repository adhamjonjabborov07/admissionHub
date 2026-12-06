'use client';

import * as React from 'react';
import 'leaflet/dist/leaflet.css';
import type { UniversityLocationSummary } from '@/lib/types';

export function UniversityLeafletMap({
  name,
  location,
}: {
  name: string;
  location: UniversityLocationSummary;
}) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!containerRef.current || location.latitude == null || location.longitude == null) return;
    let mapInstance: import('leaflet').Map | null = null;
    let cancelled = false;

    (async () => {
      const L = await import('leaflet');
      if (cancelled || !containerRef.current) return;

      const map = L.map(containerRef.current, {
        center: [location.latitude!, location.longitude!],
        zoom: 14,
        scrollWheelZoom: false,
      });
      mapInstance = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      const marker = L.circleMarker([location.latitude!, location.longitude!], {
        radius: 9,
        color: '#0E0E0E',
        weight: 2,
        fillColor: '#FF4F1F',
        fillOpacity: 1,
      }).addTo(map);

      marker.bindPopup(`<strong>${name}</strong><br/>${location.city}, ${location.country}`).openPopup();
    })();

    return () => {
      cancelled = true;
      if (mapInstance) mapInstance.remove();
    };
  }, [name, location.latitude, location.longitude, location.city, location.country]);

  return (
    <div
      ref={containerRef}
      className="h-80 w-full overflow-hidden rounded-2xl border border-border bg-muted"
      aria-label={`${name} location map`}
    />
  );
}
