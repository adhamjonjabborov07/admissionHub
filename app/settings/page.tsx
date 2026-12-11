import { getLocale } from 'next-intl/server';
import { localized } from '@/lib/localized';

export const metadata = { title: 'Settings · UniPath' };

export default async function SettingsPage() {
  const locale = await getLocale();
  return <div className="container mx-auto max-w-3xl space-y-5 px-4 py-10">
    <h1 className="text-4xl font-extrabold">{localized(locale, 'Sozlamalar', 'Настройки', 'Settings')}</h1>
    <label className="bento-tile flex items-center justify-between gap-4 font-semibold">
      {localized(locale, 'Harakatni kamaytirish', 'Уменьшить анимацию', 'Reduce motion')}
      <input type="checkbox" data-motion-preference className="size-5 accent-primary" />
    </label>
    <p className="text-sm text-muted-foreground">{localized(locale, 'Bu sozlama shu brauzerda saqlanadi.', 'Настройка сохраняется в этом браузере.', 'This setting is stored in this browser.')}</p>
  </div>;
}
