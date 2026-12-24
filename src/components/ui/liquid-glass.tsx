// @ts-nocheck
"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

type Variant = "regular" | "clear";

type LiquidGlassProps = {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  variant?: Variant;
  tint?: string; // css color
  blur?: number; // px
  refraction?: number; // scale
  bezelWidth?: number; // px
  radius?: number; // px
  saturation?: number; // %
  as?: keyof JSX.IntrinsicElements;
  onClick?: React.MouseEventHandler<HTMLElement>;
  pressedScale?: number;
  interactive?: boolean;
  // for demo controls / external
  glow?: boolean;
};

type GlassGroupContextValue = {
  register: (id: string, el: HTMLElement | null) => void;
  positions: Record<string, DOMRect | null>;
};
const GlassGroupContext = createContext<GlassGroupContextValue | null>(null);

export function GlassGroup({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const [positions, setPositions] = useState<Record<string, DOMRect | null>>({});
  const els = useRef<Record<string, HTMLElement | null>>({});
  const register = useCallback((id: string, el: HTMLElement | null) => {
    els.current[id] = el;
  }, []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const next: Record<string, DOMRect | null> = {};
      for (const [id, el] of Object.entries(els.current)) {
        next[id] = el ? el.getBoundingClientRect() : null;
      }
      setPositions((prev) => {
        const keys = Object.keys({ ...prev, ...next });
        for (const k of keys) {
          const a = prev[k];
          const b = next[k];
          if (!a && !b) continue;
          if (!a || !b) return next;
          if (Math.abs(a.left - b.left) > 1 || Math.abs(a.top - b.top) > 1 || Math.abs(a.width - b.width) > 1 || Math.abs(a.height - b.height) > 1) return next;
        }
        return prev;
      });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener("resize", on);
    window.addEventListener("scroll", on, true);
    on();
    return () => { window.removeEventListener("resize", on); window.removeEventListener("scroll", on, true); cancelAnimationFrame(raf); };
  }, []);

  const value = useMemo(() => ({ register, positions }), [register, positions]);
  return <GlassGroupContext.Provider value={value}><div className={className}>{children}</div></GlassGroupContext.Provider>;
}

function supportsBackdropSvgFilter(): boolean {
  if (typeof CSS === "undefined" || typeof CSS.supports !== "function") return false;
  // Chromium supports url() in backdrop-filter; Safari/Firefox do not.
  return CSS.supports("backdrop-filter", "url(#x)") || CSS.supports("-webkit-backdrop-filter", "url(#x)");
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return reduced;
}
function usePrefersReducedTransparency() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-transparency: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return reduced;
}

function clamp(n: number, a: number, b: number) { return Math.max(a, Math.min(b, n)); }

function makeDisplacementMap(width: number, height: number, radius: number, bezel: number) {
  const w = Math.max(32, Math.round(width));
  const h = Math.max(32, Math.round(height));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(w, h);
  const data = img.data;
  const r = Math.min(radius, w / 2, h / 2);
  const bw = Math.max(8, Math.min(bezel, r));

  // Signed distance to rounded rect (negative inside)
  function sdRoundRect(px: number, py: number) {
    const cx = w / 2;
    const cy = h / 2;
    const hx = w / 2 - r;
    const hy = h / 2 - r;
    const dx = Math.abs(px - cx) - hx;
    const dy = Math.abs(py - cy) - hy;
    const ax = Math.max(dx, 0);
    const ay = Math.max(dy, 0);
    const outside = Math.sqrt(ax * ax + ay * ay);
    const inside = Math.min(Math.max(dx, dy), 0);
    return outside + inside - r;
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const d = sdRoundRect(x + 0.5, y + 0.5); // 0 at edge, negative inside
      // distance from edge inward
      const inward = -d;
      let disp = 0;
      if (inward >= 0 && inward < bw) {
        // stronger near outer edge, fades to 0 toward centre
        const t = 1 - inward / bw; // 1 at edge, 0 at inner bezel boundary
        // smooth curve
        disp = t * t * (3 - 2 * t);
      }
      // direction: push toward centre (refraction lens feel)
      const cx = w / 2;
      const cy = h / 2;
      let vx = cx - (x + 0.5);
      let vy = cy - (y + 0.5);
      const len = Math.sqrt(vx * vx + vy * vy) || 1;
      vx /= len; vy /= len;

      // edge also gets slight normal bend based on gradient approximation
      const eps = 1;
      const gx = sdRoundRect(x + 0.5 + eps, y + 0.5) - sdRoundRect(x + 0.5 - eps, y + 0.5);
      const gy = sdRoundRect(x + 0.5, y + 0.5 + eps) - sdRoundRect(x + 0.5, y + 0.5 - eps);
      const gl = Math.sqrt(gx * gx + gy * gy) || 1;
      const nx = -gx / gl;
      const ny = -gy / gl;

      // blend: mostly toward-centre, some normal
      const mx = vx * 0.55 + nx * 0.45;
      const my = vy * 0.55 + ny * 0.45;
      const ml = Math.sqrt(mx * mx + my * my) || 1;

      const sx = (mx / ml) * disp;
      const sy = (my / ml) * disp;

      const i = (y * w + x) * 4;
      // 128 neutral. Store displacement as signed offset.
      data[i] = clamp(Math.round(128 + sx * 127), 0, 255);     // R = X
      data[i + 1] = clamp(Math.round(128 + sy * 127), 0, 255); // G = Y
      data[i + 2] = 128;
      data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

export function LiquidGlass({
  children,
  className = "",
  style,
  variant = "regular",
  tint,
  blur,
  refraction,
  bezelWidth,
  radius = 22,
  saturation,
  as: Tag = "div",
  onClick,
  pressedScale = 0.985,
  interactive = false,
  glow = true,
}: LiquidGlassProps) {
  const uid = useId().replace(/:/g, "");
  const ref = useRef<HTMLElement | null>(null);
  const group = useContext(GlassGroupContext);
  const reducedMotion = usePrefersReducedMotion();
  const reducedTransparency = usePrefersReducedTransparency();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [mapUrl, setMapUrl] = useState("");
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.35, inside: false, down: false });
  const [supported, setSupported] = useState(false);

  const isClear = variant === "clear";
  const blurPx = blur ?? (isClear ? 8 : 14);
  const sat = saturation ?? (isClear ? 135 : 160);
  const refr = refraction ?? (isClear ? 18 : 28);
  const bezel = bezelWidth ?? Math.max(18, Math.min(42, Math.round(Math.min(size.w, size.h) * 0.18) || 28));
  const tintColor = tint ?? (isClear ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.18)");

  useEffect(() => { setSupported(supportsBackdropSvgFilter()); }, []);
  useEffect(() => { group?.register(uid, ref.current); return () => group?.register(uid, null); }, [group, uid]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) {
        const cr = e.contentRect;
        setSize((prev) => (Math.abs(prev.w - cr.width) < 1 && Math.abs(prev.h - cr.height) < 1 ? prev : { w: cr.width, h: cr.height }));
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!size.w || !size.h) return;
    // generate once per size/radius/bezel change (not per frame)
    const url = makeDisplacementMap(size.w, size.h, radius, bezel);
    setMapUrl(url);
  }, [size.w, size.h, radius, bezel]);

  const onPointerMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = clamp((e.clientX - r.left) / r.width, 0, 1);
    const y = clamp((e.clientY - r.top) / r.height, 0, 1);
    setPointer((p) => ({ ...p, x, y, inside: true }));
  };
  const onPointerLeave = () => setPointer((p) => ({ ...p, inside: false, down: false }));
  const onPointerDown = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = clamp((e.clientX - r.left) / r.width, 0, 1);
    const y = clamp((e.clientY - r.top) / r.height, 0, 1);
    setPointer({ x, y, inside: true, down: true });
  };
  const onPointerUp = () => setPointer((p) => ({ ...p, down: false }));

  // Merge hint: when another glass element is very close, soften edge (simple)
  const mergeGlow = useMemo(() => {
    if (!group || !ref.current) return 0;
    const me = ref.current.getBoundingClientRect();
    let best = 9999;
    for (const [id, r] of Object.entries(group.positions)) {
      if (id === uid || !r) continue;
      const dx = Math.max(0, Math.max(me.left - r.right, r.left - me.right));
      const dy = Math.max(0, Math.max(me.top - r.bottom, r.top - me.bottom));
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < best) best = dist;
    }
    if (best > 80) return 0;
    return 1 - best / 80;
  }, [group, uid, size.w, size.h, pointer.inside]); // eslint-disable-line

  const filterId = `lg-filter-${uid}`;
  const filterIdR = `lg-filter-${uid}-r`;
  const filterIdB = `lg-filter-${uid}-b`;

  const useSvg = supported && !reducedTransparency && mapUrl;
  const fallbackBlur = reducedTransparency ? Math.max(0, blurPx * 0.5) : blurPx;
  const backdrop = useSvg
    ? `url(#${filterId}) blur(${Math.max(0, blurPx * 0.35)}px) saturate(${sat}%)`
    : `blur(${fallbackBlur}px) saturate(${sat}%)`;

  const rimAngle = Math.round(pointer.x * 140 + 110);
  const highlightX = pointer.x * 100;
  const highlightY = pointer.y * 100;
  const press = pointer.down && !reducedMotion;

  const surfaceTint = reducedTransparency
    ? (isClear ? "rgba(255,255,255,0.82)" : "rgba(255,255,255,0.92)")
    : tintColor;

  return (
    <Tag
      ref={ref as any}
      onClick={onClick}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      className={className}
      style={{
        position: "relative",
        borderRadius: radius,
        isolation: "isolate",
        overflow: "hidden",
        boxShadow: `0 10px 30px rgba(20,24,28,${isClear ? 0.10 : 0.14}), 0 1px 2px rgba(20,24,28,0.06)`,
        transform: press ? `scale(${pressedScale})` : "scale(1)",
        transition: reducedMotion ? "none" : "transform 220ms cubic-bezier(0.2, 1.2, 0.2, 1), box-shadow 220ms ease",
        // @ts-ignore
        WebkitBackdropFilter: backdrop,
        backdropFilter: backdrop,
        background: surfaceTint,
        ...style,
      }}
    >
      {/* SVG filter def (Chromium backdrop-filter url reference) */}
      {useSvg && (
        <svg width="0" height="0" style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none" }} aria-hidden="true" focusable="false">
          <defs>
            <filter id={filterId} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feImage href={mapUrl} x="0" y="0" width="100%" height="100%" result="map" preserveAspectRatio="none" />
              <feDisplacementMap in="SourceGraphic" in2="map" scale={refr} xChannelSelector="R" yChannelSelector="G" result="disp" />
            </filter>
            {/* chromatic aberration variants for edge overlay */}
            <filter id={filterIdR} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feImage href={mapUrl} x="0" y="0" width="100%" height="100%" result="map" preserveAspectRatio="none" />
              <feDisplacementMap in="SourceGraphic" in2="map" scale={refr * 1.06} xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <filter id={filterIdB} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feImage href={mapUrl} x="0" y="0" width="100%" height="100%" result="map" preserveAspectRatio="none" />
              <feDisplacementMap in="SourceGraphic" in2="map" scale={refr * 0.94} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
        </svg>
      )}

      {/* Chromatic edge tint (subtle) */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          padding: 1,
          background: `linear-gradient(${rimAngle}deg, rgba(255,120,120,${isClear ? 0.18 : 0.22}), rgba(255,255,255,0.0) 35%, rgba(120,200,255,${isClear ? 0.18 : 0.22}))`,
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          pointerEvents: "none",
          opacity: reducedTransparency ? 0 : 0.9,
          mixBlendMode: "screen",
        }}
      />

      {/* Specular rim / thickness */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          boxShadow: `inset 0 0 0 1px rgba(255,255,255,${isClear ? 0.45 : 0.55}), inset 0 1px 0 rgba(255,255,255,0.85), inset 0 -10px 24px rgba(0,0,0,0.06)`,
          pointerEvents: "none",
        }}
      />

      {/* Pointer-following highlight */}
      {glow && (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: -1,
            borderRadius: radius,
            background: `radial-gradient(180px 140px at ${highlightX}% ${highlightY}%, rgba(255,255,255,${pointer.inside ? (isClear ? 0.55 : 0.72) : 0.28}) 0%, rgba(255,255,255,0.18) 18%, rgba(255,255,255,0.0) 60%)`,
            mixBlendMode: "soft-light",
            pointerEvents: "none",
            transition: reducedMotion ? "none" : "background 120ms linear, opacity 180ms ease",
            opacity: reducedTransparency ? 0.35 : 1,
          }}
        />
      )}

      {/* Press glow from touch point */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          background: `radial-gradient(220px 180px at ${highlightX}% ${highlightY}%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.0) 65%)`,
          opacity: press ? 0.55 : 0,
          transform: press ? "scale(1)" : "scale(0.96)",
          transition: reducedMotion ? "none" : "opacity 180ms ease, transform 220ms ease",
          pointerEvents: "none",
          mixBlendMode: "screen",
        }}
      />

      {/* Merge glow (nearby glass) */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: -8,
          borderRadius: radius + 8,
          background: "radial-gradient(closest-side, rgba(255,255,255,0.35), rgba(255,255,255,0))",
          opacity: mergeGlow * 0.5,
          filter: "blur(10px)",
          pointerEvents: "none",
          transition: reducedMotion ? "none" : "opacity 200ms ease",
        }}
      />

      {/* Content */}
      <span style={{ position: "relative", zIndex: 1, display: "block" }}>
        {children}
      </span>
    </Tag>
  );
}

export function LiquidGlassButton({
  children,
  className = "",
  variant = "regular",
  onClick,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  variant?: Variant;
  onClick?: () => void;
  style?: React.CSSProperties;
}) {
  return (
    <LiquidGlass
      as="button"
      variant={variant}
      interactive
      onClick={onClick as any}
      className={className}
      style={{ border: "none", padding: 0, cursor: "pointer", ...style }}
    >
      <span style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "12px 18px", fontWeight: 600, color: "#1f2a2a" }}>
        {children}
      </span>
    </LiquidGlass>
  );
}
