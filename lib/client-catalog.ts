import type { CompactUniversityIndexItem } from './types';

let pending: Promise<{ items: CompactUniversityIndexItem[]; lastUpdated: string }> | undefined;
let requestedAt = 0;

export function loadCatalog() {
  if (!pending || Date.now() - requestedAt > 300_000) {
    requestedAt = Date.now();
    pending = fetch('/api/catalog').then(async (response) => {
      if (!response.ok) throw new Error('Catalog unavailable');
      return response.json();
    }).catch((error) => {
      pending = undefined;
      throw error;
    });
  }
  return pending;
}
