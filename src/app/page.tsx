import { PageContent } from "@/components/page-content";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ThankYouSection } from "@/components/sections/thank-you-section";
import { SiteProvider } from "@/content";
import { readSiteContent } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export default async function Home() {
  const content = await readSiteContent();

  return (
    <SiteProvider initialContent={content}>
      <SiteHeader />
      <PageContent />
      <ThankYouSection />
      <SiteFooter />
    </SiteProvider>
  );
}
