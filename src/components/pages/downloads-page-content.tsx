"use client";

import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/pages/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { useSiteContent } from "@/content";
import type { LinkItem } from "@/content/types";
import { useLanguage } from "@/lib/i18n";

function LinkCard({ item, index }: { item: LinkItem; index: number }) {
  const external = item.href.startsWith("http") || item.href.startsWith("mailto") || item.href.startsWith("tel");
  const { t } = useLanguage();

  return (
    <Reveal delay={(index % 3) * 70}>
      <a
        href={item.href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className="group flex h-full flex-col liquid-glass-surface glass-lift rounded-[var(--radius-card)] p-6 transition-colors hover:border-accent"
      >
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-serif text-[1.7rem] leading-none text-ink">{t(item.title, item.title)}</h3>
          <ArrowUpRight
            className="mt-1 h-4 w-4 shrink-0 text-accent-dark transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            strokeWidth={1.6}
          />
        </div>
        <p className="mt-4 flex-1 text-sm leading-7 text-muted">{t(item.description, item.description)}</p>
        <span className="mt-6 inline-flex w-fit items-center gap-2 border-b border-accent pb-1 text-[0.74rem] font-semibold uppercase tracking-[0.14em] text-accent-dark">
          {t(item.label, item.label)}
        </span>
      </a>
    </Reveal>
  );
}

export function DownloadsPageContent() {
  const { content } = useSiteContent();
  const data = content.pages.downloads;

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.description}
        eyebrowPath="pages.downloads.eyebrow"
        titlePath="pages.downloads.title"
        descriptionPath="pages.downloads.description"
      />

      <section className="section-pad relative overflow-hidden bg-paper">
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
          <Reveal>
            <h2 className="font-serif text-[clamp(1.85rem,5vw,3.8rem)] font-medium leading-none text-ink">
              {data.formsTitle}
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {data.forms.map((item, index) => (
              <LinkCard key={item.id} item={item} index={index} />
            ))}
          </div>

          <Reveal className="mt-20">
            <h2 className="font-serif text-[clamp(1.85rem,5vw,3.8rem)] font-medium leading-none text-ink">
              {data.linksTitle}
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.links.map((item, index) => (
              <LinkCard key={item.id} item={item} index={index} />
            ))}
          </div>

          <Reveal className="mt-14 border-t border-line pt-10">
            {data.note ? <p className="max-w-3xl text-sm leading-7 text-muted">{data.note}</p> : null}
          </Reveal>
        </div>
      </section>
    </main>
  );
}
