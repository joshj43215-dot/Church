"use client";

import { getLiturgicalSeason } from "@/lib/liturgical";
import { useLanguage } from "@/lib/i18n";

export function SeasonBadge({ className = "" }: { className?: string }) {
  const season = getLiturgicalSeason();
  const { t } = useLanguage();
  const names: Record<string, string> = {
    "Christmas Season": t("season.christmas", "Christmas Season"),
    Advent: t("season.advent", "Advent"),
    Lent: t("season.lent", "Lent"),
    Pentecost: t("season.pentecost", "Pentecost"),
    "Easter Season": t("season.easter", "Easter Season"),
    "Ordinary Time": t("season.ordinary", "Ordinary Time"),
  };

  const label = season.feast ?? names[season.name] ?? season.name;

  return (
    <span
      className={`liquid-glass-dark inline-flex items-center gap-2.5 rounded-full px-4 py-2.5 font-display text-[0.74rem] font-semibold uppercase tracking-[0.2em] text-white/85 ${className}`}
    >
      <span
        aria-hidden
        className="h-2.5 w-2.5 shrink-0 rounded-full"
        style={{
          backgroundColor: season.primary,
          boxShadow: `0 0 0 3px ${season.secondary}66`,
        }}
      />
      {label}
    </span>
  );
}
