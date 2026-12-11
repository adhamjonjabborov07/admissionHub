'use client';

import * as React from 'react';
import Link from 'next/link';
import { useTranslations } from '@/lib/client-locale';
import { KeyRound } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function ForgotPasswordPage() {
  const t = useTranslations('auth');
  const [email, setEmail] = React.useState('');
  const [sent, setSent] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/forgot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    if (res.ok) setSent(true);
  };

  return (
    <div className="container mx-auto flex max-w-md flex-col justify-center px-4 py-14">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <KeyRound className="h-5 w-5 text-primary" />
            {t('forgotTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{t('forgotDesc')}</p>
          {sent ? (
            <div className="rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
              Demo so‘rov qabul qilindi / Request recorded (stub).
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.uz"
              />
              <Button type="submit" className="w-full">
                {t('sendReset')}
              </Button>
            </form>
          )}
          <Link href="/auth/login" className="block text-center text-xs text-primary hover:underline">
            ← {t('loginBtn')}
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
