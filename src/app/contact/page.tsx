import { ContactPageContent } from "@/components/pages/contact-page-content";
import { SitePage } from "@/components/pages/site-page";
import { readSiteContent } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const content = await readSiteContent();

  return (
    <SitePage content={content}>
      <ContactPageContent />
    </SitePage>
  );
}
