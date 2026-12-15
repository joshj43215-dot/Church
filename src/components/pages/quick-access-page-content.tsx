"use client";

import { ArrowUpRight, CalendarDays, Car, Clock3, Mail, MapPin, Newspaper, Phone } from "lucide-react";
import { PageHero } from "@/components/pages/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { useSiteContent } from "@/content";
import { useLanguage } from "@/lib/i18n";

export function QuickAccessPageContent() {
  const { content } = useSiteContent();
  const { t } = useLanguage();
  const location = content.sections.find((s) => s.id === "location")?.data as any;
  const services = content.sections.find((s) => s.id === "services")?.data as any;
  const phone = content.site.phone;
  const email = content.site.email;
  const address = content.site.location;
  const mapUrl = location?.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  const parking = t("quick.carParkBody", "Additional car parking: St Saviours Road, B8 1EP (2-minute walk, separate entry/exit).");

  const cards = [
    {
      icon: Clock3,
      title: t("quick.massTimes", "Mass times"),
      body: t("quick.massTimesBody", "Sunday 11:00 AM — Malayalam Holy Qurbana. Check newsletter for feast-day changes."),
      href: "/resources",
      label: t("quick.viewTimes", "View times & resources"),
    },
    {
      icon: MapPin,
      title: t("quick.directions", "Directions"),
      body: t("quick.directionsBody", "141 Parkfield Road, Saltley, Birmingham B8 3BB."),
      href: mapUrl,
      label: t("quick.openDirections", "Get directions"),
      external: true,
    },
    {
      icon: Car,
      title: t("quick.carPark", "Car park"),
      body: t("quick.carParkBody", parking),
      href: "https://www.google.com/maps/search/?api=1&query=St+Saviours+Road+B8+1EP+Birmingham",
      label: t("quick.parkingMap", "Open parking map"),
      external: true,
    },
    {
      icon: Phone,
      title: t("quick.call", "Call"),
      body: phone,
      href: `tel:${phone.replace(/\s+/g, "")}`,
      label: t("quick.callNow", "Call now"),
    },
    {
      icon: Mail,
      title: t("quick.email", "Email"),
      body: email,
      href: `mailto:${email}`,
      label: t("quick.sendEmail", "Send email"),
    },
    {
      icon: Newspaper,
      title: t("quick.newsletter", "Newsletter"),
      body: t("quick.newsletterBody", "Read the latest weekly newsletter and parish updates."),
      href: "/newsletter",
      label: t("quick.openNewsletter", "Open newsletter"),
    },
    {
      icon: CalendarDays,
      title: t("quick.events", "Events"),
      body: t("quick.eventsBody", "See upcoming parish events and the calendar."),
      href: "/events",
      label: t("quick.openEvents", "Open events"),
    },
  ];

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        eyebrow={t("quick.eyebrow", "Quick access")}
        title={t("quick.title", "Everything you need, in one place.")}
        description={t("quick.description", "Mass times, directions, car park, contact details and key links — easy to find on phone or PC.")}
        eyebrowPath="pages.quickAccess.eyebrow"
        titlePath="pages.quickAccess.title"
        descriptionPath="pages.quickAccess.description"
      />

      <section className="section-pad relative overflow-hidden bg-paper">
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
          <div className="grid gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
            {cards.map((card, index) => {
              const Icon = card.icon;
              const external = card.external || card.href.startsWith("http") || card.href.startsWith("tel:") || card.href.startsWith("mailto:");
              return (
                <Reveal key={card.title} delay={(index % 3) * 70}>
                  <a
                    href={card.href}
                    target={external && card.href.startsWith("http") ? "_blank" : undefined}
                    rel={external && card.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="group flex h-full flex-col liquid-glass-surface glass-lift rounded-[var(--radius-card)] p-5 sm:p-6"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 text-accent-dark">
                        <Icon className="h-5 w-5" strokeWidth={1.8} />
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.8} />
                    </div>
                    <h2 className="mt-5 font-serif text-[1.7rem] leading-none text-ink">{card.title}</h2>
                    <p className="mt-3 flex-1 text-sm leading-7 text-muted">{card.body}</p>
                    <span className="mt-6 inline-flex w-fit items-center gap-2 border-b border-accent pb-1 text-[0.74rem] font-semibold uppercase tracking-[0.14em] text-accent-dark">
                      {card.label}
                    </span>
                  </a>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
