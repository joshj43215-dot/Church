import { NextResponse } from "next/server";
import {
  bumpOtpAttempts,
  clearOtp,
  getOtpRecord,
  hashOtp,
  isAllowedEmailAsync,
  normalizeEmail,
  sessionCookieOptions,
  signSession,
} from "@/lib/otp";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = normalizeEmail(String(body.email || ""));
    const code = String(body.code || "").trim();
    if (!email || !code) {
      return NextResponse.json({ error: "Enter your email and code." }, { status: 400 });
    }
    if (!(await isAllowedEmailAsync(email))) {
      return NextResponse.json({ error: "Invalid or expired code." }, { status: 401 });
    }

    const record = await getOtpRecord(email);
    if (!record) {
      return NextResponse.json({ error: "Invalid or expired code." }, { status: 401 });
    }
    if (new Date(record.expires_at).getTime() < Date.now()) {
      await clearOtp(email);
      return NextResponse.json({ error: "Code expired. Please request a new one." }, { status: 401 });
    }
    if ((record.attempts || 0) >= 8) {
      await clearOtp(email);
      return NextResponse.json({ error: "Too many attempts. Please request a new code." }, { status: 429 });
    }

    const expected = record.code_hash;
    const actual = hashOtp(email, code);
    if (actual !== expected) {
      await bumpOtpAttempts(email, (record.attempts || 0) + 1);
      return NextResponse.json({ error: "Invalid or expired code." }, { status: 401 });
    }

    await clearOtp(email);
    const token = signSession(email);
    const res = NextResponse.json({ ok: true });
    const opts = sessionCookieOptions();
    res.cookies.set(opts.name, token, opts);
    return res;
  } catch (error) {
    console.error("OTP verify error", error);
    return NextResponse.json({ error: "Could not verify code. Please try again." }, { status: 500 });
  }
}
