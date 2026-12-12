"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { ArrowUpRight, Check, Clock3, HeartHandshake, Mail, MapPin, Phone } from "lucide-react";
import { EditableText, EditableZone } from "@/components/editor/editable";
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
  "glass-input w-full rounded-[1rem] border px-4 py-3.5 text-base text-ink sm:text-sm outline-none transition-all duration-300 placeholder:text-muted/55";

const labelClass =
  "mb-2 block text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-muted";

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
          <h2 className="mt-6 font-serif text-[clamp(2.1rem,6.5vw,5rem)] font-light leading-[0.95] tracking-[-0.02em] text-ink">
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
                  className="rounded-full border border-line bg-white/70 px-4 py-2 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-muted"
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

        <div className="mt-10">
          <Reveal>
            <div className="shine-card personality-card relative h-full min-h-[540px] overflow-hidden rounded-[1.75rem] bg-forest">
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
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-center"
                  />
                </div>
              </EditableZone>
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    "radial-gradient(720px 420px at 85% -10%, rgba(255,191,71,0.28) 0%, transparent 60%), radial-gradient(560px 380px at 0% 110%, rgba(46,196,182,0.18) 0%, transparent 60%), linear-gradient(160deg, rgba(29,92,67,0.96) 0%, rgba(18,64,46,0.97) 45%, rgba(10,32,23,0.99) 100%)",
                }}
              />

              <div className="relative z-10 grid h-full min-h-[420px] gap-10 p-8 text-white md:p-10 lg:grid-cols-2 lg:items-end">
                <div>
                  <span className="inline-flex rounded-full bg-gold/20 px-3 py-1 font-display text-[0.62rem] uppercase tracking-[0.2em] text-gold">
                    <EditableText path={`${sectionPath}.data.visitLabel`} value={data.visitLabel} />
                  </span>
                  <EditableText
                    as="h3"
                    path={`${sectionPath}.data.visitTitle`}
                    value={data.visitTitle}
                    className="mt-7 max-w-sm font-serif text-[clamp(1.9rem,5vw,3.8rem)] font-light leading-[0.98]"
                  />
                  <p className="mt-5 max-w-sm text-sm leading-7 text-white/75">{t("visit.noPressure", "No pressure, no dress code worries — just come as you are.")}</p>
                </div>

                <div className="space-y-5 border-t border-white/20 pt-8">
                  <p className="flex items-start gap-3 text-sm text-white/80">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={1.6} />
                    <span>
                      {data.contact.addressLines.map((line, index) => (
                        <EditableText
                          key={line}
                          as="span"
                          path={`${sectionPath}.data.contact.addressLines.${index}`}
                          value={line}
                          className="block"
                        />
                      ))}
                    </span>
                  </p>
                  <p className="flex items-center gap-3 text-sm text-white/80">
                    <Clock3 className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.6} />
                    <EditableText
                      path={`${sectionPath}.data.contact.serviceTimes`}
                      value={data.contact.serviceTimes}
                    />
                  </p>
                  <a href={`mailto:${data.contact.email}`} className="flex items-center gap-3 text-sm text-white/80 transition-colors hover:text-gold">
                    <Mail className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.6} />
                    <EditableText
                      path={`${sectionPath}.data.contact.email`}
                      value={data.contact.email}
                    />
                  </a>
                  <a href={`tel:${data.contact.phone.split("(")[0].replace(/[^+\d]/g, "")}`} className="flex items-center gap-3 text-sm text-white/80 transition-colors hover:text-gold">
                    <Phone className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.6} />
                    <EditableText
                      path={`${sectionPath}.data.contact.phone`}
                      value={data.contact.phone}
                    />
                  </a>

                  <a
                    href="/st-benedict-qurbana.ics"
                    download
                    className="group inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2.5 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-white/80 transition-colors hover:border-gold hover:text-gold"
                  >
                    {t("visit.calendar", "Add Sunday Qurbana to calendar")}
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.7}
                    />
                  </a>
                </div>
              </div>
            </div>
          </Reveal>

        </div>

        <Reveal delay={80}>
          <div className="warm-card mt-8 flex flex-col gap-5 rounded-[1.5rem] p-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent/20 to-gold/25 text-accent-dark">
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
                className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-forest-soft"
              >
                <Mail className="h-3.5 w-3.5" strokeWidth={1.7} />
                {t("visit.email", "Email")}
              </a>
              <a
                href={`tel:${data.contact.phone.split("(")[0].replace(/[^+\d]/g, "")}`}
                className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-accent hover:text-accent-dark"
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
