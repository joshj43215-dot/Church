"use client";

import { useEffect, useState } from "react";
import { PageHero } from "@/components/pages/page-hero";
import { useSiteContent } from "@/content";
import type { ChurchHistoryGlobe as GlobeComponent } from "@/components/ui/church-history-globe";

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

    </main>
  );
}
