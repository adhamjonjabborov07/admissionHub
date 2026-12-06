import type { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Kontent va sharhlar siyosati',
};

export default function ContentPolicyPage() {
  return (
    <div className="container mx-auto max-w-4xl space-y-6 px-4 py-10">
      <div className="border-b border-border pb-6">
        <span className="bento-label">Qoidalar · Mualliflik va halollik</span>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Kontent, sharhlar va essaylar siyosati
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>1. Foydalanuvchi sharhlari va reytinglar</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 text-sm leading-relaxed text-muted-foreground">
          <p>
            Universitet haqidagi sharhlar rasmiy ma&apos;lumot hisoblanmaydi va har bir sahifada
            &ldquo;Foydalanuvchilar fikri, rasmiy ma&apos;lumot emas&rdquo; yorlig&apos;i bilan ajratiladi.
          </p>
          <p>
            Har bir foydalanuvchi bitta universitetga faqat bitta sharh qoldirishi mumkin. Barcha sharhlar
            shaxsiy ma&apos;lumotlar (telefon, email, passport), haqorat va reklamadan avtomatik hamda moderatorlar
            tomonidan tekshiriladi. O&apos;rtacha ball kamida 5 ta tasdiqlangan sharh yig&apos;ilgandagina ko&apos;rsatiladi.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>2. Qabul essaylari va plagiatga qarshi qat&apos;iy ogohlantirish</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 text-sm leading-relaxed text-muted-foreground">
          <p>
            Foydalanuvchilar faqat o&apos;zlari yozgan essaylarni rozilik tasdig&apos;i bilan yuborishlari mumkin.
            Boshqa birovning essayini topshirish, ko&apos;chirish yoki ruxsatsiz joylashtirish qat&apos;iyan man etiladi.
          </p>
          <p>
            Barcha abituriyentlarga: <strong>O&apos;rganing, ko&apos;chirmang.</strong> Universitetlarning qabul komissiyalari
            plagiat tekshiruv tizimlaridan foydalanadi va ko&apos;chirilgan essay arizangiz rad etilishiga olib keladi.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>3. Rasmlar, litsenziyalar va mualliflik huquqi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 text-sm leading-relaxed text-muted-foreground">
          <p>
            Platformadagi fotolar faqat Wikimedia Commons (CC0, CC BY, CC BY-SA, Public Domain) yoki
            universitetlarning rasmiy press-kit manbalaridan yuklanadi va ostida muallif hamda litsenziya havolasi ko&apos;rsatiladi.
          </p>
          <p>
            Mualliflik huquqingiz buzilganini sezsangiz,{' '}
            <Link href="/report-copyright" className="font-semibold text-foreground underline decoration-primary">
              Mualliflik huquqi bo&apos;yicha shikoyat yuborish
            </Link>{' '}
            sahifasi orqali darhol murojaat qiling. O&apos;zingiz yuborgan sharh yoki essayni esa{' '}
            <Link href="/profile" className="font-semibold text-foreground underline decoration-primary">
              Profil
            </Link>{' '}
            sahifasidan bir bosishda o&apos;chirib tashlashingiz mumkin.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
