"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Quote } from "lucide-react";
import { PageHero } from "@/components/pages/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { useSiteContent } from "@/content";
import { useLanguage } from "@/lib/i18n";

export function GroupPageContent({ slug }: { slug: string }) {
  const { content } = useSiteContent();
  const { t } = useLanguage();
  const group = content.pages.groups.groups.find((item) => item.slug === slug);

  if (!group) {
    return (
      <main id="main-content" className="flex-1">
        <PageHero
          eyebrow={t("groups.eyebrow", "Church group")}
          title={t("groups.notFoundTitle", "Group not found")}
          description={t("groups.notFoundDesc", "We couldn't find that church group.")}
          eyebrowPath=""
          titlePath=""
          descriptionPath=""
        />
        <section className="section-pad relative overflow-hidden bg-paper">
          <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
            <Link
              href="/church-groups"
              className="inline-flex items-center gap-2 border-b border-accent pb-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-accent-dark"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} />
              {t("groups.backToGroups", "Back to church groups")}
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        eyebrow={group.title}
        title={group.title}
        description={group.intro}
        eyebrowPath=""
        titlePath=""
        descriptionPath=""
      />

      <section className="section-pad relative overflow-hidden bg-paper">
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
          <Link
            href="/church-groups"
            className="inline-flex items-center gap-2 border-b border-accent pb-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-accent-dark"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} />
            All church groups
          </Link>

          <div className="mt-12 grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20">
            <div>
              {group.paragraphs.map((paragraph, index) => (
                <Reveal key={index} delay={index * 70}>
                  <p className="mb-6 text-[1.02rem] leading-8 text-muted">{paragraph}</p>
                </Reveal>
              ))}

              {group.quotes.length > 0 ? (
                <div className="mt-10 space-y-8">
                  {group.quotes.map((quote, index) => (
                    <Reveal key={index}>
                      <blockquote className="border-l-2 border-accent pl-6">
                        <Quote className="h-5 w-5 text-accent-dark" strokeWidth={1.4} />
                        <p className="mt-4 font-serif text-[1.6rem] leading-[1.35] text-ink">
                          {quote.text}
                        </p>
                        <cite className="mt-4 block text-[0.74rem] font-semibold uppercase not-italic tracking-[0.2em] text-muted">
                          {quote.reference}
                        </cite>
                      </blockquote>
                    </Reveal>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="space-y-8">
              {group.coordinator ? (
                <Reveal>
                  <article className="liquid-glass-dark rounded-[var(--radius-card)] p-8 text-white" style={{ backgroundImage: "linear-gradient(160deg, rgba(92, 29, 45, 0.97) 0%, rgba(36, 12, 18, 0.99) 100%)" }}>
                    <p className="eyebrow text-accent-dark">{group.coordinatorLabel}</p>
                    <h2 className="mt-4 font-serif text-[2rem] leading-none">
                      {group.coordinator}
                    </h2>
                  </article>
                </Reveal>
              ) : null}

              {group.roles.length > 0 ? (
                <Reveal>
                  <article className="liquid-glass-surface glass-lift rounded-[var(--radius-card)] p-8">
                    <p className="eyebrow text-accent-dark">Office bearers</p>
                    <ul className="mt-5 space-y-3">
                      {group.roles.map((role) => (
                        <li
                          key={role.id}
                          className="flex items-baseline justify-between gap-4 border-b border-line pb-3 last:border-0 last:pb-0"
                        >
                          <span className="text-[0.74rem] font-semibold uppercase tracking-[0.14em] text-muted">
                            {role.role}
                          </span>
                          <span className="text-right text-sm text-ink">{role.name}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              ) : null}

              {group.history ? (
                <Reveal>
                  <article className="liquid-glass-surface glass-lift rounded-[var(--radius-card)] p-8">
                    <p className="eyebrow text-accent-dark">Previous office bearers</p>
                    <p className="mt-4 text-sm leading-7 text-muted">{group.history}</p>
                  </article>
                </Reveal>
              ) : null}
            </div>
          </div>

          {group.images.length > 0 ? (
            <div className="mt-16 grid gap-6 md:grid-cols-2">
              {group.images.map((image, index) => (
                <Reveal key={`${image.src}-${index}`} delay={index * 80}>
                  <div className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-card)] bg-cream">
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                </Reveal>
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
