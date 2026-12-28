"use client";

import { Fragment } from "react";
import { useSiteContent } from "@/content";
import { SectionRenderer } from "@/components/section-renderer";

const rank = (type: string) => (type === "hero" ? 0 : type === "visit" ? 1 : 2);

export function PageContent() {
  const { content } = useSiteContent();

  return (
    <main id="main-content" className="flex-1">
      {content.sections
        .map((section, index) => ({ section, index }))
        .filter(({ section }) => section.enabled)
        // Time, address and parking come straight after the opening picture.
        .sort((a, b) => rank(a.section.type) - rank(b.section.type))
        .map(({ section, index }) => (
          <Fragment key={section.id}>
            <SectionRenderer
              section={section}
              sectionPath={`sections.${index}`}
            />
          </Fragment>
        ))}
    </main>
  );
}
