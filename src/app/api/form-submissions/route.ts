import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createFormSubmission, readFormSubmissions, type FormType } from "@/lib/submission-store";

export const dynamic = "force-dynamic";

function cleanPayload(value: unknown) {
  if (!value || typeof value !== "object") return {};

  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .slice(0, 20)
      .map(([key, item]) => [
        key.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 40),
        String(item ?? "").trim().slice(0, 2000),
      ])
      .filter(([, item]) => item.length > 0),
  );
}

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ submissions: await readFormSubmissions() });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { formType?: FormType; payload?: unknown };

    if (body.formType !== "visit" && body.formType !== "prayer") {
      return NextResponse.json({ error: "Invalid form type" }, { status: 400 });
    }

    const payload = cleanPayload(body.payload);

    if (Object.keys(payload).length === 0) {
      return NextResponse.json({ error: "Form payload is required" }, { status: 400 });
    }

    const result = await createFormSubmission(body.formType, payload);

    return NextResponse.json({ ok: true, id: result.id, source: result.source });
  } catch {
    return NextResponse.json({ error: "Unable to save submission" }, { status: 500 });
  }
}
