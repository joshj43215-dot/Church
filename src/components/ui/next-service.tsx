"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock3 } from "lucide-react";
import { useSiteContent } from "@/content";
import { useLanguage, type Language } from "@/lib/i18n";
import { romanizeMalayalam } from "@/lib/localize-content";

const DAY_INDEX: Record<string, number> = {
  sunday: 0, sun: 0, "ഞായർ": 0, "ഞായര്‍": 0,
  monday: 1, mon: 1, "തിങ്കൾ": 1, "തിങ്കള്‍": 1,
  tuesday: 2, tue: 2, "ചൊവ്വ": 2,
  wednesday: 3, wed: 3, "ബുധൻ": 3, "ബുധന്‍": 3,
  thursday: 4, thu: 4, "വ്യാഴം": 4, "വ്യാഴazzo": 4,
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

type ServiceLike = { day: string; time: string; note?: string; date?: string; label?: string };

function nextOccurrence(dayIndex: number, hour: number, minute: number, now: Date) {
  const target = new Date(now);
  target.setHours(hour, minute, 0, 0);
  const delta = (dayIndex - now.getDay() + 7) % 7;
  target.setDate(now.getDate() + delta);
  if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 7);
  return target;
}

function parseDateService(service: ServiceLike, now: Date) {
  if (!service.date) return null;
  const m = service.date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const { hour, minute } = parseTime(service.time);
  const target = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), hour, minute, 0, 0);
  if (target.getTime() <= now.getTime()) return null;
  return target;
}

function pickNextService(services: ServiceLike[], now: Date) {
  let best: { service: ServiceLike; target: Date } | null = null;
  for (const service of services) {
    let target: Date | null = null;
    if (service.date) {
      target = parseDateService(service, now);
    } else {
      const dayIndex = parseDayIndex(service.day);
      if (dayIndex == null) continue;
      const { hour, minute } = parseTime(service.time);
      target = nextOccurrence(dayIndex, hour, minute, now);
    }
    if (!target) continue;
    if (!best || target.getTime() < best.target.getTime()) {
      best = { service, target };
    }
  }
  return best;
}

function formatCountdown(target: Date, language: Language) {
  const diff = target.getTime() - Date.now();

  if (diff <= 0) {
    if (language === "en") return "starting now";
    const text = "ഇപ്പോൾ ആരംഭിക്കുന്നു";
    return language === "ml" ? text : romanizeMalayalam(text);
  }

  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1_000);

  if (language === "en") {
    if (days > 0) return `in ${days}d ${hours}h ${minutes}m ${seconds}s`;
    if (hours > 0) return `in ${hours}h ${minutes}m ${seconds}s`;
    return `in ${minutes}m ${seconds}s`;
  }

  const duration =
    days > 0
      ? `${days} ദിവസം ${hours} മണിക്കൂർ ${minutes} മിനിറ്റ് ${seconds} സെക്കൻഡ്`
      : hours > 0
        ? `${hours} മണിക്കൂർ ${minutes} മിനിറ്റ് ${seconds} സെക്കൻഡ്`
        : `${minutes} മിനിറ്റ് ${seconds} സെക്കൻഡ്`;
  const text = `${duration} ബാക്കി`;
  return language === "ml" ? text : romanizeMalayalam(text);
}

export function NextService({ className = "" }: { className?: string }) {
  const { content } = useSiteContent();
  const { t, language } = useLanguage();

  const services = useMemo<ServiceLike[]>(() => {
    const section = content.sections.find(
      (item) => item.type === "services" && item.enabled,
    );
    const base: ServiceLike[] =
      section && section.type === "services"
        ? (section.data.services as unknown as ServiceLike[])
        : [];
    const upcoming = ((content.site as any).upcomingServices ?? []) as ServiceLike[];
    // upcoming (date-specific) first so they win when sooner
    return [...upcoming, ...base];
  }, [content.sections, content.site]);

  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const interval = window.setInterval(tick, 1_000);
    return () => window.clearInterval(interval);
  }, []);

  const next = useMemo(() => (now ? pickNextService(services, now) : null), [services, now]);

  const fallback = services.find((s) => !s.date && parseDayIndex(s.day) === 0) ?? services.find((s) => !s.date) ?? services[0];
  const rawDay = next?.service.label ?? next?.service.day ?? fallback?.label ?? fallback?.day ?? t("next.sunday", "Sunday");
  const labelDay = t(`next.name.${rawDay}`, rawDay);
  const labelTime = next?.service.time ?? fallback?.time ?? "11:00 am";
  const countdown = next ? formatCountdown(next.target, language) : "";

  return (
    <div
      className={`liquid-glass-dark inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl px-4 py-2.5 text-white sm:rounded-full ${className}`}
    >
      <span className="inline-flex items-center gap-2">
        <Clock3 className="h-4 w-4 text-gold" strokeWidth={1.6} />
        <span className="font-display text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-white/75">
          {t("next.label", "Next Qurbana")}
        </span>
      </span>
      <span className="hidden h-3 w-px bg-white/20 sm:block" />
      <span className="text-sm font-medium text-white/90">{labelDay} · {labelTime}</span>
      {countdown ? (
        <>
          <span className="hidden h-3 w-px bg-white/20 sm:block" />
          <span className="inline-flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="pulse-dot absolute inline-flex h-full w-full rounded-full bg-accent" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
            </span>
            <span className="text-sm font-medium tabular-nums text-gold">{countdown}</span>
          </span>
        </>
      ) : null}
    </div>
  );
}
