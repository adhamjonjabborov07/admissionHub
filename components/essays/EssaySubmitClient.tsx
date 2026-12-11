'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSession } from '@/lib/session-client';
import { AlertTriangle, CheckCircle2, FileText, Lock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';

export interface CompactUniOption {
  id: string;
  slug: string;
  nameUz: string;
  nameEn: string;
  programs: string[];
}

export function EssaySubmitClient({
  universities,
  defaultSlug,
}: {
  universities: CompactUniOption[];
  defaultSlug?: string;
}) {
  const { data: session, status } = useSession();
  const { toast } = useToast();

  const initialUni =
    universities.find((u) => u.slug === defaultSlug) ?? universities[0];

  const [universityId, setUniversityId] = React.useState(initialUni?.id ?? '');
  const [programName, setProgramName] = React.useState(
    initialUni?.programs[0] ?? ''
  );
  const [intakeYear, setIntakeYear] = React.useState(new Date().getFullYear());
  const [promptText, setPromptText] = React.useState('');
  const [essayText, setEssayText] = React.useState('');
  const [admissionResult, setAdmissionResult] = React.useState<
    'ADMITTED' | 'SCHOLARSHIP' | 'ADMITTED_WITH_AID'
  >('ADMITTED');
  const [anonymous, setAnonymous] = React.useState(true);
  const [consentConfirmed, setConsentConfirmed] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [submittedId, setSubmittedId] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const selectedUni = universities.find((u) => u.id === universityId);

  const handleUniChange = (newId: string) => {
    setUniversityId(newId);
    const found = universities.find((u) => u.id === newId);
    if (found && found.programs.length > 0) {
      setProgramName(found.programs[0]);
    }
  };

  const wordCount = React.useMemo(() => {
    const trimmed = essayText.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [essayText]);

  const submitEssay = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!consentConfirmed) {
      setErrorMsg("Davom etish uchun mualliflik va rozilik bandini tasdiqlang.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/essays', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          universityId,
          programName,
          intakeYear: Number(intakeYear),
          promptText,
          essayText,
          admissionResult,
          anonymous,
          consentConfirmed: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        const msg = json.error || "Essayni saqlab bo'lmadi.";
        setErrorMsg(msg);
        toast(msg, 'error');
        return;
      }
      setSubmittedId(json.essay?.id ?? 'submitted');
      toast("Essay moderatsiya navbatiga yuborildi!", 'success');
    } catch {
      setErrorMsg("Tarmoq xatosi. Qayta urinib ko'ring.");
    } finally {
      setSubmitting(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="bento-tile py-12 text-center text-sm text-muted-foreground">
        Yuklanmoqda...
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="bento-tile space-y-4 p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-muted">
          <Lock className="h-5 w-5 text-primary" strokeWidth={1.5} />
        </div>
        <h1 className="font-display text-2xl font-bold">
          Qabul essayini ulashish uchun tizimga kiring
        </h1>
        <p className="mx-auto max-w-lg text-sm text-muted-foreground">
          Faqat ro&apos;yxatdan o&apos;tgan foydalanuvchilar essay topshirishi mumkin. Istasangiz essayni anonim tarzda nashr qilishingiz va keyinchalik bir bosishda o&apos;chirib tashlashingiz mumkin.
        </p>
        <div className="pt-2">
          <Link href="/auth/login?callbackUrl=/essays/submit">
            <Button>Tizimga kirish</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (submittedId) {
    return (
      <div className="bento-tile space-y-4 p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="h-6 w-6" strokeWidth={1.5} />
        </div>
        <h1 className="font-display text-2xl font-bold">
          Essayingiz moderatsiyaga qabul qilindi
        </h1>
        <p className="mx-auto max-w-lg text-sm text-muted-foreground">
          Moderatorlar tekshiruvidan so&apos;ng u universitetning &ldquo;Essaylar&rdquo; bo&apos;limida e&apos;lon qilinadi. Shaxsiy kabinetingizdan istalgan vaqtda uni o&apos;chirib tashlashingiz mumkin.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/profile">
            <Button variant="outline">Profilimda ko&apos;rish</Button>
          </Link>
          {selectedUni && (
            <Link href={`/universities/${selectedUni.slug}?tab=essays`}>
              <Button>Universitet sahifasiga o&apos;tish</Button>
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submitEssay} className="space-y-6">
      <div className="rounded-3xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm">
        <p className="flex items-center gap-2 font-semibold text-foreground">
          <AlertTriangle className="h-4 w-4 text-amber-600" strokeWidth={1.5} />
          Plagiat va maxfiylik qoidalari
        </p>
        <p className="mt-1.5 text-muted-foreground">
          Faqat o&apos;zingiz yozgan va bakalavr qabulida topshirgan essayingizni yuboring. Telefon raqam, email, passport raqami yoki manzil kabi shaxsiy ma&apos;lumotlarni kiritmang.
        </p>
      </div>

      <div className="bento-tile space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="bento-label mb-1.5 block">Universitet</label>
            <Select
              value={universityId}
              onChange={(e) => handleUniChange(e.target.value)}
              required
            >
              {universities.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nameUz}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="bento-label mb-1.5 block">Bakalavr yo&apos;nalishi</label>
            <Input
              value={programName}
              onChange={(e) => setProgramName(e.target.value)}
              placeholder="Masalan: Computer Science"
              list="program-suggestions"
              required
              minLength={2}
              maxLength={120}
            />
            {selectedUni && selectedUni.programs.length > 0 && (
              <datalist id="program-suggestions">
                {selectedUni.programs.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            )}
          </div>

          <div>
            <label className="bento-label mb-1.5 block">Qabul yili</label>
            <Input
              type="number"
              min={2015}
              max={new Date().getFullYear() + 1}
              value={intakeYear}
              onChange={(e) => setIntakeYear(Number(e.target.value))}
              required
            />
          </div>

          <div>
            <label className="bento-label mb-1.5 block">Qabul natijasi</label>
            <Select
              value={admissionResult}
              onChange={(e) =>
                setAdmissionResult(
                  e.target.value as 'ADMITTED' | 'SCHOLARSHIP' | 'ADMITTED_WITH_AID'
                )
              }
            >
              <option value="ADMITTED">Qabul qilingan (Admitted)</option>
              <option value="SCHOLARSHIP">Grant bilan qabul (Scholarship)</option>
              <option value="ADMITTED_WITH_AID">Moliyaviy yordam bilan qabul</option>
            </Select>
          </div>
        </div>

        <div>
          <label className="bento-label mb-1.5 block">Rasmiy savol (Prompt)</label>
          <Textarea
            rows={2}
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="Masalan: Describe a world you come from and how it shaped your ambitions..."
            required
            minLength={10}
            maxLength={1000}
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="bento-label">Essay matni</label>
            <span className="font-mono text-xs text-muted-foreground">
              {wordCount} so&apos;z
            </span>
          </div>
          <Textarea
            rows={12}
            value={essayText}
            onChange={(e) => setEssayText(e.target.value)}
            placeholder="Essay matnini bu yerga joylashtiring (kamida 150 ta belgi)..."
            required
            minLength={150}
            maxLength={12000}
          />
        </div>

        <div className="space-y-3 rounded-2xl border border-border bg-muted/30 p-4 text-sm">
          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
              className="mt-1 h-4 w-4 accent-primary"
            />
            <span>
              <strong>Anonim tarzda nashr qilish</strong> — ismim o&apos;rniga &ldquo;Anonim talaba&rdquo; ko&apos;rsatilsin.
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={consentConfirmed}
              onChange={(e) => setConsentConfirmed(e.target.checked)}
              required
              className="mt-1 h-4 w-4 accent-primary"
            />
            <span>
              <ShieldCheck className="mr-1 inline h-4 w-4 text-primary" strokeWidth={1.5} />
              <strong>Men bu essayni o&apos;zim yozganimni tasdiqlayman</strong> va boshqa talabalarning o&apos;rganishi uchun UniPath platformasida e&apos;lon qilishga roziman (istalgan vaqtda o&apos;chirish huquqi saqlanadi).{' '}
              <Link href="/content-policy" className="underline decoration-primary">
                Kontent qoidalari
              </Link>
              .
            </span>
          </label>
        </div>

        {errorMsg && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-700 dark:text-rose-400">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <FileText className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
            Moderatsiyadan o&apos;tgandan so&apos;ng nashr qilinadi
          </span>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Yuborilmoqda...' : 'Moderatsiyaga yuborish'}
          </Button>
        </div>
      </div>
    </form>
  );
}
