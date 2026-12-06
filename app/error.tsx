'use client';

import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('App error boundary:', error);
  }, [error]);

  return (
    <div className="container mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-24 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h1 className="text-2xl font-bold">Xatolik yuz berdi</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Iltimos, sahifani qayta yuklab ko‘ring.
      </p>
      <Button className="mt-6" onClick={reset}>
        Qayta urinish
      </Button>
    </div>
  );
}
