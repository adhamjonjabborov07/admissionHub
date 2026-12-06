import type { Metadata } from 'next';
import { ProfileWizard } from '@/components/profile/ProfileWizard';

export const metadata: Metadata = {
  title: 'Abituriyent profili',
};

export default function ProfilePage() {
  return <ProfileWizard />;
}
