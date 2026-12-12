export default function Loading() {
  return (
    <main className="flex min-h-[70svh] flex-1 items-center justify-center bg-paper px-6">
      <div className="text-center" role="status" aria-live="polite">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.34em] text-[#8a6a45]">
          Welcome to
        </p>
        <p className="mt-3 font-serif text-[clamp(2rem,6vw,3.2rem)] leading-none text-[#1f2a24]">
          St. Benedict
        </p>
        <div className="mx-auto mt-6 h-1 w-40 overflow-hidden rounded-full bg-line">
          <div className="h-full w-1/2 rounded-full bg-accent motion-safe:animate-pulse" />
        </div>
        <p className="mt-4 text-[0.72rem] font-medium uppercase tracking-[0.18em] text-muted">
          Saltley · Birmingham
        </p>
        <span className="sr-only">Loading…</span>
      </div>
    </main>
  );
}
