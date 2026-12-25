import { NextResponse } from "next/server";
import { getOtpRecord, isAllowedEmailAsync, makeOtpCode, normalizeEmail, sendOtpEmail, storeOtp } from "@/lib/otp";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = normalizeEmail(String(body.email || ""));
    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }

    // Generic response for non-allowlisted emails to avoid leaking the list.
    if (!(await isAllowedEmailAsync(email))) {
      return NextResponse.json({ ok: true, message: "If this email is approved, a code has been sent." });
    }

    const existing = await getOtpRecord(email).catch(() => null);
    if (existing?.created_at) {
      const age = Date.now() - new Date(existing.created_at).getTime();
      if (age < 60_000) {
        return NextResponse.json({ error: "Please wait a minute before requesting another code." }, { status: 429 });
      }
    }

    const code = makeOtpCode();
    await storeOtp(email, code);
    await sendOtpEmail(email, code);

    return NextResponse.json({ ok: true, message: "If this email is approved, a code has been sent." });
  } catch (error) {
    console.error("OTP send error", error);
    return NextResponse.json({ error: "Could not send code. Please try again." }, { status: 500 });
  }
}
