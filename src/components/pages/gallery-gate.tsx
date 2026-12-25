"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Reveal } from "@/components/ui/reveal";

export function GalleryGate() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not send code.");
      setStep("code");
      setMessage("If this email is approved, a code has been sent. Please check your inbox.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send code.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not verify code.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not verify code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main id="main-content" className="flex-1 bg-paper">
      <section className="px-4 pb-[var(--section-y)] pt-32 sm:px-6 md:px-10 md:pt-40">
        <div className="mx-auto max-w-[720px]">
          <Reveal>
            <div className="rounded-[2rem] border border-line bg-white/90 p-6 shadow-sm sm:p-8 md:p-10">
              <p className="eyebrow text-accent-dark">Private gallery</p>
              <h1 className="mt-5 font-serif text-[clamp(2rem,6vw,3.8rem)] font-medium leading-[1] tracking-[-0.02em] text-ink">
                Enter access code
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-muted">
                This gallery is private. Approved visitors can request a one-time code by email.
              </p>

              <form onSubmit={step === "email" ? sendCode : verifyCode} className="mt-8 space-y-4">
                <div>
                  <label htmlFor="otp-email" className="mb-2 block text-sm font-semibold text-ink">
                    Email address
                  </label>
                  <input
                    id="otp-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-[1rem] border border-line bg-white px-4 py-3 text-ink outline-none transition focus:border-accent"
                    placeholder="you@example.com"
                  />
                </div>

                {step === "code" ? (
                  <div>
                    <label htmlFor="otp-code" className="mb-2 block text-sm font-semibold text-ink">
                      One-time code
                    </label>
                    <input
                      id="otp-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      required
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      className="w-full rounded-[1rem] border border-line bg-white px-4 py-3 text-ink outline-none transition focus:border-accent"
                      placeholder="6-digit code"
                    />
                  </div>
                ) : null}

                {error ? <p className="text-sm text-red-700">{error}</p> : null}
                {message ? <p className="text-sm text-[#2f6b4f]">{message}</p> : null}

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="site-button !min-h-[48px] !px-7 !py-3 disabled:opacity-60"
                  >
                    {loading ? "Please wait..." : step === "email" ? "Send code" : "Verify code"}
                  </button>
                  {step === "code" ? (
                    <button
                      type="button"
                      onClick={() => { setStep("email"); setCode(""); setMessage(null); setError(null); }}
                      className="site-button-secondary !min-h-[48px] !px-7 !py-3"
                    >
                      Use a different email
                    </button>
                  ) : null}
                </div>
              </form>

              <p className="mt-6 text-xs leading-6 text-muted">
                Access is limited to approved email addresses. Codes expire after 10 minutes.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
