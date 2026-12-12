"use client";

import { startTransition, useRef, useState } from "react";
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

  const idx = selected === "en" ? 0 : 1;
  const segW = full ? 72 : 52;
  const leftPos = 0;
  const rightPos = segW;
  const thumbX = drag ? pillX : (idx === 0 ? leftPos : rightPos);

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
      className={`relative inline-flex h-[40px] lg:h-[48px] xl:h-[52px] 2xl:h-[56px] shrink-0 touch-none select-none items-center rounded-full p-[3px] backdrop-blur-[20px] backdrop-saturate-[180%] transition-all duration-300 ${
        dark
          ? "border border-[rgba(255, 205, 218, 0.16)] bg-[rgba(255,255,255,0.08)]"
          : "border border-[rgba(28, 16, 19, 0.16)] bg-[rgba(28, 16, 19, 0.08)]"
      }`}
      style={{ width: segW * 2 + 6 }}
      onPointerDown={(e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        movedRef.current = false;
        try { (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId); } catch {}
        setDrag({ x: idx === 0 ? leftPos : rightPos, startX: e.clientX, pointerId: e.pointerId });
      }}
      onPointerMove={(e) => {
        if (!drag || e.pointerId !== drag.pointerId) return;
        const dx = e.clientX - drag.startX;
        if (Math.abs(dx) > 4) movedRef.current = true;
        setPillX(Math.min(rightPos, Math.max(leftPos, drag.x + dx)));
      }}
      onPointerUp={(e) => {
        if (!drag || e.pointerId !== drag.pointerId) return;
        const next = nearest(e.clientX);
        setDrag(null);
        apply(next);
      }}
      onPointerCancel={() => { setDrag(null); setPillX(idx === 0 ? leftPos : rightPos); }}
      onClick={(e) => {
        // Fallback for browsers where pointer capture/drag misbehaves:
        // a tap/click on a segment always switches to that side.
        // (clientX===0 = programmatic click; the button handler already applied.)
        if (e.clientX > 0) apply(nearest(e.clientX));
        movedRef.current = false;
      }}
    >
      <span
        aria-hidden
        className={`pointer-events-none absolute top-[3px] bottom-[3px] z-20 overflow-hidden rounded-full backdrop-blur-[12px] backdrop-saturate-[200%] ${drag ? "transition-none" : "transition-transform duration-[280ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]"} ${
          dark
            ? "border border-[rgba(255, 228, 235, 0.22)] bg-[linear-gradient(180deg,rgba(255, 235, 240, 0.18),rgba(255, 210, 221, 0.06))] shadow-[inset_0_1px_0_rgba(255, 235, 240, 0.70),inset_0_-1px_0_rgba(255, 160, 184, 0.16),0_6px_14px_rgba(0,0,0,0.30),0_1px_2px_rgba(0,0,0,0.18)]"
            : "border border-[rgba(255,255,255,0.85)] bg-[linear-gradient(180deg,rgba(255,255,255,0.38),rgba(255,255,255,0.12))] shadow-[inset_0_1px_0_rgba(255,255,255,1),inset_0_-1px_0_rgba(210, 185, 191, 0.22),0_6px_14px_rgba(28, 16, 19, 0.16),0_1px_2px_rgba(28, 16, 19, 0.08)]"
        }`}
        style={{ width: segW, transform: `translateX(${thumbX}px)` }}
      >
        <span className={`absolute inset-x-[12%] top-[2px] h-[42%] rounded-full ${dark ? "bg-gradient-to-b from-white/55 to-transparent" : "bg-gradient-to-b from-white/95 to-transparent"}`} />
        <span className={`absolute inset-x-[18%] bottom-[2px] h-[30%] rounded-full ${dark ? "bg-gradient-to-t from-[#ffa0b8]/25 to-transparent" : "bg-gradient-to-t from-white/70 to-transparent"}`} />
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
            className={`relative z-10 grid h-[34px] lg:h-[42px] xl:h-[46px] 2xl:h-[50px] place-items-center cursor-pointer select-none whitespace-nowrap rounded-full px-2 text-center text-[0.76rem] font-semibold lg:text-[0.9rem] xl:text-[0.95rem] tracking-[0.01em] transition-all duration-200 active:scale-[0.96] ${
              active
                ? dark ? "text-[#faf2f4]" : "text-[#1c1416]"
                : dark ? "text-[rgba(250, 242, 244, 0.78)] hover:text-[rgba(250, 242, 244, 0.95)]" : "text-[rgba(28, 16, 19, 0.58)] hover:text-[rgba(28, 16, 19, 0.82)]"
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
