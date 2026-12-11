import type { CSSProperties } from 'react';

export function CountUp({ value }: { value: number }) {
  return <span className="motion-count" aria-label={String(value)}>
    <span aria-hidden="true">{value}</span>
    <span aria-hidden="true" data-motion-count={value}>{value}</span>
  </span>;
}

export function MotionWords({ text }: { text: string }) {
  return <span data-motion="words">{text.split(' ').map((word, index) =>
    <span key={index} className="inline-block" style={{ '--word-index': index } as CSSProperties}>{word}{'\u00a0'}</span>
  )}</span>;
}

export function MotionLine({ vertical = false }: { vertical?: boolean }) {
  return <svg data-motion="line" aria-hidden="true" viewBox={vertical ? '0 0 4 100' : '0 0 100 4'}
    preserveAspectRatio="none" className={vertical ? 'h-full w-1 text-primary' : 'h-1 w-full text-primary'}>
    <path pathLength={1} d={vertical ? 'M2 0V100' : 'M0 2H100'} stroke="currentColor" strokeWidth={2} fill="none" />
  </svg>;
}
