"use client";

import { useState, type FormEvent } from "react";
import { HeartHandshake, Mail, Phone } from "lucide-react";
import { EditableText } from "@/components/editor/editable";
import {
  SectionBackdrop,
  sectionOverlayStyle,
  sectionSurfaceClass,
} from "@/components/editor/section-styles";
import { Reveal } from "@/components/ui/reveal";
import { useLanguage } from "@/lib/i18n";
import { CarParkVisual } from "@/components/ui/car-park-visual";
import type { FormMode, VisitSection as VisitSectionType } from "@/content/types";

const fieldClass =
  "glass-input w-full rounded-[1rem] border px-4 py-3.5 text-base text-ink sm:text-sm outline-none transition-all duration-300 placeholder:text-muted/80";

const labelClass =
  "mb-2 block text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-muted";

export function VisitSection({
  section,
  sectionPath,
}: {
  section: VisitSectionType;
  sectionPath: string;
}) {
  const { data } = section;
  const { t } = useLanguage();
  const [mode, setMode] = useState<FormMode>("visit");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError("");
    setSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(
      Array.from(formData.entries()).map(([key, value]) => [key, String(value)]),
    );

    try {
      const response = await fetch("/api/form-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formType: mode, payload }),
      });

      if (!response.ok) throw new Error("Submission failed");

      setSubmitted(true);
    } catch {
      setSubmitError(t("visit.error", "We couldn't save your request. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };


  return (
    <section
      id={section.id}
      style={sectionOverlayStyle(section.styles)}
      className={`section-pad scroll-mt-24 relative isolate overflow-hidden ${sectionSurfaceClass(section.styles)}`}
    >
      <SectionBackdrop styles={section.styles} sectionPath={sectionPath} />

<div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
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
            className="mt-6 max-w-2xl text-[1.05rem] leading-8 text-muted"
          />
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-8 flex flex-wrap gap-2">
            {[
              t("visit.chipParking", "Parking at B8 1EP · 2 min walk"),
              t("visit.chipCome", "Visitors welcome"),
              t("visit.chipMalayalam", "Malayalam Qurbana"),
            ].map(
              (chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted"
                >
                  {chip}
                </span>
              ),
            )}
          </div>
        </Reveal>

        <Reveal delay={90}>
          <div className="mt-10">
            <CarParkVisual />
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="warm-card mt-8 flex flex-col gap-5 rounded-[1.5rem] p-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#056136] text-accent-dark">
                <HeartHandshake className="h-5 w-5" strokeWidth={1.6} />
              </span>
              <div>
                <h3 className="font-editorial text-2xl leading-none text-ink">
                  {t("visit.massTitle", "Mass intentions & offerings")}
                </h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                  {t("visit.massBody", "To request a Mass intention or arrange an offering, speak to the Mission Director or get in touch with the parish office.")}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={`mailto:${data.contact.email}`}
                className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-forest-soft"
              >
                <Mail className="h-3.5 w-3.5" strokeWidth={1.7} />
                {t("visit.email", "Email")}
              </a>
              <a
                href={`tel:${data.contact.phone.split("(")[0].replace(/[^+\d]/g, "")}`}
                className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-accent hover:text-accent-dark"
              >
                <Phone className="h-3.5 w-3.5" strokeWidth={1.7} />
                {t("visit.call", "Call")}
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
