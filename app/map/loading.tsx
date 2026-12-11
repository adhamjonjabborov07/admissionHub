export default function GlobalMapLoading() {
  return (
    <div className="container mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div data-motion="sweep" className="motion-sweep h-36 rounded-3xl border border-border bg-card" />
      <div data-motion="sweep" className="motion-sweep h-[540px] rounded-3xl border border-border bg-muted" />
    </div>
  );
}
