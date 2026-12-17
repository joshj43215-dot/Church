"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, LockKeyhole } from "lucide-react";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        throw new Error("Incorrect password");
      }

      router.refresh();
    } catch {
      setError("Incorrect password. Try again.");
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-cream lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-forest lg:block">
        <Image quality={100}
          src="/images/hero-church.jpg"
          alt="Church building"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 52vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(12,28,20,0.88)_0%,rgba(12,28,20,0.45)_100%)]" />

        <div className="relative flex h-full flex-col justify-between p-14 text-white">
          <p className="font-serif text-3xl tracking-tight">St. Benedict Mission</p>

          <div className="max-w-xl">
            <p className="eyebrow text-accent">Site editor</p>
            <h1 className="mt-6 font-serif text-[clamp(3rem,5vw,5.5rem)] font-medium leading-[0.95] tracking-[-0.03em]">
              Shape every detail.
            </h1>
            <p className="mt-7 max-w-md text-base leading-8 text-white/65">
              Edit copy, images, sections, colors, mobile spacing, and seasonal themes without
              touching code.
            </p>
          </div>

          <p className="text-xs uppercase tracking-[0.2em] text-white/40">
            Fluid content studio
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-16 md:px-12">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted transition-colors hover:text-accent-dark"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.7} />
            Back to site
          </Link>

          <div className="mt-14 grid h-14 w-14 place-items-center rounded-full bg-forest text-white">
            <LockKeyhole className="h-5 w-5" strokeWidth={1.7} />
          </div>

          <h2 className="mt-8 font-serif text-5xl font-medium leading-none text-ink">Admin login</h2>
          <p className="mt-4 text-sm leading-7 text-muted">
            Enter the site editor password stored in your environment settings.
          </p>

          <form onSubmit={handleSubmit} className="mt-10 space-y-5">
            <div>
              <label htmlFor="admin-password" className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={visible ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  autoFocus
                  required
                  className="w-full rounded-[var(--radius-card)] border border-line bg-white px-4 py-4 pr-12 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent focus:ring-1 focus:ring-accent"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setVisible((current) => !current)}
                  aria-label={visible ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-ink"
                >
                  {visible ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.7} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.7} />
                  )}
                </button>
              </div>
            </div>

            {error ? <p className="text-sm text-red-600">{error}</p> : null}

            <button
              type="submit"
              disabled={busy}
              className="site-button w-full rounded-full bg-forest px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "Signing in…" : "Open editor"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
