import Link from "next/link";

export default function NotFound() {
  return (
    <main className="site-theme-root flex min-h-[100svh] items-center justify-center bg-paper px-6 text-ink">
      <div className="w-full max-w-xl text-center">
        <p className="eyebrow text-accent-dark">Page not found</p>
        <p className="mt-6 font-serif text-[clamp(3.5rem,18vw,7rem)] font-medium leading-none tracking-[-0.03em] text-ink">
          404
        </p>
        <h1 className="mt-4 font-serif text-[clamp(1.6rem,6vw,2.6rem)] leading-tight text-ink">
          This page could not be found.
        </h1>
        <p className="mt-5 text-base leading-8 text-muted">
          The page may have moved, or the link may be out of date.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center justify-center rounded-full bg-[var(--accent,#2a7a4f)] px-7 py-3.5 text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:brightness-105"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
