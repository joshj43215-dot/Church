"use client";

import dynamic from "next/dynamic";
import { MotionEffects } from "@/components/ui/motion-effects";
import { Extras } from "@/components/ui/extras";

const GlassPointer = dynamic(() => import("@/components/ui/glass-pointer").then((m) => m.GlassPointer), { ssr: false });
const ScrollProgress = dynamic(() => import("@/components/ui/scroll-progress").then((m) => m.ScrollProgress), { ssr: false });
const FirstLoadIntro = dynamic(() => import("@/components/ui/first-load-intro").then((m) => m.FirstLoadIntro), { ssr: false });

export function ClientEffects() {
  return (
    <>
      <FirstLoadIntro />
      <ScrollProgress />
      <MotionEffects />
      <Extras />
      <GlassPointer />
    </>
  );
}
