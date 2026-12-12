import { EventsPageContent } from "@/components/pages/events-page-content";
import { SitePage } from "@/components/pages/site-page";
import { readSiteContent } from "@/lib/site-store";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Events | St. Benedict Mission",
  description: "Feast days, celebrations and parish events at St. Benedict Mission, Saltley, Birmingham.",
};


export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const content = await readSiteContent();

  return (
    <SitePage content={content}>
      <EventsPageContent />
    </SitePage>
  );
}
