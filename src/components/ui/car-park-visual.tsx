"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/lib/i18n";

const CHURCH_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=141+Parkfield+Road+Birmingham+B8+3BB";
const CAR_PARK_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=St+Saviours+Road+Birmingham+B8+1EP";
// Real Google Map centred on the church at street-level zoom (z=16 shows
// both Parkfield Road and St Saviours Road). Fully zoomable: pinch on
// touch, scroll + +/- controls on desktop.
const EMBED_URL =
  "https://maps.google.com/maps?q=141%20Parkfield%20Road%2C%20Saltley%2C%20Birmingham%20B8%203BB&t=&z=16&ie=UTF8&iwloc=&output=embed";

export function CarParkVisual({ className = "" }: { className?: string }) {
  const { t } = useLanguage();
  const [mapLoaded, setMapLoaded] = useState(false);
  const mapAnchorRef = useRef<HTMLDivElement>(null);
  // Auto-load when the card nears the viewport: no tap needed, and the
  // heavy map iframe never loads (or lags the page) until it's wanted.
  useEffect(() => {
    const node = mapAnchorRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0]?.isIntersecting) { setMapLoaded(true); observer.disconnect(); } },
      { rootMargin: "600px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div className={`parking-card liquid-glass-surface glass-lift overflow-hidden rounded-[1.5rem] ${className}`}>
      <div className="flex items-center justify-between gap-4 border-b border-line/60 px-5 py-4">
        <div>
          <p className="eyebrow text-accent-dark">{t("visit.parkingVisual", "Parking guide")}</p>
          <p className="mt-2 font-serif text-[1.35rem] leading-tight text-ink sm:text-[1.7rem] sm:leading-none">
            {t("visit.parkingTitle", "Easy parking, short walk")}
          </p>
        </div>
        <span className="shrink-0 whitespace-nowrap rounded-full bg-[#e8c678]/15 px-3 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[#e8c678]">
          B8 1EP
        </span>
      </div>
      <div className="p-4 md:p-5" ref={mapAnchorRef}>
        {mapLoaded ? (
          <>
            <div className="overflow-hidden rounded-[1rem] border border-line/60" style={{ touchAction: "pan-y" }}>
              <iframe
                title="Map: St. Benedict Mission, 141 Parkfield Road, Birmingham B8 3BB, and additional car park, St Saviours Road, B8 1EP"
                src={EMBED_URL}
                className="block h-[320px] w-full"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <p className="mt-2 text-center text-[0.74rem] text-muted">{t("visit.mapHint", "Pinch or scroll to zoom · drag to move the map")}</p>
          </>
        ) : (
          <div aria-hidden="true" className="flex h-[320px] w-full items-center justify-center rounded-[1rem] border border-line/60 bg-[#2a2318]">
            <p className="text-[0.72rem] text-muted">{t("visit.mapLoading", "Map loading…")}</p>
          </div>
        )}
      </div>
      <div className="grid gap-3 border-t border-line/60 px-5 py-4 text-sm text-muted md:grid-cols-2">
        <p><span className="font-semibold text-ink">Church:</span> 141 Parkfield Rd, B8 3BB</p>
        <p><span className="font-semibold text-ink">Car park:</span> St Saviours Rd, B8 1EP</p>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-line/60 px-5 py-4">
        <button type="button" onClick={() => navigator.clipboard?.writeText('B8 1EP')} className="inline-flex min-h-[44px] items-center rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-ink hover:border-[#e8c678]/50 hover:bg-white/15">{t("visit.copyPostcode", "Copy B8 1EP")}</button>
        <a href={CHURCH_MAPS_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-ink hover:border-[#e8c678]/50 hover:bg-white/15">{t("visit.openChurchMaps", "Open church in Maps")}</a>
        <a href={CAR_PARK_MAPS_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-ink hover:border-[#e8c678]/50 hover:bg-white/15">{t("visit.openCarParkMaps", "Open car park in Maps")}</a>
      </div>
    </div>
  );
}
