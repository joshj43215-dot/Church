import { DownloadsPageContent } from "@/components/pages/downloads-page-content";
import { SitePage } from "@/components/pages/site-page";
import { readSiteContent } from "@/lib/site-store";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Downloads & Forms | St. Benedict Mission",
  description: "Download member registration, Gift Aid, event booking and standing order forms, plus prayers and calendars from St. Benedict Mission.",
};


export const dynamic = "force-dynamic";

export default async function DownloadsPage() {
  const content = await readSiteContent();

  return (
    <SitePage content={content}>
      <DownloadsPageContent />
    </SitePage>
  );
}
