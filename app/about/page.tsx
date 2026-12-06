import type { Metadata } from 'next';
import Link from 'next/link';
import { FIT_DISCLAIMER } from '@/lib/fit-config';

export const metadata: Metadata = {
  title: 'Biz haqimizda',
};

export default function AboutPage() {
  return (
    <div className="container mx-auto max-w-4xl space-y-6 px-4 py-10">
      <div className="border-b border-border pb-6">
        <span className="bento-label">Loyiha haqida</span>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          UniPath haqida
        </h1>
      </div>

      <div className="bento-tile space-y-4 text-sm leading-relaxed text-muted-foreground">
        <h2 className="font-display text-xl font-bold text-foreground">
          O‘zbekistonlik abituriyentlar uchun ochiq va halol yo‘riqnoma
        </h2>
        <p>
          UniPath — O‘zbekistonlik maktab va litsey bitiruvchilari hamda ularning ota-onalari uchun
          mahalliy va xorijiy universitetlarning rasmiy bakalavriat qabul talablarini bir joyda
          jamlovchi platforma.
        </p>
        <p>
          Biz taxminiy raqamlar yoki sun’iy «qabul ehtimoli foizlari»ni o‘ylab topmaymiz. Har bir
          raqam faqat universitetning rasmiy sahifasidan olinadi, manba havolasi va tekshiruv
          sanasi bilan ko‘rsatiladi. Tasdiqlanmagan maydonlar esa ochiqcha «Tasdiqlanmagan» belgisi
          bilan beriladi.
        </p>
        <p className="rounded-2xl border border-border bg-background p-4 text-xs font-medium text-foreground">
          {FIT_DISCLAIMER.uz}
        </p>
        <div className="pt-2">
          <Link
            href="/methodology"
            className="text-sm font-semibold text-foreground underline decoration-primary underline-offset-4"
          >
            Hisoblash metodologiyasini o‘qish →
          </Link>
        </div>
      </div>
    </div>
  );
}
