"use client";

import { useEffect, useState } from "react";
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

  useEffect(() => {
    let on = true;
    import("@/components/ui/church-history-globe")
      .then((m) => {
        if (on) setGlobe(() => m.ChurchHistoryGlobe);
      })
      .catch(() => {
        // keep fallback visible
      });
    return () => {
      on = false;
    };
  }, []);

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.description}
        eyebrowPath="pages.history.eyebrow"
        titlePath="pages.history.title"
        descriptionPath="pages.history.description"
      />

      {Globe ? <Globe /> : <div className="min-h-[60vh] bg-[#f6f2ea]" />}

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
    </main>
  );
}
