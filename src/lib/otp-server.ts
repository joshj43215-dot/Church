import { cookies } from "next/headers";
import { getSessionCookieName, verifySession } from "@/lib/otp";

export async function getGallerySession() {
  try {
    const store = await cookies();
    const token = store.get(getSessionCookieName())?.value;
    return verifySession(token);
  } catch {
    return null;
  }
}
