"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { GlassBar } from "@/components/ui/glass-bar";

const EXCLUDED = ["/history", "/admin", "/emulator"];

/** Small helpers layered over the existing page, and the dock. */
export function Extras() {
  const pathname = usePathname();

  useEffect(() => {
    if (EXCLUDED.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return;
    const stop = new AbortController();
    const added: Element[] = [];
    const timers: number[] = [];
    const { signal } = stop;

    const make = (tag: string, className: string, parent: Element = document.body) => {
      const el = document.createElement(tag);
      el.className = className;
      parent.appendChild(el);
      added.push(el);
      return el;
    };

    // Back to top
    const top = make("button", "x-top") as HTMLButtonElement;
    top.type = "button";
    top.textContent = "↑";
    top.setAttribute("aria-label", "Back to top");
    top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }), { signal });
    const onScroll = () => top.classList.toggle("is-on", window.scrollY > window.innerHeight * 0.8);
    window.addEventListener("scroll", onScroll, { passive: true, signal });
    onScroll();

    // "Read the full story" on phones, once the story has rendered.
    const story = () => {
      const columns = document.querySelector<HTMLElement>("main [class*='lg:columns-2']");
      if (!columns || columns.dataset.x) return;
      columns.dataset.x = "story";
      columns.classList.add("x-closed");
      const more = make("button", "x-more", columns.parentElement!) as HTMLButtonElement;
      columns.after(more);
      more.type = "button";
      more.textContent = "Read the full story";
      more.addEventListener("click", () => {
        const closed = columns.classList.toggle("x-closed");
        more.textContent = closed ? "Read the full story" : "Show less";
      }, { signal });
    };
    timers.push(window.setTimeout(story, 900));

    // "Copied!" after copying the car park address
    document.addEventListener("click", (e) => {
      const hit = (e.target as Element).closest<HTMLElement>(".parking-card button");
      if (!hit || !/copy/i.test(hit.textContent ?? "")) return;
      const r = hit.getBoundingClientRect();
      const bubble = make("span", "x-copied");
      bubble.setAttribute("role", "status");
      bubble.textContent = "Copied!";
      bubble.style.left = `${r.left + r.width / 2}px`;
      bubble.style.top = `${r.top}px`;
      timers.push(window.setTimeout(() => bubble.remove(), 1500));
    }, { capture: true, signal });

    return () => {
      stop.abort();
      timers.forEach((t) => window.clearTimeout(t));
      added.forEach((el) => el.remove());
      document.querySelectorAll<HTMLElement>("[data-x]").forEach((el) => {
        delete el.dataset.x;
        el.classList.remove("x-closed");
      });
    };
  }, [pathname]);

  return <GlassBar />;
}
