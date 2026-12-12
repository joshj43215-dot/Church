"use client";

import { useEffect, useRef } from "react";

export function ScrollProgress() {
  const pathRef = useRef<SVGPathElement | null>(null);
  const gradientRef = useRef<SVGLinearGradientElement | null>(null);

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;

    let length = 0;
    let raf = 0;

    const buildPath = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const inset = 1.5;
      const r = 18;
      const x = inset;
      const y = inset;
      const right = w - inset;
      const bottom = h - inset;
      path.ownerSVGElement?.setAttribute("viewBox", `0 0 ${w} ${h}`);
      path.setAttribute(
        "d",
        [
          `M ${x + r} ${y}`,
          `H ${right - r}`,
          `A ${r} ${r} 0 0 1 ${right} ${y + r}`,
          `V ${bottom - r}`,
          `A ${r} ${r} 0 0 1 ${right - r} ${bottom}`,
          `H ${x + r}`,
          `A ${r} ${r} 0 0 1 ${x} ${bottom - r}`,
          `V ${y + r}`,
          `A ${r} ${r} 0 0 1 ${x + r} ${y}`,
        ].join(" "),
      );
      if (gradientRef.current) {
        gradientRef.current.setAttribute("x2", String(w));
        gradientRef.current.setAttribute("y2", String(h));
      }
      length = path.getTotalLength();
      path.style.strokeDasharray = `${length}`;
      update();
    };

    const update = () => {
      const root = document.documentElement;
      const max = root.scrollHeight - root.clientHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, root.scrollTop / max)) : 0;
      if (length > 0) {
        path.style.strokeDashoffset = `${length * (1 - progress)}`;
      }
    };

    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    };

    buildPath();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", buildPath);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", buildPath);
    };
  }, []);

  return (
    <svg
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[70] h-full w-full"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient
          ref={gradientRef}
          id="scroll-progress-gradient"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="100"
          y2="100"
        >
          <stop offset="0%" style={{ stopColor: "var(--gold)" }} />
          <stop offset="50%" style={{ stopColor: "var(--accent)" }} />
          <stop offset="100%" style={{ stopColor: "var(--teal)" }} />
        </linearGradient>
      </defs>
      <path
        ref={pathRef}
        fill="none"
        stroke="url(#scroll-progress-gradient)"
        strokeWidth="3"
      />
    </svg>
  );
}
