"use client";

import { useEffect, useRef, useState } from "react";

function IndiaMap({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 260" className={className} role="img" aria-label="Map of India showing Kerala">
      <path
        d="M73 18 L86 12 L99 10 L112 14 L124 10 L136 18 L144 30 L152 34 L160 46 L170 50 L180 62 L188 74 L194 90 L190 100 L196 112 L192 124 L182 130 L172 128 L164 136 L156 144 L148 152 L140 164 L132 176 L124 190 L116 204 L108 220 L100 236 L94 248 L88 244 L82 228 L78 212 L72 196 L66 182 L58 170 L50 158 L44 146 L36 134 L30 120 L26 106 L22 92 L28 78 L36 66 L44 56 L52 44 L60 34 L68 24 Z"
        fill="rgba(24,32,44,0.06)"
        stroke="var(--ink)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Kerala highlight */}
      <path
        d="M82 196 L90 208 L96 224 L98 240 L94 248 L88 244 L82 228 L78 212 Z"
        fill="rgba(110,38,44,0.16)"
        stroke="var(--accent)"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <circle cx="90" cy="224" r="4" fill="var(--accent)" />
      <circle cx="90" cy="224" r="9" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.35" />
      <text x="104" y="228" fontSize="10" fill="var(--accent)" fontFamily="var(--font-manrope), sans-serif" fontWeight="600">Kerala</text>
    </svg>
  );
}

function UKMap({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 240" className={className} role="img" aria-label="Map of United Kingdom showing Birmingham">
      {/* Great Britain */}
      <path
        d="M74 20 L86 14 L96 16 L104 24 L100 34 L110 40 L120 52 L128 62 L122 72 L112 76 L104 84 L108 94 L100 104 L104 114 L96 124 L90 136 L84 148 L78 160 L72 172 L68 184 L62 196 L56 206 L50 200 L46 188 L50 176 L44 166 L40 154 L36 142 L32 130 L28 118 L34 108 L30 96 L36 84 L44 74 L52 64 L58 52 L64 40 L70 30 Z"
        fill="rgba(24,32,44,0.06)"
        stroke="var(--ink)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Northern Ireland */}
      <path
        d="M24 124 L36 118 L46 120 L50 130 L46 142 L38 150 L28 148 L22 138 Z"
        fill="rgba(24,32,44,0.06)"
        stroke="var(--ink)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Birmingham marker */}
      <circle cx="78" cy="150" r="4" fill="var(--accent)" />
      <circle cx="78" cy="150" r="9" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.35" />
      <text x="90" y="154" fontSize="10" fill="var(--accent)" fontFamily="var(--font-manrope), sans-serif" fontWeight="600">Birmingham</text>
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
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height * 0.5)));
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

  const pathD = "M 40 10 C 70 40, 10 80, 40 120 S 70 170, 40 210 S 10 250, 40 290";
  const dash = 340;

  return (
    <div ref={ref} className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 py-8 sm:py-10">
      <div className="border border-line bg-paper/70 px-4 py-6 sm:px-8 sm:py-8">
        <p className="mb-6 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-accent-dark">
          Kerala to UK
        </p>

        <div className="mx-auto flex max-w-[420px] flex-col items-center">
          {/* India / Kerala */}
          <div className="flex w-full items-center gap-4 sm:gap-6">
            <div className="w-[140px] shrink-0 sm:w-[170px]">
              <IndiaMap className="h-auto w-full" />
            </div>
            <div className="min-w-0">
              <p className="text-lg font-semibold tracking-[-0.01em] text-ink sm:text-xl">Kerala</p>
              <p className="mt-1 text-sm text-muted">India</p>
            </div>
          </div>

          {/* Vertical journey line */}
          <div className="my-2 flex w-full items-center justify-center py-1">
            <svg viewBox="0 0 80 300" className="h-[180px] w-[60px] sm:h-[220px]" aria-hidden="true">
              <path d={pathD} fill="none" stroke="var(--line)" strokeWidth="1.5" strokeLinecap="round" />
              <path
                d={pathD}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={dash}
                strokeDashoffset={dash * (1 - progress)}
              />
              <circle cx="40" cy="10" r="4" fill="var(--accent)" />
              <circle cx="40" cy="290" r="4" fill="var(--accent)" />
              {/* moving dot */}
              {progress > 0.02 && progress < 0.98 ? (
                <circle cx="40" cy={10 + 280 * progress} r="3" fill="var(--accent)" opacity="0.7" />
              ) : null}
            </svg>
          </div>

          {/* UK / Birmingham */}
          <div className="flex w-full items-center gap-4 sm:gap-6">
            <div className="w-[140px] shrink-0 sm:w-[170px]">
              <UKMap className="h-auto w-full" />
            </div>
            <div className="min-w-0">
              <p className="text-lg font-semibold tracking-[-0.01em] text-ink sm:text-xl">United Kingdom</p>
              <p className="mt-1 text-sm text-muted">Birmingham</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
