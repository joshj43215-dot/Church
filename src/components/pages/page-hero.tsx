"use client";

import { EditableText } from "@/components/editor/editable";
import { Reveal } from "@/components/ui/reveal";

export function PageHero({
  eyebrow,
  title,
  description,
  eyebrowPath,
  titlePath,
  descriptionPath,
}: {
  eyebrow: string;
  title: string;
  description: string;
  eyebrowPath: string;
  titlePath: string;
  descriptionPath: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-forest pt-36 pb-24 text-white md:pt-44 md:pb-32">
      <div className="location-pattern absolute inset-0 opacity-45" />
      <div className="relative mx-auto max-w-[1440px] px-6 md:px-10">
        <Reveal className="max-w-4xl">
          <p className="eyebrow flex items-center gap-3 text-accent">
            <span className="h-px w-8 bg-accent" />
            <EditableText path={eyebrowPath} value={eyebrow} />
          </p>
          <h1 className="mt-8 font-serif text-[clamp(3rem,6vw,6rem)] font-light leading-[0.95] tracking-[-0.02em]">
            <EditableText path={titlePath} value={title} />
          </h1>
          <EditableText
            as="p"
            path={descriptionPath}
            value={description}
            className="mt-8 max-w-2xl text-[1.05rem] leading-8 text-white/70"
          />
        </Reveal>
      </div>
    </section>
  );
}
