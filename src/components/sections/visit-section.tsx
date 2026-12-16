"use client";

import { Mail, Phone } from "lucide-react";
import { EditableText } from "@/components/editor/editable";
import {
  SectionBackdrop,
  sectionOverlayStyle,
  sectionSurfaceClass,
} from "@/components/editor/section-styles";
import { Reveal } from "@/components/ui/reveal";
import { useLanguage } from "@/lib/i18n";
import { CarParkVisual } from "@/components/ui/car-park-visual";
import type { VisitSection as VisitSectionType } from "@/content/types";

export function VisitSection({
  section,
  sectionPath,
}: {
  section: VisitSectionType;
  sectionPath: string;
}) {
  const { data } = section;
  const { t } = useLanguage();

  return (
    <section
      id={section.id}
      style={sectionOverlayStyle(section.styles)}
      className={`section-pad scroll-mt-24 relative isolate overflow-hidden ${sectionSurfaceClass(section.styles)}`}
    >
      <SectionBackdrop styles={section.styles} sectionPath={sectionPath} />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
        <Reveal>
          <h2 className="font-sans text-[clamp(2rem,5.5vw,4.6rem)] font-semibold leading-[0.98] tracking-[-0.03em] text-ink">
            <EditableText path={`${sectionPath}.data.title`} value={data.title} />
          </h2>
          <EditableText
            as="p"
            path={`${sectionPath}.data.description`}
            value={data.description}
            className="mt-6 max-w-2xl text-lg leading-8 text-muted"
          />
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-8 flex flex-wrap gap-3 text-sm text-muted">
            {[
              t("visit.chipParking", "Mosque car park · 270 Bridge Road"),
              t("visit.chipCome", "Visitors welcome"),
              t("visit.chipMalayalam", "Malayalam Qurbana"),
            ].map((chip) => (
              <span key={chip} className="border border-line px-3 py-2 text-ink/80">
                {chip}
              </span>
            ))}
          </div>
        </Reveal>

        <Reveal delay={90}>
          <div className="mt-10">
            <CarParkVisual />
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="mt-10 grid gap-px border border-line bg-line md:grid-cols-[1fr_auto]">
            <div className="bg-paper p-6 sm:p-8">
              <h3 className="text-2xl font-semibold tracking-[-0.02em] text-ink">
                {t("visit.massTitle", "Mass intentions & offerings")}
              </h3>
              <p className="mt-3 max-w-2xl text-base leading-8 text-muted">
                {t("visit.massBody", "To request a Mass intention or arrange an offering, speak to the Mission Director or get in touch with the parish office.")}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={`mailto:${data.contact.email}`} className="inline-flex items-center gap-2 border border-ink bg-ink px-5 py-3 text-sm font-semibold text-white hover:bg-forest-soft">
                  <Mail className="h-4 w-4" strokeWidth={1.7} />
                  {t("visit.email", "Email")}
                </a>
                <a href={`tel:${data.contact.phone.split("(")[0].replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-2 border border-line px-5 py-3 text-sm font-semibold text-ink hover:border-accent hover:text-accent-dark">
                  <Phone className="h-4 w-4" strokeWidth={1.7} />
                  {t("visit.call", "Call")}
                </a>
                <a href="/contact" className="inline-flex items-center gap-2 border border-line px-5 py-3 text-sm font-semibold text-accent-dark hover:border-accent">
                  {t("visit.contactPage", "Go to contact page")}
                </a>
              </div>
            </div>
            <div className="bg-cream p-6 sm:p-8 md:min-w-[280px]">
              <p className="text-sm font-semibold text-ink">Address</p>
              <p className="mt-3 text-base leading-8 text-muted">{data.contact.addressLines.join(", ")}</p>
              <p className="mt-6 text-sm font-semibold text-ink">Phone</p>
              <p className="mt-2 text-base leading-8 text-muted">{data.contact.phone}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
