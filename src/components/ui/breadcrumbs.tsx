"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useSiteContent } from "@/content";
import { navKeyForHref, useLanguage } from "@/lib/i18n";

export function Breadcrumbs() {
  const pathname = usePathname();
  const { content } = useSiteContent();
  const { language, t } = useLanguage();

  if (pathname === "/") return null;

  const crumbs: { label: string; href?: string }[] = [
    { label: language === "en" ? "Home" : t("breadcrumb.home", "Home"), href: "/" },
  ];
  const exact = content.site.navigation.find((item) => item.href === pathname);

  if (exact) {
    crumbs.push({
      label:
        language === "en"
          ? exact.label
          : t(navKeyForHref(exact.href) ?? "", exact.label),
    });
  } else if (pathname.startsWith("/church-groups/")) {
    const slug = pathname.split("/").filter(Boolean).pop();
    const group = content.pages.groups.groups.find((item) => item.slug === slug);
    crumbs.push({
      label: language === "en" ? "Church Group" : t("breadcrumb.groups", "Church Group"),
      href: "/church-groups",
    });
    crumbs.push({ label: group?.title ?? "Ministry" });
  } else {
    const fallback = pathname.split("/").filter(Boolean).pop() ?? "Page";
    const label = fallback.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
    crumbs.push({
      label: language === "en" ? label : t(label, label),
    });
  }

  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-5 flex flex-wrap items-center gap-2 font-display text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-white/82 sm:mb-7"
    >
      {crumbs.map((crumb, index) => {
        const last = index === crumbs.length - 1;

        return (
          <span key={`${crumb.label}-${index}`} className="flex items-center gap-2">
            {crumb.href && !last ? (
              <Link href={crumb.href} className="-my-1 inline-flex items-center py-2 transition-colors hover:text-gold">
                {crumb.label}
              </Link>
            ) : (
              <span className={last ? "text-gold/90" : undefined}>{crumb.label}</span>
            )}
            {!last ? <ChevronRight className="h-3 w-3 text-white/80" /> : null}
          </span>
        );
      })}
    </nav>
  );
}
