"use client";

import dynamic from "next/dynamic";
import { PageHero } from "@/components/pages/page-hero";
import { useSiteContent } from "@/content";

const ChurchHistoryGlobe = dynamic(
  () => import("@/components/ui/church-history-globe").then((m) => m.ChurchHistoryGlobe),
  { ssr: false, loading: () => <div className="min-h-[60vh] bg-[#f6f2ea]" /> }
);

export function HistoryPageContent() {
  const { content } = useSiteContent();
  const data = content.pages.history;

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

      <ChurchHistoryGlobe />

    </main>
  );
}
