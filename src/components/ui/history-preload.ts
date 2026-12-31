"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { IMAGERY } from "@/components/ui/history-imagery";

/** The first stops of the history tour (same places as in church-history-globe.tsx). */
const STOPS = [
  { lat: 31.77833, lng: 35.22972 }, // Jerusalem
  { lat: 36.2094, lng: 36.1783 }, // Antioch
  { lat: 31.19829, lng: 29.8994 }, // Alexandria
];

/** The map squares the globe will ask for: the whole Earth from far away, then each early stop. */
function squares(): string[] {
  const urls = new Set<string>();
  const add = (z: number, x: number, y: number) => {
    const n = 2 ** z;
    if (y < 0 || y >= n) return;
    urls.add(IMAGERY.tiles.replace("{z}", `${z}`).replace("{x}", `${((x % n) + n) % n}`).replace("{y}", `${y}`));
  };

  for (let z = 0; z <= 3; z++) {
    for (let x = 0; x < 2 ** z; x++) for (let y = 0; y < 2 ** z; y++) add(z, x, y);
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  const desktop = width >= 1024;
  const landing = Math.min(IMAGERY.maxzoom, Math.round(IMAGERY.closest + 1));
  STOPS.forEach((stop, index) => {
    // The close view on landing, then two wider ones passed on the way down.
    for (const step of [0, 4, 8]) {
      const z = landing - step;
      const beside = desktop ? width * 0.46 * (index % 2 === 0 ? -1 : 1) : 0;
      const centreX = (width + beside) / 2;
      const centreY = desktop ? (80 + height) / 2 : (90 + height * 0.56) / 2;
      const world = 512 * 2 ** (IMAGERY.closest - step);
      const tile = world / 2 ** z;
      const sin = Math.sin((stop.lat * Math.PI) / 180);
      const x = ((stop.lng + 180) / 360) * world;
      const y = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * world;
      for (let tx = Math.floor((x - centreX) / tile); tx <= Math.floor((x - centreX + width) / tile); tx++) {
        for (let ty = Math.floor((y - centreY) / tile); ty <= Math.floor((y - centreY + height) / tile); ty++) {
          add(z, tx, ty);
        }
      }
    }
  });
  return [...urls];
}

/** Squares already fetched or being fetched during this visit. */
const done = new Set<string>();

/** Quietly downloads the history globe's map squares while people are on other pages. */
export function HistoryPreload() {
  const pathname = usePathname();

  useEffect(() => {
    // The history page loads its own; admin doesn't need them.
    if (["/history", "/admin", "/emulator"].some((p) => pathname === p || pathname.startsWith(`${p}/`))) return;
    const { connection } = navigator as Navigator & { connection?: { effectiveType?: string } };
    if (/2g|3g/.test(connection?.effectiveType ?? "")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (document.documentElement.classList.contains("reduce-motion")) return;

    const stop = new AbortController();
    let timer = 0;

    const start = () => {
      const queue = squares().filter((url) => !done.has(url));
      let next = 0;
      const worker = async () => {
        while (next < queue.length && !stop.signal.aborted) {
          const url = queue[next++];
          try {
            const response = await fetch(url, { signal: stop.signal, priority: "low" } as RequestInit);
            await response.blob();
            done.add(url);
          } catch {
            // A missed square is simply loaded later, when the globe needs it.
          }
        }
      };
      for (let i = 0; i < 4; i++) void worker();
    };

    // Only once the page itself has finished loading, so it isn't slowed down.
    const wait = () => (timer = window.setTimeout(start, 2500));
    if (document.readyState === "complete") wait();
    else window.addEventListener("load", wait, { once: true, signal: stop.signal });

    return () => {
      stop.abort();
      window.clearTimeout(timer);
    };
  }, [pathname]);

  return null;
}
