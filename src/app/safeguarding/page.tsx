import { SafeguardingPageContent } from "@/components/pages/safeguarding-page-content";
import { SitePage } from "@/components/pages/site-page";
import { readSiteContent } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export default async function SafeguardingPage() {
  const content = await readSiteContent();

  return (
    <SitePage content={content}>
      <SafeguardingPageContent />
    </SitePage>
  );
}
