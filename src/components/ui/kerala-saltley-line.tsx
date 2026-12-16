"use client";

import { useEffect, useRef, useState } from "react";

export function KeralaSaltleyLine() {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setProgress(1); return; }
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
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  const dash = 520;
  return (
    <div ref={ref} className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 py-6">
      <div className="border border-line bg-paper/70 px-4 py-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 text-sm font-medium text-muted">
          <span>Kerala</span>
          <span className="text-[11px] uppercase tracking-[0.18em] text-accent-dark">A parish journey</span>
          <span>Saltley</span>
        </div>
        <svg viewBox="0 0 600 80" className="mt-3 h-16 w-full" aria-hidden="true">
          <path d="M20 55 C 120 10, 180 70, 280 38 S 430 10, 520 42 S 560 60, 580 30" fill="none" stroke="var(--line)" strokeWidth="1.5" />
          <path d="M20 55 C 120 10, 180 70, 280 38 S 430 10, 520 42 S 560 60, 580 30" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray={dash} strokeDashoffset={dash * (1 - progress)} />
          <circle cx="20" cy="55" r="3.5" fill="var(--accent)" />
          <circle cx="580" cy="30" r="3.5" fill="var(--accent)" />
        </svg>
      </div>
    </div>
  );
}
