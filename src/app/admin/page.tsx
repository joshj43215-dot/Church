import { AdminApp } from "@/components/admin/admin-app";
import { AdminLogin } from "@/components/admin/admin-login";
import { isAdminAuthenticated } from "@/lib/auth";
import { readSiteContent } from "@/lib/site-store";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin | St. Benedict Mission",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  const content = await readSiteContent();

  if (!authed) {
    return <AdminLogin />;
  }

  return <AdminApp initialContent={content} />;
}
