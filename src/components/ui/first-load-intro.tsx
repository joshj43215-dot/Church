"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/lib/i18n";

export function FirstLoadIntro() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const isAdmin = pathname?.startsWith("/admin") || pathname?.startsWith("/emulator");
  const [show, setShow] = useState(!isAdmin);
  const [leaving, setLeaving] = useState(false);
  const [runId, setRunId] = useState(0);

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (pathname === "/") {
      setShow(true);
      setLeaving(false);
      setRunId((n) => n + 1);
    }
  }

  useEffect(() => {
    if (!show) return;
    const t1 = window.setTimeout(() => setLeaving(true), 1200);
    const t2 = window.setTimeout(() => { setShow(false); setRunId((n) => n + 1); }, 1700);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
  }, [show, runId]);

  if (isAdmin || !show) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-hidden bg-paper"
      style={{ transition: "opacity 500ms cubic-bezier(0.22,1,0.36,1)", opacity: leaving ? 0 : 1, pointerEvents: leaving ? "none" : "auto", animation: "introAutoFade 600ms ease 1750ms forwards" }}
    >
      <div className="absolute h-64 w-64 rounded-[4px] bg-[#9E7B3E]/15 blur-3xl" style={{ animation: "introFloat 1.8s ease-in-out infinite" }} />
      <div className="relative px-4 sm:px-6 text-center" style={{ transition: "opacity 500ms cubic-bezier(0.22,1,0.36,1), transform 500ms cubic-bezier(0.22,1,0.36,1)", opacity: leaving ? 0 : 1, transform: leaving ? "translateY(-8px) scale(0.98)" : "translateY(0) scale(1)" }}>
        <p className="text-[0.74rem] font-semibold uppercase tracking-[0.34em] text-forest" style={{ animation: "introRise .7s cubic-bezier(0.22,1,0.36,1) both" }}>
          {t("intro.welcome", "Welcome to")}
        </p>
        <p className="mt-4 font-serif text-[clamp(2.2rem,7vw,4rem)] leading-none tracking-[-0.03em] text-ink" style={{ animation: "introRise .8s .08s cubic-bezier(0.22,1,0.36,1) both" }}>
          {t("intro.name", "St. Benedict")}
        </p>
        <div className="mx-auto mt-5 h-[2px] w-24 origin-left rounded-[4px] bg-gold" style={{ animation: "introLine .9s .18s cubic-bezier(0.22,1,0.36,1) both" }} />
        <p className="mt-5 text-[0.72rem] font-medium tracking-[0.18em] text-muted" style={{ animation: "introRise .8s .22s cubic-bezier(0.22,1,0.36,1) both" }}>
          {t("intro.location", "Saltley · Birmingham")}
        </p>
      </div>
      <style>{`
        @keyframes introRise { from { opacity:0; transform: translateY(10px); } to { opacity:1; transform: translateY(0); } }
        @keyframes introLine { from { opacity:0; transform: scaleX(0); } to { opacity:1; transform: scaleX(1); } }
        @keyframes introFloat { 0%,100% { transform: translateY(0px) scale(1); } 50% { transform: translateY(-10px) scale(1.04); } }
        @keyframes introAutoFade { to { opacity: 0; visibility: hidden; } }
      `}</style>
    </div>
  );
}
