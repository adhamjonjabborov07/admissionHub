'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';

const AnswerPanel = dynamic(() => import('./AssistantPanel').then((module) => module.AssistantPanel), { ssr: false });
export type AssistantTopic = readonly [href: string, question: string, answer: string];

export function AssistantLauncher({ topics, label }: { topics: AssistantTopic[]; label: string }) {
  const [open, setOpen] = useState(false);
  return <div className="bento-tile">
    <button type="button" className="min-h-11 rounded-xl border px-4 font-semibold" aria-expanded={open}
      onClick={() => setOpen(!open)}>{label}</button>
    {open && <AnswerPanel topics={topics} />}
  </div>;
}
