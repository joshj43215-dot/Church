"use client";

import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { EditableText, EditableZone } from "@/components/editor/editable";
import { useSiteContent } from "@/content";

export function SiteFooter() {
  const { content } = useSiteContent();

  return (
    <footer className="bg-forest text-white">
      <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-10 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_0.8fr_0.9fr]">
          <div className="site-button-row">
            <EditableText
              as="p"
              path="site.shortName"
              value={content.site.shortName}
              className="font-serif text-[2.6rem] leading-none"
            />
            <EditableText
              as="p"
              path="site.description"
              value={content.site.description}
              className="mt-6 max-w-sm text-sm leading-7 text-white/60"
            />
            <EditableZone
              as="a"
              type="button"
              href="#visit"
              path="site.footerVisitCtaLabel"
              className="site-button group mt-8 inline-flex items-center gap-3 border-b border-white/30 pb-2 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:border-accent hover:text-accent"
            >
              {content.site.footerVisitCtaLabel}
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.6}
              />
            </EditableZone>
          </div>

          <div>
            <EditableText
              as="p"
              path="site.exploreLabel"
              value={content.site.exploreLabel}
              className="eyebrow text-white/45"
            />
            <ul className="mt-6 space-y-3">
              {content.site.navigation.map((item, index) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-sm text-white/70 transition-colors hover:text-accent"
                  >
                    <EditableText path={`site.navigation.${index}.label`} value={item.label} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <EditableText
              as="p"
              path="site.connectLabel"
              value={content.site.connectLabel}
              className="eyebrow text-white/45"
            />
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

        <div className="mt-16 flex flex-col gap-3 border-t border-white/15 pt-8 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            ©{" "}
            <EditableText
              as="span"
              path="site.copyrightYear"
              value={String(content.site.copyrightYear)}
            />{" "}
            <EditableText as="span" path="site.name" value={content.site.name} />.{" "}
            <EditableText as="span" path="site.rightsLabel" value={content.site.rightsLabel} />
          </p>
          <EditableText
            as="p"
            path="site.photoCredit"
            value={content.site.photoCredit}
          />
        </div>
      </div>
    </footer>
  );
}
