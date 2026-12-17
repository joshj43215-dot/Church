"use client";

import Image from "next/image";
import { Quote } from "lucide-react";
import { EditableText, EditableZone } from "@/components/editor/editable";
import {
  SectionBackdrop,
  sectionOverlayStyle,
  sectionSurfaceClass,
} from "@/components/editor/section-styles";
import { Reveal } from "@/components/ui/reveal";
import { useLanguage } from "@/lib/i18n";
import type { StorySection } from "@/content/types";

export function StorySection({
  section,
  sectionPath,
}: {
  section: StorySection;
  sectionPath: string;
}) {
  const { data } = section;
  const { t } = useLanguage();

  return (
    <section
      id={section.id}
      style={sectionOverlayStyle(section.styles)}
      className={`scroll-mt-24 relative isolate overflow-hidden ${sectionSurfaceClass(section.styles)}`}
    >
      <SectionBackdrop styles={section.styles} sectionPath={sectionPath} />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 py-[var(--section-y)] md:px-10">
        <div className="grid gap-10 border-b border-line pb-10 sm:gap-14 lg:grid-cols-[1fr_0.9fr] lg:items-end lg:gap-20">
          <Reveal>
            <h2 className="font-sans text-[clamp(2rem,5.5vw,4.6rem)] font-semibold leading-[0.98] tracking-[-0.03em] text-ink">
              <EditableText path={`${sectionPath}.data.title`} value={t("story.title", data.title)} />
            </h2>
          </Reveal>

          <Reveal delay={100}>
            <blockquote className="border-l border-accent pl-5 sm:pl-6 lg:mb-2">
              <Quote className="h-5 w-5 text-accent-dark" strokeWidth={1.4} />
              <EditableText
                as="p"
                path={`${sectionPath}.data.verse.text`}
                value={t("story.verse.text", data.verse.text)}
                className="mt-4 text-[1.1rem] leading-8 text-ink sm:text-[1.3rem]"
              />
              <EditableText
                as="cite"
                path={`${sectionPath}.data.verse.reference`}
                value={t("story.verse.reference", data.verse.reference)}
                className="mt-4 block text-sm not-italic text-muted"
              />
            </blockquote>
          </Reveal>
        </div>

        <div className="relative mt-10 sm:mt-14 lg:mt-16">
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
            <svg viewBox="0 0 1200 320" className="absolute left-[-10%] top-8 h-[220px] w-[130%] opacity-[0.12] sm:left-0 sm:top-6 sm:h-[300px] sm:w-full sm:opacity-[0.16]" preserveAspectRatio="none">
              <path d="M20 260 C 160 120, 260 300, 430 170 S 700 20, 860 150 S 1040 280, 1180 60" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="20" cy="260" r="6" fill="var(--accent)" />
              <circle cx="1180" cy="60" r="6" fill="var(--accent)" />
              <text x="34" y="292" fontSize="24" fill="var(--muted)" fontFamily="var(--font-manrope), sans-serif">Kerala</text>
              <text x="1118" y="48" fontSize="24" fill="var(--muted)" fontFamily="var(--font-manrope), sans-serif">UK</text>
            </svg>
          </div>
          <div className="relative z-10 max-w-4xl">
            {data.body.map((paragraph, index) => (
              <Reveal key={`${index}-${paragraph.slice(0, 20)}`} delay={index * 60}>
                <EditableText
                  as="p"
                  path={`${sectionPath}.data.body.${index}`}
                  value={t(`story.body.${index}`, paragraph)}
                  className="mb-5 text-lg leading-9 text-muted sm:text-[1.15rem]"
                />
              </Reveal>
            ))}
            <Reveal delay={180}>
              <a href="/history" className="inline-flex items-center gap-2 border-b border-accent pb-1 text-base font-semibold text-accent-dark hover:text-accent">
                Read our history
                <span aria-hidden="true">→</span>
              </a>
            </Reveal>
          </div>

          <div className="mt-12 grid gap-px border border-line bg-line sm:grid-cols-3">
            {data.values.map((value, index) => (
              <Reveal key={value.id} delay={index * 90}>
                <div className="h-full bg-paper">
                  <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-cream">
                    <Image
                      quality={100}
                      src={(value as any).image?.src || "/images/gallery/2026-birmingham-1.jpg"}
                      alt={(value as any).image?.alt || value.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-5 sm:p-6">
                    <EditableText
                      as="h3"
                      path={`${sectionPath}.data.values.${index}.title`}
                      value={t(`story.values.${index}.title`, value.title)}
                      className="text-xl font-semibold tracking-[-0.02em] text-ink"
                    />
                    <EditableText
                      as="p"
                      path={`${sectionPath}.data.values.${index}.description`}
                      value={t(`story.values.${index}.description`, value.description)}
                      className="mt-2 text-base leading-7 text-muted"
                    />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-14 border-t border-line pt-10 sm:mt-20 sm:pt-14">
          <Reveal>
            <EditableText
              as="h3"
              path={`${sectionPath}.data.leadershipTitle`}
              value={t("story.leadershipTitle", data.leadershipTitle)}
              className="text-[clamp(1.8rem,4vw,3.2rem)] font-semibold leading-none tracking-[-0.03em] text-ink"
            />
          </Reveal>

          <div className="mt-8 grid gap-8 border-t border-line pt-8 sm:mt-10 md:grid-cols-2 md:gap-10">
            {data.leaders.map((leader, index) => (
              <Reveal key={leader.id} delay={index * 120} className="grid gap-5 sm:grid-cols-[160px_1fr] sm:gap-6">
                <EditableZone
                  path={`${sectionPath}.data.leaders.${index}.image.src`}
                  type="image"
                  className="relative aspect-[4/5] w-full overflow-hidden border border-line bg-cream"
                >
                  <Image
                    quality={100}
                    src={leader.image.src}
                    alt={leader.image.alt}
                    fill
                    sizes="(max-width: 640px) 92vw, 160px"
                    className="object-cover object-top grayscale-[20%]"
                  />
                </EditableZone>
                <div className="pt-1">
                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.leaders.${index}.role`}
                    value={t(`story.leaders.${index}.role`, leader.role)}
                    className="text-sm font-medium text-accent-dark"
                  />
                  <EditableText
                    as="h4"
                    path={`${sectionPath}.data.leaders.${index}.name`}
                    value={t(`story.leaders.${index}.name`, leader.name)}
                    className="mt-2 text-2xl font-semibold leading-tight tracking-[-0.02em] text-ink"
                  />
                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.leaders.${index}.bio`}
                    value={t(`story.leaders.${index}.bio`, leader.bio)}
                    className="mt-4 text-base leading-8 text-muted"
                  />
                  {leader.message ? (
                    <EditableText
                      as="blockquote"
                      path={`${sectionPath}.data.leaders.${index}.message`}
                      value={t(`story.leaders.${index}.message`, leader.message)}
                      className="mt-4 border-l border-line pl-4 text-base italic leading-8 text-muted"
                    />
                  ) : null}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
