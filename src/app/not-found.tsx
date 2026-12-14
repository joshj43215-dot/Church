import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" className="flex min-h-[70svh] flex-1 items-center bg-paper">
      <div className="mx-auto max-w-[900px] px-4 py-20 text-center sm:px-6">
        <p className="eyebrow text-accent-dark">Page not found</p>
        <h1 className="mt-5 font-serif text-[clamp(2.2rem,7vw,4.5rem)] leading-[0.95] tracking-[-0.03em] text-ink">
          This page could not be found.
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-muted">
          The page you’re looking for may have moved, or the link may be incorrect.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center rounded-full bg-forest px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest/90"
          >
            Back to home
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center rounded-full border border-line bg-white/70 px-7 py-3 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent-dark"
          >
            Contact us
          </Link>
        </div>
      </div>
    </main>
  );
}
