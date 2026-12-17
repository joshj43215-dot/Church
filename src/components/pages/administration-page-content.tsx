"use client";

import Image from "next/image";
import { PageHero } from "@/components/pages/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { useSiteContent } from "@/content";

export function AdministrationPageContent() {
  const { content } = useSiteContent();
  const data = content.pages.administration;

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.description}
        eyebrowPath="pages.administration.eyebrow"
        titlePath="pages.administration.title"
        descriptionPath="pages.administration.description"
      />

      <section className="section-pad relative overflow-hidden bg-paper">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-4 sm:px-6 md:px-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <Reveal>
            <article className="overflow-hidden liquid-glass-dark rounded-[var(--radius-card)] text-white">
              <div className="relative aspect-[4/5] w-full bg-cream">
                <Image quality={100}
                  src={data.director.image.src}
                  alt={data.director.image.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-top"
                />
              </div>
              <div className="bg-[linear-gradient(180deg,rgba(20,59,45,0.97),rgba(11,32,24,0.99))] p-8">
                <p className="eyebrow text-accent">{data.director.role}</p>
                <h2 className="mt-4 font-serif text-[2.4rem] leading-none">
                  {data.director.name}
                </h2>
              </div>
            </article>
          </Reveal>

          <div>
            <Reveal>
              <p className="eyebrow flex items-center gap-3 text-accent-dark">
                <span className="h-px w-8 bg-accent" />
                {data.currentTitle}
              </p>
            </Reveal>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {data.current.map((person, index) => (
                <Reveal key={person.id} delay={(index % 4) * 70}>
                  <article className="h-full liquid-glass-surface glass-lift rounded-[var(--radius-card)] p-6">
                    <p className="eyebrow text-accent-dark">{person.role}</p>
                    <h3 className="mt-3 font-serif text-[1.6rem] leading-none text-ink">
                      {person.name}
                    </h3>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal className="mt-14">
              <p className="eyebrow flex items-center gap-3 text-accent-dark">
                <span className="h-px w-8 bg-accent" />
                {data.historyTitle}
              </p>
            </Reveal>
            <div className="mt-8 space-y-4">
              {data.history.map((entry, index) => (
                <Reveal key={entry.id} delay={index * 70}>
                  <article className="liquid-glass-surface glass-lift rounded-[var(--radius-card)] p-6">
                    <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-accent-dark">
                      {entry.period}
                    </p>
                    <p className="mt-3 text-sm leading-7 text-muted">{entry.detail}</p>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal className="mt-10 border-t border-line pt-8">
              <p className="text-sm leading-7 text-muted">{data.note}</p>
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  );
}
