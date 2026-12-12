import { NewsletterPageContent } from "@/components/pages/newsletter-page-content";
import { SitePage } from "@/components/pages/site-page";
import { readSiteContent } from "@/lib/site-store";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Newsletter | St. Benedict Voice",
  description: "Read or download the St. Benedict Voice parish newsletter with Mass times, announcements and community news.",
};


export const dynamic = "force-dynamic";

export default async function NewsletterPage() {
  const content = await readSiteContent();

  return (
    <SitePage content={content}>
      <NewsletterPageContent />
    </SitePage>
  );
}
