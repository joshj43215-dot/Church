"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const EXCLUDED = ["/history", "/admin", "/emulator"];
const MAPS = "https://www.google.com/maps/search/?api=1&query=141+Parkfield+Road+Birmingham+B8+3BB";

/** Effects layered over the existing page, so section components stay as they are. */
export function Extras() {
  const pathname = usePathname();

  useEffect(() => {
    if (EXCLUDED.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return;
    const root = document.documentElement;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches || root.classList.contains("reduce-motion");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const stop = new AbortController();
    const added: Element[] = [];
    const timers: number[] = [];
    const { signal } = stop;
    root.classList.remove("x-leaving");

    const make = (tag: string, className: string, parent: Element = document.body, html = "") => {
      const el = document.createElement(tag);
      el.className = className;
      el.innerHTML = html;
      parent.appendChild(el);
      added.push(el);
      return el;
    };

    // 29: bottom bar on phones
    const bar = make("nav", "x-bar", document.body,
      [["/", "Home"], ["/events", "Events"], [MAPS, "Directions"], ["/contact", "Contact"]]
        .map(([href, label]) => `<a href="${href}" ${href === pathname ? 'aria-current="page"' : ""} ${href === MAPS ? 'target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`)
        .join(""));
    bar.setAttribute("aria-label", "Quick links");

    // 16: back to top, with a ring that fills as you scroll
    const top = make("button", "x-top", document.body, "<span aria-hidden='true'>↑</span>") as HTMLButtonElement;
    top.type = "button";
    top.setAttribute("aria-label", "Back to top");
    top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }), { signal });

    // 18: falling stars at Christmas
    if (!calm && root.dataset.season?.startsWith("christmas")) {
      const sky = make("div", "x-stars");
      sky.setAttribute("aria-hidden", "true");
      for (let i = 0; i < 18; i++) {
        const s = make("i", "", sky);
        s.textContent = "✦";
        s.style.cssText = `left:${(i * 37) % 100}%;font-size:${7 + (i % 4) * 3}px;animation-duration:${11 + (i % 7) * 2}s;animation-delay:-${(i * 13) % 17}s`;
      }
    }

    // Tag elements that only exist once content has rendered.
    let ready = false;
    const tag = () => {
      if (!ready) return;
      // 8: journey line, and 41: "Read more" for the long story on phones
      const columns = document.querySelector<HTMLElement>("main [class*='lg:columns-2']");
      if (columns && !columns.dataset.x) {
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
      }
      // 10: stacking group cards on phones
      document.querySelectorAll("main .grid").forEach((grid) => {
        if (grid.querySelectorAll(".personality-card img").length > 2) grid.classList.add("x-stack");
      });
    };

    // 8 + 37 + 2: scroll-linked effects
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const max = root.scrollHeight - innerHeight;
        top.style.setProperty("--p", `${max > 0 ? (scrollY / max) * 100 : 0}%`);
        top.classList.toggle("is-on", scrollY > innerHeight * 0.8);
        const story = document.querySelector<HTMLElement>("[data-x='story']");
        if (story) {
          const box = story.getBoundingClientRect();
          story.style.setProperty("--read", String(Math.min(1, Math.max(0, (innerHeight * 0.7 - box.top) / box.height))));
          story.querySelectorAll("p").forEach((p) => {
            const r = p.getBoundingClientRect();
            p.classList.toggle("x-reading", r.top < innerHeight * 0.65 && r.bottom > innerHeight * 0.3);
          });
        }
        if (calm) return;
        document.querySelectorAll<HTMLImageElement>("main img").forEach((img) => {
          const frameEl = img.parentElement;
          if (!frameEl || frameEl.closest(".x-strip") || getComputedStyle(frameEl).overflow === "visible") return;
          const r = frameEl.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight || r.height < 120) return;
          const shift = ((r.top + r.height / 2 - innerHeight / 2) / innerHeight) * -24;
          img.style.translate = `0 ${shift.toFixed(1)}px`;
          img.style.scale = "1.14";
        });
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true, signal });

    let queued = 0;
    const watcher = new MutationObserver((records) => {
      // 12: photo and newsletter viewers grow open
      records.forEach((r) => r.addedNodes.forEach((n) => {
        if (!calm && n instanceof HTMLElement && n.matches(".fixed.inset-0, [role='dialog']")) {
          n.animate([{ opacity: 0, scale: "0.85" }, { opacity: 1, scale: "1" }], { duration: 450, easing: "cubic-bezier(.22,1,.36,1)" });
        }
      }));
      if (!queued) queued = requestAnimationFrame(() => { queued = 0; tag(); });
    });
    watcher.observe(document.body, { childList: true, subtree: true });
    timers.push(window.setTimeout(() => { ready = true; tag(); onScroll(); }, 900));

    // 15 + 22: glow and gentle tilt on cards
    if (fine && !calm) {
      let last: HTMLElement | null = null;
      const reset = () => { last?.style.removeProperty("--rx"); last?.style.removeProperty("--ry"); };
      document.addEventListener("pointermove", (e) => {
        const card = (e.target as Element).closest?.<HTMLElement>("main :is(.glass-lift,.personality-card,.warm-card)") ?? null;
        if (card !== last) reset();
        last = card;
        if (!card) return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--gx", `${x * 100}%`);
        card.style.setProperty("--gy", `${y * 100}%`);
        card.style.setProperty("--rx", `${(0.5 - y) * 5}deg`);
        card.style.setProperty("--ry", `${(x - 0.5) * 5}deg`);
      }, { passive: true, signal });
    }

    // 25: ripple, 42: "Copied!", 4: fade out before the next page
    document.addEventListener("click", (e) => {
      const target = e.target as Element;
      const hit = target.closest<HTMLElement>("button, .site-button");
      if (hit && !calm) {
        const r = hit.getBoundingClientRect();
        const dot = make("span", "x-ripple");
        dot.style.left = `${e.clientX || r.left + r.width / 2}px`;
        dot.style.top = `${e.clientY || r.top + r.height / 2}px`;
        timers.push(window.setTimeout(() => dot.remove(), 650));
      }
      if (hit?.closest(".parking-card") && hit.tagName === "BUTTON") {
        const r = hit.getBoundingClientRect();
        const bubble = make("span", "x-copied");
        bubble.setAttribute("role", "status");
        bubble.textContent = "Copied!";
        bubble.style.left = `${r.left + r.width / 2}px`;
        bubble.style.top = `${r.top}px`;
        timers.push(window.setTimeout(() => bubble.remove(), 1500));
      }
      const link = target.closest("a");
      if (!calm && link?.getAttribute("href")?.startsWith("/") && !link.target && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        const next = new URL(link.href);
        if (next.pathname !== location.pathname) {
          root.classList.add("x-leaving");
          timers.push(window.setTimeout(() => root.classList.remove("x-leaving"), 2500));
        }
      }
    }, { capture: true, signal });

    // 9: countdown digits tick, 34 + 50: highlight when the Qurbana is close
    if (!calm) {
      timers.push(window.setInterval(() => {
        document.querySelectorAll<HTMLElement>(".badge-in .tabular-nums").forEach((el) => {
          el.animate([{ opacity: 0.3, translate: "0 -6px" }, { opacity: 1, translate: "0 0" }], 300);
          const soon = !/\d+d /.test(el.textContent ?? "");
          el.closest(".badge-in")?.classList.toggle("x-soon", soon);
        });
      }, 1000));
    }

    return () => {
      stop.abort();
      watcher.disconnect();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(queued);
      timers.forEach((t) => window.clearTimeout(t));
      added.forEach((el) => el.remove());
      document.querySelectorAll<HTMLElement>("[data-x]").forEach((el) => {
        delete el.dataset.x;
        el.classList.remove("x-closed");
      });
    };
  }, [pathname]);

  return null;
}
