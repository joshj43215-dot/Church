import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { readSiteContent, writeSiteContent } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(await readSiteContent());
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const content = await request.json();
    const source = await writeSiteContent(content);
    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json({ ok: true, source, savedAt: new Date().toISOString() });
  } catch {
    return NextResponse.json({ error: "Unable to save site content" }, { status: 400 });
  }
}
