'use client';

import { useState } from 'react';
import { useLocale } from '@/lib/client-locale';
import { useUserState } from '@/components/layout/Providers';
import { localized } from '@/lib/localized';
import type { FitProfileInput } from '@/lib/fit';

export function Onboarding({ majors, countries }: { majors: string[]; countries: string[] }) {
  const locale = useLocale();
  const copy = (uz: string, ru: string, en: string) => localized(locale, uz, ru, en);
  const { profile, setProfileState } = useUserState();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<FitProfileInput>({});
  const [finished, setFinished] = useState(false);
  const questions = [
    copy('Qaysi yo‘nalishda o‘qimoqchisiz?', 'Какое направление вам интересно?', 'What do you want to study?'),
    copy('Yillik kontrakt uchun byudjetingiz qancha?', 'Каков ваш годовой бюджет на обучение?', 'What is your annual tuition budget?'),
    copy('Qaysi davlatlarda o‘qimoqchisiz?', 'В каких странах вы хотите учиться?', 'Where would you like to study?'),
    copy('IELTS ballingiz qancha?', 'Какой у вас балл IELTS?', 'What is your IELTS score?'),
    copy('Sizga grant kerakmi?', 'Вам нужна стипендия?', 'Do you need a scholarship?'),
  ];
  const progress = (save: boolean) => {
    if (step < 4) {
      setStep(step + 1);
      return;
    }
    if (save || Object.values(draft).some((value) => value != null)) setProfileState({ ...profile, ...draft });
    setFinished(true);
  };
  const fieldClass = 'mt-3 min-h-11 w-full rounded-xl border bg-background px-3 text-sm';

  return (
    <details id="start" className="scroll-mt-20 rounded-2xl border bg-card p-4 open:space-y-4">
      <summary className="cursor-pointer font-semibold">{copy('Shaxsiy moslikni sozlash', 'Настроить подбор', 'Personalize your shortlist')}</summary>
      {finished ? <p role="status" className="text-sm">{copy('Tanlovlaringiz qo‘llandi.', 'Ваши настройки применены.', 'Your preferences are applied.')}</p> : (
        <form onSubmit={(event) => { event.preventDefault(); progress(true); }}>
          <div key={step} className="unipath-enter">
            <progress aria-label={copy('Savollar', 'Вопросы', 'Questions')} value={step + 1} max={5} className="mb-3 h-1.5 w-full accent-[hsl(var(--primary))]" />
            <label className="block text-sm font-semibold" htmlFor="onboarding-answer">{questions[step]}</label>
            {step === 0 && <select id="onboarding-answer" className={fieldClass} value={draft.intendedMajor ?? ''} onChange={(event) => {
              const value = event.target.value;
              setDraft({ ...draft, intendedMajor: value || null, intendedMajors: value ? [value] : [] });
            }}><option value="">—</option>{majors.map((value) => <option key={value}>{value}</option>)}</select>}
            {step === 1 && <input id="onboarding-answer" className={fieldClass} type="number" min="0" max="1000000" step="100" placeholder="USD" value={draft.budgetMaxUSD ?? ''} onChange={(event) => setDraft({ ...draft, budgetMaxUSD: event.target.value === '' ? null : event.target.valueAsNumber })} />}
            {step === 2 && <select id="onboarding-answer" multiple size={4} className={fieldClass} value={draft.targetCountries ?? []} onChange={(event) => setDraft({ ...draft, targetCountries: Array.from(event.target.selectedOptions, (option) => option.value).slice(0, 15) })}>
              {countries.map((value) => <option key={value}>{value}</option>)}
            </select>}
            {step === 3 && <input id="onboarding-answer" className={fieldClass} type="number" min="0" max="9" step="0.5" value={draft.ieltsOverall ?? ''} onChange={(event) => setDraft({ ...draft, ieltsOverall: event.target.value === '' ? null : event.target.valueAsNumber })} />}
            {step === 4 && <select id="onboarding-answer" className={fieldClass} value={draft.needsScholarship == null ? '' : String(draft.needsScholarship)} onChange={(event) => setDraft({ ...draft, needsScholarship: event.target.value === '' ? null : event.target.value === 'true' })}>
              <option value="">—</option><option value="true">{copy('Ha', 'Да', 'Yes')}</option><option value="false">{copy('Yo‘q', 'Нет', 'No')}</option>
            </select>}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="submit" className="min-h-11 rounded-xl bg-foreground px-4 text-sm font-semibold text-background active:scale-95">
              {step === 4 ? copy('Qo‘llash', 'Применить', 'Apply preferences') : copy('Keyingi', 'Далее', 'Next')}
            </button>
            {step > 0 && <button type="button" className="min-h-11 rounded-xl border px-3 text-sm" onClick={() => setStep(step - 1)}>{copy('Orqaga', 'Назад', 'Back')}</button>}
            <button type="button" className="min-h-11 px-2 text-sm underline" onClick={() => setFinished(true)}>{copy('O‘tkazib yuborish', 'Пропустить', 'Skip quiz')}</button>
          </div>
        </form>
      )}
    </details>
  );
}
