'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from '@/lib/client-locale';
import { Home, GraduationCap, Compass, Calculator, Bookmark, User } from 'lucide-react';
import { cn } from '@/lib/utils';

export function MobileTabBar() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const router = useRouter();

  const tabs = [
    { href: '/', label: t('home'), icon: Home },
    { href: '/universities', label: t('universities'), icon: GraduationCap },
    { href: '/majors', label: t('majors'), icon: Compass },
    { href: '/calculator', label: t('calculator'), icon: Calculator },
    { href: '/saved', label: t('saved'), icon: Bookmark },
    { href: '/profile', label: t('profile'), icon: User },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-card md:hidden"
    >
      <div className="grid grid-cols-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active =
            tab.href === '/' ? pathname === '/' : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              prefetch={false}
              onPointerEnter={(event) => { if (event.pointerType === 'mouse') router.prefetch(tab.href); }}
              onFocus={() => router.prefetch(tab.href)}
              className={cn(
                'flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 text-[10px] font-semibold transition-colors',
                active
                  ? 'border-t-2 border-primary text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              <span className="max-w-full truncate">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
