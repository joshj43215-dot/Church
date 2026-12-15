"use client";

import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/pages/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { useSiteContent } from "@/content";
import { useLanguage } from "@/lib/i18n";

function Row({
  title,
  body,
  href,
  label,
  external,
}: {
  title: string;
  body: string;
  href: string;
  label: string;
  external?: boolean;
}) {
  const isExternal = external || href.startsWith("http") || href.startsWith("tel:") || href.startsWith("mailto:");
  return (
    <a
      href={href}
      target={isExternal && href.startsWith("http") ? "_blank" : undefined}
      rel={isExternal && href.startsWith("http") ? "noopener noreferrer" : undefined}
      className="group flex items-start justify-between gap-4 border-b border-line py-5 transition-colors hover:text-accent-dark"
    >
      <div>
        <h3 className="font-serif text-[1.45rem] leading-none text-ink group-hover:text-accent-dark">{title}</h3>
        <p className="mt-2 text-sm leading-7 text-muted">{body}</p>
      </div>
      <span className="mt-1 inline-flex shrink-0 items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-accent-dark">
        {label}
        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.7} />
      </span>
    </a>
  );
}

export function QuickAccessPageContent() {
  const { content } = useSiteContent();
  const { t } = useLanguage();
  const location = content.sections.find((s) => s.id === "location")?.data as any;
  const phone = content.site.phone;
  const email = content.site.email;
  const address = content.site.location;
  const mapUrl = location?.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        eyebrow={t("quick.eyebrow", "Quick access")}
        title={t("quick.title", "The key information, in one place.")}
        description={t("quick.description", "Mass times, directions, car park, contact details and the main parish links.")}
        eyebrowPath="pages.quickAccess.eyebrow"
        titlePath="pages.quickAccess.title"
        descriptionPath="pages.quickAccess.description"
      />

      <section className="section-pad relative overflow-hidden bg-paper">
        <div className="relative z-10 mx-auto grid max-w-[1440px] gap-10 px-4 sm:px-6 md:px-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal>
            <div>
              <p className="eyebrow text-accent-dark">{t("quick.massTimes", "Mass times")}</p>
              <h2 className="mt-4 font-serif text-[clamp(2rem,4vw,3.2rem)] leading-none text-ink">
                {t("quick.massTimesTitle", "Sunday Mass")}
              </h2>
              <p className="mt-5 text-base leading-8 text-muted">
                {t("quick.massTimesBody", "Sunday 11:00 AM — Malayalam Holy Qurbana. Please check the newsletter for feast-day changes.")}
              </p>

              <div className="mt-8 space-y-4 border-t border-line pt-6 text-sm leading-7 text-muted">
                <div>
                  <p className="font-semibold text-ink">{t("quick.addressLabel", "Church address")}</p>
                  <p className="mt-1">141 Parkfield Road, Saltley, Birmingham B8 3BB</p>
                </div>
                <div>
                  <p className="font-semibold text-ink">{t("quick.carPark", "Car park")}</p>
                  <p className="mt-1">{t("quick.carParkBody", "Additional car parking: St Saviours Road, B8 1EP (separate entry/exit, 2-minute walk).")}</p>
                </div>
                <div>
                  <p className="font-semibold text-ink">{t("quick.contactLabel", "Contact")}</p>
                  <p className="mt-1">
                    <a href={`tel:${phone.replace(/\s+/g, "")}`} className="underline decoration-line underline-offset-4 hover:text-accent-dark">{phone}</a>
                    <br />
                    <a href={`mailto:${email}`} className="underline decoration-line underline-offset-4 hover:text-accent-dark">{email}</a>
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="space-y-6">
              <div className="liquid-glass-surface rounded-[var(--radius-card)] px-5 sm:px-7">
                <Row title={t("quick.directions", "Directions")} body={t("quick.directionsBody", "141 Parkfield Road, Saltley, Birmingham B8 3BB.")} href={mapUrl} label={t("quick.openDirections", "Map")} external />
                <Row title={t("quick.parkingMapTitle", "Parking map")} body={t("quick.parkingMapBody", "St Saviours Road, B8 1EP.")} href="https://www.google.com/maps/search/?api=1&query=St+Saviours+Road+B8+1EP+Birmingham" label={t("quick.parkingMap", "Map")} external />
                <Row title={t("quick.call", "Call")} body={phone} href={`tel:${phone.replace(/\s+/g, "")}`} label={t("quick.callNow", "Call")} />
                <Row title={t("quick.newsletter", "Newsletter")} body={t("quick.newsletterBody", "Read the latest weekly newsletter and parish updates.")} href="/newsletter" label={t("quick.openNewsletter", "Open")} />
                <Row title={t("quick.events", "Events")} body={t("quick.eventsBody", "See upcoming parish events and the calendar.")} href="/events" label={t("quick.openEvents", "Open")} />
                <Row title={t("quick.resources", "Resources & forms")} body={t("quick.resourcesBody", "Downloads, forms, and useful parish links.")} href="/resources" label={t("quick.openResources", "Open")} />
              </div>

              <div className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-white">
                <iframe
                  title="Map: St. Benedict Mission and nearby car park"
                  src="https://maps.google.com/maps?q=141%20Parkfield%20Road%2C%20Saltley%2C%20Birmingham%20B8%203BB&t=&z=16&ie=UTF8&iwloc=&output=embed"
                  className="block h-[320px] w-full border-0"
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <p className="text-xs text-muted">{t("visit.mapHint", "Pinch or scroll to zoom · drag to move the map")}</p>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
