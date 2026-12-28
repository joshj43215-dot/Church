"use client";

import dynamic from "next/dynamic";

const MotionEffects = dynamic(() => import("@/components/ui/motion-effects").then((m) => m.MotionEffects), { ssr: false });
const Extras = dynamic(() => import("@/components/ui/extras").then((m) => m.Extras), { ssr: false });
const AccessibilityToolbar = dynamic(() => import("@/components/ui/accessibility-toolbar").then((m) => m.AccessibilityToolbar), { ssr: false });

export function ClientEffects() {
  return (
    <>
      <MotionEffects />
      <Extras />
      <AccessibilityToolbar />
    </>
  );
}
