import "server-only";

import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import defaultContent from "@/content/site-content.json";
import mlTranslations from "@/content/ml-translations.json";
import type { SiteContent } from "@/content/types";
import { getSupabaseAdminClient, getSupabaseServerClient } from "@/lib/supabase-server";

const contentPath = path.join(process.cwd(), "src", "content", "site-content.json");
let writeQueue: Promise<"supabase" | "local"> = Promise.resolve("local");

function isSiteContent(value: unknown): value is SiteContent {
  if (!value || typeof value !== "object") return false;

  const candidate = value as Partial<SiteContent>;

  return Boolean(
    candidate.theme &&
      candidate.site &&
      Array.isArray(candidate.sections) &&
      candidate.sections.length > 0 &&
      candidate.theme.colors &&
      candidate.theme.fonts &&
      candidate.site.name &&
      candidate.pages?.resources &&
      candidate.pages?.safeguarding &&
      candidate.pages?.contact,
  );
}


function mergeStoredContent<T>(defaults: T, stored: unknown): T {
  if (Array.isArray(defaults)) {
    return (Array.isArray(stored) ? stored : defaults) as T;
  }

  if (defaults && typeof defaults === "object") {
    const base = defaults as Record<string, unknown>;
    const override =
      stored && typeof stored === "object" && !Array.isArray(stored)
        ? (stored as Record<string, unknown>)
        : {};

    const merged: Record<string, unknown> = {};
    for (const key of new Set([...Object.keys(base), ...Object.keys(override)])) {
      merged[key] =
        key in override ? mergeStoredContent(base[key], override[key]) : base[key];
    }
    return merged as T;
  }

  return (stored === undefined || stored === null ? defaults : stored) as T;
}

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
  const supabase = getSupabaseServerClient();

  if (supabase) {
    const { data, error } = await supabase
      .from("site_content")
      .select("content")
      .eq("id", "main")
      .maybeSingle();

    if (!error && isSiteContent(data?.content)) {
      return mergeTranslations(
        ensureCardRadius(
          ensureNav(
            mergeStoredContent<SiteContent>(defaultContent as SiteContent, data.content),
          ),
        ),
      );
    }
  }

  return mergeTranslations(ensureCardRadius(ensureNav(await readLocalSiteContent())));
}

export function writeSiteContent(content: SiteContent): Promise<"supabase" | "local"> {
  if (!content?.theme || !content?.site || !Array.isArray(content?.sections) || !content?.pages) {
    return Promise.reject(new Error("Invalid site content payload"));
  }

  writeQueue = writeQueue.then(async () => {
    const supabase = getSupabaseAdminClient();

    if (supabase) {
      const { error } = await supabase.from("site_content").upsert(
        {
          id: "main",
          content,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      );

      if (!error) {
        await writeLocalSiteContent(content);
        return "supabase" as const;
      }
    }

    try {
      await writeLocalSiteContent(content);
    } catch {
      // Read-only environments (e.g. Vercel) cannot persist local file writes.
    }
    return "local" as const;
  });

  return writeQueue;
}
