import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "church_admin_session";
const SESSION_AGE_SECONDS = 60 * 60 * 24 * 7;

function secret() {
  return process.env.ADMIN_SESSION_SECRET ?? process.env.ADMIN_PASSWORD ?? "";
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);

  if (left.length !== right.length) return false;

  return timingSafeEqual(left, right);
}

export function verifyPassword(password: string) {
  const expected = process.env.ADMIN_PASSWORD ?? "";

  if (!expected) return false;

  return safeEqual(password, expected);
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

export function createSessionToken() {
  const expires = Date.now() + SESSION_AGE_SECONDS * 1000;
  const payload = String(expires);

  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined) {
  if (!token) return false;

  const [payload, signature] = token.split(".");

  if (!payload || !signature) return false;

  const expires = Number(payload);

  if (!Number.isFinite(expires) || expires < Date.now()) return false;

  return safeEqual(signature, sign(payload));
}

export async function setAdminSession() {
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_AGE_SECONDS,
  });
}

export async function clearAdminSession() {
  const cookieStore = await cookies();

  cookieStore.delete(COOKIE_NAME);
}

export async function isAdminAuthenticated() {
  if (!secret()) return false;

  const cookieStore = await cookies();

  return verifySessionToken(cookieStore.get(COOKIE_NAME)?.value);
}
