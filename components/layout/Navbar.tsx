'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from '@/lib/session-client';
import { useTranslations } from '@/lib/client-locale';
import { Search, ShieldCheck, LogOut, Menu, X } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useLocale } from '@/lib/client-locale';
import { localized } from '@/lib/localized';
import { useUserState } from './Providers';
import { cn } from '@/lib/utils';

const CommandPalette = dynamic(
  () => import('./CommandPalette').then((module) => module.CommandPalette),
  { ssr: false }
);

export function Navbar() {
  const t = useTranslations('nav');
  const locale = useLocale();
  const pathname = usePathname();
  const { data: session } = useSession();
  const { savedSlugs, compareSlugs } = useUserState();
  const [cmdOpen, setCmdOpen] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const userRole = (session?.user as { role?: string } | undefined)?.role;

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const links = [
    { href: '/universities', label: t('universities') },
    { href: '/majors', label: t('majors') },
    { href: '/summer-programs', label: t('summerPrograms') },
    { href: '/map', label: 'Xarita' },
    { href: '/calculator', label: t('calculator') },
    {
      href: '/compare',
      label: compareSlugs.length > 0 ? `${t('compare')} (${compareSlugs.length})` : t('compare'),
    },
    {
      href: '/saved',
      label: savedSlugs.length > 0 ? `${t('saved')} (${savedSlugs.length})` : t('saved'),
    },
    { href: '/profile', label: t('profile') },
    { href: '/methodology', label: t('methodology') },
    { href: '/scholarships', label: localized(locale, 'Grantlar', 'Стипендии', 'Scholarships') },
    { href: '/deadlines', label: localized(locale, 'Muddatlar', 'Сроки', 'Deadlines') },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-4 sm:gap-6">
            <Link href="/" className="flex shrink-0 items-center gap-2 focus-visible:rounded-2xl sm:gap-2.5">
              <Image
                src="/logo.svg"
                alt="UniPath logo"
                width={32}
                height={32}
                className="h-8 w-8 rounded-xl"
                loading="eager"
              />
              <span className="font-display text-base font-bold tracking-tight text-foreground sm:text-lg">
                UniPath
              </span>
            </Link>

            <nav aria-label="Main navigation" className="hidden items-center gap-1 xl:flex">
              {links.slice(0, 7).map((link) => {
                const active =
                  pathname === link.href ||
                  (link.href !== '/' && pathname.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      'inline-flex min-h-[40px] items-center rounded-2xl px-3 text-sm font-medium transition-colors',
                      active
                        ? 'bg-foreground text-background'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
              {userRole === 'ADMIN' ? (
                <Link
                  href="/admin"
                  className={cn(
                    'inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl px-3 text-sm font-semibold transition-colors',
                    pathname.startsWith('/admin')
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground hover:bg-muted'
                  )}
                >
                  <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
                  {t('admin')}
                </Link>
              ) : null}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Search (Cmd/Ctrl+K)"
              className="hidden min-[380px]:flex h-11 items-center gap-2 rounded-2xl border border-border bg-card px-2.5 font-mono text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:px-3"
            >
              <Search className="h-4 w-4" strokeWidth={1.5} />
              <span className="hidden sm:inline">⌘K</span>
            </button>

            <LanguageSwitcher />
            <ThemeToggle />

            <div className="hidden items-center gap-2 md:flex">
              {session?.user ? (
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-border bg-card px-3 text-xs font-semibold hover:bg-muted"
                >
                  <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {t('logout')}
                </button>
              ) : (
                <Link
                  href="/auth/login"
                  className="inline-flex min-h-[44px] items-center rounded-2xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90"
                >
                  {t('login')}
                </Link>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menu"
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-card xl:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" strokeWidth={1.5} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen ? (
          <div className="border-t border-border bg-card px-4 py-3 xl:hidden">
            <div className="flex flex-col gap-1">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-2xl px-3 text-sm font-medium hover:bg-muted"
                >
                  {link.label}
                </Link>
              ))}
              {userRole === 'ADMIN' ? (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center gap-2 rounded-2xl px-3 text-sm font-semibold text-foreground hover:bg-muted"
                >
                  <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
                  {t('admin')}
                </Link>
              ) : null}
              {session?.user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    signOut({ callbackUrl: '/' });
                  }}
                  className="flex min-h-[44px] items-center gap-2 rounded-2xl px-3 text-left text-sm font-medium text-rose-600 hover:bg-muted"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.5} />
                  {t('logout')}
                </button>
              ) : (
                <div className="mt-2 flex gap-2">
                  <Link
                    href="/auth/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[44px] flex-1 items-center justify-center rounded-2xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
                  >
                    {t('login')}
                  </Link>
                  <Link
                    href="/auth/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[44px] flex-1 items-center justify-center rounded-2xl border border-border px-4 text-sm font-semibold"
                  >
                    {t('register')}
                  </Link>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </header>

      {cmdOpen && <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />}
    </>
  );
}
