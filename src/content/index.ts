import siteContentJson from "./site-content.json";
import type { SiteContent } from "./types";

export const siteContent = siteContentJson as SiteContent;

export * from "./types";
export { SiteProvider, useSiteContent } from "./site-context";
