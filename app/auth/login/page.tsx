'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { useTranslations } from '@/lib/client-locale';
import { LogIn } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

export default function LoginPage() {
  const t = useTranslations('auth');
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });
    setLoading(false);

    if (res?.error) {
      setError('Email yoki parol noto‘g‘ri / Invalid email or password');
      return;
    }

    toast('Muvaffaqiyatli kirdingiz', 'success');
    router.push('/profile');
    router.refresh();
  };

  return (
    <div className="container mx-auto flex max-w-md flex-col justify-center px-4 py-14">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <LogIn className="h-5 w-5 text-primary" />
            {t('loginTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200">
                {error}
              </div>
            ) : null}

            <div className="space-y-1.5">
              <label htmlFor="login-email" className="text-xs font-semibold">
                {t('email')}
              </label>
              <Input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@unipath.uz"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="text-xs font-semibold">
                  {t('password')}
                </label>
                <Link href="/auth/forgot" className="text-xs text-primary hover:underline">
                  {t('forgotLink')}
                </Link>
              </div>
              <Input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? '...' : t('loginBtn')}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              {t('noAccount')}{' '}
              <Link href="/auth/register" className="font-semibold text-primary hover:underline">
                {t('registerBtn')}
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
