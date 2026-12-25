import { GalleryPageContent } from "@/components/pages/gallery-page-content";
import { GalleryGate } from "@/components/pages/gallery-gate";
import { SitePage } from "@/components/pages/site-page";
import { readSiteContent } from "@/lib/site-store";
import { getGallerySession } from "@/lib/otp-server";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gallery | St. Benedict Mission",
  description: "Private gallery for St. Benedict Mission.",
};

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const [content, session] = await Promise.all([readSiteContent(), getGallerySession()]);

  return (
    <SitePage content={content}>
      {session ? <GalleryPageContent /> : <GalleryGate />}
    </SitePage>
  );
}
