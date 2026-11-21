import Image from "next/image";
import { ArrowDown, ArrowUpRight, Clock3, MapPin } from "lucide-react";
import { EditableText, EditableZone } from "@/components/editor/editable";
import {
  SectionBackdrop,
  sectionOverlayStyle,
  sectionSurfaceClass,
} from "@/components/editor/section-styles";
import { Reveal } from "@/components/ui/reveal";
import type { HeroSection } from "@/content/types";

export function HeroSection({
  section,
  sectionPath,
}: {
  section: HeroSection;
  sectionPath: string;
}) {
  const { data } = section;

  return (
    <section
      id={section.id}
      style={sectionOverlayStyle(section.styles)}
      className={`relative isolate h-[100svh] min-h-[680px] overflow-hidden ${sectionSurfaceClass(section.styles)}`}
    >
      <SectionBackdrop styles={section.styles} sectionPath={sectionPath} />

      <div className="absolute inset-0">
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
              priority
              sizes="100vw"
              className="hero-image object-cover object-center"
            />
          </div>
        </EditableZone>
        <div className="hero-overlay absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-forest/70 to-transparent" />
      </div>

      <div className="relative mx-auto flex h-full max-w-[1440px] flex-col justify-center px-6 pb-28 pt-32 md:px-10 lg:pb-24">
        <Reveal className="max-w-4xl">
          <p className="eyebrow flex items-center gap-4 text-white/70">
            <span className="h-px w-10 bg-accent" />
            <EditableText path={`${sectionPath}.data.eyebrow`} value={data.eyebrow} />
          </p>

          <h1 className="mt-7 font-serif text-[clamp(4rem,9.5vw,9rem)] font-light leading-[0.82] tracking-[-0.035em] text-white">
            {data.titleLines.map((line, index) => (
              <EditableText
                key={line}
                as="span"
                path={`${sectionPath}.data.titleLines.${index}`}
                value={line}
                className="block"
              />
            ))}
          </h1>

          <EditableText
            as="p"
            path={`${sectionPath}.data.description`}
            value={data.description}
            className="mt-9 max-w-xl text-base leading-8 text-white/80 md:text-lg md:leading-9"
          />

          <div className="site-button-row mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <EditableZone
              as="a"
              type="button"
              path={`${sectionPath}.data.primaryCta.label`}
              href={data.primaryCta.href}
              className="site-button group inline-flex items-center justify-center gap-3 rounded-full bg-white px-8 py-4 text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-forest transition-all duration-300 hover:bg-accent hover:text-white"
            >
              {data.primaryCta.label}
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.8}
              />
            </EditableZone>

            {data.secondaryCta ? (
              <EditableZone
                as="a"
                type="button"
                path={`${sectionPath}.data.secondaryCta.label`}
                href={data.secondaryCta.href}
                className="site-button inline-flex items-center justify-center gap-3 rounded-full border border-white/45 px-8 py-4 text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm transition-all duration-300 hover:border-white hover:bg-white/10"
              >
                {data.secondaryCta.label}
              </EditableZone>
            ) : null}
          </div>
        </Reveal>
      </div>

      <div className="absolute inset-x-0 bottom-0 hidden border-t border-white/15 bg-forest/20 backdrop-blur-sm md:block">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-10 py-5">
          <div className="flex items-center gap-12">
            {data.meta.map((item, index) => (
              <div key={item.label} className="flex items-center gap-3">
                {index === 0 ? (
                  <Clock3 className="h-4 w-4 text-accent" strokeWidth={1.6} />
                ) : (
                  <MapPin className="h-4 w-4 text-accent" strokeWidth={1.6} />
                )}
                <div>
                  <EditableText
                    path={`${sectionPath}.data.meta.${index}.label`}
                    value={item.label}
                    className="block text-[0.63rem] uppercase tracking-[0.2em] text-white/50"
                  />
                  <EditableText
                    path={`${sectionPath}.data.meta.${index}.value`}
                    value={item.value}
                    className="mt-0.5 block text-sm text-white/90"
                  />
                </div>
              </div>
            ))}
          </div>

          <a
            href="#services"
            className="group flex items-center gap-3 text-[0.68rem] uppercase tracking-[0.2em] text-white/60 transition-colors hover:text-white"
          >
            Scroll
            <ArrowDown
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1"
              strokeWidth={1.6}
            />
          </a>
        </div>
      </div>
    </section>
  );
}
