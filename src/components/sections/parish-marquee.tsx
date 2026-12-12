"use client";

import { useLanguage } from "@/lib/i18n";

const defaultItems = [
  "Sunday Qurbana · 11:00 am",
  "Syro-Malabar Catholic Mission",
  "Saltley, Birmingham",
  "All are welcome",
  "Saltley · Birmingham",
  "Malayalam & English",
];

export function ParishMarquee({ items = defaultItems }: { items?: string[] }) {
  const { t } = useLanguage();
  const labels: Record<string, string> = {
    "Sunday Qurbana · 11:00 am": t("marquee.qurbana", "Sunday Qurbana · 11:00 am"),
    "Syro-Malabar Catholic Mission": t("marquee.mission", "Syro-Malabar Catholic Mission"),
    "Saltley, Birmingham": t("marquee.location", "Saltley, Birmingham"),
    "All are welcome": t("marquee.welcome", "All are welcome"),
    "Saltley · Birmingham": t("marquee.little", "Saltley · Birmingham"),
    "Malayalam & English": t("marquee.languages", "Malayalam & English"),
  };
  const localizedItems = items.map((item) => labels[item] ?? item);
  const loop = [...localizedItems, ...localizedItems];

  return (
    <div className="marquee relative overflow-hidden border-y border-white/10 bg-gradient-to-r from-forest via-forest-soft to-[#1b6a5b] text-white">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <div className="marquee-mask py-4">
        <span className="sr-only">{localizedItems.join(". ")}.</span>
        <div className="marquee-track items-center" aria-hidden>
          {loop.map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="flex items-center gap-8 whitespace-nowrap px-8 font-display text-[0.74rem] font-semibold uppercase tracking-[0.26em] text-white/80"
            >
              {item}
              <span className="text-[0.95rem] leading-none text-gold/80">✦</span>
            </span>
          ))}
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
    </div>
  );
}
