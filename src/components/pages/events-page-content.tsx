"use client";

import Link from "next/link";
import { ArrowUpRight, CalendarDays, Clock3, MapPin } from "lucide-react";
import { PageHero } from "@/components/pages/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { useSiteContent } from "@/content";
import { useLanguage } from "@/lib/i18n";

export function EventsPageContent() {
  const { content } = useSiteContent();
  const { t } = useLanguage();
  const data = content.pages.events;

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.description}
        eyebrowPath="pages.events.eyebrow"
        titlePath="pages.events.title"
        descriptionPath="pages.events.description"
      />

      <section className="section-pad relative overflow-hidden bg-paper">
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
          <Reveal>
            <div className="mb-8 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
              <article className="warm-card flex flex-col rounded-[1.75rem] p-8 md:p-10">
                <p className="eyebrow text-accent-dark">{t("eventsPage.everySunday", "Every Sunday")}</p>
                <h2 className="font-editorial mt-4 text-[clamp(2.2rem,3.6vw,3rem)] font-medium leading-none text-ink">
                  {t("eventsPage.qurbana", "Malayalam Qurbana")}
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-7 text-muted">
                  {t("eventsPage.qurbanaBody", "Our weekly Syro-Malabar Qurbana is the heart of the week. Come early for tea, stay for fellowship, and bring the whole family.")}
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {[
                    { icon: CalendarDays, label: "Sunday" },
                    { icon: Clock3, label: "11:00 am" },
                    { icon: MapPin, label: "Saltley, B8 3BB" },
                  ].map(({ icon: ChipIcon, label }) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-2 glass-chip rounded-full px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted"
                    >
                      <ChipIcon className="h-3.5 w-3.5 text-accent-dark" strokeWidth={1.7} />
                      {label}
                    </span>
                  ))}
                </div>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href="/st-benedict-qurbana.ics"
                    download
                    className="group inline-flex items-center gap-2 rounded-full bg-forest px-4 sm:px-6 py-3 text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#9E7B3E] hover:text-[#F7F4EE]"
                  >
                    {t("eventsPage.addCalendar", "Add to calendar")}
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.7}
                    />
                  </a>
                  <Link
                    href="/#visit"
                    className="inline-flex items-center gap-2 rounded-full border border-line px-4 sm:px-6 py-3 text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-accent hover:text-accent-dark"
                  >
                    {t("eventsPage.planVisit", "Plan your visit")}
                  </Link>
                </div>
              </article>

              <article className="liquid-glass-dark relative overflow-hidden rounded-[1.75rem] p-8 text-white md:p-10">
                <div className="location-pattern absolute inset-0 opacity-30" />
                <div className="relative flex h-full flex-col">
                  <p className="eyebrow text-gold/80">{t("eventsPage.stayInTouch", "Stay in touch")}</p>
                  <h3 className="font-editorial mt-4 text-[clamp(1.9rem,3vw,2.5rem)] font-medium leading-none">
                    {t("eventsPage.neverMiss", "Feast days and notices")}
                  </h3>
                  <p className="mt-4 max-w-xs text-sm leading-7 text-white/80">
                    {t("eventsPage.noticesBody", "Parish notices, feast days and community news are in the weekly newsletter.")}
                  </p>
                  <Link
                    href="/newsletter"
                    className="group mt-auto inline-flex items-center gap-3 pt-8 text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-white/85 hover:text-gold"
                  >
                    {t("action.readNewsletter", "Read the newsletter")}
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.7}
                    />
                  </Link>
                </div>
              </article>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <article className="liquid-glass-surface glass-lift overflow-hidden rounded-[1.75rem]">
              <div className="flex flex-col gap-4 border-b border-line/60 px-4 sm:px-6 py-6 md:flex-row md:items-end md:justify-between md:px-8">
                <div>
                  <p className="eyebrow text-accent-dark">{t("eventsPage.calendarEyebrow", "Parish calendar")}</p>
                  <h2 className="font-editorial mt-3 text-[clamp(2rem,3.5vw,3rem)] font-medium leading-none text-ink">
                    {t("eventsPage.calendarTitle", "Parish calendar")}
                  </h2>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
                    {t("eventsPage.calendarBody", data.calendarDescription)}
                  </p>
                </div>
                <a
                  href={data.calendarHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-line px-5 py-3 text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-accent hover:text-accent-dark"
                >
                  {t("eventsPage.openCalendar", data.calendarLabel)}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.7} />
                </a>
              </div>
              <div className="bg-white/[0.06] p-2 md:p-4">
                <iframe
                  title="St. Benedict Mission parish calendar"
                  src="https://calendar.google.com/calendar/embed?src=josh.j43215%40gmail.com&ctz=Europe%2FLondon&showTitle=0&showPrint=0&showTabs=1&showCalendars=0"
                  className="h-[560px] w-full rounded-[1rem] border-0 md:h-[720px]"
                  style={{ border: 0 }}
                  loading="lazy"
                  scrolling="no"
                />
                <p className="px-2 pt-3 text-xs text-muted sm:px-1">
                  {t("eventsPage.calendarFallback", "If the calendar does not load, use the button above to open it in Google Calendar.")}
                </p>
              </div>
            </article>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
