"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Heart } from "lucide-react";
import { PageHero } from "@/components/pages/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { useSiteContent } from "@/content";
import { useLanguage } from "@/lib/i18n";
import type { GalleryAlbum } from "@/content/types";

// Albums whose titles carry no year, placed by their Google Photos dates
// (Sunday 14 Jun 2026, Sunday 17 May 2026, 2-3 May 2026, and the Christmas
// 2025 attendance presentation on Sunday 25 Jan 2026).
const FALLBACK_YEARS: Record<string, string> = {
  "album-007": "2026",
  "album-014": "2026",
  "album-016": "2026",
  "album-028": "2025",
};

function albumYear(album: GalleryAlbum): string {
  const match = album.title.match(/\b(20\d{2})\b/);
  if (match) return match[1];
  return FALLBACK_YEARS[album.id] ?? "Other";
}

export function GalleryPageContent() {
  const { content } = useSiteContent();
  const { t } = useLanguage();
  const data = content.pages.gallery;
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [popped, setPopped] = useState<string | null>(null);
  const toggleLike = (id: string, e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    setLiked((m) => ({ ...m, [id]: !m[id] }));
    setPopped(id); setTimeout(()=>setPopped(null), 450);
    if(!liked[id]){
      const r=(e.currentTarget as HTMLElement).getBoundingClientRect();
      const colors=["#6ae8ad","#5fe0a4","#c4ffe3","#6ad4a3","#5af2ab"];
      for(let i=0;i<10;i++){const d=document.createElement('span'); d.className='confetti-piece'; const a=(Math.PI*2*i)/10; const dist=25+Math.random()*35; d.style.left=(r.left+r.width/2)+'px'; d.style.top=(r.top+r.height/2)+'px'; d.style.background=colors[i%colors.length]; d.style.setProperty('--cx',Math.cos(a)*dist+'px'); d.style.setProperty('--cy',Math.sin(a)*dist-20+'px'); document.body.appendChild(d); setTimeout(()=>d.remove(),950);}    }
  };

  const years = useMemo(() => {
    const counts = new Map<string, number>();
    for (const album of data.albums) {
      const year = albumYear(album);
      counts.set(year, (counts.get(year) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([year, count]) => ({ year, count }))
      .sort((a, b) => {
        if (a.year === "Other") return 1;
        if (b.year === "Other") return -1;
        return Number(b.year) - Number(a.year);
      });
  }, [data.albums]);

  const filteredAlbums =
    selectedYear === "all"
      ? data.albums
      : data.albums.filter((album) => albumYear(album) === selectedYear);

  // Phone only: albums auto-rotate through the snap carousel, looping back
  // to the first. Pauses while the visitor is swiping, and stays still for
  // reduced-motion preferences.
  const trackRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    if (!window.matchMedia("(max-width: 639px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.scrollWidth <= el.clientWidth) return;

    let paused = false;
    let resumeTimer: ReturnType<typeof setTimeout> | undefined;
    const pause = () => {
      paused = true;
      if (resumeTimer) clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        paused = false;
      }, 6000);
    };
    el.addEventListener("pointerdown", pause);
    el.addEventListener("touchstart", pause, { passive: true });
    el.addEventListener("wheel", pause, { passive: true });

    const id = setInterval(() => {
      if (paused || document.hidden) return;
      const card = el.querySelector<HTMLElement>(":scope > *");
      if (!card) return;
      const step = card.getBoundingClientRect().width + 20;
      const max = el.scrollWidth - el.clientWidth;
      if (el.scrollLeft >= max - 10) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: step, behavior: "smooth" });
      }
    }, 3200);

    return () => {
      clearInterval(id);
      if (resumeTimer) clearTimeout(resumeTimer);
      el.removeEventListener("pointerdown", pause);
      el.removeEventListener("touchstart", pause);
      el.removeEventListener("wheel", pause);
    };
  }, [selectedYear, filteredAlbums.length]);

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.description}
        eyebrowPath="pages.gallery.eyebrow"
        titlePath="pages.gallery.title"
        descriptionPath="pages.gallery.description"
      />

      <section className="section-pad relative overflow-hidden bg-paper">
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
          <div
            className="mb-10 flex flex-wrap items-center gap-2 sm:mb-12 sm:gap-3"
            role="group"
            aria-label={t("gallery.filterByYear", "Filter albums by year")}
          >
            <button
              type="button"
              aria-pressed={selectedYear === "all"}
              onClick={() => setSelectedYear("all")}
              className={`min-h-11 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                selectedYear === "all"
                  ? "text-[#e9fbf3] bg-[linear-gradient(180deg,var(--accent-top,#2a7a4f)_0%,var(--accent,#2a7a4f)_55%,var(--accent-bottom,#0b4a2e)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_10px_24px_-10px_rgba(0, 70, 37, 0.5)]"
                  : "liquid-glass-surface glass-lift text-ink"
              }`}
            >
              {t("gallery.all", "All")}
              <span className="ml-2 text-xs font-medium opacity-70">{data.albums.length}</span>
            </button>
            {years.map(({ year, count }) => {
              const isActive = selectedYear === year;
              return (
                <button
                  key={year}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedYear(year)}
                  className={`min-h-11 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isActive
                      ? "text-[#e9fbf3] bg-[linear-gradient(180deg,var(--accent-top,#2a7a4f)_0%,var(--accent,#2a7a4f)_55%,var(--accent-bottom,#0b4a2e)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_10px_24px_-10px_rgba(0, 70, 37, 0.5)]"
                      : "liquid-glass-surface glass-lift text-ink"
                  }`}
                >
                  {year === "Other" ? t("gallery.other", "Other") : year}
                  <span className="ml-2 text-xs font-medium opacity-70">{count}</span>
                </button>
              );
            })}
          </div>

          <div key={selectedYear} ref={trackRef} className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-6 pt-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:snap-none sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 sm:pt-0 lg:grid-cols-3">
            {filteredAlbums.map((album, index) => (
              <Reveal key={album.id} delay={(index % 3) * 90} className="w-[82%] shrink-0 snap-center sm:w-auto">
                <a
                  href={album.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="personality-card gallery-photo-card group block overflow-hidden liquid-glass-surface glass-lift rounded-[2rem] p-3"
                >
                  <div className="gallery-photo-bg relative aspect-[4/3] overflow-hidden rounded-[1.55rem]">
                    <Image
                      src={album.image.src}
                      alt={album.image.alt}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      quality={70}
                      className="object-cover transition-transform duration-700 group-hover:scale-105 group-focus-visible:scale-105"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4 px-3 pb-3 pt-5">
                    <h3 className="font-serif text-[1.55rem] leading-tight text-ink transition-colors duration-300 group-hover:text-accent-dark group-focus-visible:text-accent-dark">
                      {album.title}
                    </h3>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-accent-dark transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:translate-x-0.5"
                      strokeWidth={1.6}
                    />
                  </div>
                </a>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14 border-t border-line pt-10">
            <p className="max-w-3xl text-sm leading-7 text-muted">{data.note}</p>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
