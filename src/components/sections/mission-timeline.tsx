"use client";

import { useSiteContent } from "@/content";
import { Reveal } from "@/components/ui/reveal";
import { useLanguage } from "@/lib/i18n";

export function MissionTimeline() {
  const { content } = useSiteContent();
  const { t } = useLanguage();
  const history = content.pages.administration.history;

  if (history.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-paper py-12 sm:py-16 md:py-20">
<div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4 sm:gap-8">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-accent-dark">
              <span className="h-px w-8 bg-accent" />
              {t("timeline.eyebrow", "Key dates")}
            </p>
            <h2 className="font-editorial mt-5 text-[clamp(1.95rem,5.5vw,4rem)] font-light leading-none tracking-[-0.02em] text-ink">
              {t("timeline.title", "Since 2018")}
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="max-w-sm text-sm leading-7 text-muted">
              {t("timeline.description", "We began in Saltley in 2018. Below are the main dates in our short history.")}
            </p>
          </Reveal>
        </div>

        <div className="relative mt-10 grid gap-5 sm:mt-14 sm:gap-8 md:grid-cols-3">
          <div className="absolute inset-x-0 top-6 hidden h-px bg-gradient-to-r from-transparent via-forest/25 to-transparent md:block" />
          {history.map((item, index) => (
            <Reveal key={item.id} delay={index * 120}>
              <div className="liquid-glass-surface glass-lift relative h-full rounded-[1.25rem] p-5 sm:rounded-[1.5rem] sm:p-6">
                <span className="relative z-10 grid h-12 w-12 place-items-center rounded-full bg-forest font-display text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-gold ring-4 ring-white/50">
                  0{index + 1}
                </span>
                <p className="mt-6 font-display text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-accent-dark">
                  {item.period}
                </p>
                <p className="mt-3 max-w-xs text-sm leading-6 text-muted sm:leading-7">{item.detail}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
