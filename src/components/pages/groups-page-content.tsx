"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/pages/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { useSiteContent } from "@/content";
import { useLanguage } from "@/lib/i18n";

export function GroupsPageContent() {
  const { content } = useSiteContent();
  const { t } = useLanguage();
  const data = content.pages.groups;

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.description}
        eyebrowPath="pages.groups.eyebrow"
        titlePath="pages.groups.title"
        descriptionPath="pages.groups.description"
      />

      <section className="section-pad relative overflow-hidden bg-paper">
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.groups.map((group, index) => {
              const cover = group.images[0];

              return (
                <Reveal key={group.id} delay={(index % 3) * 90}>
                  <a
                    href={`/church-groups/${group.slug}`}
                    className="personality-card group flex h-full flex-col overflow-hidden liquid-glass-surface glass-lift rounded-[var(--radius-card)] p-3"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-cream">
                      {cover ? (
                        <Image
                          quality={82}
                          src={cover.src}
                          alt={cover.alt}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-forest via-forest-soft to-accent/40" />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col px-3 pb-3 pt-6">
                      <h3 className="font-serif text-[1.9rem] leading-none text-ink">
                        {group.title}
                      </h3>
                      <p className="mt-4 flex-1 text-sm leading-7 text-muted">{group.summary}</p>
                      <span className="mt-6 inline-flex items-center gap-2 text-[0.74rem] font-semibold uppercase tracking-[0.16em] text-accent-dark">
                        {t("groups.learnMore", "Learn more")}
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          strokeWidth={1.7}
                        />
                      </span>
                    </div>
                  </a>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
