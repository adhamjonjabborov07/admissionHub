import { Skeleton } from '@/components/ui/skeleton';

export default function ProfileLoading() {
  return (
    <div className="container mx-auto max-w-4xl space-y-6 px-4 py-8">
      <Skeleton className="h-24 rounded-3xl" />
      <Skeleton className="h-80 rounded-3xl" />
    </div>
  );
}
