import { Skeleton } from '@/components/ui/skeleton';

export default function CalculatorLoading() {
  return (
    <div className="container mx-auto max-w-7xl space-y-6 px-4 py-8">
      <Skeleton className="h-24 rounded-3xl" />
      <Skeleton className="h-36 rounded-3xl" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-96 rounded-3xl" />
        <Skeleton className="h-96 rounded-3xl lg:col-span-2" />
      </div>
    </div>
  );
}
