'use client';

import type { Session } from 'next-auth';
import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';

const SessionContext = createContext<Session | null>(null);

export function AppSessionProvider({ session, children }: { session: Session | null; children: ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    const update = (event: StorageEvent) => { if (event.key === 'nextauth.message') router.refresh(); };
    window.addEventListener('storage', update);
    return () => window.removeEventListener('storage', update);
  }, [router]);
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const data = useContext(SessionContext);
  return useMemo<{ data: Session | null; status: 'authenticated' | 'unauthenticated' | 'loading' }>(
    () => ({ data, status: data ? 'authenticated' : 'unauthenticated' }), [data],
  );
}

export async function signOut(options?: { callbackUrl?: string }) {
  const auth = await import('next-auth/react');
  return auth.signOut(options);
}
