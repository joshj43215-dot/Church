import { HistoryPageContent } from "@/components/pages/history-page-content";
import { SitePage } from "@/components/pages/site-page";
import { readSiteContent } from "@/lib/site-store";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "History | St. Benedict Mission",
  description: "History of St. Benedict Mission, Our Lady of the Rosary & St. Therese of Lisieux in Saltley, and the Syro-Malabar Catholic Church.",
};

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const content = await readSiteContent();

  return (
    <SitePage content={content}>
      <HistoryPageContent />
    </SitePage>
  );
}
