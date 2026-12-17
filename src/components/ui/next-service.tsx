"use client";

import { useEffect, useMemo, useState } from "react";
import { useSiteContent } from "@/content";
import { useLanguage, type Language } from "@/lib/i18n";
import { romanizeMalayalam } from "@/lib/localize-content";

const DAY_INDEX: Record<string, number> = {
  sunday: 0, sun: 0, "ഞായർ": 0, "ഞായര്‍": 0,
  monday: 1, mon: 1, "തിങ്കൾ": 1, "തിങ്കള്‍": 1,
  tuesday: 2, tue: 2, "ചൊവ്വ": 2,
  wednesday: 3, wed: 3, "ബുധൻ": 3, "ബുധന്‍": 3,
  thursday: 4, thu: 4, "വ്യാഴം": 4,
  friday: 5, fri: 5, "വെള്ളി": 5,
  saturday: 6, sat: 6, "ശനി": 6,
};

function parseDayIndex(day: string) {
  const d = day.trim().toLowerCase();
  for (const [k, v] of Object.entries(DAY_INDEX)) {
    if (d === k || d.startsWith(k) || d.includes(k)) return v;
  }
  return null;
}

function parseTime(value: string) {
  const match = value.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i);
  if (!match) return { hour: 11, minute: 0 };
  let hour = Number(match[1]) % 12;
  if (match[3].toLowerCase() === "pm") hour += 12;
  return { hour, minute: Number(match[2] ?? 0) };
}

type ServiceLike = { day: string; time: string; note?: string };

function nextOccurrence(dayIndex: number, hour: number, minute: number, now: Date) {
  const target = new Date(now);
  target.setHours(hour, minute, 0, 0);
  const delta = (dayIndex - now.getDay() + 7) % 7;
  target.setDate(now.getDate() + delta);
  if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 7);
  return target;
}

function pickNextService(services: ServiceLike[], now: Date) {
  let best: { service: ServiceLike; target: Date } | null = null;
  for (const service of services) {
    const dayIndex = parseDayIndex(service.day);
    if (dayIndex == null) continue;
    const { hour, minute } = parseTime(service.time);
    const target = nextOccurrence(dayIndex, hour, minute, now);
    if (!best || target.getTime() < best.target.getTime()) {
      best = { service, target };
    }
  }
  return best;
}

function countdownParts(target: Date) {
  const diff = Math.max(0, target.getTime() - Date.now());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1_000),
  };
}

export function NextService({ className = "" }: { className?: string }) {
  const { content } = useSiteContent();
  const { t, language } = useLanguage();

  const services = useMemo(() => {
    const section = content.sections.find(
      (item) => item.type === "services" && item.enabled,
    );
    if (section && section.type === "services" && section.data.services?.length) {
      return section.data.services;
    }
    return [{ day: "Sunday", time: "11:00 am", note: "Malayalam Holy Qurbana" }];
  }, [content.sections]);

  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const interval = window.setInterval(tick, 1_000);
    return () => window.clearInterval(interval);
  }, []);

  const next = useMemo(() => (now ? pickNextService(services, now) : null), [services, now]);
  const fallback = services.find((s) => parseDayIndex(s.day) === 0) ?? services[0];
  const labelDay = next?.service.day ?? fallback?.day ?? t("next.sunday", "Sunday");
  const labelTime = next?.service.time ?? fallback?.time ?? "11:00 am";
  const parts = next ? countdownParts(next.target) : null;
  const startingText = language === "ml" ? "ഇപ്പോൾ ആരംഭിക്കുന്നു" : "starting now";
  const isNow = parts && parts.days === 0 && parts.hours === 0 && parts.minutes === 0 && parts.seconds === 0;

  return (
    <div className={`w-full max-w-[760px] overflow-hidden rounded-[28px] border border-white/25 bg-[#18202C]/55 text-white backdrop-blur-[2px] sm:rounded-[999px] ${className}`}>
      <div className="grid grid-cols-1 items-start gap-2 border-b border-white/15 px-5 py-3 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-4 sm:px-8">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/65 sm:text-[11px] sm:tracking-[0.22em]">{t("next.label", "Next Qurbana")}</p>
          <p className="mt-1.5 text-base font-semibold leading-snug tracking-[-0.01em] text-white sm:mt-2 sm:text-xl">{labelDay} · {labelTime}</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#D7C28A] sm:text-sm">
          <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-[#D7C28A]" />
          <span>{isNow ? startingText : "Live"}</span>
        </div>
      </div>
      <div className="grid grid-cols-4 divide-x divide-white/15">
        {[
          { label: "Days", value: parts?.days ?? 0 },
          { label: "Hours", value: parts?.hours ?? 0 },
          { label: "Min", value: parts?.minutes ?? 0 },
          { label: "Sec", value: parts?.seconds ?? 0 },
        ].map((item) => (
          <div key={item.label} className="min-w-0 px-2 py-3 text-center sm:px-5 sm:py-5">
            <div className="font-mono text-[clamp(1.35rem,6vw,3rem)] font-medium leading-none tabular-nums text-white">
              {String(item.value).padStart(2, "0")}
            </div>
            <div className="mt-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/60 sm:text-[11px] sm:tracking-[0.18em]">{item.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
