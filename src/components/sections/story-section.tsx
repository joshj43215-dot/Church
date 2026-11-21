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
import type { StorySection } from "@/content/types";

export function StorySection({
  section,
  sectionPath,
}: {
  section: StorySection;
  sectionPath: string;
}) {
  const { data } = section;

  return (
    <section
      id={section.id}
      style={sectionOverlayStyle(section.styles)}
      className={`scroll-mt-24 relative isolate overflow-hidden ${sectionSurfaceClass(section.styles)}`}
    >
      <SectionBackdrop styles={section.styles} sectionPath={sectionPath} />

      <div className="relative z-10 h-[58vh] min-h-[460px] overflow-hidden">
        <EditableZone
          path={`${sectionPath}.data.image.src`}
          type="image"
          className="absolute inset-0"
        >
          <div className="relative h-full w-full">
            <Image
              src={data.image.src}
              alt={data.image.alt}
              fill
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>
        </EditableZone>
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(15,34,25,var(--section-overlay-opacity,0.45)) 0%, rgba(15,34,25,calc(var(--section-overlay-opacity,0.45) * 0.49)) 58%, rgba(15,34,25,calc(var(--section-overlay-opacity,0.45) * 0.19)) 100%)",
          }}
        />

        <div className="relative mx-auto flex h-full max-w-[1440px] items-end px-6 pb-16 md:px-10 md:pb-20">
          <Reveal className="max-w-4xl">
            <p className="eyebrow flex items-center gap-3 text-white/65">
              <span className="h-px w-8 bg-accent" />
              <EditableText path={`${sectionPath}.data.missionLabel`} value={data.missionLabel} />
            </p>
            <EditableText
              as="p"
              path={`${sectionPath}.data.mission`}
              value={data.mission}
              className="mt-7 font-serif text-[clamp(2.4rem,5vw,4.6rem)] font-light leading-[1.02] tracking-[-0.02em] text-white"
            />
          </Reveal>
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 py-[var(--section-y)] md:px-10">
        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
          <div>
            <Reveal>
              <p className="eyebrow flex items-center gap-3 text-accent-dark">
                <span className="h-px w-8 bg-accent" />
                <EditableText path={`${sectionPath}.data.eyebrow`} value={data.eyebrow} />
              </p>
              <h2 className="mt-6 font-serif text-[clamp(2.8rem,5.2vw,5rem)] font-light leading-[0.95] tracking-[-0.02em] text-ink">
                <EditableText path={`${sectionPath}.data.title`} value={data.title} />
              </h2>
            </Reveal>

            <Reveal delay={100}>
              <blockquote className="mt-12 border-l-2 border-accent pl-6">
                <Quote className="h-6 w-6 text-accent" strokeWidth={1.4} />
                <EditableText
                  as="p"
                  path={`${sectionPath}.data.verse.text`}
                  value={data.verse.text}
                  className="mt-5 font-serif text-[1.65rem] leading-[1.35] text-ink"
                />
                <EditableText
                  as="cite"
                  path={`${sectionPath}.data.verse.reference`}
                  value={data.verse.reference}
                  className="mt-5 block text-[0.7rem] font-semibold uppercase not-italic tracking-[0.2em] text-muted"
                />
              </blockquote>
            </Reveal>
          </div>

          <div>
            {data.body.map((paragraph, index) => (
              <Reveal key={paragraph} delay={index * 90}>
                <EditableText
                  as="p"
                  path={`${sectionPath}.data.body.${index}`}
                  value={paragraph}
                  className="mb-7 text-[1.05rem] leading-9 text-muted"
                />
              </Reveal>
            ))}

            <div className="mt-14 grid gap-10 border-t border-line pt-12 sm:grid-cols-3">
              {data.values.map((value, index) => (
                <Reveal key={value.id} delay={index * 90}>
                  <Icon name={value.icon} className="h-6 w-6 text-accent-dark" />
                  <EditableText
                    as="h3"
                    path={`${sectionPath}.data.values.${index}.title`}
                    value={value.title}
                    className="mt-5 font-serif text-[1.6rem] leading-none text-ink"
                  />
                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.values.${index}.description`}
                    value={value.description}
                    className="mt-3 text-sm leading-7 text-muted"
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-24 border-t border-line pt-16">
          <Reveal>
            <EditableText
              as="p"
              path={`${sectionPath}.data.leadershipLabel`}
              value={data.leadershipLabel}
              className="eyebrow text-accent-dark"
            />
            <EditableText
              as="h3"
              path={`${sectionPath}.data.leadershipTitle`}
              value={data.leadershipTitle}
              className="mt-5 font-serif text-[clamp(2.4rem,4vw,3.8rem)] font-light leading-none text-ink"
            />
          </Reveal>

          <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-14">
            {data.leaders.map((leader, index) => (
              <Reveal key={leader.id} delay={index * 120} className="flex gap-6 md:gap-8">
                <EditableZone
                  path={`${sectionPath}.data.leaders.${index}.image.src`}
                  type="image"
                  className="relative aspect-[4/5] w-32 shrink-0 overflow-hidden rounded-[var(--radius-card)] bg-cream md:w-40"
                >
                  <Image
                    src={leader.image.src}
                    alt={leader.image.alt}
                    fill
                    sizes="(max-width: 768px) 128px, 160px"
                    className="object-cover object-top grayscale-[35%] transition-all duration-700 hover:grayscale-0"
                  />
                </EditableZone>
                <div className="pt-2">
                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.leaders.${index}.role`}
                    value={leader.role}
                    className="eyebrow text-accent-dark"
                  />
                  <EditableText
                    as="h4"
                    path={`${sectionPath}.data.leaders.${index}.name`}
                    value={leader.name}
                    className="mt-4 font-serif text-[2rem] leading-none text-ink"
                  />
                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.leaders.${index}.bio`}
                    value={leader.bio}
                    className="mt-4 text-sm leading-7 text-muted"
                  />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
