import { NextResponse } from "next/server";
import { getGallerySession } from "@/lib/otp-server";
import { readFile } from "node:fs/promises";
import path from "node:path";

function contentTypeFor(file: string) {
  const ext = path.extname(file).toLowerCase();
  switch (ext) {
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".png":
      return "image/png";
    case ".webp":
      return "image/webp";
    case ".gif":
      return "image/gif";
    case ".avif":
      return "image/avif";
    default:
      return "application/octet-stream";
  }
}

export async function GET(request: Request) {
  const session = await getGallerySession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const src = searchParams.get("src") || "";
  if (!src) return NextResponse.json({ error: "Missing src" }, { status: 400 });

  try {
    // Local image (private-media first, then public fallback)
    if (src.startsWith("/images/")) {
      const safe = path.normalize(src).replace(/^(\.\.(\/|\\|$))+/, "");
      if (!safe.startsWith("/images/")) {
        return NextResponse.json({ error: "Invalid path" }, { status: 400 });
      }
      const privatePath = path.join(process.cwd(), "private-media", safe);
      const publicPath = path.join(process.cwd(), "public", safe);
      let filePath = privatePath;
      let data: Buffer;
      try {
        data = await readFile(privatePath);
      } catch {
        data = await readFile(publicPath);
        filePath = publicPath;
      }
      return new NextResponse(data as unknown as BodyInit, {
        headers: {
          "Content-Type": contentTypeFor(filePath),
          "Cache-Control": "private, max-age=3600",
        },
      });
    }

    // Remote gallery images (only allow known host)
    const remote = new URL(src);
    if (remote.protocol !== "https:" || remote.hostname !== "impro.usercontent.one") {
      return NextResponse.json({ error: "Source not allowed" }, { status: 400 });
    }
    const upstream = await fetch(remote.toString(), { cache: "no-store" });
    if (!upstream.ok) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }
    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    const data = await upstream.arrayBuffer();
    return new NextResponse(data, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    console.error("private-media error", error);
    return NextResponse.json({ error: "Could not load image" }, { status: 500 });
  }
}
