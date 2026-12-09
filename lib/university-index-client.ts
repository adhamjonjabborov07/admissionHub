import type { CompactUniversityIndexItem } from './types';

const CACHE_TTL_MS = 60_000;
let inFlight: Promise<CompactUniversityIndexItem[]> | undefined;
let cached: { items: CompactUniversityIndexItem[]; expiresAt: number } | undefined;

export async function loadUniversityIndex(): Promise<CompactUniversityIndexItem[]> {
  if (cached && cached.expiresAt > Date.now()) return cached.items;

  inFlight ??= fetch('/api/universities?compact=1')
    .then(async (response) => {
      if (!response.ok) throw new Error('Could not load the university index.');
      const { items } = await response.json();
      if (!Array.isArray(items)) throw new Error('Invalid university index response.');
      cached = { items, expiresAt: Date.now() + CACHE_TTL_MS };
      return items;
    })
    .finally(() => {
      inFlight = undefined;
    });

  return inFlight;
}
