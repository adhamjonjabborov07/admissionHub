'use client';

import * as React from 'react';
import type { Session } from 'next-auth';
import { AppSessionProvider, useSession } from '@/lib/session-client';
import { ToastProvider, useToast } from '@/components/ui/toast';
import type { FitProfileInput } from '@/lib/fit';
import {
  clearGuestData,
  clearPersonalizationStorage,
  loadAllGuestChecklists,
  loadGuestCompareSlugs,
  loadGuestProfile,
  loadGuestSavedSlugs,
  saveGuestProfile,
  setGuestCompareSlugs,
  toggleGuestCompareSlug,
  toggleGuestSavedSlug,
} from '@/lib/guest-storage';

interface UserStateContextValue {
  profile: FitProfileInput | null;
  setProfileState: (next: FitProfileInput) => void;
  savedSlugs: string[];
  toggleSave: (universityId: string, slug: string) => Promise<void>;
  compareSlugs: string[];
  toggleCompare: (slug: string) => void;
  setCompareSlugs: (slugs: string[]) => void;
  isLoaded: boolean;
  refreshCloudState: () => Promise<void>;
  resetPersonalization: () => Promise<boolean>;
}

const UserStateContext = React.createContext<UserStateContextValue | null>(null);

function UserStateInner({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  const { toast } = useToast();
  const [profile, setProfile] = React.useState<FitProfileInput | null>(null);
  const [savedSlugs, setSavedSlugs] = React.useState<string[]>([]);
  const [compareSlugs, setCompareSlugsState] = React.useState<string[]>([]);
  const [isLoaded, setIsLoaded] = React.useState(false);

  const loadGuest = React.useCallback(() => {
    React.startTransition(() => {
      setProfile(loadGuestProfile());
      setSavedSlugs(loadGuestSavedSlugs());
      setCompareSlugsState(loadGuestCompareSlugs());
      setIsLoaded(true);
    });
  }, []);

  const refreshCloudState = React.useCallback(async () => {
    try {
      const [profRes, savedRes] = await Promise.all([
        fetch('/api/profile'),
        fetch('/api/saved'),
      ]);
      if (profRes.ok) {
        const pData = await profRes.json();
        setProfile(pData.profile ?? null);
      }
      if (savedRes.ok) {
        const sData = await savedRes.json();
        setSavedSlugs(sData.savedSlugs ?? []);
      }
    } catch {
      // fallback silently
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Merge guest data on signup/login if present
  React.useEffect(() => {
    setCompareSlugsState(loadGuestCompareSlugs());
    if (status === 'authenticated') {
      const guestProf = loadGuestProfile();
      const guestSaved = loadGuestSavedSlugs();
      const guestChecklists = loadAllGuestChecklists();
      const hasGuestData =
        Boolean(guestProf) ||
        guestSaved.length > 0 ||
        Object.keys(guestChecklists).length > 0;

      if (hasGuestData) {
        fetch('/api/profile/merge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            profile: guestProf ?? undefined,
            savedSlugs: guestSaved,
            checklists: guestChecklists,
          }),
        })
          .then((r) => {
            if (r.ok) clearGuestData();
          })
          .catch(() => {})
          .finally(() => refreshCloudState());
      } else {
        refreshCloudState();
      }
    } else if (status === 'unauthenticated') {
      loadGuest();
    }
  }, [status, loadGuest, refreshCloudState]);

  const setProfileState = React.useCallback(
    (next: FitProfileInput) => {
      setProfile(next);
      if (status !== 'authenticated') {
        saveGuestProfile(next);
      }
    },
    [status]
  );

  const inFlightSaveRef = React.useRef<Set<string>>(new Set());
  const resetPersonalization = React.useCallback(async () => {
    if (status === 'authenticated') {
      const result = await fetch('/api/profile', { method: 'DELETE' }).catch(() => null);
      if (!result?.ok) return false;
    }
    clearPersonalizationStorage();
    setProfile(null);
    setCompareSlugsState([]);
    if (status !== 'authenticated') setSavedSlugs([]);
    return true;
  }, [status]);

  const toggleSave = React.useCallback(
    async (universityId: string, slug: string) => {
      if (inFlightSaveRef.current.has(slug)) return;
      if (status === 'authenticated') {
        const currentlySaved = savedSlugs.includes(slug);
        setSavedSlugs((prev) =>
          currentlySaved ? prev.filter((s) => s !== slug) : [...prev, slug]
        );
        inFlightSaveRef.current.add(slug);
        try {
          const res = await fetch('/api/saved', {
            method: currentlySaved ? 'DELETE' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ universityId }),
          });
          if (!res.ok) {
            refreshCloudState();
          }
        } catch {
          setSavedSlugs((prev) => currentlySaved ? Array.from(new Set([...prev, slug])) : prev.filter((item) => item !== slug));
        } finally {
          inFlightSaveRef.current.delete(slug);
        }
      } else {
        const next = toggleGuestSavedSlug(slug);
        setSavedSlugs(next);
      }
    },
    [status, savedSlugs, refreshCloudState]
  );

  const toggleCompare = React.useCallback(
    (slug: string) => {
      const res = toggleGuestCompareSlug(slug);
      setCompareSlugsState(res.slugs);
      if (res.limitReached) {
        toast('Maksimum 4 ta universitetni solishtirish mumkin / Max 4 universities', 'info');
      }
    },
    [toast]
  );

  const setCompareSlugs = React.useCallback((slugs: string[]) => {
    setGuestCompareSlugs(slugs);
    setCompareSlugsState(slugs.slice(0, 4));
  }, []);

  return (
    <UserStateContext.Provider
      value={{
        profile,
        setProfileState,
        savedSlugs,
        toggleSave,
        compareSlugs,
        toggleCompare,
        setCompareSlugs,
        isLoaded,
        refreshCloudState,
        resetPersonalization,
      }}
    >
      {children}
    </UserStateContext.Provider>
  );
}

export function useUserState() {
  const ctx = React.useContext(UserStateContext);
  if (!ctx) {
    throw new Error('useUserState must be used inside Providers');
  }
  return ctx;
}

export function Providers({
  children,
  session,
}: {
  children: React.ReactNode;
  session?: Session | null;
}) {
  return (
    <AppSessionProvider session={session ?? null}>
      <ToastProvider>
        <UserStateInner>{children}</UserStateInner>
      </ToastProvider>
    </AppSessionProvider>
  );
}
