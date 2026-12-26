"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Pages that keep their own behaviour. */
const EXCLUDED = ["/history", "/admin", "/emulator"];

const TARGETS = [
  "main h1",
  "main h2",
  "main h3",
  "main h4",
  "main .eyebrow",
  "main section p",
  "main section a",
  "main article",
  "main blockquote",
  "main .grid > *",
  "main ul > li",
  "main ol > li",
  "main img",
  "main iframe",
  "main form",
  "main button",
  "main .site-button-row",
  "main [class*='card']",
  "main [class*='rounded-[2rem]']",
  "footer .grid > *",
  "footer a",
  "footer p",
].join(",");

/** Never animate these, or anything inside them. */
const SKIP = [
  ".hero-content-wrap",
  "#home",
  ".marquee",
  ".x-strip",
  "[data-parallax]",
  "[role='dialog']",
  ".editor-section",
  ".mode-edit",
].join(",");

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export function MotionEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    if (EXCLUDED.some((path) => pathname === path || pathname.startsWith(`${path}/`))) return;
    root.dataset.motion = "on";

    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches || root.classList.contains("reduce-motion");
    if (reduced || !("IntersectionObserver" in window)) {
      return () => {
        delete root.dataset.motion;
      };
    }

    const seen = new WeakSet<Element>();
    const waiting = new Set<HTMLElement>();

    const play = (el: HTMLElement, delay: number) => {
      el.removeAttribute("data-m");
      waiting.delete(el);
      // Only zoom pictures whose frame clips them, so nothing spills over.
      const zoom =
        el.tagName === "IMG" && el.parentElement !== null && getComputedStyle(el.parentElement).overflow !== "visible";
      // `translate` and `scale` leave each element's own `transform` alone.
      el.animate(
        zoom
          ? [{ clipPath: "inset(0 100% 0 0)", filter: "blur(14px)", scale: "1.25" }, { clipPath: "inset(0 0 0 0)", filter: "blur(0px)", scale: "1" }]
          : [{ opacity: 0, translate: "0 60px", scale: "0.95" }, { opacity: 1, translate: "0 0", scale: "1" }],
        { duration: zoom ? 1500 : 1000, delay, easing: EASE, fill: "backwards" },
      );
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, index) => {
            observer.unobserve(entry.target);
            play(entry.target as HTMLElement, Math.min(index, 6) * 130);
          });
      },
      { rootMargin: "0px 0px -6% 0px" },
    );

    const scan = () => {
      document.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        if (el.closest(SKIP) || el.parentElement?.closest("[data-m]")) return;
        const position = getComputedStyle(el).position;
        if (position === "fixed" || position === "sticky" || (position === "absolute" && el.tagName !== "IMG")) return;
        el.setAttribute("data-m", "wait");
        waiting.add(el);
        observer.observe(el);
      });
    };

    let frame = 0;
    const mutations = new MutationObserver(() => {
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          scan();
        });
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });
    scan();

    // Keyboard users must never tab onto something still hidden.
    const onFocus = (event: FocusEvent) => {
      const target = event.target as Node;
      waiting.forEach((el) => {
        if (el.contains(target)) play(el, 0);
      });
    };
    document.addEventListener("focusin", onFocus);
    const showAll = () => waiting.forEach((el) => el.removeAttribute("data-m"));
    window.addEventListener("beforeprint", showAll);

    return () => {
      cancelAnimationFrame(frame);
      mutations.disconnect();
      observer.disconnect();
      document.removeEventListener("focusin", onFocus);
      window.removeEventListener("beforeprint", showAll);
      showAll();
      delete root.dataset.motion;
    };
  }, [pathname]);

  return null;
}
