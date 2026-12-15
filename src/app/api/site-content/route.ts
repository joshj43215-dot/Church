import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import type { SiteContent } from "@/content/types";
import { isAdminAuthenticated } from "@/lib/auth";
import { readSiteContent, writeSiteContent } from "@/lib/site-store";
import { syncContentTranslations } from "@/lib/translation-sync";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(await readSiteContent());
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as SiteContent & { apiKey?: string };
    const { apiKey, ...content } = body;
    const syncedContent = await syncContentTranslations(content, { apiKey });
    const source = await writeSiteContent(syncedContent);
    revalidatePath("/", "layout");

    return NextResponse.json({
      ok: true,
      source,
      savedAt: new Date().toISOString(),
      content: syncedContent,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save site content";
    return NextResponse.json({ error: message || "Unable to save site content" }, { status: 400 });
  }
}
