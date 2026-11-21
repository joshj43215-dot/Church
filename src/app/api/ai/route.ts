import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { applyOperations, type ContentOperation } from "@/lib/paths";
import type { SiteContent } from "@/content/types";

export const dynamic = "force-dynamic";

const MODEL = "gemini-3.5-flash-lite";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const SYSTEM_INSTRUCTION = `You are a careful website editor for a church website. Return JSON only.
The JSON shape must be:
{"summary":"one short sentence describing the change","operations":[{"op":"set","path":"dotted.path","value":"new value"}]}
Allowed ops are "set" and "remove". Paths use dot notation with numeric array indexes, for example:
- site.name
- sections.0.data.titleLines.1
- sections.3.data.events.2.title
- theme.colors.accent
- theme.mobile.headingScale
- theme.fonts.serif
Do not invent new top-level fields. Prefer the smallest number of operations. Keep existing tone, scripture references, and church details unless the user asks to change them. For event cards, update an existing event in sections.3.data.events rather than adding unrelated sections. For seasonal themes, set theme.colors.* values. For mobile spacing, set theme.mobile.* values. Do not include markdown or code fences.`;

function extractJson(text: string) {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1) throw new Error("No JSON returned");

  return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as {
    summary?: string;
    operations?: ContentOperation[];
  };
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      prompt?: string;
      apiKey?: string;
      content?: SiteContent;
    };
    const apiKey = body.apiKey?.trim() || process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json(
        { error: "Add a Gemini API key in AI Assistant settings or set GEMINI_API_KEY in .env.local." },
        { status: 400 },
      );
    }

    if (!body.prompt?.trim() || !body.content) {
      return NextResponse.json({ error: "Prompt and site content are required" }, { status: 400 });
    }

    const currentContent = body.content;
    const compactContent = {
      site: currentContent.site,
      theme: currentContent.theme,
      sections: currentContent.sections.map((section) => ({
        id: section.id,
        type: section.type,
        data: section.data,
      })),
    };

    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `User request: ${body.prompt.trim()}\n\nCurrent site content:\n${JSON.stringify(compactContent)}`,
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.35,
          maxOutputTokens: 2048,
        },
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Gemini request failed (${response.status})` },
        { status: 502 },
      );
    }

    const result = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = result.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
    const parsed = extractJson(text);
    const operations = (parsed.operations ?? []).slice(0, 30);

    applyOperations(currentContent, operations);

    return NextResponse.json({
      summary: parsed.summary ?? "AI suggested changes are ready to preview.",
      operations,
    });
  } catch {
    return NextResponse.json({ error: "Unable to generate an edit preview" }, { status: 500 });
  }
}
