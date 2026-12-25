import type { MetadataRoute } from "next";
import defaultContent from "@/content/site-content.json";

const base = "https://st-benedict-mission.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const routes = [
    "",
    "/quick-access",
    "/history",
    "/events",
    "/gallery",
    "/administration",
    "/newsletter",
    "/church-groups",
    "/downloads",
    "/safeguarding",
    "/contact",
    "/resources",
  ];

  const groupRoutes = (defaultContent.pages?.groups?.groups ?? [])
    .map((group) => group.slug)
    .filter(Boolean)
    .map((slug) => `/church-groups/${slug}`);

  return [...routes, ...groupRoutes].map((route) => ({
    url: `${base}${route}`,
    lastModified,
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.7,
  }));
}
