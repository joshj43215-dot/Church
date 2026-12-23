"use client";

import { ArrowUpRight, Mail, Phone, ShieldCheck } from "lucide-react";
import { EditableText } from "@/components/editor/editable";
import { Reveal } from "@/components/ui/reveal";
import { useSiteContent } from "@/content";
import { useLanguage } from "@/lib/i18n";
import { PageHero } from "@/components/pages/page-hero";

export function SafeguardingPageContent() {
  const { content } = useSiteContent();
  const { t } = useLanguage();
  const data = content.pages.safeguarding;

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.intro}
        eyebrowPath="pages.safeguarding.eyebrow"
        titlePath="pages.safeguarding.title"
        descriptionPath="pages.safeguarding.intro"
      />

      <section className="section-pad relative overflow-hidden bg-cream">
        <div className="mx-auto grid max-w-[1440px] gap-14 px-4 sm:px-6 md:px-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-accent-dark">
              <span className="h-px w-8 bg-accent" />
              <EditableText
                path="pages.safeguarding.commitmentTitle"
                value={data.commitmentTitle}
              />
            </p>
            <ShieldCheck className="mt-10 h-10 w-10 text-accent-dark" strokeWidth={1.3} />
          </Reveal>
          <div>
            {data.commitment.map((paragraph, index) => (
              <Reveal key={index} delay={index * 80}>
                <EditableText
                  as="p"
                  path={`pages.safeguarding.commitment.${index}`}
                  value={paragraph}
                  className="mb-6 text-[1.02rem] leading-8 text-muted"
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad relative overflow-hidden bg-cream">
        <div className="mx-auto grid max-w-[1440px] gap-14 px-4 sm:px-6 md:px-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-accent-dark">
              <span className="h-px w-8 bg-accent" />
              <EditableText path="pages.safeguarding.reportTitle" value={data.reportTitle} />
            </p>
          </Reveal>
          <ol className="space-y-5">
            {data.reportSteps.map((step, index) => (
              <Reveal key={index} delay={index * 80} className="flex gap-5">
                <span className="font-serif text-2xl leading-none text-accent-dark">
                  0{index + 1}
                </span>
                <EditableText
                  as="p"
                  path={`pages.safeguarding.reportSteps.${index}`}
                  value={step}
                  className="text-[1rem] leading-8 text-muted"
                />
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-pad relative overflow-hidden bg-cream">
        <div className="mx-auto grid max-w-[1440px] gap-14 px-4 sm:px-6 md:px-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-accent-dark">
              <span className="h-px w-8 bg-accent" />
              <EditableText path="pages.safeguarding.supportTitle" value={data.supportTitle} />
            </p>
            <ShieldCheck className="mt-10 h-10 w-10 text-accent-dark" strokeWidth={1.3} />
          </Reveal>
          <div>
            <Reveal>
              <EditableText
                as="p"
                path="pages.safeguarding.supportIntro"
                value={data.supportIntro}
                className="mb-6 text-[1.02rem] leading-8 text-muted"
              />
            </Reveal>
            <ul className="space-y-3">
              {data.supportPoints.map((point, index) => (
                <Reveal key={index} delay={index * 60}>
                  <li className="flex gap-4 text-[1rem] leading-8 text-muted">
                    <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <EditableText
                      as="span"
                      path={`pages.safeguarding.supportPoints.${index}`}
                      value={point}
                    />
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section-pad relative overflow-hidden bg-paper">
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
          <Reveal>
            <p className="eyebrow text-accent-dark">
              <EditableText
                path="pages.safeguarding.representativeTitle"
                value={data.representativeTitle}
              />
            </p>
            <h2 className="mt-5 font-serif text-[clamp(1.95rem,5.5vw,4rem)] font-medium leading-none text-ink">
              {t("safeguarding.peopleTitle", "People you can talk to.")}
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {data.representatives.map((person, index) => (
              <Reveal key={person.id} delay={index * 90}>
                <article className="h-full liquid-glass-dark rounded-[var(--radius-card)] p-7 text-white">
                  <EditableText
                    as="p"
                    path={`pages.safeguarding.representatives.${index}.role`}
                    value={person.role}
                    className="eyebrow text-[#D4B978]"
                  />
                  <EditableText
                    as="h3"
                    path={`pages.safeguarding.representatives.${index}.name`}
                    value={person.name}
                    className="mt-5 font-serif text-[1.9rem] leading-none"
                  />
                  <div className="mt-7 space-y-3 border-t border-white/15 pt-6 text-sm text-white/75">
                    <a
                      href={`mailto:${person.email}`}
                      className="flex items-center gap-3 break-all hover:text-accent-dark"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-accent-dark" strokeWidth={1.6} />
                      <EditableText
                        path={`pages.safeguarding.representatives.${index}.email`}
                        value={person.email}
                      />
                    </a>
                    <a href={`tel:${person.phone.replace(/[^+\d]/g, "")}`} className="flex items-center gap-3 hover:text-accent-dark">
                      <Phone className="h-4 w-4 shrink-0 text-accent-dark" strokeWidth={1.6} />
                      <EditableText
                        path={`pages.safeguarding.representatives.${index}.phone`}
                        value={person.phone}
                      />
                    </a>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad relative overflow-hidden bg-cream">
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
          <div className="grid gap-8 md:grid-cols-2">
            {data.extraSections.map((block, index) => (
              <Reveal key={block.id} delay={(index % 2) * 90}>
                <article className="h-full liquid-glass-surface glass-lift rounded-[var(--radius-card)] p-8">
                  <EditableText
                    as="h2"
                    path={`pages.safeguarding.extraSections.${index}.title`}
                    value={block.title}
                    className="font-serif text-[1.9rem] leading-none text-ink"
                  />
                  {block.paragraphs.map((paragraph, pIndex) => (
                    <EditableText
                      key={pIndex}
                      as="p"
                      path={`pages.safeguarding.extraSections.${index}.paragraphs.${pIndex}`}
                      value={paragraph}
                      className="mt-4 text-sm leading-7 text-muted"
                    />
                  ))}
                  {block.bullets.length > 0 ? (
                    <ul className="mt-5 space-y-2">
                      {block.bullets.map((bullet, bIndex) => (
                        <li key={bIndex} className="flex gap-3 text-sm leading-7 text-muted">
                          <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                          <EditableText
                            as="span"
                            path={`pages.safeguarding.extraSections.${index}.bullets.${bIndex}`}
                            value={bullet}
                          />
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad relative overflow-hidden bg-cream">
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
          <Reveal>
            <p className="eyebrow text-accent-dark">
              <EditableText path="pages.safeguarding.helplineTitle" value={data.helplineTitle} />
            </p>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.helplines.map((item, index) => (
              <Reveal key={item.id} delay={index * 70}>
                <article className="flex h-full flex-col liquid-glass-surface glass-lift rounded-[var(--radius-card)] p-6">
                  <EditableText
                    as="h3"
                    path={`pages.safeguarding.helplines.${index}.title`}
                    value={item.title}
                    className="font-serif text-[1.7rem] leading-none text-ink"
                  />
                  <EditableText
                    as="p"
                    path={`pages.safeguarding.helplines.${index}.description`}
                    value={item.description}
                    className="mt-4 flex-1 text-sm leading-7 text-muted"
                  />
                  <a
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="mt-6 inline-flex w-fit items-center gap-2 border-b border-accent pb-1 text-[0.74rem] font-semibold uppercase tracking-[0.14em] text-accent-dark hover:text-ink"
                  >
                    <EditableText
                      path={`pages.safeguarding.helplines.${index}.label`}
                      value={item.label}
                    />
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </a>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad bg-forest text-white">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-4 sm:px-6 md:px-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <Reveal>
              <p className="eyebrow text-[#D4B978]">
                <EditableText path="pages.safeguarding.policyTitle" value={data.policyTitle} />
              </p>
              <EditableText
                as="p"
                path="pages.safeguarding.emergencyNote"
                value={data.emergencyNote}
                className="mt-7 text-sm leading-7 text-white/70"
              />
            </Reveal>
          </div>
          <div className="space-y-4">
            {data.policies.map((policy, index) => (
              <Reveal key={policy.id} delay={index * 70}>
                <a
                  href={policy.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block border-b border-white/15 pb-5 transition-colors hover:border-accent"
                >
                  <div className="flex items-center justify-between gap-4">
                    <EditableText
                      as="h3"
                      path={`pages.safeguarding.policies.${index}.title`}
                      value={policy.title}
                      className="font-serif text-[1.5rem] leading-none text-white"
                    />
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <EditableText
                    as="p"
                    path={`pages.safeguarding.policies.${index}.description`}
                    value={policy.description}
                    className="mt-3 text-sm leading-6 text-white/80"
                  />
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
