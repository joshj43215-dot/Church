import "server-only";

import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import mlTranslations from "@/content/ml-translations.json";
import type { SiteContent } from "@/content/types";

const contentPath = path.join(process.cwd(), "src", "content", "site-content.json");
let writeQueue: Promise<"local"> = Promise.resolve("local");

async function readLocalSiteContent(): Promise<SiteContent> {
  const raw = await readFile(contentPath, "utf8");

  return JSON.parse(raw) as SiteContent;
}

async function writeLocalSiteContent(content: SiteContent) {
  const tempPath = `${contentPath}.${process.pid}.tmp`;

  await writeFile(tempPath, `${JSON.stringify(content, null, 2)}\n`, "utf8");
  await rename(tempPath, contentPath);
}

function ensureNav(content: SiteContent): SiteContent {
  const nav = content.site?.navigation;
  if (!Array.isArray(nav)) return content;

  const next = nav
    .map((item) =>
      item?.href === "/#home" ? { ...item, href: "/" } : item,
    )
    .filter((item) => item?.href !== "/play");

  if (!next.some((item) => item?.href === "/gallery")) {
    const eventsIndex = next.findIndex((item) => item?.href === "/events");
    next.splice(eventsIndex >= 0 ? eventsIndex + 1 : next.length, 0, {
      href: "/gallery",
      label: "Gallery",
    });
  }

  const unchanged =
    next.length === nav.length &&
    next.every((item, index) => item === nav[index]);

  return unchanged
    ? content
    : { ...content, site: { ...content.site, navigation: next } };
}

function ensureCardRadius(content: SiteContent): SiteContent {
  const card = content.theme?.radii?.card;
  const px = typeof card === "string" ? parseFloat(card) : NaN;
  if (Number.isFinite(px) && px < 16) {
    return {
      ...content,
      theme: { ...content.theme, radii: { ...content.theme.radii, card: "28px" } },
    };
  }
  return content;
}

function mergeTranslations(content: SiteContent): SiteContent {
  const stored =
    content.translations && typeof content.translations === "object"
      ? content.translations
      : {};

  return {
    ...content,
    translations: {
      ...(mlTranslations as Record<string, string>),
      ...stored,
    },
  };
}

export async function readSiteContent(): Promise<SiteContent> {
  return mergeTranslations(ensureCardRadius(ensureNav(await readLocalSiteContent())));
}

export function writeSiteContent(content: SiteContent): Promise<"local"> {
  if (!content?.theme || !content?.site || !Array.isArray(content?.sections) || !content?.pages) {
    return Promise.reject(new Error("Invalid site content payload"));
  }

  writeQueue = writeQueue.then(async () => {
    try {
      await writeLocalSiteContent(content);
    } catch {
      // Read-only environments (e.g. Vercel) cannot persist local file writes.
    }
    return "local" as const;
  });

  return writeQueue;
}
