'use client';

import { loadCatalog } from '@/lib/client-catalog';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from '@/lib/client-locale';
import { Search, GraduationCap, Calculator, Scale, Bookmark, User, ArrowRight, Globe2, FileText } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';

import type { CompactUniversityIndexItem } from '@/lib/types';

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const t = useTranslations('nav');
  const locale = useLocale();
  const router = useRouter();
  const [query, setQuery] = React.useState('');
  const [universities, setUniversities] = React.useState<CompactUniversityIndexItem[]>([]);

  React.useEffect(() => {
    if (!open || universities.length > 0) return;
    let active = true;
    loadCatalog()
      .then((data) => {
        if (active && Array.isArray(data.items)) setUniversities(data.items);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [open, universities.length]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return universities.slice(0, 6);
    return universities
      .filter(
        (u) =>
          u.nameUz.toLowerCase().includes(q) ||
          u.nameRu.toLowerCase().includes(q) ||
          u.nameEn.toLowerCase().includes(q) ||
          u.country.toLowerCase().includes(q) ||
          u.city.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [query, universities]);

  const navigate = (href: string) => {
    onClose();
    setQuery('');
    router.push(href);
  };

  const quickRoutes = [
    { href: '/universities', label: t('universities'), icon: GraduationCap },
    { href: '/majors', label: t('majors'), icon: Search },
    { href: '/summer-programs', label: t('summerPrograms'), icon: GraduationCap },
    { href: '/map', label: 'Xarita', icon: Globe2 },
    { href: '/calculator', label: t('calculator'), icon: Calculator },
    { href: '/essays/submit', label: 'Essay yuborish', icon: FileText },
    { href: '/compare', label: t('compare'), icon: Scale },
    { href: '/saved', label: t('saved'), icon: Bookmark },
    { href: '/profile', label: t('profile'), icon: User },
  ];

  return (
    <Modal open={open} onClose={onClose} title={t('searchPlaceholder')} className="max-w-xl">
      <div className="space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="pl-10"
          />
        </div>

        <div className="space-y-1">
          {filtered.map((u) => {
            const name = locale === 'ru' ? u.nameRu : locale === 'en' ? u.nameEn : u.nameUz;
            return (
              <button
                key={u.slug}
                type="button"
                onClick={() => navigate(`/universities/${u.slug}`)}
                className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors hover:bg-muted"
              >
                <div>
                  <div className="font-medium text-foreground">{name}</div>
                  <div className="text-xs text-muted-foreground">
                    {u.city}, {u.country}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </button>
            );
          })}
        </div>

        <div className="border-t border-border pt-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {quickRoutes.map((route) => {
              const Icon = route.icon;
              return (
                <button
                  key={route.href}
                  type="button"
                  onClick={() => navigate(route.href)}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-medium hover:bg-muted"
                >
                  <Icon className="h-4 w-4 text-primary" />
                  <span>{route.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
}
