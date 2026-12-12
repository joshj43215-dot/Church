import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GroupPageContent } from "@/components/pages/group-page-content";
import { SitePage } from "@/components/pages/site-page";
import { readSiteContent } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const content = await readSiteContent();
  const group = content.pages.groups.groups.find((item) => item.slug === slug);
  if (!group) return { title: "Church Groups | St. Benedict Mission" };
  return {
    title: `${group.title} | St. Benedict Mission`,
    description: group.intro || group.summary,
  };
}

export default async function ChurchGroupPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const content = await readSiteContent();
  const group = content.pages.groups.groups.find((item) => item.slug === slug);

  if (!group) notFound();

  return (
    <SitePage content={content}>
      <GroupPageContent slug={slug} />
    </SitePage>
  );
}
