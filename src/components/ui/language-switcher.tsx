"use client";

import { startTransition, useEffect, useId, useRef, useState } from "react";
import { bendMap, Filter, rubber, type Glass } from "@/components/ui/glass-bar";
import {
  languageLabels,
  languageShortLabels,
  useLanguage,
  type Language,
} from "@/lib/i18n";

const languages: Language[] = ["en", "ml"];

export function LanguageSwitcher({
  tone = "dark",
  full = false,
  tabIndex,
}: {
  tone?: "dark" | "light";
  full?: boolean;
  tabIndex?: number;
}) {
  const { language, setLanguage } = useLanguage();
  const [selected, setSelected] = useState<Language>(language);
  const [drag, setDrag] = useState<{ x: number; startX: number; pointerId: number } | null>(null);
  const [pillX, setPillX] = useState(0);
  const movedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dark = tone === "dark";
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [stretch, setStretch] = useState(0);
  const lastX = useRef(0);
  const [glass, setGlass] = useState<{ track: Glass; lens: Glass } | null>(null);

  const idx = selected === "en" ? 0 : 1;
  const segW = full ? 72 : 52;
  const leftPos = 0;
  const rightPos = segW;
  const thumbX = drag ? pillX : (idx === 0 ? leftPos : rightPos);
  const held = drag !== null && stretch > 0;

  // The same light-bending glass as the phone dock (Chrome-type browsers only).
  useEffect(() => {
    const element = containerRef.current;
    if (!element || !/Chrome\//.test(navigator.userAgent)) return;
    const watcher = new ResizeObserver(() => {
      const width = element.offsetWidth;
      const height = element.offsetHeight;
      if (!width || !height) return;
      setGlass({
        track: { width, height, map: bendMap(width, height, 14) },
        lens: { width: segW, height: height - 6, map: bendMap(segW, height - 6, 12) },
      });
    });
    watcher.observe(element);
    return () => watcher.disconnect();
  }, [segW]);

  const apply = (next: Language) => {
    setSelected(next);
    startTransition(() => setLanguage(next));
  };

  const nearest = (clientX: number): Language => {
    const c = containerRef.current;
    if (!c) return selected;
    const r = c.getBoundingClientRect();
    return clientX - r.left > r.width / 2 ? "ml" : "en";
  };

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label="Language"
      className={`relative inline-flex h-[44px] lg:h-[48px] xl:h-[52px] 2xl:h-[56px] shrink-0 touch-none select-none items-center rounded-full p-[3px] backdrop-blur-[14px] backdrop-saturate-[190%] transition-colors duration-300 ${
        dark
          ? "border border-white/45 bg-gradient-to-br from-white/25 via-white/5 to-white/20 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.7),inset_0_-1.5px_2px_rgba(255,255,255,0.3),0_6px_18px_rgba(0,0,0,0.2)]"
          : "border border-[#18202C]/15 bg-gradient-to-br from-white/80 via-white/45 to-white/70 shadow-[inset_0_1.5px_1px_#fff,inset_0_0_10px_rgba(255,255,255,0.6),0_6px_18px_rgba(15,20,30,0.16)]"
      }`}
      style={{ width: segW * 2 + 6, ...(glass && { backdropFilter: `url(#track-${id}) blur(3px) saturate(180%)` }) }}
      onPointerDown={(e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        movedRef.current = false;
        lastX.current = e.clientX;
        try { (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId); } catch {}
        setDrag({ x: idx === 0 ? leftPos : rightPos, startX: e.clientX, pointerId: e.pointerId });
      }}
      onPointerMove={(e) => {
        if (!drag || e.pointerId !== drag.pointerId) return;
        const dx = e.clientX - drag.startX;
        if (Math.abs(dx) > 4) movedRef.current = true;
        const wanted = drag.x + dx;
        const kept = Math.min(rightPos, Math.max(leftPos, wanted));
        setPillX(kept + rubber(wanted - kept, 4));
        // The faster it is pulled, the longer the bubble stretches.
        if (movedRef.current) setStretch(1 + Math.min(Math.abs(e.clientX - lastX.current) / 25, 1));
        lastX.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (!drag || e.pointerId !== drag.pointerId) return;
        const next = nearest(e.clientX);
        setDrag(null);
        setStretch(0);
        apply(next);
      }}
      onPointerCancel={() => { setDrag(null); setStretch(0); setPillX(idx === 0 ? leftPos : rightPos); }}
      onClick={(e) => {
        // Fallback for browsers where pointer capture/drag misbehaves:
        // a tap/click on a segment always switches to that side.
        // (clientX===0 = programmatic click; the button handler already applied.)
        if (e.clientX > 0) apply(nearest(e.clientX));
        movedRef.current = false;
      }}
    >
      {glass && (
        <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
          <Filter id={`track-${id}`} glass={glass.track} scale={14} />
          <Filter id={`lens-${id}`} glass={glass.lens} scale={8} />
        </svg>
      )}
      <span
        aria-hidden
        className={`pointer-events-none absolute left-[3px] top-[3px] bottom-[3px] ${held ? "z-40" : "z-20"} overflow-hidden rounded-full ${drag ? "transition-none" : "transition-[transform,background-color] duration-[420ms] [transition-timing-function:cubic-bezier(0.34,1.45,0.64,1)] motion-reduce:transition-none"} ${
          held
            ? "border border-white/80 bg-white/10 shadow-[inset_0_2px_2px_#fff,inset_0_-2px_3px_rgba(255,255,255,0.8),0_8px_18px_rgba(15,20,30,0.3)]"
            : dark
              ? "border border-white/40 bg-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8),0_3px_10px_rgba(0,0,0,0.2)]"
              : "border border-white bg-white/75 shadow-[inset_0_1px_1px_#fff,0_2px_10px_rgba(15,20,30,0.16)]"
        }`}
        style={{
          width: segW,
          transform: `translateX(${thumbX}px) scale(${held ? 1.08 + (stretch - 1) * 0.14 : 1}, ${held ? 1.1 - (stretch - 1) * 0.06 : 1})`,
          ...(held && glass && { backdropFilter: `url(#lens-${id}) blur(0.3px)` }),
        }}
      >
      </span>
      {languages.map((option) => {
        const active = selected === option;
        return (
          <button
            key={option}
            type="button"
            tabIndex={tabIndex}
            onClick={(e) => { if (movedRef.current) { e.preventDefault(); e.stopPropagation(); movedRef.current=false; return; } apply(option); }}
            aria-pressed={active}
            aria-label={`Switch language to ${languageLabels[option]}`}
            className={`relative z-30 grid h-[38px] lg:h-[42px] xl:h-[46px] 2xl:h-[50px] place-items-center cursor-pointer select-none whitespace-nowrap rounded-full px-2 text-center text-[0.76rem] font-semibold lg:text-[0.9rem] xl:text-[0.95rem] tracking-[0.01em] transition-all duration-200 active:scale-[0.96] ${
              active
                ? dark ? "text-white" : "text-ink"
                : dark ? "text-white/75 hover:text-white" : "text-ink/70 hover:text-ink"
            }`}
            style={{ width: segW }}
          >
            {full ? languageLabels[option] : languageShortLabels[option]}
          </button>
        );
      })}
    </div>
  );
}
