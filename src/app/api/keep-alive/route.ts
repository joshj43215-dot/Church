import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = getSupabaseClient();

  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Missing Supabase env" }, { status: 500 });
  }

  const { data, error } = await supabase.from("site_content").select("id").limit(1);

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message, ts: new Date().toISOString() },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    rows: data?.length ?? 0,
    ts: new Date().toISOString(),
  });
}
