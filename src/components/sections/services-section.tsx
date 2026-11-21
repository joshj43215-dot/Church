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
      className={`section-pad scroll-mt-24 relative isolate overflow-hidden ${sectionSurfaceClass(section.styles)}`}
    >
      <SectionBackdrop styles={section.styles} sectionPath={sectionPath} />

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="grid gap-16 lg:grid-cols-2 lg:gap-24">
          <div>
            <Reveal>
              <p className="eyebrow flex items-center gap-3 text-accent-dark">
                <span className="h-px w-8 bg-accent" />
                <EditableText path={`${sectionPath}.data.eyebrow`} value={data.eyebrow} />
              </p>
              <h2 className="mt-6 font-serif text-[clamp(2.8rem,5.2vw,5rem)] font-light leading-[0.95] tracking-[-0.02em] text-ink">
                <EditableText path={`${sectionPath}.data.title`} value={data.title} />
              </h2>
              <EditableText
                as="p"
                path={`${sectionPath}.data.description`}
                value={data.description}
                className="mt-6 max-w-2xl text-[1.05rem] leading-8 text-muted"
              />
            </Reveal>

            <div className="mt-12 divide-y divide-line border-y border-line">
              {data.services.map((service, index) => (
                <Reveal key={service.id} className="group flex items-center justify-between py-6">
                  <div className="flex items-start gap-4">
                    <Clock3
                      className="mt-2 h-4 w-4 shrink-0 text-accent-dark"
                      strokeWidth={1.5}
                    />
                    <div>
                      <EditableText
                        as="p"
                        path={`${sectionPath}.data.services.${index}.day`}
                        value={service.day}
                        className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-muted"
                      />
                      <EditableText
                        as="p"
                        path={`${sectionPath}.data.services.${index}.time`}
                        value={service.time}
                        className="mt-1 font-serif text-[2rem] leading-none text-ink md:text-[2.35rem]"
                      />
                      <EditableText
                        as="p"
                        path={`${sectionPath}.data.services.${index}.note`}
                        value={service.note}
                        className="mt-2 text-sm text-muted"
                      />
                    </div>
                  </div>
                  <span className="hidden h-9 w-9 place-items-center rounded-full border border-line text-ink transition-all duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-white sm:grid">
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                  </span>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal delay={140} className="flex items-stretch">
            <div className="relative w-full overflow-hidden rounded-[var(--radius-card)] bg-forest p-8 text-white md:p-12">
              <div className="location-pattern absolute inset-0 opacity-60" />

              <div className="relative flex h-full flex-col">
                <div className="flex items-center gap-3 text-white/55">
                  <MapPin className="h-4 w-4 text-accent" strokeWidth={1.5} />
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
                  className="mt-7 font-serif text-[2.6rem] font-light leading-none md:text-[3.4rem]"
                />

                <div className="mt-7 space-y-1 text-white/75">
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
                  className="group mt-9 inline-flex w-fit items-center gap-3 border-b border-white/35 pb-2 text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:border-accent hover:text-accent"
                >
                  {data.location.mapLabel}
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.6}
                  />
                </EditableZone>

                <div className="mt-12 border-t border-white/15 pt-8">
                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.location.accessibilityLabel`}
                    value={data.location.accessibilityLabel}
                    className="eyebrow text-white/50"
                  />
                  <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                    {data.location.accessibility.map((item, index) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm leading-6 text-white/75"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={1.8} />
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
