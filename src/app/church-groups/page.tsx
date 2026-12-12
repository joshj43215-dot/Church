import { GroupsPageContent } from "@/components/pages/groups-page-content";
import { SitePage } from "@/components/pages/site-page";
import { readSiteContent } from "@/lib/site-store";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Church Groups & Ministries | St. Benedict Mission",
  description: "Choir, catechism, youth and other ministries and church groups at St. Benedict Mission, Saltley.",
};


export const dynamic = "force-dynamic";

export default async function ChurchGroupsPage() {
  const content = await readSiteContent();

  return (
    <SitePage content={content}>
      <GroupsPageContent />
    </SitePage>
  );
}
