import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-24 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <GraduationCap className="h-7 w-7" />
      </div>
      <h1 className="text-3xl font-extrabold">404 — Sahifa topilmadi</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Siz qidirgan sahifa mavjud emas yoki ko‘chirilgan bo‘lishi mumkin.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-[44px] items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
      >
        Bosh sahifaga qaytish
      </Link>
    </div>
  );
}
