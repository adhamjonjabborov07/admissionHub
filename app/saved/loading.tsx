import { Skeleton } from '@/components/ui/skeleton';

export default function SavedLoading() {
  return (
    <div className="container mx-auto max-w-7xl space-y-6 px-4 py-8">
      <Skeleton className="h-24 rounded-3xl" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-60 rounded-3xl" />
        <Skeleton className="h-60 rounded-3xl" />
        <Skeleton className="h-60 rounded-3xl" />
      </div>
    </div>
  );
}
