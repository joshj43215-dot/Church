"use client";

import { useEffect, useRef } from "react";

type Ripple = { x: number; y: number; id: number };

export function CursorHalo() {
  const disabled = false;
  const haloRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ripplesRef = useRef<Ripple[]>([]);
  const layerRef = useRef<HTMLDivElement | null>(null);
  const idRef = useRef(0);

  useEffect(() => {
    if (disabled) return;
    const fine = window.matchMedia("(pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches) return;

    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let raf = 0;
    let down = false;

    const render = () => {
      const halo = haloRef.current;
      const dot = dotRef.current;
      if (dot) dot.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${down ? 0.9 : 1})`;
      if (halo) halo.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${down ? 0.92 : 1})`;
      raf = window.requestAnimationFrame(render);
    };
    raf = window.requestAnimationFrame(render);

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      root.classList.add("cursor-visible");
    };
    const onLeave = () => root.classList.remove("cursor-visible");
    const onDown = () => { down = true; root.classList.add("cursor-down"); };
    const onUp = () => { down = false; root.classList.remove("cursor-down"); };

    const onClick = (e: MouseEvent) => {
      const layer = layerRef.current;
      if (!layer) return;
      const id = ++idRef.current;
      const el = document.createElement("span");
      el.className = "cursor-ripple";
      el.style.left = `${e.clientX}px`;
      el.style.top = `${e.clientY}px`;
      layer.appendChild(el);
      el.addEventListener("animationend", () => el.remove(), { once: true });
      if (reduce.matches) el.remove();
      ripplesRef.current.push({ x: e.clientX, y: e.clientY, id });
      if (ripplesRef.current.length > 8) ripplesRef.current.shift();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    window.addEventListener("click", onClick);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener("click", onClick);
      root.classList.remove("has-custom-cursor", "cursor-visible", "cursor-down");
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <div ref={layerRef} className="cursor-layer" aria-hidden="true">
      <div ref={haloRef} className="cursor-halo" />
      <div ref={dotRef} className="cursor-cross">
        <span className="cursor-cross-h" />
        <span className="cursor-cross-v" />
      </div>
    </div>
  );
}
