"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/lib/i18n";

const EXCLUDED = ["/history", "/admin", "/emulator"];
const MAPS = "https://www.google.com/maps/search/?api=1&query=141+Parkfield+Road+Birmingham+B8+3BB";

const TABS = [
  { href: "/", label: "Home", ml: "ഹോം", icon: "M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z" },
  { href: "/events", label: "Events", ml: "പരിപാടികൾ", icon: "M5 5h14a1.500 1.500 0 0 1 1.500 1.500v12A1.500 1.500 0 0 1 19 20H5a1.500 1.500 0 0 1-1.500-1.500v-12A1.500 1.500 0 0 1 5 5zM3.500 10h17M8 3v4M16 3v4" },
  { href: MAPS, label: "Directions", ml: "വഴി", icon: "M12 21s-6.500-5.700-6.500-11a6.500 6.500 0 0 1 13 0c0 5.300-6.500 11-6.500 11zM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z" },
  { href: "/contact", label: "Contact", ml: "ബന്ധപ്പെടുക", icon: "M6.500 3.500h3l1.500 4.500-2 1.500a12 12 0 0 0 5.500 5.500l1.500-2 4.500 1.500v3a2 2 0 0 1-2 2A15.500 15.500 0 0 1 4.500 5.500a2 2 0 0 1 2-2z" },
];

/** The more you pull past the edge, the harder it gets. */
export const rubber = (distance: number, limit: number) => (limit * distance) / (limit + Math.abs(distance));

/** A picture telling the glass which way to bend light: only the rounded rim moves it. */
export function bendMap(width: number, height: number, rim: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  const image = context.createImageData(width, height);
  const radius = height / 2;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Distance in from the edge of a pill shape, and the direction pointing outwards.
      const dx = x + 0.5 - Math.min(Math.max(x + 0.5, radius), width - radius);
      const dy = y + 0.5 - radius;
      const away = Math.hypot(dx, dy) || 1;
      const strength = Math.max(0, 1 - Math.max(0, radius - away) / rim) ** 2;
      const i = (y * width + x) * 4;
      image.data[i] = 128 - (dx / away) * strength * 127;
      image.data[i + 1] = 128 - (dy / away) * strength * 127;
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

export type Glass = { width: number; height: number; map: string };

export function Filter({ id, glass, scale }: { id: string; glass: Glass; scale: number }) {
  return (
    <filter id={id} x="0" y="0" width={glass.width} height={glass.height} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
      <feImage href={glass.map} x="0" y="0" width={glass.width} height={glass.height} result="map" />
      <feDisplacementMap in="SourceGraphic" in2="map" scale={scale} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  );
}

/** Bottom dock in the style of Apple's Liquid Glass. Press and slide to drag the bubble. */
export function GlassBar() {
  const pathname = usePathname();
  const { language } = useLanguage();
  const bar = useRef<HTMLElement>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const drag = useRef<{ x: number; y: number; last: number; moved: boolean; at: number } | null>(null);
  const ignoreClick = useRef(false);
  const current = TABS.findIndex((tab) => tab.href === pathname);
  const [chosen, setChosen] = useState({ path: pathname, index: current });
  const [mini, setMini] = useState(false);
  // So the opening animation doesn't play when the page first loads.
  const [folded, setFolded] = useState(false);
  if (mini && !folded) setFolded(true);
  if (chosen.path !== pathname) {
    setChosen({ path: pathname, index: current });
    setMini(false);
  }
  const [glass, setGlass] = useState<{ bar: Glass; lens: Glass } | null>(null);
  const hidden = EXCLUDED.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  // Real light bending needs an SVG filter behind the glass, which only Chrome-type browsers draw.
  // iPhones get the blur and shine without the bend.
  useEffect(() => {
    const element = bar.current;
    if (hidden || !element || !/Chrome\//.test(navigator.userAgent)) return;
    let timer = 0;
    const draw = () => {
      const width = element.offsetWidth;
      const height = element.offsetHeight;
      if (!width) return;
      // On computers the dock stands upright, so the bubble is divided the other way.
      const upright = height > width;
      const lensWidth = upright ? width - 10 : Math.round((width - 10) / TABS.length);
      const lensHeight = upright ? Math.round((height - 10) / TABS.length) : height - 10;
      setGlass({
        bar: { width, height, map: bendMap(width, height, 22) },
        lens: { width: lensWidth, height: lensHeight, map: bendMap(lensWidth, lensHeight, 16) },
      });
    };
    // Wait for the bar to finish changing shape before redrawing its bend.
    const watcher = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(draw, 120);
    });
    watcher.observe(element);
    return () => {
      window.clearTimeout(timer);
      watcher.disconnect();
    };
  }, [hidden]);

  // Scrolling down folds the dock into a circle; scrolling up opens it again.
  useEffect(() => {
    if (hidden) return;
    let before = window.scrollY;
    const onScroll = () => {
      // Safari bounces past the ends of the page; don't count that as scrolling.
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const now = Math.min(Math.max(window.scrollY, 0), max);
      if (Math.abs(now - before) < 8) return;
      setMini(now > before && now > 80);
      before = now;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [hidden]);

  if (hidden) return null;

  const set = (name: string, value: string) => bar.current?.style.setProperty(name, value);

  const onPointerDown = (e: PointerEvent) => {
    if (!e.isPrimary || e.button !== 0) return;
    // Show that it's being held, until the finger or mouse lets go anywhere.
    const element = e.currentTarget;
    element.classList.add("is-held");
    const letGo = () => {
      element.classList.remove("is-held");
      window.removeEventListener("pointerup", letGo);
      window.removeEventListener("pointercancel", letGo);
    };
    window.addEventListener("pointerup", letGo);
    window.addEventListener("pointercancel", letGo);
    const upright = element.clientHeight > element.clientWidth;
    drag.current = { x: e.clientX, y: e.clientY, last: upright ? e.clientY : e.clientX, moved: false, at: 0 };
    if (mini) e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent) => {
    const state = drag.current;
    const element = bar.current;
    if (!state || !element) return;
    if (!state.moved) {
      if (Math.hypot(e.clientX - state.x, e.clientY - state.y) < 8) return;
      state.moved = true;
      element.setPointerCapture(e.pointerId);
      element.classList.add("is-dragging");
    }
    if (mini) {
      // The circle follows the finger, stretching like a drop, but can't get far.
      const dx = e.clientX - state.x;
      const dy = e.clientY - state.y;
      const distance = Math.hypot(dx, dy) || 1;
      const reach = rubber(distance, 70);
      const stretch = (reach / 70) * 0.18;
      const angle = Math.atan2(dy, dx);
      element.style.transform = `translate(${(dx / distance) * reach}px, ${(dy / distance) * reach}px) rotate(${angle}rad) scale(${1 + stretch}, ${1 - stretch / 2}) rotate(${-angle}rad)`;
      return;
    }
    const box = element.getBoundingClientRect();
    const upright = element.clientHeight > element.clientWidth;
    const item = ((upright ? element.clientHeight : element.clientWidth) - 10) / TABS.length;
    const at = upright ? e.clientY : e.clientX;
    const wanted = at - (upright ? box.top : box.left) - 5 - item / 2;
    const kept = Math.min(Math.max(wanted, 0), item * (TABS.length - 1));
    const past = rubber(wanted - kept, 5); // the bubble gives a little; the dock never moves
    const speed = Math.min(Math.abs(at - state.last) / 40, 0.3);
    state.last = at;
    state.at = Math.round(kept / item);
    // The label under the bubble is magnified.
    links.current.forEach((link, i) => link?.toggleAttribute("data-under", i === state.at));
    const long = `${(upright ? 1.14 : 1.16) + speed}`;
    const short = `${1.3 - speed * 0.5}`;
    set(upright ? "--y" : "--x", `${kept + past}px`);
    set("--sx", upright ? short : long);
    set("--sy", upright ? long : short);
  };

  const release = (go: boolean) => {
    const state = drag.current;
    drag.current = null;
    if (!state?.moved) return;
    bar.current?.classList.remove("is-dragging");
    links.current.forEach((link) => link?.removeAttribute("data-under"));
    ["--x", "--y", "--sx", "--sy", "transform"].forEach((name) => bar.current?.style.removeProperty(name));
    // Swallow the click the browser may add after a drag.
    const swallow = () => {
      ignoreClick.current = true;
      window.setTimeout(() => (ignoreClick.current = false), 50);
    };
    // Letting go of the circle just springs it back.
    if (mini) return swallow();
    if (!go) return;
    setChosen({ path: pathname, index: TABS[state.at].href === MAPS ? current : state.at });
    links.current[state.at]?.click();
    swallow();
  };

  const onClickCapture = (e: MouseEvent) => {
    // Tapping the circle only opens the dock.
    if (!ignoreClick.current && !mini) return;
    if (!ignoreClick.current) setMini(false);
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <>
      {glass && (
        <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
          <Filter id="x-glass-bar" glass={glass.bar} scale={26} />
          <Filter id="x-glass-lens" glass={glass.lens} scale={14} />
        </svg>
      )}
      <nav
        ref={bar}
        aria-label="Quick links"
        className={`x-bar ${glass ? "x-refract" : ""} ${mini ? "is-mini" : folded ? "is-open" : ""}`}
        style={{ "--at": Math.max(chosen.index, 0) } as React.CSSProperties}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => release(true)}
        onPointerCancel={() => release(false)}
        onClickCapture={onClickCapture}
        onFocus={(e) => {
          // Keyboard users get the whole dock.
          if (e.target.matches(":focus-visible")) setMini(false);
        }}
      >
        <span aria-hidden="true" className={`x-lens ${chosen.index < 0 ? "is-off" : ""}`} />
        {TABS.map((tab, index) => {
          const content = (
            <>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d={tab.icon} />
              </svg>
              <span>{language === "ml" ? tab.ml : tab.label}</span>
            </>
          );
          const props = {
            ref: (node: HTMLAnchorElement | null) => {
              links.current[index] = node;
            },
            draggable: false,
            className: index === Math.max(current, 0) ? "is-shown" : undefined,
            "aria-current": index === current ? ("page" as const) : undefined,
          };
          return tab.href === MAPS ? (
            <a key={tab.label} href={tab.href} target="_blank" rel="noopener noreferrer" {...props}>
              {content}
            </a>
          ) : (
            <Link key={tab.label} href={tab.href} onClick={() => setChosen({ path: pathname, index })} {...props}>
              {content}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
