"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { Check, Clock3, Mail, MapPin, Phone } from "lucide-react";
import { EditableText, EditableZone } from "@/components/editor/editable";
import {
  SectionBackdrop,
  sectionOverlayStyle,
  sectionSurfaceClass,
} from "@/components/editor/section-styles";
import { Reveal } from "@/components/ui/reveal";
import type { FormMode, VisitSection as VisitSectionType } from "@/content/types";

const fieldClass =
  "w-full rounded-[var(--radius-card)] border border-line bg-paper px-4 py-3.5 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent focus:ring-1 focus:ring-accent";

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
      setSubmitError("We couldn't save your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const changeMode = (nextMode: FormMode) => {
    setMode(nextMode);
    setSubmitted(false);
    setSubmitError("");
  };

  return (
    <section
      id={section.id}
      style={sectionOverlayStyle(section.styles)}
      className={`section-pad scroll-mt-24 relative isolate overflow-hidden ${sectionSurfaceClass(section.styles)}`}
    >
      <SectionBackdrop styles={section.styles} sectionPath={sectionPath} />

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-10">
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

        <div className="mt-14 grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          <Reveal>
            <div className="relative h-full min-h-[540px] overflow-hidden rounded-[var(--radius-card)] bg-forest">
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
                    "linear-gradient(180deg, rgba(15,34,25,var(--section-overlay-opacity,0.45)) 0%, rgba(15,34,25,0.94) 100%)",
                }}
              />

              <div className="relative z-10 flex h-full min-h-[540px] flex-col justify-between p-8 text-white md:p-10">
                <div>
                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.visitLabel`}
                    value={data.visitLabel}
                    className="eyebrow text-white/60"
                  />
                  <EditableText
                    as="h3"
                    path={`${sectionPath}.data.visitTitle`}
                    value={data.visitTitle}
                    className="mt-7 max-w-sm font-serif text-[clamp(2.5rem,4vw,3.8rem)] font-light leading-[0.98]"
                  />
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
                  <p className="flex items-center gap-3 text-sm text-white/80">
                    <Mail className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.6} />
                    <EditableText
                      path={`${sectionPath}.data.contact.email`}
                      value={data.contact.email}
                    />
                  </p>
                  <p className="flex items-center gap-3 text-sm text-white/80">
                    <Phone className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.6} />
                    <EditableText
                      path={`${sectionPath}.data.contact.phone`}
                      value={data.contact.phone}
                    />
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="rounded-[var(--radius-card)] bg-white p-6 shadow-[0_24px_70px_rgba(29,42,36,0.08)] md:p-10">
              <div className="inline-flex w-full rounded-full bg-paper p-1 sm:w-auto">
                {data.form.tabs.map((tab, index) => (
                  <EditableZone
                    key={tab.id}
                    as="button"
                    type="button"
                    onClick={() => changeMode(tab.id)}
                    path={`${sectionPath}.data.form.tabs.${index}.label`}
                    className={`flex-1 rounded-full px-6 py-3 text-[0.7rem] font-semibold uppercase tracking-[0.16em] transition-all duration-300 sm:flex-none ${
                      mode === tab.id
                        ? "bg-forest text-white shadow-sm"
                        : "text-muted hover:text-ink"
                    }`}
                    aria-pressed={mode === tab.id}
                  >
                    {tab.label}
                  </EditableZone>
                ))}
              </div>

              {submitted ? (
                <div className="flex min-h-[430px] flex-col items-center justify-center px-4 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-forest text-white">
                    <Check className="h-6 w-6" strokeWidth={1.8} />
                  </span>
                  <EditableText
                    as="h3"
                    path={`${sectionPath}.data.form.successTitle`}
                    value={data.form.successTitle}
                    className="mt-7 font-serif text-[2.4rem] leading-none text-ink"
                  />
                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.form.successMessage`}
                    value={data.form.successMessage}
                    className="mt-5 max-w-md text-sm leading-7 text-muted"
                  />
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-8 border-b border-accent pb-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-accent-dark"
                  >
                    <EditableText
                      path={`${sectionPath}.data.form.sendAnotherLabel`}
                      value={data.form.sendAnotherLabel}
                    />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="site-button-row mt-9 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <EditableText
                        as="label"
                        htmlFor="contact-name"
                        path={`${sectionPath}.data.form.nameLabel`}
                        value={data.form.nameLabel}
                        className={labelClass}
                      />
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        placeholder="Jane Smith"
                        className={fieldClass}
                      />
                    </div>
                    <div>
                      <EditableText
                        as="label"
                        htmlFor="contact-email"
                        path={`${sectionPath}.data.form.emailLabel`}
                        value={data.form.emailLabel}
                        className={labelClass}
                      />
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        placeholder="jane@example.com"
                        className={fieldClass}
                      />
                    </div>
                  </div>

                  {mode === "visit" ? (
                    <>
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <EditableText
                            as="label"
                            htmlFor="visit-date"
                            path={`${sectionPath}.data.form.dateLabel`}
                            value={data.form.dateLabel}
                            className={labelClass}
                          />
                          <input id="visit-date" name="date" type="date" className={fieldClass} />
                        </div>
                        <div>
                          <EditableText
                            as="label"
                            htmlFor="visit-service"
                            path={`${sectionPath}.data.form.serviceLabel`}
                            value={data.form.serviceLabel}
                            className={labelClass}
                          />
                          <select id="visit-service" name="service" className={fieldClass} defaultValue="">
                            <option value="" disabled>
                              Select a service
                            </option>
                            {data.form.serviceOptions.map((option, index) => (
                              <EditableText
                                key={option}
                                as="option"
                                value={option}
                                path={`${sectionPath}.data.form.serviceOptions.${index}`}
                              />
                            ))}
                          </select>
                        </div>
                      </div>
                      <div>
                        <EditableText
                          as="label"
                          htmlFor="visit-message"
                          path={`${sectionPath}.data.form.messageLabel`}
                          value={data.form.messageLabel}
                          className={labelClass}
                        />
                        <textarea
                          id="visit-message"
                          name="message"
                          rows={4}
                          placeholder="Questions, accessibility needs, or how we can help."
                          className={fieldClass}
                        />
                      </div>
                    </>
                  ) : (
                    <div>
                      <EditableText
                        as="label"
                        htmlFor="prayer-request"
                        path={`${sectionPath}.data.form.prayerLabel`}
                        value={data.form.prayerLabel}
                        className={labelClass}
                      />
                      <textarea
                        id="prayer-request"
                        name="prayerRequest"
                        rows={7}
                        required
                        placeholder="Share what's on your heart. Our care team will pray with you."
                        className={fieldClass}
                      />
                    </div>
                  )}

                  <EditableZone
                    as="button"
                    type="button"
                    buttonType="submit"
                    disabled={submitting}
                    path={`${sectionPath}.data.form.submitLabel`}
                    className="site-button inline-flex w-full items-center justify-center rounded-full bg-forest px-8 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-white transition-colors duration-300 hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {submitting ? "Sending…" : data.form.submitLabel}
                  </EditableZone>

                  {submitError ? <p className="text-sm text-red-600">{submitError}</p> : null}

                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.form.privacyNote`}
                    value={data.form.privacyNote}
                    className="text-xs leading-6 text-muted"
                  />
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
