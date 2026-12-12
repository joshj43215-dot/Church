"use client";

import { ArrowUpRight, FileText, HeartHandshake } from "lucide-react";
import { useSiteContent } from "@/content";
import { Reveal } from "@/components/ui/reveal";
import { useLanguage } from "@/lib/i18n";

export function ActionBanners() {
  const { content } = useSiteContent();
  const { t } = useLanguage();
  const latestIssue = content.pages.newsletter.years[0]?.issues[0];
  const forms = content.pages.downloads.forms;
  const giftAid = forms.find((form) => /gift/i.test(form.title));
  const standingOrder = forms.find((form) => /standing/i.test(form.title));

  return (
    <section className="relative overflow-hidden bg-paper pb-[var(--section-y)]">
      <div className="mx-auto grid max-w-[1440px] gap-6 px-4 sm:px-6 md:grid-cols-2 md:px-10">
        <Reveal>
          <a
            href={latestIssue?.href ?? "/newsletter"}
            target={latestIssue ? "_blank" : undefined}
            rel={latestIssue ? "noopener noreferrer" : undefined}
            className="liquid-glass-dark group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] p-8 text-white md:p-10" style={{ backgroundImage: "linear-gradient(160deg, rgba(29, 92, 67, 0.97) 0%, rgba(12, 36, 26, 0.99) 100%)" }}
          >
            <div className="location-pattern absolute inset-0 opacity-40" />
            <div className="relative flex h-full flex-col">
              <FileText className="h-7 w-7 text-gold" strokeWidth={1.5} />
              <p className="eyebrow mt-7 text-gold/80">{t("action.week", "This week")}</p>
              <h2 className="font-editorial mt-4 text-[clamp(2rem,3.4vw,2.8rem)] font-light leading-none">
                {t("action.newsletterTitle", "St. Benedict Voice")}
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-7 text-white/65">
                {latestIssue?.label ?? "Read the latest parish newsletter"}
              </p>
              <span className="learn-more mt-auto inline-flex items-center gap-3 pt-8 text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-white/85">
                {t("action.readNewsletter", "Read the newsletter")}
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.7}
                />
              </span>
            </div>
          </a>
        </Reveal>

        <Reveal delay={120}>
          <div className="liquid-glass warm-card organic-shimmer flex h-full flex-col rounded-[1.75rem] p-8 md:p-10">
            <HeartHandshake className="h-7 w-7 text-accent-dark" strokeWidth={1.5} />
            <p className="eyebrow mt-7 text-accent-dark">{t("action.support", "Support the mission")}</p>
            <h2 className="font-editorial mt-4 text-[clamp(2rem,3.4vw,2.8rem)] font-light leading-none text-ink">
              {t("action.supportTitle", "Gift Aid & standing orders")}
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-7 text-muted">
              {t("action.supportBody", "Gift Aid and standing order forms are in Downloads, or ask Fr Fanzwa for a form.")}
            </p>
            <div className="mt-auto flex flex-wrap gap-3 pt-8">
              {giftAid ? (
                <a
                  href={giftAid.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-3 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-accent-dark"
                >
                  {t("action.giftAidForm", "Gift Aid form")}
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                </a>
              ) : null}
              {standingOrder ? (
                <a
                  href={standingOrder.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-3 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-accent hover:text-accent-dark"
                >
                  {t("action.standingOrder", "Standing order")}
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                </a>
              ) : null}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
