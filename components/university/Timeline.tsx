import { Check } from 'lucide-react';
import { MotionLine } from '@/components/motion/MotionPrimitives';

export interface TimelineStepItem {
  order: number;
  title: string;
  description: string;
}

export function Timeline({ steps }: { steps: TimelineStepItem[] }) {
  return (
    <ol className="relative space-y-4 border-l border-border pl-6">
      <li className="pointer-events-none absolute -left-0.5 top-2 bottom-2" aria-hidden="true"><MotionLine vertical /></li>
      {steps.map((step) => (
        <li key={step.order} className="relative">
          <span className="absolute -left-[35px] flex h-6 w-6 items-center justify-center rounded-full border border-border bg-card font-mono text-[11px] font-bold text-foreground">
            {String(step.order).padStart(2, '0')}
          </span>
          <div className="rounded-2xl border border-border bg-background p-4">
            <h4 className="font-display text-sm font-bold tracking-tight text-foreground">
              {step.title}
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {step.description}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function Stepper({
  steps,
  currentStep,
  onStepClick,
}: {
  steps: string[];
  currentStep: number;
  onStepClick?: (idx: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
      {steps.map((label, idx) => {
        const done = idx < currentStep;
        const active = idx === currentStep;
        return (
          <button
            key={label}
            type="button"
            onClick={onStepClick ? () => onStepClick(idx) : undefined}
            className="flex min-h-[44px] flex-1 items-center gap-2 rounded-2xl px-2 py-1 text-left transition-colors hover:bg-muted"
          >
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                done
                  ? 'bg-emerald-600 text-white'
                  : active
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-border bg-card text-muted-foreground'
              }`}
            >
              {done ? <Check className="h-3.5 w-3.5" strokeWidth={1.5} /> : idx + 1}
            </span>
            <span
              className={`text-xs font-semibold sm:text-sm ${
                active ? 'text-foreground' : 'text-muted-foreground'
              }`}
            >
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
