"use client";

import { Clock3, Mail, MapPin, ParkingCircle, Phone } from "lucide-react";
import { PageHero } from "@/components/pages/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { useSiteContent } from "@/content";
import { useLanguage } from "@/lib/i18n";

export function QuickAccessPageContent() {
  const { content } = useSiteContent();
  const { t } = useLanguage();
  const location = content.sections.find((s) => s.id === "location")?.data as any;
  const phone = content.site.phone;
  const email = content.site.email;
  const address = content.site.location;
  const mapUrl =
    location?.mapUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  const parkingMapUrl = "https://www.google.com/maps/search/?api=1&query=270+Bridge+Road+Birmingham+B8+1TB";

  const cards = [
    {
      icon: Clock3,
      label: t("quick.massTimes", "Mass times"),
      title: t("quick.massTimesTitle", "Sunday Mass"),
      body: t("quick.massTimesBody", "Sunday 11:00 AM — Malayalam Holy Qurbana. Please check the newsletter for feast-day changes."),
      link: { href: "/newsletter", label: t("quick.newsletter", "Newsletter") },
    },
    {
      icon: MapPin,
      label: t("quick.addressLabel", "Church address"),
      title: "141 Parkfield Road",
      body: "Saltley, Birmingham B8 3BB",
      link: { href: mapUrl, label: t("quick.openDirections", "Open in Google Maps") },
    },
    {
      icon: ParkingCircle,
      label: t("quick.carPark", "Car park"),
      title: "Mosque car park",
      body: t("quick.carParkBody", "Use the mosque car park nearby: 270 Bridge Road, Birmingham B8 1TB."),
      link: { href: parkingMapUrl, label: t("quick.parkingMap", "Open parking map") },
    },
  ] as const;

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        eyebrow={t("quick.eyebrow", "Quick access")}
        title={t("quick.title", "Quick access")}
        description={t("quick.description", "Mass times, directions, car park and contact details.")}
        eyebrowPath="pages.quickAccess.eyebrow"
        titlePath="pages.quickAccess.title"
        descriptionPath="pages.quickAccess.description"
      />

      <section className="section-pad relative overflow-hidden bg-paper">
        <div className="relative z-10 mx-auto max-w-[1100px] px-4 sm:px-6 md:px-10">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map((card, index) => {
              const Icon = card.icon;
              return (
                <Reveal key={card.label} delay={index * 40}>
                  <div className="h-full rounded-[1.25rem] border border-line bg-white/70 p-5 shadow-sm backdrop-blur-sm">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-accent/10 text-accent-dark">
                        <Icon className="h-5 w-5" strokeWidth={1.7} />
                      </span>
                      <p className="eyebrow text-accent-dark">{card.label}</p>
                    </div>
                    <p className="mt-4 font-serif text-[1.6rem] leading-tight text-ink">{card.title}</p>
                    <p className="mt-2 text-sm leading-7 text-muted sm:text-[15px]">{card.body}</p>
                    {"link" in card && card.link ? (
                      <a
                        href={card.link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-block text-sm font-semibold text-accent-dark underline decoration-line underline-offset-4 hover:text-accent"
                      >
                        {card.link.label}
                      </a>
                    ) : null}
                  </div>
                </Reveal>
              );
            })}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.2fr]">
            <Reveal delay={120}>
              <div className="h-full rounded-[1.25rem] border border-line bg-white/70 p-5 shadow-sm backdrop-blur-sm">
                <p className="eyebrow text-accent-dark">{t("quick.contactLabel", "Contact")}</p>
                <div className="mt-4 space-y-3">
                  <a href={`tel:${phone.replace(/\s+/g, "")}`} className="flex items-center gap-3 text-[15px] text-ink hover:text-accent-dark">
                    <Phone className="h-4 w-4 text-accent-dark" />
                    <span>{phone}</span>
                  </a>
                  <a href={`mailto:${email}`} className="flex items-center gap-3 break-all text-[15px] text-ink hover:text-accent-dark">
                    <Mail className="h-4 w-4 text-accent-dark" />
                    <span>{email}</span>
                  </a>
                </div>

                <div className="mt-6 border-t border-line pt-5">
                  <p className="eyebrow text-accent-dark">{t("quick.linksLabel", "Useful links")}</p>
                  <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:text-[15px]">
                    <a href="/newsletter" className="text-ink underline decoration-line underline-offset-4 hover:text-accent-dark">{t("quick.newsletter", "Newsletter")}</a>
                    <a href="/events" className="text-ink underline decoration-line underline-offset-4 hover:text-accent-dark">{t("quick.events", "Events")}</a>
                    <a href="/resources" className="text-ink underline decoration-line underline-offset-4 hover:text-accent-dark">{t("quick.resources", "Resources & forms")}</a>
                    <a href="/contact" className="text-ink underline decoration-line underline-offset-4 hover:text-accent-dark">{t("quick.contactPage", "Contact page")}</a>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={160}>
              <div className="overflow-hidden rounded-[1.25rem] border border-line bg-white shadow-sm [overscroll-behavior:contain]" onTouchMove={(e) => e.stopPropagation()}>
                <iframe
                  title="Map: Mosque car park, 270 Bridge Road, Birmingham B8 1TB"
                  src="https://maps.google.com/maps?q=270+Bridge+Road,+Birmingham+B8+1TB&t=&z=17&ie=UTF8&iwloc=&output=embed"
                  className="block h-[260px] w-full border-0 sm:h-[320px] touch-pan-x touch-pan-y"
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <p className="mt-2 text-xs text-muted">{t("visit.mapHint", "Pinch or scroll to zoom · drag to move the map")}</p>
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  );
}
