import type { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PersonalizationControls } from '@/components/profile/PersonalizationControls';
import { getLocale } from 'next-intl/server';
import { localized } from '@/lib/localized';

export const metadata: Metadata = {
  title: 'Maxfiylik siyosati',
};

export default async function PrivacyPage() {
  const locale = await getLocale();
  const details = localized(locale,
    'So‘rovnoma javoblari, taqqoslash ro‘yxati va oxirgi sakkizta ko‘rilgan universitet brauzerda saqlanadi. Ro‘yxatdan o‘tganda mehmon profili, saqlangan universitetlar va hujjat ro‘yxatlari hisobga o‘tadi. Til cookie-faylda, mavzu brauzerda saqlanadi. Reklama trekerlari ishlatilmaydi.',
    'Ответы анкеты, список сравнения и восемь последних просмотренных университетов хранятся в браузере. При регистрации гостевой профиль, сохранённые университеты и списки документов переносятся в аккаунт. Язык хранится в cookie, тема — в браузере. Рекламные трекеры не используются.',
    'Quiz answers, the comparison list, and the eight most recently viewed universities stay in this browser. On signup, guest profile answers, saved universities, and checklists merge into your account. We store language in a cookie and theme in your browser. UniPath uses no advertising trackers.'
  );
  return (
    <div className="container mx-auto max-w-4xl space-y-6 px-4 py-10">
      <div className="border-b border-border pb-6">
        <span className="bento-label">Maxfiylik</span>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Maxfiylik siyosati
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Shaxsiy ma&apos;lumotlaringiz faqat sizga tegishli</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <p>{details}</p>
          <p>
            Mehmon rejimida kiritilgan barcha ballar, saqlangan universitetlar va hujjatlar ro&apos;yxati
            faqat sizning brauzeringizda (localStorage) saqlanadi va serverga yuborilmaydi.
          </p>
          <p>
            Ro&apos;yxatdan o&apos;tgan foydalanuvchilar uchun profil ma&apos;lumotlari xavfsiz ma&apos;lumotlar bazasida
            saqlanadi, parollar bcrypt bilan shifrlanadi va boshqa foydalanuvchilar bilan
            ulashilmaydi.
          </p>
          <p>
            Sharhlar va qabul essaylari yuborilganda shaxsiy kontakt ma&apos;lumotlari (telefon, email, passport)
            filtrlanadi. Essaylarni anonim holda chop etishingiz mumkin — bunday holda muallif nomi ommaviy
            sahifada ko&apos;rsatilmaydi.
          </p>
          <p>
            Siz istalgan vaqtda{' '}
            <Link href="/profile" className="font-semibold text-foreground underline decoration-primary">
              Profil
            </Link>{' '}
            sahifasidagi &ldquo;Mening kontentimni o&apos;chirish&rdquo; bo&apos;limi orqali o&apos;z sharh va
            essaylaringizni bir bosishda o&apos;chirishingiz, yoki &ldquo;Hisobim va barcha ma&apos;lumotlarimni o&apos;chirish&rdquo;
            tugmasi orqali barcha ma&apos;lumotlaringizni butunlay o&apos;chirib tashlashingiz mumkin.
          </p>
        </CardContent>
      </Card>
      <PersonalizationControls />
    </div>
  );
}
