import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "sbm_gallery_access";
const OTP_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

export function getAllowedEmails() {
  return (process.env.ALLOWED_OTP_EMAILS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function isAllowedEmail(email: string) {
  const allowed = getAllowedEmails();
  if (allowed.length === 0) return false;
  return allowed.includes(email.trim().toLowerCase());
}

export async function isAllowedEmailAsync(email: string) {
  const normalized = normalizeEmail(email);
  if (!normalized) return false;

  // Env allowlist (simple fallback)
  const envAllowed = getAllowedEmails();
  if (envAllowed.includes(normalized)) return true;

  // Supabase table allowlist (easy to edit in dashboard, no redeploy)
  try {
    const e = encodeURIComponent(normalized);
    const res = await supabaseFetch(`/rest/v1/allowed_gallery_emails?email=eq.${e}&select=email&limit=1`);
    if (!res.ok) return false;
    const rows = (await res.json()) as Array<{ email: string }>;
    return rows.length > 0;
  } catch {
    return false;
  }
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function makeOtpCode() {
  return String(randomInt(100000, 1000000));
}

function secret() {
  return requiredEnv("OTP_SESSION_SECRET");
}

export function hashOtp(email: string, code: string) {
  return createHmac("sha256", secret()).update(`${normalizeEmail(email)}:${code}`).digest("hex");
}

export function signSession(email: string) {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = `${normalizeEmail(email)}.${exp}`;
  const sig = createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySession(token: string | undefined | null) {
  if (!token) return null;
  const lastDot = token.lastIndexOf(".");
  if (lastDot === -1) return null;
  const sig = token.slice(lastDot + 1);
  const payload = token.slice(0, lastDot);

  const secondLastDot = payload.lastIndexOf(".");
  if (secondLastDot === -1) return null;
  const email = payload.slice(0, secondLastDot);
  const expStr = payload.slice(secondLastDot + 1);

  const exp = Number(expStr);
  if (!email || !Number.isFinite(exp) || exp < Date.now()) return null;

  const expected = createHmac("sha256", secret()).update(payload).digest("base64url");
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  return { email: normalizeEmail(email), exp };
}

export function sessionCookieOptions() {
  return {
    name: COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}

export function clearSessionCookieOptions() {
  return { ...sessionCookieOptions(), maxAge: 0 };
}

export function getSessionCookieName() {
  return COOKIE_NAME;
}

export function otpExpiryIso() {
  return new Date(Date.now() + OTP_TTL_MS).toISOString();
}

export function otpExpiryMs() {
  return OTP_TTL_MS;
}

export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) throw new Error("Missing Supabase config");
  return { url: url.replace(/\/$/, ""), serviceKey };
}

export async function supabaseFetch(path: string, init: RequestInit = {}) {
  const { url, serviceKey } = getSupabaseConfig();
  const headers = new Headers(init.headers);
  headers.set("apikey", serviceKey);
  headers.set("Authorization", `Bearer ${serviceKey}`);
  if (!headers.has("Content-Type") && init.body) headers.set("Content-Type", "application/json");
  return fetch(`${url}${path}`, { ...init, headers, cache: "no-store" });
}

export async function readJsonSafe(res: Response) {
  const text = await res.text();
  try { return text ? JSON.parse(text) : null; } catch { return text; }
}

export async function storeOtp(email: string, code: string) {
  const now = new Date().toISOString();
  const expiresAt = otpExpiryIso();
  const codeHash = hashOtp(email, code);
  const row = {
    email: normalizeEmail(email),
    code_hash: codeHash,
    expires_at: expiresAt,
    attempts: 0,
    created_at: now,
  };
  // upsert by email
  const res = await supabaseFetch("/rest/v1/otp_codes?on_conflict=email", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(row),
  });
  if (!res.ok) {
    const body = await readJsonSafe(res);
    throw new Error(`OTP store failed: ${res.status} ${JSON.stringify(body)}`);
  }
}

export async function getOtpRecord(email: string) {
  const e = encodeURIComponent(normalizeEmail(email));
  const res = await supabaseFetch(`/rest/v1/otp_codes?email=eq.${e}&select=email,code_hash,expires_at,attempts,created_at`);
  if (!res.ok) {
    const body = await readJsonSafe(res);
    throw new Error(`OTP read failed: ${res.status} ${JSON.stringify(body)}`);
  }
  const rows = (await res.json()) as Array<{ email: string; code_hash: string; expires_at: string; attempts: number; created_at: string }>;
  return rows[0] || null;
}

export async function clearOtp(email: string) {
  const e = encodeURIComponent(normalizeEmail(email));
  await supabaseFetch(`/rest/v1/otp_codes?email=eq.${e}`, { method: "DELETE" });
}

export async function bumpOtpAttempts(email: string, attempts: number) {
  const e = encodeURIComponent(normalizeEmail(email));
  await supabaseFetch(`/rest/v1/otp_codes?email=eq.${e}`, {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ attempts }),
  });
}

export async function sendOtpEmail(email: string, code: string) {
  const apiKey = requiredEnv("RESEND_API_KEY");
  const from = process.env.OTP_FROM || "St. Benedict Mission <onboarding@resend.dev>";
    const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [normalizeEmail(email)],
      subject: "Your St. Benedict Mission gallery access code",
      text: `Your one-time code is: ${code}\n\nThis code expires in 10 minutes. If you did not request this, you can ignore this email.`,
      html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2a2a"><h2 style="margin:0 0 12px">Gallery access code</h2><p>Your one-time code is:</p><p style="font-size:28px;font-weight:700;letter-spacing:0.2em;margin:16px 0">${code}</p><p>This code expires in 10 minutes.</p><p style="color:#666;font-size:13px">If you did not request this, you can ignore this email.</p></div>`,
    }),
  });
  if (!res.ok) {
    const body = await readJsonSafe(res);
    throw new Error(`Resend failed: ${res.status} ${JSON.stringify(body)}`);
  }
}
