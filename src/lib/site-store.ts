import "server-only";

import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import defaultContent from "@/content/site-content.json";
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

async function readLocalSiteContent(): Promise<SiteContent> {
  const raw = await readFile(contentPath, "utf8");

  return JSON.parse(raw) as SiteContent;
}

async function writeLocalSiteContent(content: SiteContent) {
  const tempPath = `${contentPath}.${process.pid}.tmp`;

  await writeFile(tempPath, `${JSON.stringify(content, null, 2)}\n`, "utf8");
  await rename(tempPath, contentPath);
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
      const stored = data.content;

      return {
        ...defaultContent,
        ...stored,
        pages: {
          ...defaultContent.pages,
          ...stored.pages,
        },
      } as SiteContent;
    }
  }

  return readLocalSiteContent();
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

    await writeLocalSiteContent(content);
    return "local" as const;
  });

  return writeQueue;
}
