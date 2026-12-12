"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, ExternalLink, RotateCcw, Smartphone, TabletSmartphone } from "lucide-react";

const DEVICES = [
  { name: "iPhone SE", width: 375, height: 667 },
  { name: "iPhone 15", width: 390, height: 844 },
  { name: "iPhone 15 Pro Max", width: 430, height: 932 },
  { name: "Galaxy S", width: 360, height: 740 },
  { name: "Small phone", width: 320, height: 568 },
] as const;

export default function EmulatorPage() {
  const [preset, setPreset] = useState(1);
  const [landscape, setLandscape] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [scale, setScale] = useState(0.6);
  const [host, setHost] = useState("stbenedict-saltley.loca.lt");
  const [installPrompt, setInstallPrompt] = useState<Event | null>(null);
  const [standalone, setStandalone] = useState(false);

  const device = DEVICES[preset];
  const w = landscape ? device.height : device.width;
  const h = landscape ? device.width : device.height;

  const measure = useCallback(() => {
    const availW = Math.min(window.innerWidth - 24, 1100);
    const availH = window.innerHeight - 185;
    const next = Math.min(1, availW / (w + 28), availH / (h + 28));
    setScale(Math.max(0.25, next));
  }, [w, h]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setHost(window.location.host);
      measure();
      const nav = navigator as Navigator & { standalone?: boolean };
      setStandalone(
        window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true,
      );
    });
    window.addEventListener("resize", measure);
    const onInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", onInstall);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
      window.removeEventListener("beforeinstallprompt", onInstall);
    };
  }, [measure]);

  const installApp = async () => {
    const promptEvent = installPrompt as unknown as {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: string }>;
    } | null;
    if (!promptEvent) return;
    await promptEvent.prompt();
    await promptEvent.userChoice;
    setInstallPrompt(null);
  };

  return (
    <>
      <link rel="manifest" href="/emulator.webmanifest" />
      <meta name="theme-color" content="#100e0c" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-title" content="Phone Preview" />
      <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <main className="flex h-[100dvh] flex-col overflow-hidden bg-[#100e0c] text-[#f6efe6]">
      {/* Control bar */}
      <div className="z-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 border-b border-white/10 bg-white/[0.04] px-4 py-3 backdrop-blur-xl">
        <p className="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <Smartphone className="h-4 w-4 text-[#e5b96b]" strokeWidth={1.8} />
          Phone preview
        </p>

        <div
          role="group"
          aria-label="Device size"
          className="flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/12 bg-black/30 p-1.5"
        >
          {DEVICES.map((d, i) => (
            <button
              key={d.name}
              type="button"
              aria-label={d.name}
              aria-pressed={preset === i}
              onClick={() => setPreset(i)}
              className={`rounded-full px-3 py-1.5 text-[0.68rem] font-semibold tracking-wide transition-all active:scale-95 ${
                preset === i
                  ? "bg-[#e5b96b] text-black"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              {d.width}×{d.height}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLandscape((v) => !v)}
            aria-pressed={landscape}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] transition-all hover:bg-white/12 active:scale-95"
          >
            <TabletSmartphone className="h-3.5 w-3.5" strokeWidth={1.8} />
            {landscape ? "Portrait" : "Landscape"}
          </button>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] transition-all hover:bg-white/12 active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} />
            Reload
          </button>
          {installPrompt && !standalone ? (
            <button
              type="button"
              onClick={installApp}
              className="inline-flex items-center gap-2 rounded-full bg-[#e5b96b] px-3.5 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-black transition-all hover:brightness-110 active:scale-95"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.8} />
              Install app
            </button>
          ) : null}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-black transition-all hover:bg-[#e5b96b] active:scale-95"
          >
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.8} />
            Open live site
          </a>
        </div>
      </div>

      {/* Fake address bar */}
      <div className="flex justify-center px-4 pt-3">
        <p className="rounded-full border border-white/10 bg-black/40 px-4 py-1.5 text-[0.68rem] tracking-wide text-white/60">
          https://<span className="text-white/90">{host}</span>/ — live site, phone size {w}×{h}
        </p>
      </div>

      {/* Phone stage */}
      <div className="grid flex-1 place-items-center overflow-hidden px-3 py-4">
        <div style={{ width: (w + 28) * scale, height: (h + 28) * scale }} className="relative">
          <div
            className="relative origin-top-left rounded-[54px] border border-white/20 bg-black p-[14px] shadow-[0_40px_120px_rgba(0,0,0,0.65)]"
            style={{ width: w + 28, height: h + 28, transform: `scale(${scale})` }}
          >
            {/* Side buttons */}
            <span aria-hidden className="absolute -left-[2px] top-28 h-10 w-[3px] rounded-l bg-white/25" />
            <span aria-hidden className="absolute -left-[2px] top-44 h-14 w-[3px] rounded-l bg-white/25" />
            <span aria-hidden className="absolute -right-[2px] top-36 h-16 w-[3px] rounded-r bg-white/25" />

            <div className="relative h-full w-full overflow-hidden rounded-[40px] bg-white">
              {/* Dynamic island */}
              <span
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-2 z-20 h-[22px] w-[88px] -translate-x-1/2 rounded-full bg-black"
              />
              <iframe
                key={`${preset}-${landscape}-${reloadKey}`}
                src="/"
                title="St. Benedict Mission website on a phone"
                className="block h-full w-full border-0"
                loading="eager"
              />
            </div>
          </div>
        </div>
      </div>

      {!standalone ? (
        <p className="px-4 pb-4 text-center text-[0.72rem] leading-5 text-white/45">
          This is the real live site inside a phone frame — scroll and tap inside it.
          Sizes are in CSS pixels, the same units real phones use.
        </p>
      ) : null}
    </main>
    </>
  );
}
