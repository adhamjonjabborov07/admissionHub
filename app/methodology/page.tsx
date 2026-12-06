import type { Metadata } from 'next';
import { FIT_DISCLAIMER, FIT_MARGINS, PORTFOLIO_CONFIG } from '@/lib/fit-config';

export const metadata: Metadata = {
  title: 'Metodologiya',
};

export default function MethodologyPage() {
  return (
    <div className="container mx-auto max-w-5xl space-y-6 px-4 py-10">
      <div className="border-b border-border pb-6">
        <span className="bento-label">Bakalavriat · Metodologiya</span>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Moslik kalkulyatori metodologiyasi
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{FIT_DISCLAIMER.uz}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="bento-tile md:col-span-2 space-y-3">
          <span className="bento-label">01 / Baholash mezonlari</span>
          <h2 className="font-display text-xl font-bold">Mezonlar va chegara oraliqlari</h2>
          <p className="text-sm text-muted-foreground">
            Har bir universitet uchun 6 ta mezon tekshiriladi: Ingliz tili (IELTS / TOEFL / Duolingo
            ekvivalenti), SAT / ACT, DTM (UZBMB), GPA (4.0 shkalaga normallashtirilgan), Yillik
            byudjet vs kontrakt hamda Tanlangan yo‘nalish mavjudligi.
          </p>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
            <li>
              <strong className="text-foreground">MET (Mos keladi):</strong> Ball universitet minimal
              talabiga teng yoki undan yuqori.
            </li>
            <li>
              <strong className="text-foreground">CLOSE (Yaqin):</strong> Minimal talabdan biroz past
              — chegara oralig‘ida: IELTS ±{FIT_MARGINS.englishIelts.closeMargin}, SAT ±
              {FIT_MARGINS.sat.closeMargin}, DTM ±{FIT_MARGINS.dtm.closeMargin}, GPA ±
              {FIT_MARGINS.gpa.closeMargin}, Byudjet ±${FIT_MARGINS.budgetUSD.closeMargin}.
            </li>
            <li>
              <strong className="text-foreground">NOT_MET (Yetarli emas):</strong> Chegaradan past.
              Majburiy til yoki kirish imtihoni bajarilmasa, umumiy natija{' '}
              <strong className="text-foreground">Past (LOW)</strong> bo‘ladi.
            </li>
          </ul>
        </div>

        <div className="bento-tile space-y-2">
          <span className="bento-label">02 / GPA normallashtirish</span>
          <h2 className="font-display text-lg font-bold">4.0 shkalaga o‘tkazish</h2>
          <p className="text-sm text-muted-foreground">
            O‘zbekiston maktablari (5.0 shkala), 100 balli va 10 balli shkalalar chiziqli formula
            orqali 4.0 shkalaga o‘tkaziladi:{' '}
            <code className="font-mono text-foreground">(GPA / Shkala) * 4.0</code> (masalan, 4.5 /
            5.0 = 3.60 / 4.0).
          </p>
        </div>

        <div className="bento-tile space-y-2">
          <span className="bento-label">03 / Portfolio qoidasi</span>
          <h2 className="font-display text-lg font-bold">Yutuqlar chegarasi</h2>
          <p className="text-sm text-muted-foreground">
            Olimpiada, tadqiqot, loyiha va volontyorlik yutuqlari daraja × tur vaznlari bilan
            hisoblanadi (maksimum {PORTFOLIO_CONFIG.maxBonusPoints} ball). Portfolio ballari faqat
            «Chegarada» natijani «Mos» darajasiga ko‘tarishi mumkin (kamida{' '}
            {PORTFOLIO_CONFIG.upgradeThreshold} ball bo‘lganda), lekin majburiy imtihon talabini
            almashtira olmaydi.
          </p>
        </div>
      </div>
    </div>
  );
}
