"use client";

import { useSiteContent } from "@/content";
import { SectionRenderer } from "@/components/section-renderer";

export function PageContent() {
  const { content } = useSiteContent();

  return (
    <main className="flex-1">
      {content.sections
        .map((section, index) => ({ section, index }))
        .filter(({ section }) => section.enabled)
        .map(({ section, index }) => (
          <SectionRenderer
            key={section.id}
            section={section}
            sectionPath={`sections.${index}`}
          />
        ))}
    </main>
  );
}
