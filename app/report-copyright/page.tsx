'use client';

import * as React from 'react';
import Link from 'next/link';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

export default function ReportCopyrightPage() {
  const { toast } = useToast();
  const [reporterEmail, setReporterEmail] = React.useState('');
  const [reason, setReason] = React.useState('');
  const [sourceUrl, setSourceUrl] = React.useState('');
  const [details, setDetails] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType: 'COPYRIGHT',
          reporterEmail: reporterEmail.trim() || undefined,
          reason,
          sourceUrl: sourceUrl.trim() || undefined,
          details,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Shikoyatni yuborib bo'lmadi", 'error');
        return;
      }
      setDone(true);
      toast("Shikoyatingiz qabul qilindi. Admin ko'rib chiqadi.", 'success');
    } catch {
      toast("Tarmoq xatosi", 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div className="border-b border-border pb-6">
        <span className="bento-label">Huquqiy himoya · DMCA / Takedown</span>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Mualliflik huquqi yoki rasm bo&apos;yicha shikoyat
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Agar platformadagi biror rasm, essay yoki iqtibos mualliflik huquqingizni buzsa, tafsilotlarni yuboring — kontent tezkor tekshirilib olib tashlanadi.
        </p>
      </div>

      {done ? (
        <div className="bento-tile space-y-4 p-8 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" strokeWidth={1.5} />
          <h2 className="font-display text-xl font-bold">Murojaatingiz qabul qilindi</h2>
          <p className="text-sm text-muted-foreground">
            Moderatsiya jamoamiz xabaringizni admin kirish qutisida ko&apos;rib chiqadi va zarur bo&apos;lsa materialni darhol yashiradi.
          </p>
          <Link href="/">
            <Button variant="outline">Bosh sahifaga qaytish</Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bento-tile space-y-4">
          <div className="flex items-start gap-2 rounded-2xl border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={1.5} />
            <span>
              Ruxsatsiz rasm yoki matn topilsa, u moderator tasdiqlaguncha darhol saytdan yashiriladi.
            </span>
          </div>

          <div>
            <label className="bento-label mb-1.5 block">Aloqa email (ixtiyoriy)</label>
            <Input
              type="email"
              value={reporterEmail}
              onChange={(e) => setReporterEmail(e.target.value)}
              placeholder="name@example.com"
            />
          </div>

          <div>
            <label className="bento-label mb-1.5 block">Muammo turi / Sabab</label>
            <Input
              required
              minLength={5}
              maxLength={300}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Masalan: Litsenziyasiz kampus surati yoki mualliflik essayim ruxsatsiz joylangan"
            />
          </div>

          <div>
            <label className="bento-label mb-1.5 block">Muammoli sahifa yoki asl manba havolasi</label>
            <Input
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div>
            <label className="bento-label mb-1.5 block">Qo&apos;shimcha tafsilotlar</label>
            <Textarea
              rows={5}
              required
              minLength={10}
              maxLength={1500}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Qaysi universitet sahifasi va qaysi material olib tashlanishi kerakligini yozing..."
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Yuborilmoqda...' : 'Shikoyat yuborish'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
