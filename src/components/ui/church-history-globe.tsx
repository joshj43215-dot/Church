// @ts-nocheck
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  christianityHistory,
  traditionColors,
  traditionLabels,
  type HistoryNode,
} from "@/content/christianity-history";

const MAIN_PATH = ["jerusalem", "antioch", "alexandria", "rome", "kerala", "birmingham"];
const EXTRA_PATH = ["armenia", "constantinople", "mesopotamia", "brest"];

function latLonToVec3(lat: number, lon: number, radius: number) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

function colorFor(tradition: HistoryNode["tradition"]) {
  return new THREE.Color(traditionColors[tradition]);
}

export function ChurchHistoryGlobe() {
  const mountRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const globeCardRef = useRef<HTMLDivElement>(null);
  const globeWrapRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<{ focus: (id: string, zoom?: boolean) => void } | null>(null);
  const activeRef = useRef<string>("jerusalem");
  const scrollProgressRef = useRef(0);
  const lastScrollNodeRef = useRef<string>("");

  const [showExtra, setShowExtra] = useState(false);
  const [activeId, setActiveId] = useState("jerusalem");
  const [showDetails, setShowDetails] = useState(false);
  const hoveredIdRef = useRef<string | null>(null);

  const nodeMap = useMemo(() => {
    const m = new Map<string, HistoryNode>();
    christianityHistory.forEach((n) => m.set(n.id, n));
    return m;
  }, []);

  const nodes = useMemo(() => {
    const ids = showExtra
      ? ["jerusalem", "antioch", "alexandria", "rome", "kerala", ...EXTRA_PATH, "birmingham"]
      : MAIN_PATH;
    return ids.map((id) => nodeMap.get(id)!).filter(Boolean);
  }, [showExtra, nodeMap]);

  const active = nodeMap.get(activeId) ?? christianityHistory[0];
  const activeIndex = Math.max(0, nodes.findIndex((n) => n.id === activeId));

  useEffect(() => { activeRef.current = activeId; setShowDetails(false); }, [activeId]);

  useEffect(() => {
    if (!nodes.some((n) => n.id === activeId)) {
      const next = nodes[0]?.id ?? "jerusalem";
      setActiveId(next);
      apiRef.current?.focus(next, true);
    }
  }, [nodes, activeId]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 3.1);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfff6e8, 0.95));
    const dir = new THREE.DirectionalLight(0xf2d9a6, 1.1);
    dir.position.set(5, 3, 5);
    scene.add(dir);
    const fill = new THREE.DirectionalLight(0x8fb0c9, 0.35);
    fill.position.set(-4, -2, -3);
    scene.add(fill);

    // subtle stars
    const starGeo = new THREE.BufferGeometry();
    const starCount = 450;
    const pos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 18 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i*3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i*3+2] = r * Math.cos(phi);
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe8dcc4, size: 0.024, transparent: true, opacity: 0.65 })));

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const texture = new THREE.TextureLoader().load("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg");
    texture.colorSpace = THREE.SRGBColorSpace;
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(1, 64, 64),
      new THREE.MeshPhongMaterial({
        map: texture,
        color: new THREE.Color(0xd6ccb8),
        emissive: new THREE.Color(0x2a2620),
        emissiveIntensity: 0.18,
        shininess: 3,
        specular: new THREE.Color(0x2f2d28),
      })
    );
    globeGroup.add(globe);

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.02, 64, 64),
      new THREE.MeshBasicMaterial({ color: 0xd8c7a0, transparent: true, opacity: 0.06, side: THREE.BackSide })
    );
    globeGroup.add(atmosphere);

    const markerGeo = new THREE.SphereGeometry(0.017, 16, 16);
    const markers: { id: string; mesh: THREE.Mesh; halo: THREE.Mesh; base: THREE.Color }[] = [];

    christianityHistory.forEach((n) => {
      const p = latLonToVec3(n.lat, n.lng, 1.01);
      const base = colorFor(n.tradition);
      const mesh = new THREE.Mesh(markerGeo, new THREE.MeshBasicMaterial({ color: base.clone() }));
      mesh.position.copy(p);
      mesh.userData.id = n.id;
      globeGroup.add(mesh);

      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.03, 0.045, 32),
        new THREE.MeshBasicMaterial({ color: base.clone(), transparent: true, opacity: 0.45, side: THREE.DoubleSide })
      );
      halo.position.copy(p.clone().multiplyScalar(1.01));
      halo.lookAt(p.clone().multiplyScalar(2));
      globeGroup.add(halo);

      markers.push({ id: n.id, mesh, halo, base });
    });

    // Animated arcs
    type Arc = { line: THREE.Line; mat: THREE.LineBasicMaterial; from: string; to: string };
    const arcs: Arc[] = [];
    function addArc(a: HistoryNode, b: HistoryNode) {
      const start = latLonToVec3(a.lat, a.lng, 1.01);
      const end = latLonToVec3(b.lat, b.lng, 1.01);
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(1.22 + start.distanceTo(end) * 0.18);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const pts = curve.getPoints(70);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      // draw range for animated growth
      geo.setDrawRange(0, 0);
      const mat = new THREE.LineBasicMaterial({ color: colorFor(b.tradition), transparent: true, opacity: 0.42 });
      const line = new THREE.Line(geo, mat);
      line.userData.total = pts.length;
      line.userData.progress = Math.random() * 0.2; // slight stagger
      globeGroup.add(line);
      arcs.push({ line, mat, from: a.id, to: b.id });
    }
    christianityHistory.forEach((n) => {
      n.connections.forEach((cid) => {
        const b = christianityHistory.find((x) => x.id === cid);
        if (b) addArc(n, b);
      });
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let targetQuat = new THREE.Quaternion();
    let targetCamZ = 2.8;
    let currentCamZ = 3.1;
    let autoFocus = true;

    function focus(id: string, zoom = true) {
      const n = christianityHistory.find((x) => x.id === id);
      if (!n) return;
      const p = latLonToVec3(n.lat, n.lng, 1).normalize();
      const from = p.clone();
      const to = new THREE.Vector3(0, 0, 1);
      const q = new THREE.Quaternion().setFromUnitVectors(from, to);
      targetQuat.copy(q);
      targetCamZ = zoom ? 2.1 : 2.8;
      autoFocus = true;
      setActiveId(id);
    }
    apiRef.current = { focus };

    function setPointerFromEvent(e: PointerEvent | MouseEvent) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    }

    function onClick(e: MouseEvent) {
      setPointerFromEvent(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(markers.map((m) => m.mesh));
      if (hits[0]) {
        const id = hits[0].object.userData.id as string;
        focus(id, true);
      }
    }

    function onPointerMove(e: PointerEvent) {
      setPointerFromEvent(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(markers.map((m) => m.mesh));
      const id = hits[0]?.object?.userData?.id as string | undefined;
      hoveredIdRef.current = id ?? null;
      renderer.domElement.style.cursor = id ? "pointer" : (dragging ? "grabbing" : "grab");
    }

    renderer.domElement.addEventListener("click", onClick);
    renderer.domElement.addEventListener("pointermove", onPointerMove);

    // drag to rotate with inertia
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velocityX = 0;
    let velocityY = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return; // allow touch scroll
      dragging = true; autoFocus = false; lastX = e.clientX; lastY = e.clientY; velocityX = 0; velocityY = 0;
      renderer.domElement.style.cursor = "grabbing";
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    };
    const onUp = () => { dragging = false; renderer.domElement.style.cursor = "grab"; };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      velocityY = dx * 0.005;
      velocityX = dy * 0.003;
      globeGroup.rotation.y += velocityY;
      globeGroup.rotation.x += velocityX;
      globeGroup.rotation.x = Math.max(-1.2, Math.min(1.2, globeGroup.rotation.x));
    };
    renderer.domElement.style.cursor = "grab";
    renderer.domElement.style.touchAction = "pan-y";
    renderer.domElement.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointermove", onMove);

    function onResize() {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    }
    window.addEventListener("resize", onResize);

    function onScrollProgress() {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = Math.max(rect.height - vh, 1);
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      const p = Math.min(Math.max(scrolled / total, 0), 1);
      scrollProgressRef.current = p;

      const list = nodes.length ? nodes : christianityHistory;
      const segments = Math.max(list.length - 1, 1);
      const segFloat = p * segments;
      const segIndex = Math.min(segments - 1, Math.floor(segFloat));
      const local = Math.min(Math.max(segFloat - segIndex, 0), 1);
      const idx = Math.min(list.length - 1, Math.round(segFloat));
      const id = list[idx]?.id;
      if (id && id !== lastScrollNodeRef.current) {
        lastScrollNodeRef.current = id;
        focus(id, true);
      }

      // Smooth scroll-driven movement: globe travels down the page and zigzags left/right
      const wrap = globeWrapRef.current;
      if (wrap) {
        const isMobile = window.innerWidth < 1024;
        const eased = local < 0.5 ? 2 * local * local : 1 - Math.pow(-2 * local + 2, 2) / 2;
        const dir = segIndex % 2 === 0 ? -1 : 1; // even: left, odd: right
        const nextDir = (segIndex + 1) % 2 === 0 ? -1 : 1;
        const blendDir = dir + (nextDir - dir) * eased;
        const xVw = blendDir * (isMobile ? 18 : 28);
        const trackH = track ? track.offsetHeight : window.innerHeight * 6;
        const yPx = p * Math.max(trackH - window.innerHeight * 0.9, 0);
        const scale = 1 - Math.sin(local * Math.PI) * 0.03;
        wrap.style.transition = "transform 90ms linear";
        wrap.style.transform = `translate(-50%, 0) translate3d(${xVw}vw, ${yPx}px, 0) scale(${scale.toFixed(3)})`;
      }
    }
    window.addEventListener("scroll", onScrollProgress, { passive: true });
    window.addEventListener("resize", onScrollProgress);

    // initial
    onScrollProgress();
    focus("jerusalem", true);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      const t = clock.getElapsedTime();

      // animate arcs (draw in/out gently)
      arcs.forEach((a, i) => {
        const geo = a.line.geometry as THREE.BufferGeometry;
        const total = (a.line.userData.total as number) || 1;
        // progress loops subtly so arcs feel alive
        const p = (t * 0.08 + i * 0.07) % 1;
        const count = Math.max(12, Math.floor(p * total));
        geo.setDrawRange(0, count);
        a.mat.opacity = 0.18 + 0.35 * (1 - Math.abs(p - 0.5) * 1.4);
      });

      if (!dragging) {
        globeGroup.rotation.y += velocityY;
        globeGroup.rotation.x += velocityX;
        globeGroup.rotation.x = Math.max(-1.2, Math.min(1.2, globeGroup.rotation.x));
        velocityX *= 0.95;
        velocityY *= 0.95;
        if (Math.abs(velocityX) < 0.0001) velocityX = 0;
        if (Math.abs(velocityY) < 0.0001) velocityY = 0;
      }
      if (!dragging && autoFocus && Math.abs(velocityY) < 0.001 && Math.abs(velocityX) < 0.001) {
        globeGroup.quaternion.slerp(targetQuat, 0.085);
      }
      currentCamZ += (targetCamZ - currentCamZ) * 0.08;
      camera.position.z = currentCamZ;

      markers.forEach((m) => {
        const isActive = m.id === activeRef.current;
        const isHovered = m.id === hoveredIdRef.current;
        const s = isActive ? 1.7 + Math.sin(t * 2.2) * 0.08 : isHovered ? 1.35 : 1;
        m.mesh.scale.setScalar(s);
        (m.mesh.material as THREE.MeshBasicMaterial).color.copy(m.base).lerp(new THREE.Color("#fff2cf"), isActive ? 0.45 : isHovered ? 0.2 : 0);
        m.halo.scale.setScalar(isActive ? 1.45 + Math.sin(t * 1.8) * 0.06 : isHovered ? 1.2 : 1);
        (m.halo.material as THREE.MeshBasicMaterial).opacity = isActive ? 0.8 : isHovered ? 0.6 : 0.35;
      });

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScrollProgress);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("click", onClick);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      } else {
        renderer.domElement.remove();
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes]);

  const visibleNodes = nodes;

  return (
    <section className="bg-paper text-[#1f2a2a]">
      <div ref={trackRef} className="relative" style={{ height: `${Math.max(3, visibleNodes.length) * 160}svh` }}>
        <div className="relative h-full">
          <div
            ref={globeCardRef}
            style={{ transformStyle: "preserve-3d", willChange: "transform" }}
            className="relative min-h-[100svh] overflow-visible"
          >
            <div className="absolute left-3 top-3 z-10 rounded-full border border-line/70 bg-paper/80 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-muted sm:left-8 sm:top-8 sm:text-[10px] backdrop-blur-sm">
              Tap a place · Scroll for timeline
            </div>

            {/* Globe + info layout: globe moves left/right, info on opposite side */}
            <div className="relative flex min-h-[100svh] w-full items-center">
              <div
                ref={globeWrapRef}
                className="absolute left-1/2 top-0 z-0 w-[min(92vw,980px)] -translate-x-1/2 lg:w-[min(70vw,1100px)]"
                style={{ willChange: "transform" }}
              >
                <div ref={mountRef} className="h-[56svh] w-full sm:h-[70svh] lg:h-[92svh]" />
              </div>

              {/* Desktop info card */}
              <div className={`sticky top-24 z-10 hidden max-w-xl lg:block xl:max-w-2xl ${activeIndex % 2 === 0 ? "ml-auto mr-10 xl:mr-16" : "mr-auto ml-10 xl:ml-16"}`}>
                <div className="rounded-[24px] border border-white/40 bg-paper/55 p-6 shadow-[0_12px_40px_rgba(31,42,42,0.06)] backdrop-blur-md">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7a6438]">Church history</p>
                    <span
                      className="rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2a332f]"
                      style={{ backgroundColor: `${traditionColors[active.tradition]}33`, border: `1px solid ${traditionColors[active.tradition]}66` }}
                    >
                      {traditionLabels[active.tradition]}
                    </span>
                  </div>
                  <p className="mt-4 text-sm tracking-[0.02em] text-[#6b726d]">{active.era}</p>
                  <h2 className="mt-2 font-serif text-5xl leading-[0.95] text-[#1f2a2a]">{active.title}</h2>
                  <p className="mt-4 max-w-xl text-[0.98rem] leading-8 text-[#4f5855]">{active.summary}</p>
                  <div className="mt-5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7a6438]">Related churches / traditions</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {active.churches.map((church) => (
                        <span key={church} className="rounded-full border border-[#d8d0bf] bg-white/60 px-3 py-1.5 text-[0.74rem] text-[#4f5855]">
                          {church}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile/tablet info panel */}
            <div className="border-t border-line/40 bg-paper/90 px-4 py-3 sm:px-6 lg:hidden backdrop-blur-sm">
              <div className={`max-w-3xl ${activeIndex % 2 === 0 ? "mr-auto text-left" : "ml-auto text-right"}`}>
                <div className={`flex items-center justify-between gap-3 ${activeIndex % 2 === 0 ? "" : "flex-row-reverse"}`}>
                  <div className={`flex flex-wrap items-center gap-2 ${activeIndex % 2 === 0 ? "" : "justify-end"}`}>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7a6438]">Church history</p>
                    <span
                      className="rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#2a332f]"
                      style={{ backgroundColor: `${traditionColors[active.tradition]}33`, border: `1px solid ${traditionColors[active.tradition]}66` }}
                    >
                      {traditionLabels[active.tradition]}
                    </span>
                  </div>
                  <p className="shrink-0 text-[0.72rem] text-[#6b726d]">{activeIndex + 1}/{visibleNodes.length}</p>
                </div>
                <p className="mt-2 text-[0.76rem] tracking-[0.02em] text-[#6b726d]">{active.era}</p>
                <h2 className="mt-1 font-serif text-[1.75rem] leading-[0.95] text-[#1f2a2a] sm:text-4xl">{active.title}</h2>
                <p className={`mt-2 text-[0.88rem] leading-7 text-[#4f5855] ${showDetails ? "" : "line-clamp-2 sm:line-clamp-none"}`}>{active.summary}</p>
                <button
                  type="button"
                  onClick={() => setShowDetails((v) => !v)}
                  className="mt-2 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-[#7a6438] underline underline-offset-4"
                >
                  {showDetails ? "Show less" : "Read more"}
                </button>
                {showDetails && (
                  <div className={`mt-3 flex flex-wrap gap-1.5 ${activeIndex % 2 === 0 ? "" : "justify-end"}`}>
                    {active.churches.map((church) => (
                      <span key={church} className="rounded-full border border-[#d8d0bf] bg-white/60 px-2.5 py-1 text-[0.67rem] text-[#4f5855]">
                        {church}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom timeline controls */}
            <div className="border-t border-[#ddd4c2]/60 bg-[#f6f2ea] px-3 pb-4 pt-3 sm:px-6 sm:pb-5 lg:absolute lg:inset-x-0 lg:bottom-0 lg:border-t-0 lg:bg-gradient-to-t lg:from-[#f6f2ea] lg:via-[#f6f2ea]/90 lg:to-transparent lg:px-10 lg:pt-16">
              <div className="mx-auto max-w-[1440px]">
                {activeId === "kerala" && (
                  <div className="mb-3 rounded-[16px] border border-[#ddd4c2] bg-[#fbf8f2]/90 p-3">
                    <p className="mb-2 text-[0.8rem] text-[#5f6864]">Choose the next step:</p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <button
                        onClick={() => { lastScrollNodeRef.current = ""; setShowExtra(false); apiRef.current?.focus("birmingham", true); }}
                        className="rounded-full border border-[#b89a5b] bg-[#efe3c8] px-4 py-3 text-[0.78rem] font-medium text-[#2a332f]"
                      >
                        Our church in the UK
                      </button>
                      <button
                        onClick={() => { lastScrollNodeRef.current = ""; setShowExtra(true); apiRef.current?.focus("armenia", true); }}
                        className="rounded-full border border-[#d8d0bf] bg-white/60 px-4 py-3 text-[0.78rem] text-[#5f6864] hover:border-[#b89a5b]"
                      >
                        Explore other roots
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-3 sm:mt-1 lg:flex-row lg:items-end lg:justify-between">
                  <div className="hidden gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex [&::-webkit-scrollbar]:hidden">
                    {visibleNodes.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => apiRef.current?.focus(n.id, true)}
                        className={`shrink-0 rounded-full border px-3 py-2 text-[0.74rem] transition-colors sm:text-[0.8rem] ${
                          activeId === n.id
                            ? "border-[#b89a5b] bg-[#efe3c8] text-[#2a332f]"
                            : "border-[#d8d0bf] bg-[#fbf8f2]/75 text-[#5f6864] hover:border-[#b89a5b] hover:text-[#2a332f]"
                        }`}
                      >
                        <span className="mr-2 inline-block h-2 w-2 rounded-full align-middle" style={{ backgroundColor: traditionColors[n.tradition] }} />
                        {n.title}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const i = Math.max(0, activeIndex - 1);
                        apiRef.current?.focus(visibleNodes[i].id, true);
                      }}
                      className="min-h-[44px] flex-1 rounded-full border border-[#d8d0bf] bg-[#fbf8f2]/90 px-4 py-2 text-sm text-[#3f4a46] hover:border-[#b89a5b] sm:flex-none"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => {
                        const i = Math.min(visibleNodes.length - 1, activeIndex + 1);
                        const next = visibleNodes[i]?.id;
                        if (next) apiRef.current?.focus(next, true);
                      }}
                      className="min-h-[44px] flex-1 rounded-full border border-[#b89a5b] bg-[#efe3c8] px-4 py-2 text-sm font-medium text-[#2a332f] hover:bg-[#eadab6] sm:flex-none"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
