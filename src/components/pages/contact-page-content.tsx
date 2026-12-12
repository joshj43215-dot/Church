"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Clock3, Mail, MapPin, Phone } from "lucide-react";
import { EditableText } from "@/components/editor/editable";
import { Reveal } from "@/components/ui/reveal";
import { useSiteContent } from "@/content";
import type { ContactFormData } from "@/content/types";
import { PageHero } from "@/components/pages/page-hero";
import { useLanguage } from "@/lib/i18n";
import { CarParkVisual } from "@/components/ui/car-park-visual";

const fieldClass =
  "glass-input w-full rounded-[1rem] px-4 py-3.5 text-base text-ink sm:text-sm outline-none transition-all duration-300 placeholder:text-muted/55";

const labelClass = "mb-2 block text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-muted";

type TabId = ContactFormData["tabs"][number]["id"];

function burstConfetti(x=window.innerWidth/2, y=window.innerHeight/2){
  const colors=["#e8c96a","#5a8f72","#f2a65a","#fff3c4","#7bb89a","#e07a5f"];
  for(let i=0;i<18;i++){
    const d=document.createElement("span");
    d.className="confetti-piece";
    const angle=(Math.PI*2*i)/18; const dist=40+Math.random()*80;
    d.style.left=x+"px"; d.style.top=y+"px";
    d.style.background=colors[i%colors.length];
    d.style.setProperty("--cx", Math.cos(angle)*dist+"px");
    d.style.setProperty("--cy", Math.sin(angle)*dist+60+"px");
    document.body.appendChild(d);
    setTimeout(()=>d.remove(),950);
  }
}

export function ContactPageContent() {
  const { content } = useSiteContent();
  const { t } = useLanguage();
  const data = content.pages.contact;
  const [tab, setTab] = useState<TabId>("contact");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(
      Array.from(form.entries()).map(([key, value]) => [key, String(value)]),
    );

    payload.form = tab;
    payload.source = "contact-page";

    try {
      const response = await fetch("/api/form-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formType: tab === "prayer" ? "prayer" : "visit",
          payload,
        }),
      });

      if (!response.ok) throw new Error("Submission failed");
      setSubmitted(true);
    } catch {
      setError("We couldn't save your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const changeTab = (next: TabId) => {
    setTab(next);
    setSubmitted(false);
    setError("");
  };

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.description}
        eyebrowPath="pages.contact.eyebrow"
        titlePath="pages.contact.title"
        descriptionPath="pages.contact.description"
      />

      <section className="section-pad relative overflow-hidden bg-paper">
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <Reveal className="space-y-8">
              <article className="liquid-glass-dark rounded-[var(--radius-card)] p-8 text-white md:p-10" style={{ backgroundImage: "linear-gradient(160deg, rgba(29, 92, 67, 0.97) 0%, rgba(12, 36, 26, 0.99) 100%)" }}>
                <p className="eyebrow text-accent">
                  <EditableText path="pages.contact.addressTitle" value={data.addressTitle} />
                </p>
                <div className="mt-6 space-y-1 text-white/80">
                  {data.addressLines.map((line, index) => (
                    <EditableText
                      key={index}
                      as="p"
                      path={`pages.contact.addressLines.${index}`}
                      value={line}
                      className="text-[1rem] leading-7"
                    />
                  ))}
                </div>
                <a
                  href={data.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 border-b border-white/35 pb-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:border-accent hover:text-accent"
                >
                  <EditableText path="pages.contact.mapLabel" value={data.mapLabel} />
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                </a>

                {data.socials.length > 0 ? (
                  <div className="mt-7 flex flex-wrap gap-3 border-t border-white/15 pt-6">
                    {data.socials.map((social) => (
                      <a
                        key={social.id}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-white/80 transition-colors hover:border-accent hover:text-accent"
                      >
                        {social.title}
                        <ArrowUpRight className="h-3 w-3" strokeWidth={1.7} />
                      </a>
                    ))}
                  </div>
                ) : null}
              </article>

              <CarParkVisual />

              <div className="overflow-hidden liquid-glass-surface glass-lift rounded-[var(--radius-card)]">
                <iframe
                  title="Map to St. Benedict Mission, Saltley, Birmingham"
                  src={data.mapEmbedSrc}
                  className="h-[320px] w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>

              <article className="liquid-glass-surface glass-lift rounded-[var(--radius-card)] p-8 md:p-10">
                <p className="eyebrow text-accent-dark">
                  <EditableText path="pages.contact.directorTitle" value={data.directorTitle} />
                </p>
                <EditableText
                  as="h2"
                  path="pages.contact.director.name"
                  value={data.director.name}
                  className="mt-5 font-serif text-[2.4rem] leading-none text-ink"
                />
                <EditableText
                  as="p"
                  path="pages.contact.director.role"
                  value={data.director.role}
                  className="mt-3 text-sm text-muted"
                />
                <div className="mt-7 space-y-3 border-t border-line pt-6 text-sm text-muted">
                  <a href={`mailto:${data.director.email}`} className="flex items-center gap-3 hover:text-accent-dark">
                    <Mail className="h-4 w-4 shrink-0 text-accent-dark" strokeWidth={1.6} />
                    <EditableText
                      path="pages.contact.director.email"
                      value={data.director.email}
                    />
                  </a>
                  <a href={`tel:${data.director.phone.replace(/[^+\d]/g, "")}`} className="flex items-center gap-3 hover:text-accent-dark">
                    <Phone className="h-4 w-4 shrink-0 text-accent-dark" strokeWidth={1.6} />
                    <EditableText path="pages.contact.director.phone" value={data.director.phone} />
                    <span className="text-line">/</span>
                    <EditableText path="pages.contact.director.mobile" value={data.director.mobile} />
                  </a>
                  <p className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark" strokeWidth={1.6} />
                    <EditableText
                      path="pages.contact.practicalInfo"
                      value={data.practicalInfo}
                    />
                  </p>
                  <p className="flex items-center gap-3">
                    <Clock3 className="h-4 w-4 shrink-0 text-accent-dark" strokeWidth={1.6} />
                    <span>Fax: </span>
                    <EditableText path="pages.contact.director.fax" value={data.director.fax} />
                  </p>
                </div>
              </article>
            </Reveal>

            <Reveal delay={120}>
              <div className="liquid-glass rounded-[var(--radius-card)] p-6 md:p-10">
                <h2 className="font-serif text-[2.4rem] leading-none text-ink">
                  <EditableText path="pages.contact.formTitle" value={data.formTitle} />
                </h2>

                <div className="liquid-glass mt-8 inline-flex w-full flex-wrap gap-1 rounded-full p-1.5">
                  {data.form.tabs.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => changeTab(item.id)}
                      aria-pressed={tab === item.id}
                      className={`flex-1 rounded-full px-5 py-3 text-[0.68rem] font-semibold uppercase tracking-[0.12em] transition-all ${
                        tab === item.id
                          ? "bg-forest text-white shadow-sm"
                          : "text-muted hover:text-ink"
                      }`}
                    >
                      <EditableText
                        path={`pages.contact.form.tabs.${index}.label`}
                        value={item.label}
                      />
                    </button>
                  ))}
                </div>

                {submitted ? (
                  <div className="flex min-h-[420px] flex-col items-center justify-center px-4 text-center">
                    <span className="grid h-14 w-14 place-items-center rounded-full bg-forest text-white">
                      <Check className="h-6 w-6" strokeWidth={1.7} />
                    </span>
                    <EditableText
                      as="h3"
                      path="pages.contact.form.successTitle"
                      value={data.form.successTitle}
                      className="mt-7 font-serif text-[2.3rem] leading-none text-ink"
                    />
                    <EditableText
                      as="p"
                      path="pages.contact.form.successMessage"
                      value={data.form.successMessage}
                      className="mt-5 max-w-md text-sm leading-7 text-muted"
                    />
                    <button
                      type="button"
                      onClick={() => changeTab(tab)}
                      className="mt-8 border-b border-accent pb-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-accent-dark"
                    >
                      <EditableText
                        path="pages.contact.form.sendAnotherLabel"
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
                          htmlFor="contact-page-name"
                          path="pages.contact.form.nameLabel"
                          value={data.form.nameLabel}
                          className={labelClass}
                        />
                        <input
                          id="contact-page-name"
                          name="name"
                          type="text"
                          required
                          placeholder="Your name"
                          className={fieldClass}
                        />
                      </div>
                      <div>
                        <EditableText
                          as="label"
                          htmlFor="contact-page-email"
                          path="pages.contact.form.emailLabel"
                          value={data.form.emailLabel}
                          className={labelClass}
                        />
                        <input
                          id="contact-page-email"
                          name="email"
                          type="email"
                          required
                          placeholder="you@example.com"
                          className={fieldClass}
                        />
                      </div>
                    </div>

                    {tab === "visit" ? (
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <EditableText
                            as="label"
                            htmlFor="contact-page-date"
                            path="pages.contact.form.dateLabel"
                            value={data.form.dateLabel}
                            className={labelClass}
                          />
                          <input
                            id="contact-page-date"
                            name="date"
                            type="date"
                            className={fieldClass}
                          />
                        </div>
                        <div>
                          <EditableText
                            as="label"
                            htmlFor="contact-page-service"
                            path="pages.contact.form.serviceLabel"
                            value={data.form.serviceLabel}
                            className={labelClass}
                          />
                          <select
                            id="contact-page-service"
                            name="service"
                            className={fieldClass}
                            defaultValue=""
                          >
                            <option value="" disabled>
                              {t("visit.selectService", "Select a service")}
                            </option>
                            {data.form.serviceOptions.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ) : null}

                    {tab === "contact" ? (
                      <>
                        <div>
                          <EditableText
                            as="label"
                            htmlFor="contact-page-phone"
                            path="pages.contact.form.phoneLabel"
                            value={data.form.phoneLabel}
                            className={labelClass}
                          />
                          <input
                            id="contact-page-phone"
                            name="phone"
                            type="tel"
                            className={fieldClass}
                          />
                        </div>
                        <div>
                          <EditableText
                            as="label"
                            htmlFor="contact-page-subject"
                            path="pages.contact.form.subjectLabel"
                            value={data.form.subjectLabel}
                            className={labelClass}
                          />
                          <input
                            id="contact-page-subject"
                            name="subject"
                            type="text"
                            className={fieldClass}
                          />
                        </div>
                      </>
                    ) : null}

                    {tab === "prayer" ? (
                      <div>
                        <EditableText
                          as="label"
                          htmlFor="contact-page-prayer"
                          path="pages.contact.form.prayerLabel"
                          value={data.form.prayerLabel}
                          className={labelClass}
                        />
                        <textarea
                          id="contact-page-prayer"
                          name="prayerRequest"
                          rows={6}
                          required
                          className={fieldClass}
                        />
                      </div>
                    ) : (
                      <div>
                        <EditableText
                          as="label"
                          htmlFor="contact-page-message"
                          path="pages.contact.form.messageLabel"
                          value={data.form.messageLabel}
                          className={labelClass}
                        />
                        <textarea
                          id="contact-page-message"
                          name="message"
                          rows={5}
                          className={fieldClass}
                        />
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="site-button inline-flex w-full items-center justify-center rounded-full bg-forest px-8 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                      {submitting ? (
                        "Sending…"
                      ) : (
                        <EditableText
                          path="pages.contact.form.submitLabel"
                          value={data.form.submitLabel}
                        />
                      )}
                    </button>

                    {error ? <p className="text-sm text-red-600">{error}</p> : null}

                    <EditableText
                      as="p"
                      path="pages.contact.form.privacyNote"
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

      <section className="section-pad relative overflow-hidden bg-white">
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
          <Reveal>
            <p className="eyebrow text-accent-dark">{data.privacyTitle}</p>
            <div className="mt-6 max-w-3xl space-y-4">
              {data.privacy.map((paragraph, index) => (
                <p key={index} className="text-sm leading-7 text-muted">
                  {paragraph}
                </p>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
