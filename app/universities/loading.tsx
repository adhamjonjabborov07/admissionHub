import { Skeleton } from '@/components/ui/skeleton';

export default function UniversitiesLoading() {
  return (
    <div className="container mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div className="space-y-2 border-b border-border pb-6">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-10 w-72" />
      </div>
      <Skeleton className="h-28 rounded-3xl" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 9 }).map((_, idx) => (
          <Skeleton key={idx} className="h-64 rounded-3xl" />
        ))}
      </div>
    </div>
  );
}
