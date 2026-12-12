"use client";

import { useEffect } from "react";

export function GlassPointer() {
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");

    let tiltEl: HTMLElement | null = null;
    const resetTilt = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    };

    let down = false;
    const handler = (e: PointerEvent) => {
      // On touch, only react while finger is down so scrolling feels normal.
      if (!fine.matches && !down) return;
      const el = (e.target as HTMLElement | null)?.closest?.(".liquid-glass, .liquid-glass-dark, .liquid-glass-surface") as HTMLElement | null;
      if (tiltEl && tiltEl !== el) {
        resetTilt(tiltEl);
        tiltEl = null;
      }
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
      // Gentle liquid tilt: the glass surface leans toward the cursor.
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--ry", `${(px * 7).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${(-py * 7).toFixed(2)}deg`);
      tiltEl = el;
    };

    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget) {
        resetTilt(tiltEl);
        tiltEl = null;
      }
    };

    const onDown = (e: PointerEvent) => { down = true; handler(e); };
    const onUp = () => { down = false; resetTilt(tiltEl); tiltEl = null; };
    window.addEventListener("pointermove", handler, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("pointerout", onOut, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handler);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("pointerout", onOut);
      resetTilt(tiltEl);
    };
  }, []);

  return null;
}
