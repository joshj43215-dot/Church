"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export function RouteWash() {
  const pathname = usePathname();
  const first = useRef(true);
  const hideTimer = useRef<number | undefined>(undefined);
  const [run, setRun] = useState(0);
  const [active, setActive] = useState(false);

  const scheduleHide = (delay: number) => {
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setActive(false), delay);
  };

  // Start the wash the moment a same-site link is clicked, so the wait for
  // the next area is covered instead of showing the stale page.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const anchor = (event.target as HTMLElement | null)?.closest?.("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || !href.startsWith("/") || href.startsWith("//")) return;
      if (anchor.target && anchor.target !== "_self") return;
      try {
        const destination = new URL(href, window.location.origin);
        if (destination.pathname === window.location.pathname) return;
      } catch {
        return;
      }
      setRun((value) => value + 1);
      setActive(true);
      scheduleHide(3500);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }

    setActive(true);
    scheduleHide(700);
    return () => window.clearTimeout(hideTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  if (!active) return null;

  return (
    <div
      key={run}
      aria-hidden
      className="route-wash pointer-events-none fixed inset-0 z-[45] bg-gradient-to-br from-gold/25 via-accent/15 to-teal/20"
    />
  );
}
