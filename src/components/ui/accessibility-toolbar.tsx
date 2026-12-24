"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Accessibility, Minus, Moon, Plus, RotateCcw, Sun, X } from "lucide-react";
import { LiquidGlass } from "@/components/ui/liquid-glass";

const SIZES = ["base", "lg", "xl"] as const;
type SizeKey = (typeof SIZES)[number];
type ThemeKey = "light" | "dark";

type Prefs = {
  size: SizeKey;
  contrast: boolean;
  motion: boolean;
  transparency: boolean;
  theme: ThemeKey;
};

const DEFAULTS: Prefs = {
  size: "base",
  contrast: false,
  motion: false,
  transparency: false,
  theme: "light",
};
const STORAGE_KEY = "sbm-accessibility";

const sizeLabels: Record<SizeKey, string> = {
  base: "Default",
  lg: "Larger",
  xl: "Largest",
};

export function AccessibilityToolbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        if (stored) {
          const parsed = JSON.parse(stored) as Partial<Prefs> & { theme?: string };
          const theme: ThemeKey = parsed.theme === "dark" || parsed.theme === "light"
            ? (parsed.theme as ThemeKey)
            : (systemDark ? "dark" : "light");
          setPrefs({ ...DEFAULTS, ...parsed, theme });
        } else {
          setPrefs((current) => ({ ...current, theme: systemDark ? "dark" : "light" }));
        }
      } catch {
        // Ignore malformed preferences.
      }
      setLoaded(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!loaded) return;

    const root = document.documentElement;
    root.dataset.a11yScale = prefs.size;
    root.classList.toggle("high-contrast", prefs.contrast);
    root.classList.toggle("reduce-motion", prefs.motion);
    root.classList.toggle("reduce-transparency", prefs.transparency);
    const dark = prefs.theme === "dark";
    root.classList.toggle("dark", dark);
    root.dataset.theme = dark ? "dark" : "light";

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Storage may be unavailable.
    }
  }, [prefs, loaded]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const step = (direction: number) => {
    const index = SIZES.indexOf(prefs.size);
    const next = SIZES[Math.min(SIZES.length - 1, Math.max(0, index + direction))];
    setPrefs((current) => ({ ...current, size: next }));
  };

  // The runner is full-screen on phones; never cover its controls.
  if (pathname?.startsWith("/emulator")) return null;

  return (
    <div data-a11y-toolbar className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-40 print:hidden sm:bottom-5 sm:left-5">
      {open ? (
        <LiquidGlass variant="regular" blur={14} refraction={20} bezelWidth={28} radius={24} className="mb-3 w-[min(84vw,19rem)] text-ink shadow-[0_24px_60px_rgba(2,40,22,0.18)]">
        <div role="dialog" aria-modal="false" aria-labelledby="a11y-toolbar-title" className="p-5">
          <div className="flex items-center justify-between">
            <p id="a11y-toolbar-title" className="eyebrow text-accent-dark">Accessibility</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close accessibility options"
              className="grid h-10 w-10 place-items-center rounded-full border border-line text-ink/85 transition-colors hover:bg-forest hover:text-white"
            >
              <X className="h-4 w-4" strokeWidth={1.7} />
            </button>
          </div>

          <div className="mt-5 space-y-5 text-sm text-ink">
            <div>
              <p className="font-display text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted">
                Text size
              </p>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Decrease text size"
                  className="grid h-10 w-10 place-items-center rounded-full border border-line text-ink transition-colors hover:bg-forest hover:text-white"
                >
                  <Minus className="h-4 w-4" strokeWidth={1.8} />
                </button>
                <span className="flex-1 text-center text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">
                  {sizeLabels[prefs.size]}
                </span>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Increase text size"
                  className="grid h-10 w-10 place-items-center rounded-full border border-line text-ink transition-colors hover:bg-forest hover:text-white"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.8} />
                </button>
              </div>
            </div>

            <div>
              <p className="font-display text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted">
                Theme
              </p>
              <button
                type="button"
                onClick={() => setPrefs((current) => ({ ...current, theme: current.theme === "dark" ? "light" : "dark" }))}
                className="mt-2 inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-[0.74rem] font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:bg-forest hover:text-white"
              >
                {prefs.theme === "dark" ? <Sun className="h-4 w-4" strokeWidth={1.8} /> : <Moon className="h-4 w-4" strokeWidth={1.8} />}
                {prefs.theme === "dark" ? "Light" : "Dark"}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPrefs((current) => ({ ...current, contrast: !current.contrast }))}
              aria-pressed={prefs.contrast}
              className="flex w-full items-center justify-between rounded-xl border border-line px-4 py-3 text-left transition-colors hover:border-accent/50"
            >
              <span>High contrast</span>
              <span
                className={`rounded-full px-2.5 py-1 text-[0.55rem] font-semibold uppercase tracking-[0.16em] ${
                  prefs.contrast ? "bg-forest text-white" : "bg-cream text-muted"
                }`}
              >
                {prefs.contrast ? "On" : "Off"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPrefs((current) => ({ ...current, motion: !current.motion }))}
              aria-pressed={prefs.motion}
              className="flex w-full items-center justify-between rounded-xl border border-line px-4 py-3 text-left transition-colors hover:border-accent/50"
            >
              <span>Reduce motion</span>
              <span
                className={`rounded-full px-2.5 py-1 text-[0.55rem] font-semibold uppercase tracking-[0.16em] ${
                  prefs.motion ? "bg-forest text-white" : "bg-cream text-muted"
                }`}
              >
                {prefs.motion ? "On" : "Off"}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setPrefs((current) => ({
                  ...current,
                  transparency: !current.transparency,
                }))
              }
              aria-pressed={prefs.transparency}
              className="flex w-full items-center justify-between rounded-xl border border-line px-4 py-3 text-left transition-colors hover:border-accent/50"
            >
              <span>
                Reduce transparency
                <span className="mt-1 block text-[0.72rem] normal-case tracking-normal text-muted">
                  Solid backgrounds instead of frosted glass
                </span>
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-[0.55rem] font-semibold uppercase tracking-[0.16em] ${
                  prefs.transparency ? "bg-forest text-white" : "bg-cream text-muted"
                }`}
              >
                {prefs.transparency ? "On" : "Off"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPrefs(DEFAULTS)}
              className="inline-flex min-h-[40px] items-center gap-2 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-muted transition-colors hover:text-accent-dark"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} />
              Reset preferences
            </button>
          </div>
        </div>
        </LiquidGlass>
      ) : null}

      <LiquidGlass variant="regular" blur={12} refraction={16} bezelWidth={16} radius={999} className="inline-block">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-label="Accessibility options"
        className="flex h-11 w-11 items-center justify-center rounded-full text-[#1f2a2a] transition-all duration-300 hover:bg-white/20 sm:h-12 sm:w-12"
      >
        {open ? (
          <X className="h-5 w-5" strokeWidth={1.8} />
        ) : (
          <Accessibility className="h-5 w-5" strokeWidth={1.7} />
        )}
      </button>
      </LiquidGlass>
    </div>
  );
}
