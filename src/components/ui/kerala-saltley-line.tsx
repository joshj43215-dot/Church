"use client";

import { useEffect, useRef, useState } from "react";

function IndiaShape({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 140" className={className} aria-label="India map" role="img">
      <path
        d="M38 10 L48 8 L58 12 L67 10 L74 16 L82 18 L86 28 L92 34 L96 44 L100 52 L96 60 L98 70 L92 78 L86 84 L78 92 L72 102 L66 114 L60 126 L56 132 L52 126 L48 114 L44 102 L40 92 L34 84 L28 76 L24 66 L20 56 L18 46 L22 36 L28 26 L34 18 Z"
        fill="currentColor"
        opacity="0.12"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {/* Kerala highlight (south-west coast) */}
      <circle cx="52" cy="112" r="4.5" fill="var(--accent)" />
      <circle cx="52" cy="112" r="8" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.5" />
    </svg>
  );
}

function UKShape({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 140" className={className} aria-label="United Kingdom map" role="img">
      <path
        d="M52 18 L60 14 L68 16 L74 24 L72 32 L78 38 L84 44 L80 52 L74 56 L76 64 L70 70 L72 78 L66 86 L60 92 L56 100 L52 108 L48 116 L44 110 L40 100 L44 92 L40 84 L36 76 L34 68 L30 60 L34 52 L30 44 L36 36 L42 30 L46 24 Z"
        fill="currentColor"
        opacity="0.12"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <circle cx="62" cy="86" r="4.5" fill="var(--accent)" />
      <circle cx="62" cy="86" r="8" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.5" />
    </svg>
  );
}

export function KeralaSaltleyLine() {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setProgress(1);
      return;
    }
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height * 0.4)));
      setProgress(p);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const dash = 520;
  return (
    <div ref={ref} className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 py-6">
      <div className="border border-line bg-paper/70 px-4 py-5 sm:px-6">
        <div className="grid items-center gap-4 md:grid-cols-[140px_1fr_140px] md:gap-6">
          <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-2">
            <IndiaShape className="h-24 w-20 text-ink sm:h-28 sm:w-24" />
            <div>
              <p className="text-base font-semibold text-ink">Kerala</p>
              <p className="text-sm text-muted">India</p>
            </div>
          </div>

          <div className="px-1">
            <p className="mb-2 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-dark">
              Kerala to UK
            </p>
            <svg viewBox="0 0 600 80" className="h-16 w-full" aria-hidden="true">
              <path
                d="M20 55 C 120 10, 180 70, 280 38 S 430 10, 520 42 S 560 60, 580 30"
                fill="none"
                stroke="var(--line)"
                strokeWidth="1.5"
              />
              <path
                d="M20 55 C 120 10, 180 70, 280 38 S 430 10, 520 42 S 560 60, 580 30"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.8"
                strokeDasharray={dash}
                strokeDashoffset={dash * (1 - progress)}
                strokeLinecap="round"
              />
              <circle cx="20" cy="55" r="4" fill="var(--accent)" />
              <circle cx="580" cy="30" r="4" fill="var(--accent)" />
            </svg>
          </div>

          <div className="flex items-center gap-3 md:flex-col md:items-end md:gap-2">
            <UKShape className="h-24 w-20 text-ink sm:h-28 sm:w-24 md:order-1" />
            <div className="md:order-2 md:text-right">
              <p className="text-base font-semibold text-ink">UK</p>
              <p className="text-sm text-muted">Birmingham</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
