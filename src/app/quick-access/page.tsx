import { QuickAccessPageContent } from "@/components/pages/quick-access-page-content";
import { SitePage } from "@/components/pages/site-page";
import { readSiteContent } from "@/lib/site-store";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quick Access | St. Benedict Mission",
  description: "Quick access to Mass times, directions, car park, contact details, newsletter and key links for St. Benedict Mission.",
};

export const dynamic = "force-dynamic";

export default async function QuickAccessPage() {
  const content = await readSiteContent();

  return (
    <SitePage content={content}>
      <QuickAccessPageContent />
    </SitePage>
  );
}
