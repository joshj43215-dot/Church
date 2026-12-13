"use client";

import { PageHero } from "@/components/pages/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { useSiteContent } from "@/content";
import { useLanguage } from "@/lib/i18n";

export function HistoryPageContent() {
  const { content } = useSiteContent();
  const { t } = useLanguage();
  const data = content.pages.history;

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.description}
        eyebrowPath="pages.history.eyebrow"
        titlePath="pages.history.title"
        descriptionPath="pages.history.description"
      />

      <section className="section-pad relative overflow-hidden bg-paper">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
          <div className="mx-auto max-w-4xl">
            <Reveal>
              <p className="eyebrow flex items-center gap-3 text-accent-dark">
                <span className="h-px w-8 bg-accent" />
                {t("history.localEyebrow", data.localEyebrow)}
              </p>
              <h2 className="mt-6 font-serif text-[clamp(2rem,5vw,3.8rem)] font-medium leading-[1] tracking-[-0.02em] text-ink">
                {t("history.localTitle", data.localTitle)}
              </h2>
            </Reveal>

            <div className="mt-10 space-y-6">
              {data.localParagraphs.map((paragraph, index) => (
                <Reveal key={index} delay={index * 40}>
                  <p className="text-base leading-8 text-muted sm:text-[1.02rem]">
                    {t(`history.local.${index}`, paragraph)}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad relative overflow-hidden bg-cream">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
          <div className="mx-auto max-w-5xl">
            <Reveal>
              <p className="eyebrow flex items-center gap-3 text-accent-dark">
                <span className="h-px w-8 bg-accent" />
                {t("history.syroEyebrow", data.syroEyebrow)}
              </p>
              <h2 className="mt-6 font-serif text-[clamp(2rem,5vw,3.8rem)] font-medium leading-[1] tracking-[-0.02em] text-ink">
                {t("history.syroTitle", data.syroTitle)}
              </h2>
            </Reveal>

            <div className="mt-8 space-y-6">
              {data.syroIntro.map((paragraph, index) => (
                <Reveal key={index} delay={index * 40}>
                  <p className="max-w-4xl text-base leading-8 text-muted sm:text-[1.05rem]">
                    {t(`history.syroIntro.${index}`, paragraph)}
                  </p>
                </Reveal>
              ))}
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {data.syroSections.map((section, index) => (
                <Reveal key={section.id} delay={index * 60}>
                  <article className="h-full rounded-[1.5rem] border border-line bg-paper/70 p-6 sm:p-7">
                    <h3 className="font-serif text-[1.7rem] leading-tight text-ink">
                      {t(`history.syro.${section.id}.title`, section.title)}
                    </h3>
                    <div className="mt-4 space-y-4">
                      {section.body.map((paragraph, pIndex) => (
                        <p key={pIndex} className="text-sm leading-7 text-muted sm:text-[0.98rem]">
                          {t(`history.syro.${section.id}.${pIndex}`, paragraph)}
                        </p>
                      ))}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad relative overflow-hidden bg-paper">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
          <div className="mx-auto max-w-4xl">
            <Reveal>
              <p className="eyebrow flex items-center gap-3 text-accent-dark">
                <span className="h-px w-8 bg-accent" />
                {data.malayalamEyebrow}
              </p>
              <h2 className="mt-6 font-serif text-[clamp(2rem,5vw,3.4rem)] font-medium leading-[1.1] tracking-[-0.02em] text-ink">
                {data.malayalamTitle}
              </h2>
            </Reveal>

            <div className="mt-10 space-y-6">
              {data.malayalamParagraphs.map((paragraph, index) => (
                <Reveal key={index} delay={index * 40}>
                  <p className="text-base leading-8 text-muted sm:text-[1.02rem]">
                    {paragraph}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
