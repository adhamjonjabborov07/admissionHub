export default function GlobalMapLoading() {
  return (
    <div className="container mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div className="h-36 animate-pulse rounded-3xl border border-border bg-card" />
      <div className="h-[540px] animate-pulse rounded-3xl border border-border bg-muted" />
    </div>
  );
}
