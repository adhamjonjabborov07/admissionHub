import type { Metadata } from 'next';
import { ProfileWizard } from '@/components/profile/ProfileWizard';
import Link from 'next/link';
import { getLocale } from 'next-intl/server';
import { localized } from '@/lib/localized';

export const metadata: Metadata = {
  title: 'Abituriyent profili',
};

export default async function ProfilePage() {
  const locale = await getLocale();
  return <>
    <ProfileWizard />
    <div className="container mx-auto max-w-4xl px-4 pb-24">
      <Link href="/privacy" className="text-sm font-semibold underline">{localized(locale, 'Maxfiylik va shaxsiy sozlamalar', 'Конфиденциальность и персонализация', 'Privacy and personalization controls')}</Link>
    </div>
  </>;
}
