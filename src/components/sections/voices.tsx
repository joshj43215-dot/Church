"use client";

import { Quote } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { useLanguage } from "@/lib/i18n";

export function Voices() {
  const { t } = useLanguage();
  const voices = [
    {
      id: "augustine",
      text: t("voices.augustine.text", "He who sings prays twice."),
      author: t("voices.augustine.author", "St. Augustine"),
      context: t("voices.augustine.context", "On the gift of music"),
    },
    {
      id: "bosco",
      text: t("voices.bosco.text", "It is enough that you are young for me to love you very much."),
      author: t("voices.bosco.author", "St. John Bosco"),
      context: t("voices.bosco.context", "On walking with the young"),
    },
    {
      id: "teresa",
      text: t("voices.teresa.text", "Not all of us can do great things, but we can do small things with great love."),
      author: t("voices.teresa.author", "St. Teresa of Calcutta"),
      context: t("voices.teresa.context", "On everyday service"),
    },
  ];

  return (
    <section className="section-pad relative isolate overflow-hidden bg-gradient-to-br from-[#f8f1e8] via-[#fbf7f1] to-[#efe4d4] text-ink dark:from-[#121815] dark:via-[#0f1513] dark:to-[#141d18]">
      <div className="location-pattern absolute inset-0 opacity-20" />

<div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
        <Reveal>
          <p className="eyebrow flex items-center gap-3 text-accent-dark">
            <span className="h-px w-8 bg-accent" />
            {t("voices.eyebrow", "Words we carry")}
          </p>
          <h2 className="font-editorial mt-5 max-w-2xl text-[clamp(2rem,6vw,4.2rem)] font-medium leading-[0.98] tracking-[-0.02em]">
            {t("voices.title", "Voices that shape us.")}
          </h2>
        </Reveal>

        <div className="mt-8 grid gap-4 sm:mt-12 sm:gap-5 md:grid-cols-3">
          {voices.map((voice, index) => (
            <Reveal key={voice.id} delay={index * 100}>
              <figure className="liquid-glass-surface glass-lift flex h-full flex-col rounded-[1.25rem] p-5 sm:rounded-[1.5rem] sm:p-7">
                <Quote className="h-7 w-7 text-accent" strokeWidth={1.3} />
                <blockquote className="font-editorial mt-5 text-[1.25rem] leading-snug text-ink/85 sm:mt-6 sm:text-[1.45rem]">
                  “{voice.text}”
                </blockquote>
                <figcaption className="mt-auto pt-8">
                  <p className="font-display text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-accent-dark">
                    {voice.author}
                  </p>
                  <p className="mt-2 text-xs leading-6 text-muted">{voice.context}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
