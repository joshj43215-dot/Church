"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "@/lib/i18n";

export function StatsStrip({ groupsCount }: { groupsCount: number }) {
  const { t } = useLanguage();
  const stats = useMemo(
    () => [
      {
        id: "founded",
        value: 2018,
        suffix: "",
        label: t("stats.founded.label", "Mission founded"),
        note: t("stats.founded.note", "Serving since 2 September 2018"),
      },
      {
        id: "bells",
        value: 23,
        suffix: "",
        label: t("stats.bells.label", "Carillon bells"),
        note: t("stats.bells.note", "One of only twelve in the UK"),
      },
      {
        id: "groups",
        value: groupsCount,
        suffix: "",
        label: t("stats.groups.label", "Parish groups"),
        note: t("stats.groups.note", "for all ages"),
      },
      {
        id: "qurbana",
        value: 11,
        suffix: " am",
        label: t("stats.qurbana.label", "Sunday Qurbana"),
        note: t("stats.qurbana.note", "Every week in Saltley"),
      },
    ],
    [groupsCount, t],
  );

  const ref = useRef<HTMLDivElement | null>(null);
  // Render real values by default so stats never appear stuck at 0.
  const [values, setValues] = useState<number[]>(() => stats.map((stat) => stat.value));
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || hasAnimated) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      // Values already hold the real numbers; just skip the count-up.
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setHasAnimated(true);
        const start = performance.now();
        const duration = 1100;

        const frame = (now: number) => {
          const progress = Math.min(1, (now - start) / duration);
          // Count from 70% so the on-screen fallback value never flashes back to 0.
          const eased = 0.7 + 0.3 * (1 - Math.pow(1 - progress, 3));
          setValues(stats.map((stat) => Math.round(stat.value * eased)));
          if (progress < 1) requestAnimationFrame(frame);
        };

        requestAnimationFrame(frame);
      },
      { threshold: 0.2 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [stats, hasAnimated]);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-forest via-forest-soft to-[#1b6a5b] text-white">
      <div className="location-pattern absolute inset-0 opacity-25" />

<div className="relative mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-14 md:px-10 md:py-16">
        <div className="liquid-glass-dark rounded-[1.5rem] px-4 py-8 sm:rounded-[2rem] sm:px-6 sm:py-10 md:px-10">
        <div
          ref={ref}
          className="grid grid-cols-2 gap-x-4 gap-y-9 lg:grid-cols-4 lg:gap-6"
        >
          {stats.map((stat, index) => (
            <div
              key={stat.id}
              className="group flex flex-col items-center text-center lg:items-start lg:border-l lg:border-white/15 lg:pl-8 lg:text-left lg:first:border-l-0 lg:first:pl-0"
            >
              <span className="font-editorial text-[clamp(2.3rem,9vw,4.6rem)] leading-none tracking-[-0.02em] text-gold [font-variant-numeric:tabular-nums]">
                {values[index] ?? 0}
                <span className="text-[0.45em] text-white/60">{stat.suffix}</span>
              </span>
              <span className="mt-3 flex items-center gap-2 font-display text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-gold/90 sm:mt-4 sm:text-[0.6rem] sm:tracking-[0.22em]">
                <span className="h-1.5 w-1.5 rounded-full bg-accent transition-transform duration-300 group-hover:scale-150" />
                {stat.label}
              </span>
              <p className="mt-2 text-[0.8rem] leading-5 text-white/75 sm:text-sm sm:leading-6">{stat.note}</p>
            </div>
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}
