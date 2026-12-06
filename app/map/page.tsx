import { getMapMarkers } from '@/lib/universities-query';
import { GlobalMapClient } from '@/components/map/GlobalMapClient';

export const revalidate = 3600;

export default async function GlobalMapPage() {
  const markers = await getMapMarkers();

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <GlobalMapClient markers={markers} />
    </div>
  );
}
