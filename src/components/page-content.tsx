"use client";

import { Fragment } from "react";
import { useSiteContent } from "@/content";
import { SectionRenderer } from "@/components/section-renderer";
import { ActionBanners } from "@/components/sections/action-banners";
import { GalleryMarquee } from "@/components/sections/gallery-marquee";
import { MinistryTiles } from "@/components/sections/ministry-tiles";
import { MissionTimeline } from "@/components/sections/mission-timeline";
import { ParishMarquee } from "@/components/sections/parish-marquee";
import { StatsStrip } from "@/components/sections/stats-strip";
import { VerseOfWeek } from "@/components/sections/verse-of-week";
import { Voices } from "@/components/sections/voices";

export function PageContent() {
  const { content } = useSiteContent();

  const servicesSection = content.sections.find(
    (section) => section.enabled && section.type === "services",
  );

  const marqueeItems =
    servicesSection && servicesSection.type === "services"
      ? [
          ...servicesSection.data.services.map(
            (service) => `${service.day} · ${service.time}`,
          ),
          "Syro-Malabar Catholic Mission",
          "Saltley, Birmingham",
          "All are welcome",
        ]
      : undefined;

  return (
    <main id="main-content" className="flex-1">
      {content.sections
        .map((section, index) => ({ section, index }))
        .filter(({ section }) => section.enabled)
        .map(({ section, index }) => (
          <Fragment key={section.id}>
            <SectionRenderer
              section={section}
              sectionPath={`sections.${index}`}
            />
            {section.type === "hero" ? (
              <ParishMarquee items={marqueeItems} />
            ) : null}
            {section.type === "services" ? (
              <StatsStrip groupsCount={content.pages.groups.groups.length} />
            ) : null}
            {section.type === "story" ? (
              <>
                <MissionTimeline />
                <MinistryTiles />
                <VerseOfWeek />
              </>
            ) : null}
            {section.type === "events" ? (
              <>
                <GalleryMarquee albums={content.pages.gallery.albums} />
                <Voices />
              </>
            ) : null}
            {section.type === "visit" ? <ActionBanners /> : null}
          </Fragment>
        ))}
    </main>
  );
}
