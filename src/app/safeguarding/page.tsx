import { SafeguardingPageContent } from "@/components/pages/safeguarding-page-content";
import { SitePage } from "@/components/pages/site-page";
import { readSiteContent } from "@/lib/site-store";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Safeguarding | St. Benedict Mission",
  description: "Safeguarding commitments, policies and contacts at St. Benedict Mission and the Syro-Malabar Eparchy of Great Britain.",
};


export const dynamic = "force-dynamic";

export default async function SafeguardingPage() {
  const content = await readSiteContent();

  return (
    <SitePage content={content}>
      <SafeguardingPageContent />
    </SitePage>
  );
}
