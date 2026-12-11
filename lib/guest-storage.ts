'use client';

import type { FitProfileInput } from './fit';

const KEYS = {
  PROFILE: 'unipath_guest_profile_v1',
  SAVED: 'unipath_guest_saved_v1',
  COMPARE: 'unipath_guest_compare_v1',
  CHECKLISTS: 'unipath_guest_checklists_v1',
  RECENT: 'unipath_recent_universities_v1',
} as const;

export interface GuestChecklistEntry {
  label: string;
  done: boolean;
}

export function loadGuestProfile(): FitProfileInput | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(KEYS.PROFILE);
    if (!raw) return null;
    return JSON.parse(raw) as FitProfileInput;
  } catch {
    return null;
  }
}

export function saveGuestProfile(profile: FitProfileInput): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
    window.dispatchEvent(new Event('unipath-storage-updated'));
  } catch {
    // ignore quota errors
  }
}

export function loadGuestSavedSlugs(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEYS.SAVED);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function toggleGuestSavedSlug(slug: string): string[] {
  const current = loadGuestSavedSlugs();
  const next = current.includes(slug)
    ? current.filter((s) => s !== slug)
    : [...current, slug];
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(KEYS.SAVED, JSON.stringify(next));
    window.dispatchEvent(new Event('unipath-storage-updated'));
  }
  return next;
}

export function loadGuestCompareSlugs(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEYS.COMPARE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String).slice(0, 4) : [];
  } catch {
    return [];
  }
}

export function toggleGuestCompareSlug(slug: string): { slugs: string[]; limitReached: boolean } {
  const current = loadGuestCompareSlugs();
  if (current.includes(slug)) {
    const next = current.filter((s) => s !== slug);
    window.localStorage.setItem(KEYS.COMPARE, JSON.stringify(next));
    window.dispatchEvent(new Event('unipath-storage-updated'));
    return { slugs: next, limitReached: false };
  }
  if (current.length >= 4) {
    return { slugs: current, limitReached: true };
  }
  const next = [...current, slug];
  window.localStorage.setItem(KEYS.COMPARE, JSON.stringify(next));
  window.dispatchEvent(new Event('unipath-storage-updated'));
  return { slugs: next, limitReached: false };
}

export function setGuestCompareSlugs(slugs: string[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(KEYS.COMPARE, JSON.stringify(slugs.slice(0, 4)));
  window.dispatchEvent(new Event('unipath-storage-updated'));
}

export function loadGuestChecklist(universityId: string): GuestChecklistEntry[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(KEYS.CHECKLISTS);
    if (!raw) return null;
    const all = JSON.parse(raw) as Record<string, GuestChecklistEntry[]>;
    return all[universityId] ?? null;
  } catch {
    return null;
  }
}

export function saveGuestChecklist(universityId: string, items: GuestChecklistEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(KEYS.CHECKLISTS);
    const all = raw ? (JSON.parse(raw) as Record<string, GuestChecklistEntry[]>) : {};
    all[universityId] = items;
    window.localStorage.setItem(KEYS.CHECKLISTS, JSON.stringify(all));
    window.dispatchEvent(new Event('unipath-storage-updated'));
  } catch {
    // ignore
  }
}

export function loadAllGuestChecklists(): Record<string, GuestChecklistEntry[]> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(KEYS.CHECKLISTS);
    return raw ? (JSON.parse(raw) as Record<string, GuestChecklistEntry[]>) : {};
  } catch {
    return {};
  }
}

export function clearGuestData(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(KEYS.PROFILE);
  window.localStorage.removeItem(KEYS.SAVED);
  window.localStorage.removeItem(KEYS.CHECKLISTS);
  window.dispatchEvent(new Event('unipath-storage-updated'));
}

export function loadRecentUniversities(): string[] {
  try {
    const values = JSON.parse(window.localStorage.getItem(KEYS.RECENT) ?? '[]');
    return Array.isArray(values) ? values.filter((value) => typeof value === 'string').slice(0, 8) : [];
  } catch {
    return [];
  }
}

export function recordRecentUniversity(slug: string) {
  try {
    const recent = [slug, ...loadRecentUniversities().filter((item) => item !== slug)].slice(0, 8);
    window.localStorage.setItem(KEYS.RECENT, JSON.stringify(recent));
  } catch { /* Storage may be disabled. */ }
}

export function clearPersonalizationStorage() {
  clearGuestData();
  window.localStorage.removeItem(KEYS.COMPARE);
  window.localStorage.removeItem(KEYS.RECENT);
}
