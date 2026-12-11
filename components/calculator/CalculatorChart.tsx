import { MotionLine } from '@/components/motion/MotionPrimitives';

export interface ChartDatum {
  metric: string;
  Student: number;
  Required: number;
}

export function CalculatorChart({ data }: { data: ChartDatum[] }) {
  const normalize = (value: number) => Math.min(100, Math.max(0, value));
  return <figure className="flex h-full flex-col justify-end gap-2">
    <div className="flex min-h-0 flex-1 gap-2">
      {data.map((item) => <div key={item.metric} className="min-w-0 flex-1">
        <svg viewBox="0 0 40 120" preserveAspectRatio="none" className="h-full w-full text-foreground"
          role="img" aria-label={`${item.metric}. Student ${item.Student}. Required ${item.Required}.`}>
          <rect x="4" y={110 - normalize(item.Student)} width="14" height={normalize(item.Student)}
            rx="2" fill="hsl(var(--primary))"><title>{`Student ${item.Student}`}</title></rect>
          <rect x="22" y={110 - normalize(item.Required)} width="14" height={normalize(item.Required)}
            rx="2" fill="currentColor"><title>{`Required ${item.Required}`}</title></rect>
        </svg>
      </div>)}
    </div>
    <MotionLine />
    <div aria-hidden="true" className="flex justify-around gap-1 text-center text-xs">
      {data.map((item) => <span key={item.metric} className="flex-1">{item.metric}</span>)}
    </div>
    <figcaption className="flex flex-wrap gap-4 text-xs">
      <span><span className="mr-1 inline-block size-2.5 rounded-sm bg-primary" />Student</span>
      <span><span className="mr-1 inline-block size-2.5 rounded-sm bg-foreground" />Required</span>
    </figcaption>
  </figure>;
}
