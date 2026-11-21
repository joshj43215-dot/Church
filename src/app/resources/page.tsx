import { ResourcesPageContent } from "@/components/pages/resources-page-content";
import { SitePage } from "@/components/pages/site-page";
import { readSiteContent } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export default async function ResourcesPage() {
  const content = await readSiteContent();

  return (
    <SitePage content={content}>
      <ResourcesPageContent />
    </SitePage>
  );
}
