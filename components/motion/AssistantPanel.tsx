'use client';

import { useEffect, useState } from 'react';
import { useLocale } from '@/lib/client-locale';
import { localized } from '@/lib/localized';
import type { AssistantTopic } from './AssistantLauncher';

export function AssistantPanel({ topics }: { topics: AssistantTopic[] }) {
  const locale = useLocale();
  const [selected, select] = useState<AssistantTopic | null>(null);
  const [query, setQuery] = useState('');
  const [text, setText] = useState('');
  const copy = (uz: string, ru: string, en: string) => localized(locale, uz, ru, en);
  const answer = selected?.[2] ?? '';

  useEffect(() => {
    if (!answer) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = () => preference.matches || document.documentElement.hasAttribute('data-reduce-motion');
    if (reduced()) { setText(answer); return; }
    const tokens = answer.split(/(?<=\s)/);
    let index = 0;
    setText('');
    const timer = window.setInterval(() => {
      if (reduced() || index >= tokens.length - 1) {
        setText(answer);
        window.clearInterval(timer);
      } else {
        const token = tokens[index++];
        setText((snapshot) => snapshot + token);
      }
    }, 38);
    return () => window.clearInterval(timer);
  }, [answer]);

  const selectForQuery = () => {
    const tokens = query.toLowerCase().match(/[a-z0-9\u0400-\u04ff]+/g) ?? [];
    const score = (topic: AssistantTopic) => tokens.filter((token) => token.length >= 3 && topic.slice(1).join(' ').toLowerCase().includes(token)).length;
    const result = [...topics].sort((a, b) => score(b) - score(a))[0];
    if (result && score(result) > 0) select(result);
    else select(['/universities', query, copy('Universitetni katalogdan qidirib, rasmiy qabul talablarini tekshiring.',
      'Найдите университет в каталоге и проверьте официальные требования.',
      'Find the university in the catalog and check its official admissions requirements.')]);
  };
  return <section className="mt-4 space-y-4">
    <form className="flex flex-wrap gap-2" onSubmit={(event) => { event.preventDefault(); selectForQuery(); }}>
      <input required value={query} maxLength={240} onChange={(event) => setQuery(event.target.value)}
        aria-label={copy('Qabul savoli', 'Вопрос о поступлении', 'Admissions question')} className="min-h-11 min-w-0 flex-1 rounded-xl border bg-background px-3" />
      <button type="submit" className="min-h-11 rounded-xl bg-foreground px-3 font-semibold text-background">
        {copy('So‘rash', 'Спросить', 'Ask')}
      </button>
    </form>
    <div className="flex flex-wrap gap-2">
      {topics.map((topic) => <button type="button" key={topic[0]} className="rounded-xl border px-3 py-2 text-sm"
        onClick={() => select(topic)}>{topic[1]}</button>)}
    </div>
    {selected && <div className="space-y-2 rounded-xl border bg-background p-3">
      <div className="grid text-sm leading-relaxed">
        <span className="invisible col-start-1 row-start-1" aria-hidden="true">{answer}</span>
        <span aria-hidden="true" data-assistant-stream className="col-start-1 row-start-1 break-words">{text}{text !== answer && <span className="motion-caret" />}</span>
        <span className="sr-only" role="status">{answer}</span>
      </div>
      <a href={selected[0]} className="text-sm font-semibold underline">{copy('Manbani ochish', 'Открыть источник', 'Open source')}</a>
    </div>}
  </section>;
}
