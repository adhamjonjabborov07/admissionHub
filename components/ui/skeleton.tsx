import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn('motion-sweep rounded-2xl bg-muted', className)}
      data-motion="sweep"
      aria-hidden="true"
    />
  );
}
