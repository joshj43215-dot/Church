import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ThankYouSection } from "@/components/sections/thank-you-section";
import { SiteProvider } from "@/content";
import type { SiteContent } from "@/content/types";

export function SitePage({ content, children }: { content: SiteContent; children: ReactNode }) {
  return (
    <SiteProvider initialContent={content}>
      <SiteHeader />
      {children}
      <ThankYouSection />
      <SiteFooter />
    </SiteProvider>
  );
}
