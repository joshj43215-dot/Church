"use client";

import { usePathname } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { EditableText } from "@/components/editor/editable";
import { Reveal } from "@/components/ui/reveal";
import { useLanguage } from "@/lib/i18n";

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
  const pathname = usePathname();
  const { language, pageHero } = useLanguage();
  const localizedEyebrow = pageHero(pathname, "eyebrow", eyebrow);
  const localizedTitle = pageHero(pathname, "title", title);
  const localizedDescription = pageHero(pathname, "description", description);

  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-forest via-forest-soft to-[#1d6b5b] pt-28 pb-14 text-white sm:pt-36 sm:pb-24 md:pt-44 md:pb-32">
      <div className="location-pattern absolute inset-0 opacity-35" />


<div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
        <Breadcrumbs />
        <Reveal className="max-w-5xl">
          <div className="liquid-glass-dark rounded-[1.5rem] p-5 sm:rounded-[2.25rem] sm:p-7 md:p-10">
          <p className="eyebrow flex items-center gap-3 text-gold">
            <span className="h-px w-6 shrink-0 bg-gold sm:w-8" />
            {language === "en" ? (
              <EditableText path={eyebrowPath} value={eyebrow} />
            ) : (
              localizedEyebrow
            )}
          </p>
          <h1 className="font-editorial mt-6 text-[clamp(2.1rem,9vw,6rem)] font-medium leading-[1.02] tracking-[-0.02em] sm:mt-8 sm:leading-[0.95]">
            {language === "en" ? (
              <EditableText path={titlePath} value={title} />
            ) : (
              localizedTitle
            )}
          </h1>
          {language === "en" ? (
            <EditableText
              as="p"
              path={descriptionPath}
              value={description}
              className="mt-6 max-w-2xl text-base leading-7 text-white/88 sm:mt-8 sm:text-[1.05rem] sm:leading-8"
            />
          ) : (
            <p className="mt-6 max-w-2xl text-base leading-7 text-white/88 sm:mt-8 sm:text-[1.05rem] sm:leading-8">
              {localizedDescription}
            </p>
          )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
