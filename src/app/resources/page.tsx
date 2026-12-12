import { ResourcesPageContent } from "@/components/pages/resources-page-content";
import { SitePage } from "@/components/pages/site-page";
import { readSiteContent } from "@/lib/site-store";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Resources | St. Benedict Mission",
  description: "Mass schedule, St. Benedict Voice newsletter, catechism calendar and parish forms in one place.",
};


export const dynamic = "force-dynamic";

export default async function ResourcesPage() {
  const content = await readSiteContent();

  return (
    <SitePage content={content}>
      <ResourcesPageContent />
    </SitePage>
  );
}
