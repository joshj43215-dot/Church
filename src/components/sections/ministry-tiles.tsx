"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Flame,
  Flower2,
  Globe2,
  HeartHandshake,
  Music2,
  Sparkles,
  Star,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useSiteContent } from "@/content";
import { Reveal } from "@/components/ui/reveal";
import { useLanguage } from "@/lib/i18n";

const iconBySlug: Record<string, LucideIcon> = {
  "altar-servers": Flame,
  catechism: BookOpen,
  choir: Music2,
  cml: Sparkles,
  "living-stone-ministry": Globe2,
  "men-s-forum": Users,
  "prayer-groups": HeartHandshake,
  "savio-friends": Star,
  smym: Zap,
  "women-s-forum": Flower2,
};

export function MinistryTiles() {
  const { content } = useSiteContent();
  const { t } = useLanguage();
  const groups = content.pages.groups.groups;

  if (groups.length === 0) return null;

  return (
    <section className="section-pad relative overflow-hidden bg-[#fbf7f1] dark:bg-[#101613]">
<div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-accent-dark">
              <span className="h-px w-8 bg-accent" />
              {t("ministries.eyebrow", "Church groups")}
            </p>
            <h2 className="font-editorial mt-5 text-[clamp(1.95rem,5.5vw,4rem)] font-light leading-none tracking-[-0.02em] text-ink">
              {t("ministries.title", "Groups at St. Benedict")}
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <Link
              href="/church-groups"
              className="group inline-flex min-h-[44px] shrink-0 items-center gap-3 border-b border-ink/25 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:border-accent hover:text-accent-dark"
            >
              {t("ministries.link", "All ministries")}
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.6}
              />
            </Link>
          </Reveal>
        </div>

        <div className="mt-8 grid gap-3.5 sm:mt-12 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5">
          {groups.map((group, index) => {
            const GroupIcon = iconBySlug[group.slug] ?? Sparkles;

            return (
              <Reveal key={group.id} delay={(index % 5) * 60}>
                <Link
                  href={`/church-groups/${group.slug}`}
                  className="liquid-glass-surface glass-lift tilt-3d card-stack group flex h-full flex-col rounded-[1.25rem] p-5"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-accent/20 via-gold/25 to-teal/20 text-accent-dark">
                    <GroupIcon className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <span className="font-editorial mt-5 text-[1.35rem] leading-tight text-ink">
                    {group.title}
                  </span>
                  <span className="mt-2 line-clamp-3 text-xs leading-5 text-muted">
                    {group.summary}
                  </span>
                  <span className="mt-auto inline-flex items-center gap-2 pt-5 text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-ink/70 transition-colors group-hover:text-accent-dark">
                    {t("ministries.explore", "Explore")}
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.7}
                    />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
