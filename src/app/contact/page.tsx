import { ContactPageContent } from "@/components/pages/contact-page-content";
import { SitePage } from "@/components/pages/site-page";
import { readSiteContent } from "@/lib/site-store";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact & Visit | St. Benedict Mission",
  description: "Find St. Benedict Mission at 141 Parkfield Road, Saltley, Birmingham B8 3BB, see the map, parking information, and send us a message.",
};


export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const content = await readSiteContent();

  return (
    <SitePage content={content}>
      <ContactPageContent />
    </SitePage>
  );
}
