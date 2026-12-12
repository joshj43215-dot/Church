import { GalleryPageContent } from "@/components/pages/gallery-page-content";
import { SitePage } from "@/components/pages/site-page";
import { readSiteContent } from "@/lib/site-store";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gallery | St. Benedict Mission",
  description: "Feast days, sports days, family gatherings and everyday parish life at St. Benedict Mission. Browse our photo albums.",
};


export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const content = await readSiteContent();

  return (
    <SitePage content={content}>
      <GalleryPageContent />
    </SitePage>
  );
}
