import { AdministrationPageContent } from "@/components/pages/administration-page-content";
import { SitePage } from "@/components/pages/site-page";
import { readSiteContent } from "@/lib/site-store";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Administration | St. Benedict Mission",
  description: "Meet the Mission Director, current office bearers and trustees of St. Benedict Mission, Saltley, Birmingham.",
};


export const dynamic = "force-dynamic";

export default async function AdministrationPage() {
  const content = await readSiteContent();

  return (
    <SitePage content={content}>
      <AdministrationPageContent />
    </SitePage>
  );
}
