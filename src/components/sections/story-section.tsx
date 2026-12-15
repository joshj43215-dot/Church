"use client";

import Image from "next/image";
import { Quote } from "lucide-react";
import { EditableText, EditableZone } from "@/components/editor/editable";
import {
  SectionBackdrop,
  sectionOverlayStyle,
  sectionSurfaceClass,
} from "@/components/editor/section-styles";
import { Icon } from "@/components/ui/icon";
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
<div className="grid gap-10 sm:gap-14 lg:grid-cols-[1fr_0.9fr] lg:items-end lg:gap-20">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-accent-dark">
              <span className="h-px w-8 bg-accent" />
              <EditableText path={`${sectionPath}.data.eyebrow`} value={t("story.eyebrow", data.eyebrow)} />
            </p>
            <h2 className="mt-6 font-serif text-[clamp(2.1rem,6.5vw,5rem)] font-medium leading-[0.95] tracking-[-0.02em] text-ink">
              <EditableText path={`${sectionPath}.data.title`} value={t("story.title", data.title)} />
            </h2>
          </Reveal>

          <Reveal delay={100}>
            <blockquote className="border-l-2 border-accent pl-5 sm:pl-6 lg:mb-2">
              <Quote className="h-6 w-6 text-accent-dark" strokeWidth={1.4} />
              <EditableText
                as="p"
                path={`${sectionPath}.data.verse.text`}
                value={t("story.verse.text", data.verse.text)}
                className="mt-4 font-serif text-[1.25rem] leading-[1.35] text-ink sm:mt-5 sm:text-[1.5rem]"
              />
              <EditableText
                as="cite"
                path={`${sectionPath}.data.verse.reference`}
                value={t("story.verse.reference", data.verse.reference)}
                className="mt-4 block text-[0.7rem] font-semibold uppercase not-italic tracking-[0.2em] text-muted"
              />
            </blockquote>
          </Reveal>
        </div>

        <div className="mt-10 sm:mt-14 lg:mt-16">
          <div className="max-w-5xl lg:columns-2 lg:gap-14">
            {data.body.map((paragraph, index) => (
              <Reveal key={paragraph} delay={index * 60}>
                <EditableText
                  as="p"
                  path={`${sectionPath}.data.body.${index}`}
                  value={t(`story.body.${index}`, paragraph)}
                  className={`mb-6 break-inside-avoid text-base leading-7 text-muted sm:mb-7 sm:text-[1.02rem] sm:leading-8 ${
                    index === 0 ? "drop-cap" : ""
                  }`}
                />
              </Reveal>
            ))}
          </div>

          <div className="mt-10 grid gap-5 border-t border-line pt-8 sm:mt-14 sm:grid-cols-2 sm:gap-6 sm:pt-12 lg:grid-cols-3">
            {data.values.map((value, index) => (
              <Reveal key={value.id} delay={index * 90}>
                <div className="liquid-glass-surface glass-lift h-full rounded-[1.5rem] p-6">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-paper text-[#6E262C]">
                    <Icon name={value.icon} className="h-5 w-5" />
                  </span>
                  <EditableText
                    as="h3"
                    path={`${sectionPath}.data.values.${index}.title`}
                    value={t(`story.values.${index}.title`, value.title)}
                    className="mt-5 font-serif text-[1.55rem] leading-none text-ink"
                  />
                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.values.${index}.description`}
                    value={t(`story.values.${index}.description`, value.description)}
                    className="mt-3 text-sm leading-7 text-muted"
                  />
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-14 border-t border-line pt-10 sm:mt-24 sm:pt-16">
          <Reveal>
            <EditableText
              as="p"
              path={`${sectionPath}.data.leadershipLabel`}
              value={t("story.leadershipLabel", data.leadershipLabel)}
              className="eyebrow text-accent-dark"
            />
            <EditableText
              as="h3"
              path={`${sectionPath}.data.leadershipTitle`}
              value={t("story.leadershipTitle", data.leadershipTitle)}
              className="mt-5 font-serif text-[clamp(1.85rem,5vw,3.8rem)] font-medium leading-none text-ink"
            />
          </Reveal>

          <div className="mt-8 grid gap-8 sm:mt-12 sm:gap-10 md:grid-cols-2 md:gap-14">
            {data.leaders.map((leader, index) => (
              <Reveal key={leader.id} delay={index * 120} className="flex flex-col gap-4 sm:flex-row sm:gap-6 md:gap-8">
                <EditableZone
                  path={`${sectionPath}.data.leaders.${index}.image.src`}
                  type="image"
                  className="relative aspect-[4/4.5] w-full overflow-hidden rounded-[var(--radius-card)] bg-cream sm:aspect-[4/5] sm:w-32 sm:max-w-none md:w-40"
                >
                  <Image quality={100}
                    src={leader.image.src}
                    alt={leader.image.alt}
                    fill
                    sizes="(max-width: 640px) 92vw, (max-width: 768px) 128px, 160px"
                    className="object-cover object-top grayscale-[35%] transition-all duration-700 hover:grayscale-0"
                  />
                </EditableZone>
                <div className="pt-1 sm:pt-2">
                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.leaders.${index}.role`}
                    value={t(`story.leaders.${index}.role`, leader.role)}
                    className="eyebrow text-accent-dark"
                  />
                  <EditableText
                    as="h4"
                    path={`${sectionPath}.data.leaders.${index}.name`}
                    value={t(`story.leaders.${index}.name`, leader.name)}
                    className="mt-3 font-serif text-[1.55rem] leading-tight text-ink sm:mt-4 sm:text-[2rem] sm:leading-none"
                  />
                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.leaders.${index}.bio`}
                    value={t(`story.leaders.${index}.bio`, leader.bio)}
                    className="mt-4 text-sm leading-7 text-muted"
                  />
                  {leader.message ? (
                    <EditableText
                      as="blockquote"
                      path={`${sectionPath}.data.leaders.${index}.message`}
                      value={t(`story.leaders.${index}.message`, leader.message)}
                      className="hang-quote mt-4 border-l-2 border-line pl-4 text-sm italic leading-7 text-muted"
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
