"use client";

import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { EditableText, EditableZone } from "@/components/editor/editable";
import { useSiteContent } from "@/content";
import { navKeyForHref, useLanguage } from "@/lib/i18n";

export function SiteFooter() {
  const { content } = useSiteContent();
  const { language, t } = useLanguage();

  return (
    <footer className="relative overflow-hidden bg-gradient-to-br from-forest via-forest-soft to-[#1b6a5b] text-white">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent" />

<div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-16 md:px-10 md:py-20">
        <div className="liquid-glass-dark rounded-[1.5rem] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:rounded-[2rem] sm:p-6 md:p-10">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_0.8fr_0.9fr]">
          <div className="site-button-row">
            <EditableText
              as="p"
              path="site.shortName"
              value={content.site.shortName}
              className="font-serif text-[2rem] leading-none sm:text-[2.6rem]"
            />
            <p className="mt-3 font-display text-[0.68rem] uppercase tracking-[0.2em] text-gold/90 sm:mt-4 sm:tracking-[0.24em]">
              {t("footer.tagline", "Malayalam Qurbana every Sunday")}
            </p>
            <EditableText
              as="p"
              path="site.description"
              value={content.site.description}
              className="mt-6 max-w-sm text-sm leading-7 text-white/65"
            />
            <EditableZone
              as="a"
              type="button"
              href="/#visit"
              path="site.footerVisitCtaLabel"
              className="site-button group mt-8 inline-flex items-center gap-3 border-b border-white/30 pb-2 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:border-accent hover:text-accent"
            >
              {language === "en"
                ? content.site.footerVisitCtaLabel
                : t("footer.visit", content.site.footerVisitCtaLabel)}
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.6}
              />
            </EditableZone>
          </div>

          <div>
            {language === "en" ? (
              <EditableText
                as="p"
                path="site.exploreLabel"
                value={content.site.exploreLabel}
                className="eyebrow text-white/70"
              />
            ) : (
              <p className="eyebrow text-white/70">{t("footer.explore", "Explore")}</p>
            )}
            <ul className="mt-6 space-y-3">
              {content.site.navigation.map((item, index) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="inline-block py-1.5 text-sm text-white/80 transition-colors hover:text-accent"
                  >
                    {language === "en" ? (
                      <EditableText path={`site.navigation.${index}.label`} value={item.label} />
                    ) : (
                      t(navKeyForHref(item.href) ?? "", item.label)
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            {language === "en" ? (
              <EditableText
                as="p"
                path="site.connectLabel"
                value={content.site.connectLabel}
                className="eyebrow text-white/70"
              />
            ) : (
              <p className="eyebrow text-white/70">{t("footer.connect", "Connect")}</p>
            )}
            <div className="mt-6 space-y-4 text-sm text-white/70">
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={1.6} />
                <EditableText path="site.location" value={content.site.location} />
              </p>
              <a href={`mailto:${content.site.email}`} className="flex items-center gap-3 hover:text-accent">
                <Mail className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.6} />
                <EditableText path="site.email" value={content.site.email} />
              </a>
              <a href={`tel:${content.site.phone.replace(/[^+\d]/g, "")}`} className="flex items-center gap-3 hover:text-accent">
                <Phone className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.6} />
                <EditableText path="site.phone" value={content.site.phone} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs leading-5 text-white/65 sm:mt-10 sm:flex-row sm:items-center sm:justify-between sm:pt-8">
          <p>
            ©{" "}
            <EditableText
              as="span"
              path="site.copyrightYear"
              value={String(content.site.copyrightYear)}
            />{" "}
            <EditableText as="span" path="site.name" value={content.site.name} />.{" "}
            {language === "en" ? (
              <EditableText as="span" path="site.rightsLabel" value={content.site.rightsLabel} />
            ) : (
              t("footer.rights", content.site.rightsLabel)
            )}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            {language === "en" ? (
              <EditableText path="site.photoCredit" value={content.site.photoCredit} />
            ) : (
              <p>{t("footer.photoCredit", content.site.photoCredit)}</p>
            )}
            <a
              href="/emulator"
              className="inline-flex min-h-[36px] items-center py-1 font-semibold uppercase tracking-[0.16em] text-gold/90 transition-colors hover:text-gold"
            >
              Phone preview
            </a>
          </div>
        </div>
        </div>
      </div>
    </footer>
  );
}
