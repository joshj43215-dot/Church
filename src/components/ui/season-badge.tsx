"use client";

import { getLiturgicalSeason } from "@/lib/liturgical";
import { useLanguage } from "@/lib/i18n";

export function SeasonBadge({ className = "" }: { className?: string }) {
  const season = getLiturgicalSeason();
  const { t } = useLanguage();
  if (!season.feast) return null;

  const label = season.feast;

  return (
    <span
      className={`inline-flex items-center gap-2.5 border border-line bg-cream px-4 py-2.5 font-display text-[0.74rem] font-semibold uppercase tracking-[0.14em] text-ink ${className}`}
    >
      <span
        aria-hidden
        className="h-2.5 w-2.5 shrink-0"
        style={{
          backgroundColor: season.primary,
          boxShadow: `0 0 0 3px ${season.secondary}66`,
        }}
      />
      {t(`feast.${label}`, label)}
    </span>
  );
}
