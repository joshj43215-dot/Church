"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/i18n";

const GUIDE = [
  ["Parking", "Use the mosque car park at 270 Bridge Road, B8 1TB. It is a short walk to the church."],
  ["Arrival", "Come to Our Lady of the Rosary & St. Terese of Lisieux RC Church, 141 Parkfield Road, Saltley. Come early for tea."],
  ["What to expect", "Holy Qurbana in Malayalam, in the Syro-Malabar Rite, at 11:00 am every Sunday. Everyone is welcome."],
];
const SUNDAY = [
  ["Before", "Arrive and settle in"],
  ["11:00 am", "Malayalam Holy Qurbana"],
  ["After", "Fellowship with the parish family"],
];
const INTERESTS = [["Children", "children"], ["Prayer", "prayer"], ["Fellowship", "fellowship"]];

export function HomeExtras() {
  const { language } = useLanguage();
  const [step, setStep] = useState(0);
  const [greeting, setGreeting] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const hour = new Date().getHours();
      setGreeting(hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening");
      // Reuse the photos already shown on this page.
      setPhotos([...document.querySelectorAll<HTMLImageElement>("main .personality-card img")].map((i) => i.currentSrc || i.src));
    }, 800);
    return () => window.clearTimeout(timer);
  }, []);

  // These blocks are written in English only.
  if (language !== "en") return null;

  const find = (word: string) => {
    const cards = [...document.querySelectorAll<HTMLElement>("main .x-stack .personality-card")];
    cards.forEach((card) => card.classList.remove("x-match"));
    const match = cards.find((card) => card.textContent?.toLowerCase().includes(word));
    match?.classList.add("x-match");
    match?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section className="x-home bg-paper px-4 py-12 sm:px-6 md:px-10" aria-label="Plan your Sunday">
      <div className="mx-auto max-w-[1100px] space-y-14">
        <div>
          <p className="eyebrow text-accent-dark">{greeting ? `${greeting} · നമസ്കാരം` : "നമസ്കാരം"}</p>
          <h2 className="mt-3 font-serif text-4xl text-ink">Your first Sunday</h2>
          <div className="mt-6 overflow-hidden rounded-3xl border border-line">
            <div className="flex transition-transform duration-700" style={{ transform: `translateX(-${step * 100}%)` }}>
              {GUIDE.map(([title, text], i) => (
                <div key={title} className="w-full shrink-0 p-6 sm:p-10" inert={i !== step}>
                  <h3 className="font-serif text-2xl text-ink">{title}</h3>
                  <p className="mt-3 max-w-xl text-muted">{text}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 border-t border-line p-3">
              {GUIDE.map(([title], i) => (
                <button key={title} type="button" aria-pressed={i === step} onClick={() => setStep(i)} className="x-chip">
                  {title}
                </button>
              ))}
            </div>
          </div>
        </div>

        <ol className="x-timeline grid gap-6 sm:grid-cols-3">
          {SUNDAY.map(([time, what]) => (
            <li key={time}>
              <p className="font-serif text-2xl text-accent-dark">{time}</p>
              <p className="mt-1 text-muted">{what}</p>
            </li>
          ))}
        </ol>

        <div className="text-center">
          <h2 className="font-serif text-3xl text-ink">Find your group</h2>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {INTERESTS.map(([label, word]) => (
              <button key={word} type="button" onClick={() => find(word)} className="x-chip">
                {label}
              </button>
            ))}
          </div>
        </div>

        {photos.length > 1 && (
          <div className="x-strip" aria-hidden>
            <div>
              {[...photos, ...photos, ...photos, ...photos].map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={src} alt="" loading="lazy" />
              ))}
            </div>
          </div>
        )}

        <div className="text-center">
          <button type="button" aria-pressed={lit} onClick={() => setLit((v) => !v)} className={`x-candle ${lit ? "is-lit" : ""}`}>
            <span aria-hidden />
            {lit ? "Your candle is lit" : "Light a candle"}
          </button>
          <p className="mt-2 text-sm text-muted">A quiet moment for your own prayer. Nothing is sent or saved.</p>
        </div>
      </div>
    </section>
  );
}
