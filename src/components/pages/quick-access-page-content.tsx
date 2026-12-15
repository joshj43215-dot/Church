"use client";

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
        <div className="relative z-10 mx-auto max-w-[1100px] px-4 sm:px-6 md:px-10">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <div className="space-y-8">
                <div>
                  <p className="eyebrow text-accent-dark">{t("quick.massTimes", "Mass times")}</p>
                  <p className="mt-3 font-serif text-[2rem] leading-none text-ink">{t("quick.massTimesTitle", "Sunday Mass")}</p>
                  <p className="mt-4 text-base leading-8 text-muted">
                    {t("quick.massTimesBody", "Sunday 11:00 AM — Malayalam Holy Qurbana. Please check the newsletter for feast-day changes.")}
                  </p>
                </div>

                <div className="border-t border-line pt-6">
                  <p className="eyebrow text-accent-dark">{t("quick.addressLabel", "Church address")}</p>
                  <p className="mt-3 text-base leading-8 text-muted">141 Parkfield Road, Saltley, Birmingham B8 3BB</p>
                  <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-accent-dark underline decoration-line underline-offset-4 hover:text-accent">
                    {t("quick.openDirections", "Open in Google Maps")}
                  </a>
                </div>

                <div className="border-t border-line pt-6">
                  <p className="eyebrow text-accent-dark">{t("quick.carPark", "Car park")}</p>
                  <p className="mt-3 text-base leading-8 text-muted">
                    {t("quick.carParkBody", "Additional car parking: St Saviours Road, B8 1EP (separate entry/exit, 2-minute walk).")}
                  </p>
                  <a href="https://www.google.com/maps/search/?api=1&query=St+Saviours+Road+B8+1EP+Birmingham" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-accent-dark underline decoration-line underline-offset-4 hover:text-accent">
                    {t("quick.parkingMap", "Open parking map")}
                  </a>
                </div>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <div className="space-y-8">
                <div>
                  <p className="eyebrow text-accent-dark">{t("quick.contactLabel", "Contact")}</p>
                  <div className="mt-4 space-y-2 text-base leading-8 text-muted">
                    <p><a href={`tel:${phone.replace(/\s+/g, "")}`} className="underline decoration-line underline-offset-4 hover:text-accent-dark">{phone}</a></p>
                    <p><a href={`mailto:${email}`} className="underline decoration-line underline-offset-4 hover:text-accent-dark">{email}</a></p>
                  </div>
                </div>

                <div className="border-t border-line pt-6">
                  <p className="eyebrow text-accent-dark">{t("quick.linksLabel", "Useful links")}</p>
                  <div className="mt-4 space-y-3 text-base">
                    <p><a href="/newsletter" className="text-ink underline decoration-line underline-offset-4 hover:text-accent-dark">{t("quick.newsletter", "Newsletter")}</a></p>
                    <p><a href="/events" className="text-ink underline decoration-line underline-offset-4 hover:text-accent-dark">{t("quick.events", "Events")}</a></p>
                    <p><a href="/resources" className="text-ink underline decoration-line underline-offset-4 hover:text-accent-dark">{t("quick.resources", "Resources & forms")}</a></p>
                    <p><a href="/contact" className="text-ink underline decoration-line underline-offset-4 hover:text-accent-dark">{t("quick.contactPage", "Contact page")}</a></p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={120} className="mt-12">
            <div className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-white">
              <iframe
                title="Map: St. Benedict Mission and nearby car park"
                src="https://maps.google.com/maps?q=141%20Parkfield%20Road%2C%20Saltley%2C%20Birmingham%20B8%203BB&t=&z=16&ie=UTF8&iwloc=&output=embed"
                className="block h-[340px] w-full border-0 sm:h-[420px]"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <p className="mt-3 text-sm text-muted">{t("visit.mapHint", "Pinch or scroll to zoom · drag to move the map")}</p>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
