import { ArrowUpRight, Check, Clock3, MapPin } from "lucide-react";
import { EditableText, EditableZone } from "@/components/editor/editable";
import {
  SectionBackdrop,
  sectionOverlayStyle,
  sectionSurfaceClass,
} from "@/components/editor/section-styles";
import { Reveal } from "@/components/ui/reveal";
import type { ServicesSection } from "@/content/types";

export function ServicesSection({
  section,
  sectionPath,
}: {
  section: ServicesSection;
  sectionPath: string;
}) {
  const { data } = section;

  return (
    <section
      id={section.id}
      style={sectionOverlayStyle(section.styles)}
      className={`scroll-mt-24 relative isolate overflow-hidden pb-10 pt-[var(--section-y)] sm:pb-12 md:pb-14 ${sectionSurfaceClass(section.styles)}`}
    >
      <SectionBackdrop styles={section.styles} sectionPath={sectionPath} />

<div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
        <div className="grid items-start gap-10 sm:gap-16 lg:grid-cols-2 lg:gap-24">
          <div>
            <Reveal>
              <p className="eyebrow flex items-center gap-3 text-accent-dark">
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

            <div className="mt-8 space-y-3.5 sm:mt-12 sm:space-y-4">
              {data.services.map((service, index) => (
                <Reveal key={service.id}>
                  <div className="liquid-glass personality-card group flex items-center justify-between rounded-[1.25rem] px-4 py-5 sm:rounded-[1.5rem] sm:px-6 sm:py-6">
                    <div className="flex min-w-0 items-start gap-3.5 sm:gap-4">
                      <span className="mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent/20 to-gold/25 text-accent-dark">
                        <Clock3 className="h-4 w-4" strokeWidth={1.6} />
                      </span>
                      <div>
                        <EditableText
                          as="p"
                          path={`${sectionPath}.data.services.${index}.day`}
                          value={service.day}
                          className="font-display text-[0.74rem] font-semibold uppercase tracking-[0.22em] text-accent-dark"
                        />
                        <EditableText
                          as="p"
                          path={`${sectionPath}.data.services.${index}.time`}
                          value={service.time}
                          className="mt-1 font-serif text-[1.7rem] leading-none text-ink sm:text-[2rem] md:text-[2.35rem]"
                        />
                        <EditableText
                          as="p"
                          path={`${sectionPath}.data.services.${index}.note`}
                          value={service.note}
                          className="mt-2 text-sm text-muted"
                        />
                      </div>
                    </div>
                    <span className="hidden h-10 w-10 place-items-center rounded-full bg-white/10 text-ink transition-all duration-300 group-hover:bg-[#9E7B3E] group-hover:text-[#F7F4EE] sm:grid">
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal delay={140} className="flex items-start">
            <div
              className="shine-card personality-card liquid-glass-dark relative w-full overflow-hidden rounded-[1.5rem] p-5 text-white sm:rounded-[2rem] sm:p-8 md:p-12"
              style={{
                backgroundImage:
                  "linear-gradient(160deg, rgba(29, 92, 63, 0.97) 0%, rgba(12, 36, 25, 0.99) 100%)",
              }}
            >
              <div className="location-pattern absolute inset-0 opacity-60" />
              <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-gold/25 blur-2xl" />
              <div className="absolute -left-8 bottom-10 h-28 w-28 rounded-full bg-accent/20 blur-2xl" />

              <div className="relative flex h-full flex-col">
                <div>
                  <div className="flex items-center gap-3 text-white/80">
                    <MapPin className="h-4 w-4 text-accent-dark" strokeWidth={1.5} />
                    <EditableText
                      as="p"
                      path={`${sectionPath}.data.location.locationLabel`}
                      value={data.location.locationLabel}
                      className="eyebrow"
                    />
                  </div>

                  <EditableText
                    as="h3"
                    path={`${sectionPath}.data.location.name`}
                    value={data.location.name}
                    className="mt-5 font-serif text-[2rem] font-medium leading-[1.05] sm:mt-7 sm:text-[2.6rem] sm:leading-none md:text-[3.4rem]"
                  />

                  <div className="mt-7 space-y-1 text-white/90">
                    {data.location.addressLines.map((line, index) => (
                      <EditableText
                        key={line}
                        as="p"
                        path={`${sectionPath}.data.location.addressLines.${index}`}
                        value={line}
                        className="text-[1.05rem]"
                      />
                    ))}
                  </div>

                  <EditableZone
                    as="a"
                    type="button"
                    href={data.location.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    path={`${sectionPath}.data.location.mapLabel`}
                    className="group mt-7 inline-flex min-h-[44px] w-fit items-center gap-3 border-b border-white/35 py-2 text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:border-accent hover:text-accent sm:mt-9"
                  >
                    {data.location.mapLabel}
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.6}
                    />
                  </EditableZone>
                </div>

                <div className="mt-8 border-t border-white/15 pt-6 sm:mt-12 sm:pt-8">
                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.location.accessibilityLabel`}
                    value={data.location.accessibilityLabel}
                    className="eyebrow text-white/90"
                  />
                  <ul className="mt-5 grid gap-3.5 sm:mt-6 sm:grid-cols-2 sm:gap-4">
                    {data.location.accessibility.map((item, index) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm leading-6 text-white/90"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark" strokeWidth={1.8} />
                        <EditableText
                          path={`${sectionPath}.data.location.accessibility.${index}`}
                          value={item}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
