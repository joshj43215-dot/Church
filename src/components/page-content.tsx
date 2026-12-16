"use client";

import { Fragment } from "react";
import { useSiteContent } from "@/content";
import { SectionRenderer } from "@/components/section-renderer";
import { KeralaSaltleyLine } from "@/components/ui/kerala-saltley-line";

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
            {section.type === "hero" ? <KeralaSaltleyLine /> : null}
          </Fragment>
        ))}
    </main>
  );
}
