"use client";

import dynamic from "next/dynamic";

const GlassPointer = dynamic(() => import("@/components/ui/glass-pointer").then((m) => m.GlassPointer), { ssr: false });
const ScrollProgress = dynamic(() => import("@/components/ui/scroll-progress").then((m) => m.ScrollProgress), { ssr: false });
const FirstLoadIntro = dynamic(() => import("@/components/ui/first-load-intro").then((m) => m.FirstLoadIntro), { ssr: false });
const MotionEffects = dynamic(() => import("@/components/ui/motion-effects").then((m) => m.MotionEffects), { ssr: false });
const Extras = dynamic(() => import("@/components/ui/extras").then((m) => m.Extras), { ssr: false });
const AccessibilityToolbar = dynamic(() => import("@/components/ui/accessibility-toolbar").then((m) => m.AccessibilityToolbar), { ssr: false });
const RouteWash = dynamic(() => import("@/components/ui/route-wash").then((m) => m.RouteWash), { ssr: false });

export function ClientEffects() {
  return (
    <>
      <FirstLoadIntro />
      <ScrollProgress />
      <MotionEffects />
      <Extras />
      <GlassPointer />
      <AccessibilityToolbar />
      <RouteWash />
    </>
  );
}
