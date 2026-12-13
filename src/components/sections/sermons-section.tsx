"use client";

import { useState } from "react";
import { FileText, Play, Radio } from "lucide-react";
import { EditableText, EditableZone } from "@/components/editor/editable";
import {
  SectionBackdrop,
  sectionOverlayStyle,
  sectionSurfaceClass,
} from "@/components/editor/section-styles";
import { Reveal } from "@/components/ui/reveal";
import type { SermonsSection as SermonsSectionType } from "@/content/types";

export function SermonsSection({
  section,
  sectionPath,
}: {
  section: SermonsSectionType;
  sectionPath: string;
}) {
  const { data } = section;
  const [notesOpen, setNotesOpen] = useState(false);
  const watchUrl = `https://www.youtube.com/watch?v=${data.featured.videoId}`;

  return (
    <section
      id={section.id}
      style={sectionOverlayStyle(section.styles)}
      className={`section-pad scroll-mt-24 relative isolate overflow-hidden ${sectionSurfaceClass(section.styles)}`}
    >
      <SectionBackdrop styles={section.styles} sectionPath={sectionPath} />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <Reveal className="max-w-2xl">
            <p className="eyebrow flex items-center gap-3 text-white/82">
              <span className="h-px w-8 bg-white/50" />
              <EditableText path={`${sectionPath}.data.eyebrow`} value={data.eyebrow} />
            </p>
            <h2 className="mt-6 font-serif text-[clamp(2.1rem,6.5vw,5rem)] font-medium leading-[0.95] tracking-[-0.02em] text-white">
              <EditableText path={`${sectionPath}.data.title`} value={data.title} />
            </h2>
            <EditableText
              as="p"
              path={`${sectionPath}.data.description`}
              value={data.description}
              className="mt-6 max-w-2xl text-[1.05rem] leading-8 text-white/70"
            />
          </Reveal>

          <Reveal delay={120}>
            <span className="inline-flex items-center gap-3 rounded-full border border-white/20 px-5 py-2.5 text-[0.74rem] font-medium uppercase tracking-[0.16em] text-white/70">
              <Radio className="h-4 w-4 text-accent-dark" strokeWidth={1.5} />
              <EditableText path={`${sectionPath}.data.liveNote`} value={data.liveNote} />
            </span>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
          <Reveal>
            <div className="relative aspect-video overflow-hidden rounded-[var(--radius-card)] bg-black shadow-[0_30px_80px_rgba(0,0,0,0.35)]">
              <iframe
                className="absolute inset-0 h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${data.featured.videoId}?rel=0&modestbranding=1`}
                title={`${data.featured.title} sermon video`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </Reveal>

          <Reveal delay={120} className="flex flex-col justify-center">
            <EditableText
              as="p"
              path={`${sectionPath}.data.featuredLabel`}
              value={data.featuredLabel}
              className="eyebrow text-accent-dark"
            />
            <EditableText
              as="h3"
              path={`${sectionPath}.data.featured.title`}
              value={data.featured.title}
              className="mt-6 font-serif text-[clamp(1.9rem,5vw,3.8rem)] font-medium leading-[0.95] text-white"
            />
            <p className="mt-5 text-sm text-white/80">
              <EditableText
                path={`${sectionPath}.data.featured.series`}
                value={data.featured.series}
              />
              {" \u00a0·\u00a0 "}
              <EditableText
                path={`${sectionPath}.data.featured.speaker`}
                value={data.featured.speaker}
              />
            </p>
            <p className="mt-2 text-sm text-white/80">
              <EditableText path={`${sectionPath}.data.featured.date`} value={data.featured.date} />
              {" \u00a0·\u00a0 "}
              <EditableText
                path={`${sectionPath}.data.featured.scripture`}
                value={data.featured.scripture}
              />
            </p>
            <EditableText
              as="p"
              path={`${sectionPath}.data.featured.description`}
              value={data.featured.description}
              className="mt-6 text-[1rem] leading-8 text-white/70"
            />

            <div className="site-button-row mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setNotesOpen((current) => !current)}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 sm:px-6 py-3 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:border-white hover:bg-white/10"
                aria-expanded={notesOpen}
              >
                <FileText className="h-4 w-4" strokeWidth={1.6} />
                {notesOpen ? (
                  <EditableText
                    path={`${sectionPath}.data.featured.hideNotesLabel`}
                    value={data.featured.hideNotesLabel}
                  />
                ) : (
                  <EditableText
                    path={`${sectionPath}.data.featured.readNotesLabel`}
                    value={data.featured.readNotesLabel}
                  />
                )}
              </button>

              <EditableZone
                as="a"
                type="button"
                href={watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                path={`${sectionPath}.data.watchLabel`}
                className="site-button inline-flex items-center gap-2 rounded-full bg-[linear-gradient(180deg,var(--accent-top,#2a7a4f)_0%,var(--accent,#2a7a4f)_55%,var(--accent-bottom,#0b4a2e)_100%)] px-4 sm:px-6 py-3 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[#e9fbf3] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] transition-all hover:brightness-105"
              >
                <Play className="h-4 w-4" strokeWidth={1.8} />
                {data.watchLabel}
              </EditableZone>
            </div>

            {notesOpen ? (
              <div className="mt-8 border-t border-white/15 pt-7">
                <EditableText
                  as="p"
                  path={`${sectionPath}.data.featured.notesLabel`}
                  value={data.featured.notesLabel}
                  className="eyebrow text-white/80"
                />
                <ol className="mt-5 space-y-4">
                  {data.featured.notes.map((note, index) => (
                    <li key={note} className="flex gap-4 text-sm leading-7 text-white/70">
                      <span className="text-accent-dark">0{index + 1}</span>
                      <EditableText
                        path={`${sectionPath}.data.featured.notes.${index}`}
                        value={note}
                      />
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
          </Reveal>
        </div>

        <div className="mt-20 border-t border-white/15 pt-14">
          <Reveal>
            <EditableText
              as="p"
              path={`${sectionPath}.data.seriesLabel`}
              value={data.seriesLabel}
              className="eyebrow text-accent-dark"
            />
            <EditableText
              as="h3"
              path={`${sectionPath}.data.seriesTitle`}
              value={data.seriesTitle}
              className="mt-5 font-serif text-[clamp(1.85rem,5vw,3.8rem)] font-medium leading-none text-white"
            />
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {data.series.map((item, index) => (
              <Reveal key={item.id} delay={index * 90}>
                <article className="group h-full border border-white/15 p-7 transition-colors duration-300 hover:border-white/35 hover:bg-white/[0.03]">
                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.series.${index}.scripture`}
                    value={item.scripture}
                    className="text-[0.74rem] font-semibold uppercase tracking-[0.2em] text-accent-dark"
                  />
                  <EditableText
                    as="h4"
                    path={`${sectionPath}.data.series.${index}.title`}
                    value={item.title}
                    className="mt-5 font-serif text-[2rem] leading-none text-white"
                  />
                  <EditableText
                    as="p"
                    path={`${sectionPath}.data.series.${index}.description`}
                    value={item.description}
                    className="mt-4 text-sm leading-7 text-white/80"
                  />
                  <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                    <EditableText
                      as="span"
                      path={`${sectionPath}.data.series.${index}.messageCount`}
                      value={item.messageCount}
                      className="text-[0.74rem] uppercase tracking-[0.16em] text-white/80"
                    />
                    <Play
                      className="h-4 w-4 text-accent transition-transform duration-300 group-hover:translate-x-1"
                      strokeWidth={1.5}
                    />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
