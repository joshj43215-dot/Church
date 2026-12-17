import { AdminApp } from "@/components/admin/admin-app";
import { AdminLogin } from "@/components/admin/admin-login";
import { isAdminAuthenticated } from "@/lib/auth";
import type { Metadata } from "next";
import { readSiteContent } from "@/lib/site-store";

export const metadata: Metadata = {
  title: "Admin | St. Benedict Mission",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdminAuthenticated())) {
    return <AdminLogin />;
  }

  const content = await readSiteContent();

  return <AdminApp initialContent={content} />;
}
