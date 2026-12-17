import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { EditableText, EditableZone } from "@/components/editor/editable";
import {
  SectionBackdrop,
  sectionOverlayStyle,
  sectionSurfaceClass,
} from "@/components/editor/section-styles";
import { Reveal } from "@/components/ui/reveal";
import type { EventsSection } from "@/content/types";

export function EventsSection({
  section,
  sectionPath,
}: {
  section: EventsSection;
  sectionPath: string;
}) {
  const { data } = section;

  return (
    <section
      id={section.id}
      style={sectionOverlayStyle(section.styles)}
      className={`section-pad scroll-mt-24 relative isolate overflow-hidden ${sectionSurfaceClass(section.styles)}`}
    >
      <SectionBackdrop styles={section.styles} sectionPath={sectionPath} />

<div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <Reveal className="max-w-2xl">
            <p className="eyebrow flex items-center gap-3 text-accent-dark backdrop-blur-md">
              <span className="h-px w-8 bg-accent" />
              <EditableText path={`${sectionPath}.data.eyebrow`} value={data.eyebrow} />
            </p>
            <h2 className="mt-6 font-serif text-[clamp(2.1rem,6.5vw,5rem)] font-medium leading-[0.95] tracking-[-0.02em] text-ink">
              <EditableText path={`${sectionPath}.data.title`} value={data.title} />
            </h2>
            <EditableText
              as="p"
              path={`${sectionPath}.data.description`}
              value={data.description}
              className="mt-5 max-w-2xl text-base leading-7 text-muted sm:mt-6 sm:text-[1.05rem] sm:leading-8"
            />
          </Reveal>

          <Reveal delay={120}>
            <EditableZone
              as="a"
              type="button"
              href="/church-groups"
              path={`${sectionPath}.data.connectLabel`}
              className="group inline-flex shrink-0 items-center gap-3 border-b border-ink/25 pb-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:border-accent hover:text-accent-dark"
            >
              {data.connectLabel}
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.6}
              />
            </EditableZone>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-6 sm:mt-14 sm:gap-8 md:grid-cols-3">
          {data.events.map((event, index) => (
            <Reveal key={event.id} delay={index * 100}>
              <EditableZone
                as="a"
                type="button"
                href="/church-groups"
                path={`${sectionPath}.data.events.${index}.learnMoreLabel`}
                className="liquid-glass glass-lift personality-card group block h-full rounded-[1.75rem] p-3 pb-9"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-paper">
                  <EditableZone
                    path={`${sectionPath}.data.events.${index}.image.src`}
                    type="image"
                    className="absolute inset-0"
                  >
                    <div className="relative h-full w-full">
                      <Image
                        src={event.image.src}
                        alt={event.image.alt}
                        fill
                        quality={100}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105 saturate-[1.08]"
                      />
                    </div>
                  </EditableZone>
                  <div className="absolute inset-0 bg-black/10" />
                  <EditableText
                    as="span"
                    path={`${sectionPath}.data.events.${index}.date`}
                    value={event.date}
                    className="absolute left-4 top-4 rounded-full border border-line bg-paper/95 px-3 py-2 font-display text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-accent"
                  />
                </div>

                <div className="px-4 pt-8">
                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.events.${index}.category`}
                    value={event.category}
                    className="eyebrow text-accent-dark"
                  />
                  <EditableText
                    as="h3"
                    path={`${sectionPath}.data.events.${index}.title`}
                    value={event.title}
                    className="mt-4 font-serif text-[1.7rem] leading-tight text-ink sm:text-[2.1rem] sm:leading-none"
                  />
                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.events.${index}.time`}
                    value={event.time}
                    className="mt-3 text-sm font-medium text-ink/85"
                  />
                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.events.${index}.description`}
                    value={event.description}
                    className="mt-4 text-sm leading-7 text-muted"
                  />
                  <span className="mt-7 inline-flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-ink">
                    <EditableText
                      path={`${sectionPath}.data.events.${index}.learnMoreLabel`}
                      value={event.learnMoreLabel}
                    />
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.7}
                    />
                  </span>
                </div>
              </EditableZone>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
