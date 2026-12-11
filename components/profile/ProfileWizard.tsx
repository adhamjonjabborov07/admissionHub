'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut, useSession } from '@/lib/session-client';
import { useTranslations } from '@/lib/client-locale';
import { Plus, Trash2, CheckCircle2, ArrowRight, ArrowLeft, ShieldAlert } from 'lucide-react';
import { normalizeGpaTo4 } from '@/lib/fit';
import type { FitProfileInput } from '@/lib/fit';
import { MAJOR_CATEGORIES } from '@/lib/major-categories';
import { useUserState } from '@/components/layout/Providers';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Stepper } from '@/components/university/Timeline';
import { useToast } from '@/components/ui/toast';
import { MyContentRemovalCard } from '@/components/profile/MyContentRemovalCard';
import { clearPersonalizationStorage } from '@/lib/guest-storage';

interface AchievementForm {
  type: 'OLYMPIAD' | 'VOLUNTEERING' | 'PROJECT' | 'RESEARCH' | 'SPORT' | 'ARTS' | 'WORK' | 'OTHER';
  level: 'SCHOOL' | 'REGIONAL' | 'NATIONAL' | 'INTERNATIONAL';
  title: string;
  year: number;
  description: string;
}

const COUNTRY_OPTIONS = [
  'Uzbekistan',
  'Kazakhstan',
  'South Korea',
  'Germany',
  'Turkey',
  'Hungary',
  'United Arab Emirates',
  'Russia',
  'China',
];

export function ProfileWizard() {
  const t = useTranslations('profile');
  const tAuth = useTranslations('auth');
  const { status } = useSession();
  const router = useRouter();
  const { toast } = useToast();
  const { profile, setProfileState, isLoaded } = useUserState();

  const [step, setStep] = React.useState(0);
  const [form, setForm] = React.useState<{
    gpa: string;
    gpaScale: number;
    ieltsOverall: string;
    toeflTotal: string;
    duolingo: string;
    satTotal: string;
    actScore: string;
    dtmScore: string;
    intendedMajor: string;
    intendedMajors: string[];
    budgetMaxUSD: string;
    targetCountries: string[];
    achievements: AchievementForm[];
  }>({
    gpa: '',
    gpaScale: 5,
    ieltsOverall: '',
    toeflTotal: '',
    duolingo: '',
    satTotal: '',
    actScore: '',
    dtmScore: '',
    intendedMajor: '',
    intendedMajors: [],
    budgetMaxUSD: '',
    targetCountries: [],
    achievements: [],
  });

  const [initialized, setInitialized] = React.useState(false);
  const [saveMessage, setSaveMessage] = React.useState('');
  const [validationError, setValidationError] = React.useState('');

  React.useEffect(() => {
    if (!isLoaded || initialized) return;
    if (profile) {
      setForm({
        gpa: profile.gpa !== null && profile.gpa !== undefined ? String(profile.gpa) : '',
        gpaScale: profile.gpaScale ?? 5,
        ieltsOverall:
          profile.ieltsOverall !== null && profile.ieltsOverall !== undefined
            ? String(profile.ieltsOverall)
            : '',
        toeflTotal:
          profile.toeflTotal !== null && profile.toeflTotal !== undefined
            ? String(profile.toeflTotal)
            : '',
        duolingo:
          profile.duolingo !== null && profile.duolingo !== undefined
            ? String(profile.duolingo)
            : '',
        satTotal:
          profile.satTotal !== null && profile.satTotal !== undefined
            ? String(profile.satTotal)
            : '',
        actScore:
          profile.actScore !== null && profile.actScore !== undefined
            ? String(profile.actScore)
            : '',
        dtmScore:
          profile.dtmScore !== null && profile.dtmScore !== undefined
            ? String(profile.dtmScore)
            : '',
        intendedMajor: profile.intendedMajor ?? '',
        intendedMajors:
          profile.intendedMajors ??
          (profile.intendedMajor ? [profile.intendedMajor] : []),
        budgetMaxUSD:
          profile.budgetMaxUSD !== null && profile.budgetMaxUSD !== undefined
            ? String(profile.budgetMaxUSD)
            : '',
        targetCountries:
          (profile as FitProfileInput & { targetCountries?: string[] }).targetCountries ?? [],
        achievements: (profile.achievements ?? []).map((a) => ({
          type: (a.type as AchievementForm['type']) || 'OLYMPIAD',
          level: (a.level as AchievementForm['level']) || 'NATIONAL',
          title: a.title || '',
          year: (a as { year?: number }).year || 2026,
          description: (a as { description?: string }).description || '',
        })),
      });
    }
    setInitialized(true);
  }, [isLoaded, initialized, profile]);

  const toNum = (v: string) => (v.trim() === '' ? null : Number(v));

  const buildPayload = React.useCallback(() => {
    return {
      gpa: toNum(form.gpa),
      gpaScale: form.gpaScale,
      ieltsOverall: toNum(form.ieltsOverall),
      toeflTotal: toNum(form.toeflTotal),
      duolingo: toNum(form.duolingo),
      satTotal: toNum(form.satTotal),
      actScore: toNum(form.actScore),
      dtmScore: toNum(form.dtmScore),
      intendedMajor: form.intendedMajor.trim() || form.intendedMajors[0] || null,
      intendedMajors: form.intendedMajors.slice(0, 3),
      budgetMaxUSD: toNum(form.budgetMaxUSD),
      targetCountries: form.targetCountries,
      needsScholarship: profile?.needsScholarship ?? null,
      achievements: form.achievements.filter((a) => a.title.trim().length >= 2),
    };
  }, [form, profile?.needsScholarship]);

  // Autosave with debounce
  const initializedPayload = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (!initialized) return;
    const payload = buildPayload();
    const serialized = JSON.stringify(payload);
    if (initializedPayload.current === null) {
      initializedPayload.current = serialized;
      return;
    }
    if (serialized === initializedPayload.current) return;
    let cancelled = false;
    const handle = setTimeout(async () => {
      const { profileSchema } = await import('@/lib/validations');
      if (cancelled) return;
      const parsed = profileSchema.safeParse(payload);
      if (!parsed.success) {
        setValidationError(parsed.error.issues[0]?.message || 'Check fields');
        return;
      }
      initializedPayload.current = serialized;
      setValidationError('');
      setProfileState(parsed.data);

      if (status === 'authenticated') {
        const res = await fetch('/api/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(parsed.data),
        });
        if (res.ok) setSaveMessage(t('autosaved'));
      } else {
        setSaveMessage(t('autosaved'));
      }
    }, 600);

    return () => { cancelled = true; clearTimeout(handle); };
  }, [form, initialized, buildPayload, setProfileState, status, t]);

  const completeness = React.useMemo(() => {
    const checks = [
      Boolean(form.gpa),
      Boolean(form.ieltsOverall || form.toeflTotal || form.duolingo),
      Boolean(form.satTotal || form.actScore || form.dtmScore),
      Boolean(form.intendedMajor.trim()),
      Boolean(form.budgetMaxUSD),
      form.achievements.length > 0,
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [form]);

  const normalizedGpa = normalizeGpaTo4(toNum(form.gpa), form.gpaScale);

  const addAchievement = () => {
    setForm((prev) => ({
      ...prev,
      achievements: [
        ...prev.achievements,
        {
          type: 'OLYMPIAD',
          level: 'NATIONAL',
          title: '',
          year: 2026,
          description: '',
        },
      ],
    }));
  };

  const removeAchievement = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      achievements: prev.achievements.filter((_, i) => i !== idx),
    }));
  };

  const toggleMajorCategory = (category: string) => {
    setForm((prev) => {
      const exists = prev.intendedMajors.includes(category);
      if (exists) {
        const next = prev.intendedMajors.filter((m) => m !== category);
        return {
          ...prev,
          intendedMajors: next,
          intendedMajor: next[0] ?? '',
        };
      }
      if (prev.intendedMajors.length >= 3) {
        toast('Maksimum 3 ta yo‘nalish tanlash mumkin', 'info');
        return prev;
      }
      const next = [...prev.intendedMajors, category];
      return {
        ...prev,
        intendedMajors: next,
        intendedMajor: prev.intendedMajor || next[0] || '',
      };
    });
  };

  const toggleCountry = (c: string) => {
    setForm((prev) => ({
      ...prev,
      targetCountries: prev.targetCountries.includes(c)
        ? prev.targetCountries.filter((x) => x !== c)
        : [...prev.targetCountries, c],
    }));
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm(tAuth('deleteAccountConfirm'))) return;
    const res = await fetch('/api/account', { method: 'DELETE' });
    if (res.ok) {
      clearPersonalizationStorage();
      toast('Hisob o‘chirildi', 'info');
      await signOut({ callbackUrl: '/' });
    }
  };

  const stepLabels = [
    t('steps.academics'),
    t('steps.tests'),
    t('steps.achievements'),
    t('steps.preferences'),
  ];

  return (
    <div className="container mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{t('title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>
        {saveMessage ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
            <CheckCircle2 className="h-4 w-4" />
            {saveMessage}
          </span>
        ) : null}
      </div>

      {status === 'unauthenticated' ? (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-sm sm:flex-row sm:items-center">
          <span className="text-foreground">{t('guestBanner')}</span>
          <Link
            href="/auth/register"
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground"
          >
            {tAuth('registerBtn')}
          </Link>
        </div>
      ) : null}

      {/* Completeness meter */}
      <Card>
        <CardContent className="pt-5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span>{t('completeness')}</span>
            <span className="text-primary">{completeness}%</span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${completeness}%` }}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <Stepper steps={stepLabels} currentStep={step} onStepClick={setStep} />
        </CardHeader>
        <CardContent className="space-y-6">
          {validationError ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200">
              {validationError}
            </div>
          ) : null}

          {step === 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="prof-scale" className="text-xs font-semibold">
                  {t('gpaScale')}
                </label>
                <Select
                  id="prof-scale"
                  value={String(form.gpaScale)}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, gpaScale: Number(e.target.value) }))
                  }
                >
                  <option value="5">5.0 (O‘zbekiston maktab/litsey)</option>
                  <option value="4">4.0</option>
                  <option value="100">100</option>
                  <option value="10">10</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="prof-gpa" className="text-xs font-semibold">
                  {t('gpa')}
                </label>
                <Input
                  id="prof-gpa"
                  type="number"
                  step="0.01"
                  min={0}
                  max={form.gpaScale}
                  value={form.gpa}
                  onChange={(e) => setForm((prev) => ({ ...prev, gpa: e.target.value }))}
                  placeholder={`e.g. ${form.gpaScale === 5 ? '4.5' : '3.6'}`}
                />
                {normalizedGpa !== null ? (
                  <p className="text-xs text-muted-foreground">
                    {t('normalizedGpa')}: <strong>{normalizedGpa.toFixed(2)} / 4.0</strong>
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="prof-ielts" className="text-xs font-semibold">
                  {t('ielts')}
                </label>
                <Input
                  id="prof-ielts"
                  type="number"
                  step="0.5"
                  min={0}
                  max={9}
                  value={form.ieltsOverall}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, ieltsOverall: e.target.value }))
                  }
                  placeholder="6.5"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="prof-toefl" className="text-xs font-semibold">
                  {t('toefl')}
                </label>
                <Input
                  id="prof-toefl"
                  type="number"
                  min={0}
                  max={120}
                  value={form.toeflTotal}
                  onChange={(e) => setForm((prev) => ({ ...prev, toeflTotal: e.target.value }))}
                  placeholder="85"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="prof-det" className="text-xs font-semibold">
                  {t('duolingo')}
                </label>
                <Input
                  id="prof-det"
                  type="number"
                  min={10}
                  max={160}
                  value={form.duolingo}
                  onChange={(e) => setForm((prev) => ({ ...prev, duolingo: e.target.value }))}
                  placeholder="115"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="prof-sat" className="text-xs font-semibold">
                  {t('sat')}
                </label>
                <Input
                  id="prof-sat"
                  type="number"
                  min={400}
                  max={1600}
                  value={form.satTotal}
                  onChange={(e) => setForm((prev) => ({ ...prev, satTotal: e.target.value }))}
                  placeholder="1280"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="prof-act" className="text-xs font-semibold">
                  {t('act')}
                </label>
                <Input
                  id="prof-act"
                  type="number"
                  min={1}
                  max={36}
                  value={form.actScore}
                  onChange={(e) => setForm((prev) => ({ ...prev, actScore: e.target.value }))}
                  placeholder="27"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="prof-dtm" className="text-xs font-semibold">
                  {t('dtm')}
                </label>
                <Input
                  id="prof-dtm"
                  type="number"
                  step="0.1"
                  min={0}
                  max={189}
                  value={form.dtmScore}
                  onChange={(e) => setForm((prev) => ({ ...prev, dtmScore: e.target.value }))}
                  placeholder="150"
                />
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              {form.achievements.map((ach, idx) => (
                <div
                  key={idx}
                  className="space-y-3 rounded-2xl border border-border bg-muted/30 p-4"
                >
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Select
                      aria-label={t('achType')}
                      value={ach.type}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          achievements: prev.achievements.map((a, i) =>
                            i === idx
                              ? { ...a, type: e.target.value as AchievementForm['type'] }
                              : a
                          ),
                        }))
                      }
                    >
                      <option value="OLYMPIAD">OLYMPIAD</option>
                      <option value="RESEARCH">RESEARCH</option>
                      <option value="PROJECT">PROJECT</option>
                      <option value="VOLUNTEERING">VOLUNTEERING</option>
                      <option value="WORK">WORK</option>
                      <option value="SPORT">SPORT</option>
                      <option value="ARTS">ARTS</option>
                      <option value="OTHER">OTHER</option>
                    </Select>

                    <Select
                      aria-label={t('achLevel')}
                      value={ach.level}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          achievements: prev.achievements.map((a, i) =>
                            i === idx
                              ? { ...a, level: e.target.value as AchievementForm['level'] }
                              : a
                          ),
                        }))
                      }
                    >
                      <option value="SCHOOL">SCHOOL</option>
                      <option value="REGIONAL">REGIONAL</option>
                      <option value="NATIONAL">NATIONAL</option>
                      <option value="INTERNATIONAL">INTERNATIONAL</option>
                    </Select>

                    <Input
                      type="number"
                      min={2010}
                      max={2030}
                      value={ach.year}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          achievements: prev.achievements.map((a, i) =>
                            i === idx ? { ...a, year: Number(e.target.value) || 2026 } : a
                          ),
                        }))
                      }
                      aria-label={t('achYear')}
                    />
                  </div>

                  <Input
                    value={ach.title}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        achievements: prev.achievements.map((a, i) =>
                          i === idx ? { ...a, title: e.target.value } : a
                        ),
                      }))
                    }
                    placeholder={t('achTitle')}
                  />

                  <div className="flex items-start gap-2">
                    <Textarea
                      value={ach.description}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          achievements: prev.achievements.map((a, i) =>
                            i === idx ? { ...a, description: e.target.value } : a
                          ),
                        }))
                      }
                      placeholder={t('achDesc')}
                      className="min-h-[60px]"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Remove achievement"
                      onClick={() => removeAchievement(idx)}
                    >
                      <Trash2 className="h-4 w-4 text-rose-600" />
                    </Button>
                  </div>
                </div>
              ))}

              <Button variant="outline" onClick={addAchievement}>
                <Plus className="h-4 w-4" />
                {t('addAchievement')}
              </Button>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="prof-major" className="text-xs font-semibold">
                    {t('intendedMajor')}
                  </label>
                  <Input
                    id="prof-major"
                    value={form.intendedMajor}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, intendedMajor: e.target.value }))
                    }
                    placeholder="Computer Science"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="prof-budget" className="text-xs font-semibold">
                    {t('budgetMax')}
                  </label>
                  <Input
                    id="prof-budget"
                    type="number"
                    min={0}
                    step={100}
                    value={form.budgetMaxUSD}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, budgetMaxUSD: e.target.value }))
                    }
                    placeholder="5000"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">
                    Yo&apos;nalishlar (3 tagacha)
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {form.intendedMajors.length}/3
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {MAJOR_CATEGORIES.map((cat) => {
                    const selected = form.intendedMajors.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleMajorCategory(cat)}
                        className={`min-h-[38px] rounded-xl border px-3 text-xs font-semibold transition-colors ${
                          selected
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-card text-foreground hover:bg-muted'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold">{t('targetCountries')}</div>
                <div className="flex flex-wrap gap-2">
                  {COUNTRY_OPTIONS.map((c) => {
                    const selected = form.targetCountries.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => toggleCountry(c)}
                        className={`min-h-[38px] rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                          selected
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-card text-foreground hover:bg-muted'
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}

          <div className="flex items-center justify-between border-t border-border pt-4">
            <Button
              variant="outline"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              <ArrowLeft className="h-4 w-4" />
              {t('prevStep')}
            </Button>

            {step < 3 ? (
              <Button onClick={() => setStep((s) => Math.min(3, s + 1))}>
                {t('nextStep')}
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={() => router.push('/calculator')}>
                {t('saveCloud')} → Calculator
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {status === 'authenticated' ? (
        <>
          <MyContentRemovalCard />
          <Card className="border-rose-200 dark:border-rose-900">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base text-rose-700 dark:text-rose-400">
                <ShieldAlert className="h-4 w-4" />
                Privacy & Data Control
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button variant="destructive" size="sm" onClick={handleDeleteAccount}>
                {tAuth('deleteAccount')}
              </Button>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}
