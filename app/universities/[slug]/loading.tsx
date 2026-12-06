import { Skeleton } from '@/components/ui/skeleton';

export default function UniversityDetailLoading() {
  return (
    <div className="container mx-auto max-w-7xl space-y-6 px-4 py-8">
      <Skeleton className="h-40 rounded-3xl" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Skeleton className="h-32 rounded-3xl" />
        <Skeleton className="h-32 rounded-3xl" />
        <Skeleton className="h-32 rounded-3xl" />
        <Skeleton className="h-32 rounded-3xl" />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        <Skeleton className="h-64 rounded-3xl lg:col-span-2" />
        <Skeleton className="h-64 rounded-3xl lg:col-span-2" />
      </div>
    </div>
  );
}
