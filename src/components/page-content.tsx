"use client";

import { Fragment } from "react";
import dynamic from "next/dynamic";
import { useSiteContent } from "@/content";
import { SectionRenderer } from "@/components/section-renderer";

const HomeExtras = dynamic(() => import("@/components/ui/home-extras").then((m) => m.HomeExtras), { ssr: false });

export function PageContent() {
  const { content } = useSiteContent();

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
          </Fragment>
        ))}
      <HomeExtras />
    </main>
  );
}
