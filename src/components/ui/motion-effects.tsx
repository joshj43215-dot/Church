"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Pages that keep their own styles. */
const EXCLUDED = ["/history", "/admin", "/emulator"];

/** Marks the pages that use the shared styles in motion.css. */
export function MotionEffects() {
  const pathname = usePathname();

  useEffect(() => {
    if (EXCLUDED.some((path) => pathname === path || pathname.startsWith(`${path}/`))) return;
    const root = document.documentElement;
    root.dataset.motion = "on";
    return () => {
      delete root.dataset.motion;
    };
  }, [pathname]);

  return null;
}
