"use client";

import { useMemo, useState } from "react";
import { GlassGroup, LiquidGlass, LiquidGlassButton } from "@/components/ui/liquid-glass";

function DemoToggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-9 w-16 items-center rounded-full p-1 transition"
      style={{ background: "transparent", border: "none" }}
    >
      <LiquidGlass variant={checked ? "regular" : "clear"} radius={999} blur={10} refraction={14} bezelWidth={16} className="absolute inset-0">
        <span className="block h-full w-full" />
      </LiquidGlass>
      <span
        className="relative z-10 block h-7 w-7 rounded-full bg-white shadow-md transition-transform"
        style={{ transform: checked ? "translateX(28px)" : "translateX(0px)" }}
      />
    </button>
  );
}

export default function LiquidGlassDemoPage() {
  const [blur, setBlur] = useState(14);
  const [refraction, setRefraction] = useState(28);
  const [bezel, setBezel] = useState(32);
  const [tintAlpha, setTintAlpha] = useState(18);
  const [variant, setVariant] = useState<"regular" | "clear">("regular");
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [toggleA, setToggleA] = useState(true);
  const [sliderVal, setSliderVal] = useState(60);

  const tint = useMemo(() => `rgba(255,255,255,${(tintAlpha / 100).toFixed(2)})`, [tintAlpha]);

  return (
    <main className="min-h-screen bg-[#0f1418] text-[#1f2a2a]">
      {/* Hero / background */}
      <div className="relative min-h-[160vh] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1920&auto=format&fit=crop"
          alt="Colourful mountain landscape"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,14,18,0.18)_0%,rgba(10,14,18,0.08)_30%,rgba(10,14,18,0.35)_100%)]" />

        {/* Floating glass nav */}
        <div className="fixed left-1/2 top-4 z-40 w-[min(1100px,calc(100vw-24px))] -translate-x-1/2">
          <GlassGroup>
            <LiquidGlass
              variant={variant}
              blur={blur}
              refraction={refraction}
              bezelWidth={bezel}
              tint={tint}
              radius={28}
              className="px-4 py-3"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-white/70" />
                  <span className="font-semibold tracking-tight text-[#1f2a2a]">Liquid Glass Demo</span>
                </div>
                <div className="hidden items-center gap-5 text-sm font-medium text-[#223033] md:flex">
                  <span>Home</span><span>About</span><span>Gallery</span><span>Contact</span>
                </div>
                <div className="relative">
                  <LiquidGlassButton
                    variant={variant}
                    onClick={() => setMenuOpen((v) => !v)}
                    className="text-sm"
                  >
                    {menuOpen ? "Close menu" : "Open menu"}
                  </LiquidGlassButton>

                  {/* Menu morphs out of button area */}
                  <div
                    className="absolute right-0 top-[calc(100%+10px)] w-56 origin-top-right"
                    style={{
                      opacity: menuOpen ? 1 : 0,
                      transform: menuOpen ? "translateY(0) scale(1)" : "translateY(-8px) scale(0.96)",
                      pointerEvents: menuOpen ? "auto" : "none",
                      transition: "opacity 220ms ease, transform 260ms cubic-bezier(0.2,1.2,0.2,1)",
                    }}
                  >
                    <LiquidGlass variant={variant} blur={blur} refraction={refraction} bezelWidth={bezel} tint={tint} radius={20}>
                      <div className="p-2 text-sm text-[#1f2a2a]">
                        {["Profile", "Settings", "Notifications", "Sign out"].map((item) => (
                          <button key={item} className="block w-full rounded-xl px-3 py-2 text-left hover:bg-white/25" onClick={() => setMenuOpen(false)}>
                            {item}
                          </button>
                        ))}
                      </div>
                    </LiquidGlass>
                  </div>
                </div>
              </div>
            </LiquidGlass>
          </GlassGroup>
        </div>

        {/* Content over photo */}
        <div className="relative z-10 mx-auto flex w-[min(1200px,calc(100vw-32px))] flex-col gap-8 pt-32 pb-16 lg:flex-row lg:items-start">
          <div className="max-w-xl pt-8 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/80">Demo</p>
            <h1 className="mt-4 font-serif text-5xl leading-[0.95] sm:text-6xl">Liquid Glass</h1>
            <p className="mt-5 max-w-lg text-base leading-8 text-white/88">
              A reusable glass material that refracts, blurs, and reflects what’s behind it. Scroll to see it over the photo and text. Use the controls to tune the material.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LiquidGlassButton variant={variant} onClick={() => setModalOpen(true)}>Open modal</LiquidGlassButton>
              <LiquidGlassButton variant={variant === "regular" ? "clear" : "regular"} onClick={() => setVariant(v => v === "regular" ? "clear" : "regular")}>
                Switch to {variant === "regular" ? "clear" : "regular"}
              </LiquidGlassButton>
            </div>
          </div>

          {/* Controls panel */}
          <div className="w-full max-w-md lg:ml-auto">
            <LiquidGlass variant={variant} blur={blur} refraction={refraction} bezelWidth={bezel} tint={tint} radius={28} className="p-6">
              <div className="text-[#1f2a2a]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5f5a52]">Material controls</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">Tune the lens</h2>

                <div className="mt-6 space-y-5">
                  <label className="block">
                    <div className="mb-2 flex justify-between text-sm"><span>Blur</span><span>{blur}px</span></div>
                    <input type="range" min={0} max={30} value={blur} onChange={(e) => setBlur(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block">
                    <div className="mb-2 flex justify-between text-sm"><span>Refraction</span><span>{refraction}</span></div>
                    <input type="range" min={0} max={60} value={refraction} onChange={(e) => setRefraction(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block">
                    <div className="mb-2 flex justify-between text-sm"><span>Bezel width</span><span>{bezel}px</span></div>
                    <input type="range" min={8} max={80} value={bezel} onChange={(e) => setBezel(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block">
                    <div className="mb-2 flex justify-between text-sm"><span>Tint (white alpha)</span><span>{tintAlpha}%</span></div>
                    <input type="range" min={0} max={50} value={tintAlpha} onChange={(e) => setTintAlpha(Number(e.target.value))} className="w-full" />
                  </label>

                  <div className="flex items-center justify-between gap-4 pt-2">
                    <div>
                      <p className="text-sm font-medium">Toggle</p>
                      <p className="text-xs text-[#5f5a52]">Press gives a springy feel</p>
                    </div>
                    <DemoToggle checked={toggleA} onChange={setToggleA} label="Demo toggle" />
                  </div>

                  <label className="block">
                    <div className="mb-2 flex justify-between text-sm"><span>Slider</span><span>{sliderVal}</span></div>
                    <div className="relative">
                      <LiquidGlass variant="clear" blur={8} refraction={10} bezelWidth={14} radius={999} className="px-2 py-2">
                        <input type="range" min={0} max={100} value={sliderVal} onChange={(e) => setSliderVal(Number(e.target.value))} className="relative z-10 w-full" />
                      </LiquidGlass>
                    </div>
                  </label>
                </div>
              </div>
            </LiquidGlass>
          </div>
        </div>

        {/* Floating buttons */}
        <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-3">
          <GlassGroup className="flex flex-col gap-3">
            <LiquidGlassButton variant={variant} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>↑ Top</LiquidGlassButton>
            <LiquidGlassButton variant="clear" onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" })}>↓ Bottom</LiquidGlassButton>
          </GlassGroup>
        </div>

        {/* Scrolling text content under glass */}
        <div className="relative z-10 mx-auto mt-10 grid w-[min(1200px,calc(100vw-32px))] gap-6 pb-24 md:grid-cols-2">
          {[1,2,3,4].map((i) => (
            <LiquidGlass key={i} variant={i % 2 === 0 ? "clear" : "regular"} blur={blur} refraction={refraction} bezelWidth={bezel} tint={tint} radius={26} className="p-6">
              <div className="text-[#1f2a2a]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#666056]">Scrolling content</p>
                <h3 className="mt-2 text-2xl font-semibold">Glass over colourful background</h3>
                <p className="mt-3 text-sm leading-7 text-[#404a4a]">
                  This card sits over the photo so you can see refraction, blur, saturation, rim highlights, and tint. Move your pointer across it to see the specular highlight follow. Press to feel the springy response.
                </p>
              </div>
            </LiquidGlass>
          ))}
        </div>

        <div className="relative z-10 mx-auto w-[min(900px,calc(100vw-32px))] pb-28 text-white/90">
          <h2 className="font-serif text-4xl">Scroll to test</h2>
          <p className="mt-4 leading-8">
            The glass stays lightweight: displacement maps are generated only when size/radius/bezel changes, not every frame. The pointer highlight uses simple CSS gradients. For browsers without SVG backdrop-filter support (Safari/Firefox), the component falls back to blur + saturation + rim highlights.
          </p>
          <p className="mt-4 leading-8">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
          </p>
          <div className="h-[40vh]" />
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button aria-label="Close modal" className="absolute inset-0 bg-black/25" onClick={() => setModalOpen(false)} />
          <div className="relative w-[min(560px,100%)]" style={{ animation: "lgModalIn 260ms cubic-bezier(0.2,1.2,0.2,1)" }}>
            <LiquidGlass variant={variant} blur={blur} refraction={refraction} bezelWidth={bezel} tint={tint} radius={30} className="p-6">
              <div className="text-[#1f2a2a]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#666056]">Modal</p>
                <h3 className="mt-2 text-3xl font-semibold tracking-tight">Glass modal</h3>
                <p className="mt-3 text-sm leading-7 text-[#404a4a]">
                  This modal uses the same liquid glass material. It floats above the page with a soft shadow and keeps text readable.
                </p>
                <div className="mt-6 flex gap-3">
                  <LiquidGlassButton variant="regular" onClick={() => setModalOpen(false)}>Close</LiquidGlassButton>
                  <LiquidGlassButton variant="clear" onClick={() => setModalOpen(false)}>Done</LiquidGlassButton>
                </div>
              </div>
            </LiquidGlass>
          </div>
          <style jsx>{`
            @keyframes lgModalIn {
              from { opacity: 0; transform: translateY(10px) scale(0.96); }
              to { opacity: 1; transform: translateY(0) scale(1); }
            }
          `}</style>
        </div>
      )}
    </main>
  );
}
