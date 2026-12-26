"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PageHero } from "@/components/pages/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { useSiteContent } from "@/content";
import type { ChurchHistoryGlobe as GlobeComponent } from "@/components/ui/church-history-globe";

const STORY_PARAGRAPHS = [
  "We are part of the Syro-Malabar Catholic Eparchy of Great Britain, the third Syro-Malabar eparchy established outside India, and gather at Our Lady of the Rosary & St. Terese of Lisieux RC Church in Saltley.",
  "The Syro-Malabar Church traces its origins to St. Thomas the Apostle, who brought the Gospel to Kerala in AD 52. We thankfully remember the local ordinaries and mission priests who welcomed Syro-Malabar families and provided pastoral care.",
  "Our church is an interwar basilican design by George Drysdale, externally unremarkable but with an extraordinarily rich interior of marble and mosaic. The driving force was the aptly named parish priest, Mgr John Power. The baldacchino at the east end is based on that in Sant\u2019Ambrogio, Milan. Much of the mosaic decoration post-dates the substantial rebuilding carried out quickly after wartime bombing. The tower over the crossing has a carillon of twenty-three bells, one of only twelve in the United Kingdom.",
  "Mass was said for Belgian refugees in Saltley from 1914 in a room over a bank, and later a priest came from Sparkhill to say Mass in Highfield Road School. It was only after the appointment of the indefatigable Mgr John Power in 1930 that the development of the parish gathered pace. A presbytery was built in 1931\u20132, and on 4 April 1932 Archbishop Williams of Birmingham blessed the foundation stone for the church, acquired from the Church of the Annunciation in Nazareth. The design, Lombard Romanesque in character, was by the London architect George Drysdale, of Leonard Stokes & Drysdale.",
  "In April 1932 all the internal marble work for the church \u2014 columns, pulpit, altar rails and more \u2014 was ordered from Pietrasanta, Carrara, Italy. When the chief sculptor went bankrupt and subcontractors refused to release the work, Mgr Power travelled to Rome and, through the British Embassy, obtained an interview with Benito Mussolini, who intervened. The marble was shipped from Livorno in February 1933 and arrived at Saltley a month later.",
  "The crossing tower, bearing a carillon of twenty-three bells by Gillett & Johnston of Croydon and given by members of the Power family, was completed by the end of 1932. The bells were consecrated by the Archbishop on 2 January 1933. The completed church was consecrated by Archbishop Williams on 8 June 1934. The total cost of the church, fully fitted out with its four altars, was around \u00a343,000, all raised in a short time in a poor parish \u2014 a tribute to Fr Power\u2019s energies, with many donations coming from Ireland. A school opened in 1935.",
  "The church was badly damaged by wartime bombing, notably in December 1940 when the south transept and west front were damaged, and by a landmine in 1941 that ruined the north transept. Despite wartime privations the parish rebuilt: marble was salvaged and repaired or replaced, mosaic work restored, and rebuilding was completed by May 1943. The bells, stored for safekeeping at Mount St Bernard Abbey, were reinstated in August 1944. War repairs were completed by Easter 1947, when a new organ was played for the first time.",
  "Enrichment of the interior continued in the early 1950s with mosaic decoration on the Sacred Heart and Lady altars and in the transepts. In 1954 mosaics of St Pius V and St Pius X were set on the sanctuary columns. In 2016 the church was listed Grade II for its artistic and historic interest, including its rich marble and mosaic scheme, stained glass by Hardman & Co., and mosaic roundels by Elphege Pippet.",
  "Benny Kuriakose serves as secretary. The trustees are Devis George, Dileep Mullakudiyil, Jobin George, Joy John, Manu Varghese and Sebastian Kailamangalath.",
];

export function HistoryPageContent() {
  const { content } = useSiteContent();
  const data = content.pages.history;
  const [Globe, setGlobe] = useState<typeof GlobeComponent | null>(null);

  const [story, setStory] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [agreed, setAgreed] = useState(false);

  // This page does not scroll: the globe fills the screen and the buttons move it.
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.classList.add("history-locked");
    return () => document.documentElement.classList.remove("history-locked");
  }, []);

  useEffect(() => {
    if (!story) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStory(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [story]);

  useEffect(() => {
    let on = true;
    let stopPreload = () => {};
    import("@/components/ui/church-history-globe")
      .then((m) => {
        if (!on) return;
        setGlobe(() => m.ChurchHistoryGlobe);
        stopPreload = m.preloadHistory(); // starts while the warning is still showing
      })
      .catch(() => {
        // keep fallback visible
      });
    return () => {
      on = false;
      stopPreload();
    };
  }, []);

  return (
    <main id="main-content" className="flex-1">
      {!story && <h1 className="sr-only">{data.title}</h1>}

      <div inert={story}>
        {agreed && Globe ? <Globe onStory={() => setStory(true)} /> : <div className="h-[100dvh] bg-[#132033]" />}
      </div>

      {/* Shown first: the globe only starts loading after Continue. */}
      {!agreed && (
        <div className="history-in fixed inset-0 z-[35] flex flex-col items-center overflow-y-auto overscroll-contain bg-[#132033]/95 px-4 pb-20 pt-[5.5rem]">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="history-warning-title"
            aria-describedby="history-warning-text history-buttons-text history-motion-text"
            className="my-auto w-full max-w-sm shrink-0 rounded-3xl bg-[#fbf8f2] p-5 text-center shadow-2xl"
          >
            <p aria-hidden="true" className="text-2xl">⚠️</p>
            <h2 id="history-warning-title" className="font-serif text-xl text-[#1f2a2a]">Before you continue</h2>
            <p id="history-warning-text" className="mt-2 text-sm leading-6 text-[#4f5855]">
              This page uses a 3D globe and detailed maps. It is very demanding and might make your device lag or slow down.
            </p>
            <p id="history-buttons-text" className="mt-2 rounded-2xl border border-[#d8d0bf] bg-white/70 px-3 py-2 text-sm font-semibold leading-6 text-[#2a332f]">
              This page does not scroll. Use the Next and Previous buttons to move.
            </p>
            <p id="history-motion-text" className="mt-2 text-sm leading-6 text-[#4f5855]">
              Still want to view it? Tap the accessibility button in the bottom-left corner and turn on <strong>Reduce motion</strong>, then press Continue.
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => setAgreed(true)}
              className="mt-3 min-h-[44px] w-full rounded-full border border-[#b89a5b] bg-[#efe3c8] px-5 text-sm font-semibold text-[#2a332f]"
            >
              Continue
            </button>
            <Link href="/" className="inline-flex min-h-[44px] items-center px-4 text-sm font-medium text-[#6b726d] underline">
              Go back home
            </Link>
          </div>
        </div>
      )}

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Our story"
        hidden={!story}
        className="history-in fixed inset-0 z-[35] overflow-y-auto overscroll-contain bg-paper"
      >
        <PageHero
          eyebrow={data.eyebrow}
          title={data.title}
          description={data.description}
          eyebrowPath="pages.history.eyebrow"
          titlePath="pages.history.title"
          descriptionPath="pages.history.description"
        />

        <section className="bg-paper px-4 py-14 sm:px-6 md:px-10 md:py-20">
          <div className="mx-auto max-w-4xl">
            <Reveal>
              <p className="eyebrow text-accent-dark">Our story</p>
              <h2 className="mt-5 font-serif text-[clamp(2rem,5vw,3.6rem)] font-medium leading-[1.05] tracking-[-0.02em] text-ink">
                From Kerala to Saltley
              </h2>
            </Reveal>
            <div className="mt-8 space-y-5">
              {STORY_PARAGRAPHS.map((paragraph, index) => (
                <Reveal key={index} delay={Math.min(index * 40, 240)}>
                  <p className="text-[1rem] leading-8 text-muted sm:text-[1.05rem]">{paragraph}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
        <button
          ref={closeRef}
          type="button"
          onClick={() => setStory(false)}
          className="fixed bottom-4 right-4 z-10 min-h-[44px] rounded-full border border-[#b89a5b] bg-[#efe3c8] px-5 text-sm font-semibold text-[#2a332f] shadow-lg"
        >
          Back to the globe
        </button>
      </div>
    </main>
  );
}
