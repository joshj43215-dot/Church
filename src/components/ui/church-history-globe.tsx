// @ts-nocheck -- "three" ships without type declarations
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import "maplibre-gl/dist/maplibre-gl.css";
import { CREDIT, startFlight, type Flight } from "@/components/ui/history-flight";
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

const EXTENDED_PATH = ["jerusalem", "antioch", "alexandria", "rome", "kerala", ...EXTRA_PATH, "birmingham"];
const DESKTOP = 1024;
const DEG = Math.PI / 180;
const X_AXIS = new THREE.Vector3(1, 0, 0);
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const Z_AXIS = new THREE.Vector3(0, 0, 1);

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
const smooth = (v: number) => v * v * v * (v * (v * 6 - 15) + 10);
/** 0..1 position between two places -> 0..1 movement, resting at both ends. */
const travelFor = (local: number) => smooth(clamp((local - 0.1) / 0.8, 0, 1));
/** -1 = globe on the left (text on the right), 1 = globe on the right. */
const sideFor = (index: number) => (index % 2 === 0 ? -1 : 1);

/** Rotation that puts a place at the front of the globe with north upwards. */
function facing(n: HistoryNode) {
  const tilt = new THREE.Quaternion().setFromAxisAngle(X_AXIS, n.lat * DEG);
  const turn = new THREE.Quaternion().setFromAxisAngle(Y_AXIS, -(n.lng + 90) * DEG);
  return tilt.multiply(turn);
}

/** Where to look on Google Maps for each stop. Searching by name lets Google place the pin. */
const PLACES: Record<string, { name: string; query: string; zoom: number; lat: number; lng: number }> = {
  jerusalem: { name: "Church of the Holy Sepulchre", query: "Church of the Holy Sepulchre, Jerusalem", zoom: 18, lat: 31.77833, lng: 35.22972 },
  antioch: { name: "Cave Church of St Peter", query: "St. Peter's Church, Antakya, Turkey", zoom: 18, lat: 36.2094, lng: 36.1783 },
  alexandria: { name: "St Mark's Coptic Orthodox Cathedral", query: "Saint Mark's Coptic Orthodox Cathedral, Alexandria, Egypt", zoom: 18, lat: 31.19829, lng: 29.8994 },
  rome: { name: "St Peter's Basilica", query: "St. Peter's Basilica, Vatican City", zoom: 17, lat: 41.9022, lng: 12.4539 },
  kerala: { name: "Mar Thoma Shrine, Kodungallur", query: "Mar Thoma Pontifical Shrine, Azhikode, Kodungallur, Kerala", zoom: 18, lat: 10.23781, lng: 76.19306 },
  armenia: { name: "Etchmiadzin Cathedral", query: "Etchmiadzin Cathedral, Vagharshapat, Armenia", zoom: 18, lat: 40.16186, lng: 44.291 },
  constantinople: { name: "St George's Cathedral, Phanar", query: "Church of St. George, Ecumenical Patriarchate, Fener, Istanbul", zoom: 18, lat: 41.02913, lng: 28.95187 },
  mesopotamia: { name: "Chaldean Cathedral of St Joseph, Baghdad", query: "Chaldean Cathedral of St. Joseph, Baghdad", zoom: 18, lat: 33.30156, lng: 44.42819 },
  brest: { name: "St Nicholas Garrison Church, Brest", query: "St. Nicholas Garrison Church, Brest Fortress, Belarus", zoom: 18, lat: 52.08273, lng: 23.65511 },
  birmingham: { name: "Our church, Saltley", query: "Our Lady of the Rosary and St Therese of Lisieux Church, 141 Parkfield Road, Birmingham B8 3BB", zoom: 18, lat: 52.4845, lng: -1.8495 },
};

/**
 * Street View shown inside this site. With NEXT_PUBLIC_GOOGLE_MAPS_KEY set it uses Google's
 * official (free) Maps Embed API; without it, Google's older keyless embed, which is unsupported.
 */
const MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;
const streetViewSrc = (place: { lat: number; lng: number }) =>
  MAPS_KEY
    ? `https://www.google.com/maps/embed/v1/streetview?key=${MAPS_KEY}&location=${place.lat},${place.lng}`
    : `https://maps.google.com/maps?q=&layer=c&cbll=${place.lat},${place.lng}&cbp=11,0,0,0,0&output=svembed`;

function StreetView({ id, onClose }: { id: string; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const place = PLACES[id];

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label={`Street View: ${place.name}`} className="history-in fixed inset-0 z-[80] flex flex-col bg-[#132033]">
      <div className="flex items-center justify-between gap-3 px-3 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6">
        <p className="min-w-0 text-sm font-semibold text-white">
          {place.name}
          <span className="block text-xs font-normal text-white/70">If the screen stays blank, there is no Street View here.</span>
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="min-h-[44px] shrink-0 rounded-full bg-[#efe3c8] px-4 text-sm font-semibold text-[#2a332f]"
        >
          Close
        </button>
      </div>
      <iframe
        title={`Street View of ${place.name}`}
        src={streetViewSrc(place)}
        allow="accelerometer; gyroscope; fullscreen"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
        className="w-full flex-1 border-0"
      />
    </div>
  );
}

function PlaceMap({ id, onStreet }: { id: string; onStreet: () => void }) {
  const [explore, setExplore] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const place = PLACES[id];
  if (!place) return null;
  const query = encodeURIComponent(place.query);
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[24px] border-2 border-[#b89a5b] bg-[#18202c] shadow-[0_16px_50px_rgba(31,42,42,0.3)]">
      <p className="absolute inset-0 grid place-items-center text-sm text-white/70">Loading map…</p>
      <iframe
        title={`Satellite map of ${place.name}`}
        src={`https://maps.google.com/maps?q=${query}&t=k&z=${place.zoom}&output=embed`}
        onLoad={() => setLoaded(true)}
        tabIndex={explore ? 0 : -1}
        referrerPolicy="no-referrer-when-downgrade"
        className={`relative h-full w-full transition duration-1000 ${loaded ? "scale-100 opacity-100" : "scale-125 opacity-0"} ${explore ? "" : "pointer-events-none"}`}
      />
      <p className="pointer-events-none absolute left-3 top-3 max-w-[85%] rounded-full bg-[#fbf8f2] px-3 py-1.5 text-xs font-semibold text-[#1f2a2a]">
        {place.name}
      </p>
      <div className="absolute inset-x-1 top-12 flex flex-wrap justify-center gap-1 lg:inset-x-2 lg:gap-2 lg:bottom-7 lg:top-auto">
        <button
          type="button"
          aria-pressed={explore}
          onClick={() => setExplore((v) => !v)}
          className="min-h-[44px] rounded-full bg-[#fbf8f2] px-2.5 text-[11px] font-medium lg:px-4 lg:text-sm text-[#1f2a2a] shadow"
        >
          {explore ? "Done" : "Explore"}
        </button>
        <button
          type="button"
          onClick={onStreet}
          className="min-h-[44px] whitespace-nowrap rounded-full bg-[#fbf8f2] px-2.5 text-[11px] font-medium lg:px-4 lg:text-sm text-[#1f2a2a] shadow"
        >
          Street View
        </button>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${query}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full bg-[#efe3c8] px-2.5 text-[11px] font-semibold lg:px-4 lg:text-sm text-[#2a332f] shadow"
        >
          Open in Google Maps ↗
        </a>
      </div>
    </div>
  );
}

function PlaceDetails({ node, compact = false }: { node: HistoryNode; compact?: boolean }) {
  // Each line follows the one before it.
  const line = (step: number) => ({ className: "history-in", style: { animationDelay: `${step * 70}ms` } });
  return (
    <>
      <div {...line(1)}>
        <div className="flex flex-wrap items-center gap-2">
        <span
          className="rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2a332f]"
          style={{ backgroundColor: `${traditionColors[node.tradition]}33`, border: `1px solid ${traditionColors[node.tradition]}66` }}
        >
          {traditionLabels[node.tradition]}
        </span>
        <span className="text-sm text-[#6b726d]">{node.era}</span>
        </div>
      </div>
      <div {...line(2)}>
      <h2 className="mt-2 font-serif text-[1.6rem] leading-[0.95] text-[#1f2a2a] lg:text-5xl">{node.title}</h2>
      <p className="mt-2 text-sm font-semibold text-[#7a6438]">On the map: {PLACES[node.id].name}</p>
      </div>
      {!compact && (
      <>
      <div {...line(3)}>
      <p className="mt-3 text-[0.9rem] leading-7 text-[#4f5855] lg:text-[0.98rem] lg:leading-8">{node.summary}</p>
      </div>
      <div {...line(4)}>
      <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7a6438]">Related churches / traditions</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {node.churches.map((church) => (
          <span key={church} className="rounded-full border border-[#d8d0bf] bg-white/60 px-3 py-1 text-[0.72rem] text-[#4f5855]">
            {church}
          </span>
        ))}
      </div>
      </div>
      </>
      )}
    </>
  );
}

const toStops = (nodes: HistoryNode[]) =>
  nodes.map((n) => ({ id: n.id, name: PLACES[n.id].name, lat: PLACES[n.id].lat, lng: PLACES[n.id].lng }));

export function ChurchHistoryGlobe({ onStory }: { onStory?: () => void }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const flightRef = useRef<Flight | null>(null);
  const titleRef = useRef<HTMLDivElement>(null);

  const [showExtra, setShowExtra] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [street, setStreet] = useState<string | null>(null);
  const closeStreet = useCallback(() => setStreet(null), []);
  const [settled, setSettled] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  // null until known. true = reduced motion: still globe with a pop-up map. false = continuous zoom.
  const [calm, setCalm] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    const check = () => setCalm(query.matches || root.classList.contains("reduce-motion"));
    check();
    query.addEventListener("change", check);
    // The site's own accessibility button toggles a class on <html>.
    const watcher = new MutationObserver(check);
    watcher.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => {
      query.removeEventListener("change", check);
      watcher.disconnect();
    };
  }, []);

  const nodes = useMemo(
    () => (showExtra ? EXTENDED_PATH : MAIN_PATH).map((id) => christianityHistory.find((n) => n.id === id)!),
    [showExtra],
  );
  const nodesRef = useRef(nodes);
  const indexRef = useRef(activeIndex);

  const index = Math.min(activeIndex, nodes.length - 1);
  const active = nodes[index];

  // The buttons changed the place: fly there.
  const stops = useMemo(() => toStops(nodes), [nodes]);
  const stopsRef = useRef(stops);
  useEffect(() => {
    nodesRef.current = nodes;
    indexRef.current = index;
    stopsRef.current = stops;
    flightRef.current?.show(stops, index);
  }, [nodes, stops, index]);

  // On phones the card starts small again at each new place.
  const [seenId, setSeenId] = useState(active.id);
  if (seenId !== active.id) {
    setSeenId(active.id);
    setExpanded(false);
  }

  const goTo = useCallback((next: number) => {
    setActiveIndex(clamp(next, 0, nodesRef.current.length - 1));
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (calm !== false || !mount) return;
    let cancelled = false;
    startFlight({ mount, stops: stopsRef.current, index: indexRef.current, onPick: goTo })
      .then((flight) => {
        if (cancelled) return flight.destroy();
        flightRef.current = flight;
        flight.show(stopsRef.current, indexRef.current);
        setSettled(true);
      })
      .catch(() => setCalm(true)); // no WebGL: use the still globe
    return () => {
      cancelled = true;
      flightRef.current?.destroy();
      flightRef.current = null;
    };
  }, [calm, goTo]);

  useEffect(() => {
    const mount = mountRef.current;
    if (calm !== true || !mount) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);
    const canvas = renderer.domElement;
    canvas.style.touchAction = "pinch-zoom";
    canvas.style.cursor = "grab";
    canvas.style.opacity = "0";
    canvas.style.transition = "opacity 1.2s ease";
    const reveal = () => { canvas.style.opacity = "1"; };
    const revealTimer = window.setTimeout(reveal, 2500);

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

    const texture = new THREE.TextureLoader().load("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg", reveal);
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

    let width = 1;
    let height = 1;
    let target = indexRef.current; // the place chosen with the buttons
    let current = -1; // eased position that drives the animation
    let dragX = 0;
    let dragY = 0;

    function onResize() {
      width = mount!.clientWidth;
      height = mount!.clientHeight;
      camera.aspect = width / height;
      renderer.setSize(width, height);
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    function markerAt(e: MouseEvent) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects([globe, ...markers.map((m) => m.mesh)])[0];
      return hit?.object.userData.id as string | undefined;
    }

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const onClick = (e: MouseEvent) => {
      const index = nodesRef.current.findIndex((n) => n.id === markerAt(e));
      if (index >= 0) goTo(index);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    const onUp = () => { dragging = false; };
    const onMove = (e: PointerEvent) => {
      if (dragging) {
        dragX = clamp(dragX + (e.clientY - lastY) * 0.003, -1.2, 1.2);
        dragY += (e.clientX - lastX) * 0.005;
        lastX = e.clientX;
        lastY = e.clientY;
      }
      canvas.style.cursor = dragging ? "grabbing" : markerAt(e) ? "pointer" : "grab";
    };
    canvas.addEventListener("click", onClick);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("resize", onResize);
    onResize();

    const orientation = new THREE.Quaternion();
    const extra = new THREE.Quaternion();
    const highlight = new THREE.Color("#fff2cf");
    const clock = new THREE.Clock();
    let previous = 0;
    let zoom = 0;
    let raf = 0;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const delta = Math.min(t - previous, 0.1);
      previous = t;

      const list = nodesRef.current;
      if (target !== indexRef.current) {
        target = indexRef.current;
        dragX = 0;
        dragY = 0;
      }
      current = current < 0 || reduceMotion ? target : current + (target - current) * (1 - Math.exp(-delta * 4));
      current = clamp(current, 0, list.length - 1);
      const from = Math.min(Math.floor(current), list.length - 2);
      const travel = travelFor(current - from);
      const nearest = Math.round(current);
      const swing = reduceMotion ? 0 : Math.sin(travel * Math.PI);

      // Orientation: move to the next place with one full turn and a bottle-like tilt.
      orientation.slerpQuaternions(facing(list[from]), facing(list[from + 1]), travel);
      if (!reduceMotion) orientation.multiply(extra.setFromAxisAngle(Y_AXIS, travel * Math.PI * 2));
      orientation.premultiply(extra.setFromAxisAngle(Z_AXIS, -sideFor(from + 1) * swing * 18 * DEG));
      if (!reduceMotion) orientation.premultiply(extra.setFromAxisAngle(Y_AXIS, Math.sin(t * 0.45) * 0.025));
      orientation.premultiply(extra.setFromAxisAngle(Y_AXIS, dragY));
      orientation.premultiply(extra.setFromAxisAngle(X_AXIS, dragX));
      globeGroup.quaternion.copy(orientation);

      // Position and size on screen. The view is shifted, so the globe never looks skewed.
      const desktop = window.innerWidth >= DESKTOP;
      const side = sideFor(from) + (sideFor(from + 1) - sideFor(from)) * travel;
      const radius = desktop
        ? Math.min(height * 0.33, width * 0.22)
        : Math.min(width * 0.36, height * 0.18);
      const centreX = width * (0.5 + side * (desktop ? 0.24 : 0.05));
      const float = reduceMotion ? 0 : Math.sin(t * 0.9) * 6;
      const centreY = height * (desktop ? 0.5 : 0.36) - swing * height * 0.04 + float;
      const halfFov = Math.tan((camera.fov * DEG) / 2);
      const still = Math.abs(current - nearest) < 0.06 && Math.abs(target - nearest) < 0.06;
      zoom = reduceMotion ? Number(still) : zoom + (Number(still) - zoom) * (1 - Math.exp(-delta * (still ? 2.2 : 7)));
      setSettled(still);
      camera.position.z = Math.hypot(1, height / (2 * halfFov * radius * (1 - swing * 0.08) * (1 + zoom * (desktop ? 1.4 : 0))));
      camera.setViewOffset(width, height, width / 2 - centreX, height / 2 - centreY, width, height);

      // Giant place name scrolling up behind the globe.
      const title = titleRef.current;
      if (title) {
        const offset = current - nearest; // -0.5..0.5
        title.style.transform = `translate3d(0, ${-offset * height * 0.7}px, 0)`;
        title.style.opacity = String(clamp(1 - Math.abs(offset) * 1.8, 0, 1));
      }


      arcs.forEach((a, i) => {
        const total = (a.line.userData.total as number) || 1;
        const p = (t * 0.08 + i * 0.07) % 1;
        a.line.geometry.setDrawRange(0, Math.max(12, Math.floor(p * total)));
        a.mat.opacity = 0.18 + 0.35 * (1 - Math.abs(p - 0.5) * 1.4);
      });

      markers.forEach((m) => {
        const isActive = m.id === list[nearest].id;
        const ease = 1 - Math.exp(-delta * 8);
        m.mesh.scale.setScalar(THREE.MathUtils.lerp(m.mesh.scale.x, isActive ? 1.7 + Math.sin(t * 2.2) * 0.08 : 1, ease));
        (m.mesh.material as THREE.MeshBasicMaterial).color.copy(m.base).lerp(highlight, isActive ? 0.45 : 0);
        m.halo.scale.setScalar(THREE.MathUtils.lerp(m.halo.scale.x, isActive ? 1.45 + Math.sin(t * 1.8) * 0.06 : 1, ease));
        (m.halo.material as THREE.MeshBasicMaterial).opacity = isActive ? 0.8 : 0.35;
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(revealTimer);
      canvas.removeEventListener("click", onClick);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", onResize);
      scene.traverse((obj) => {
        const o = obj as THREE.Mesh;
        o.geometry?.dispose();
        if (o.material) ([] as THREE.Material[]).concat(o.material).forEach((m) => m.dispose());
      });
      texture.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [calm, goTo]);

  useEffect(() => {
    if (!settled) return;
    const timer = window.setTimeout(() => setMapReady(true), 250);
    return () => {
      window.clearTimeout(timer);
      setMapReady(false);
    };
  }, [settled, active.id]);

  const textOnRight = sideFor(index) === -1;
  const choices = (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => { setShowExtra(false); setActiveIndex(MAIN_PATH.indexOf("birmingham")); }}
                    className="rounded-full border border-[#b89a5b] bg-[#efe3c8] px-3 py-2 text-[0.76rem] font-medium text-[#2a332f]"
                  >
                    Our church in the UK
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowExtra(true); setActiveIndex(EXTENDED_PATH.indexOf("armenia")); }}
                    className="rounded-full border border-[#d8d0bf] bg-[#fbf8f2] px-3 py-2 text-[0.76rem] text-[#5f6864]"
                  >
                    Explore other roots
                  </button>
                </div>
  );

  return (
    <section className="bg-paper text-[#1f2a2a]">
      <div ref={stageRef} className={`relative h-[100dvh] touch-pinch-zoom overflow-hidden ${calm === false ? "[&_*]:backdrop-blur-none" : ""}`}>
          {calm && (
          <div ref={titleRef} aria-hidden className="pointer-events-none absolute inset-x-0 top-[24%] text-center lg:top-[34%]">
            <span className="font-serif text-[17vw] uppercase leading-none text-[#b89a5b]/20 lg:text-[11vw]">
              {active.title.split(/[,/]/)[0]}
            </span>
          </div>
          )}

          <div ref={mountRef} className={`absolute inset-0 ${calm === false ? "bg-[#132033]" : ""}`} />

          {calm === false && (
            <>
              <p className="pointer-events-none absolute right-3 top-28 z-10 max-w-[38%] rounded-lg bg-black/55 px-2 py-1 text-right text-[8px] leading-tight text-white sm:right-8 sm:text-[9px]">
                {CREDIT}
              </p>
              {settled && PLACES[active.id] && (
                <div
                  className={`absolute bottom-24 z-10 hidden flex-wrap gap-2 lg:flex ${
                    textOnRight ? "lg:left-[6%]" : "lg:left-auto lg:right-[6%]"
                  }`}
                >
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PLACES[active.id].query)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[#efe3c8] px-4 text-sm font-semibold text-[#2a332f] shadow-lg"
                  >
                    Open in Google Maps ↗
                  </a>
                  <button
                    type="button"
                    onClick={() => setStreet(active.id)}
                    className="min-h-[44px] rounded-full bg-[#fbf8f2] px-4 text-sm font-semibold text-[#2a332f] shadow-lg"
                  >
                    Street View
                  </button>
                </div>
              )}
            </>
          )}

          <div className="absolute left-3 top-24 z-10 flex items-center gap-2 sm:left-8 lg:top-28">
            <p className="rounded-full border border-[#ddd4c2] bg-[#fbf8f2]/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5f6864]">
              {index + 1} of {nodes.length}
            </p>
            {onStory && (
              <button
                type="button"
                onClick={onStory}
                className="min-h-[44px] rounded-full border border-[#d8d0bf] bg-[#fbf8f2] px-4 text-sm font-medium text-[#2a332f] shadow"
              >
                Our story
              </button>
            )}
          </div>

          {/* Satellite view: beside the text on computers, above the pop-up on phones */}
          {calm && mapReady && (
            <div
              key={active.id}
              className={`absolute inset-x-3 top-[9.5rem] z-[15] mx-auto max-w-lg lg:inset-x-auto lg:top-[18%] lg:h-[62svh] lg:w-[46%] lg:max-w-none ${
                expanded ? "h-[10rem]" : "h-[calc(100svh-31rem)] min-h-[10rem]"
              } ${textOnRight ? "lg:left-[3%]" : "lg:right-[3%]"}`}
            >
              <PlaceMap id={active.id} onStreet={() => setStreet(active.id)} />
            </div>
          )}

          {/* Computer: text beside the globe */}
          <div
            className="absolute top-[54%] hidden w-[42%] max-w-xl -translate-y-1/2 transition-[left] duration-1000 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none lg:block"
            style={{ left: textOnRight ? "calc(96% - min(42%, 36rem))" : "4%" }}
          >
            <div aria-live="polite" className="rounded-[24px] border border-[#ddd4c2] bg-[#fbf8f2]/95 shadow-[0_12px_40px_rgba(31,42,42,0.08)] backdrop-blur-md">
              <div key={active.id} className="max-h-[calc(100svh-18rem)] overflow-y-auto overscroll-contain p-6">
                <PlaceDetails node={active} />
              </div>
            </div>
          </div>

          {/* Phone and tablet: a small card that opens with Read more. The camera measures it. */}
          <div
            data-phone-card
            role="region"
            aria-label={active.title}
            className="absolute inset-x-3 bottom-[5.25rem] z-20 mx-auto max-w-lg rounded-[22px] border border-[#ddd4c2] bg-[#fbf8f2] shadow-[0_16px_50px_rgba(31,42,42,0.22)] lg:hidden"
          >
            <div key={active.id} className="max-h-[38svh] touch-pan-y overflow-y-auto overscroll-contain px-4 pt-3 pb-1">
              <PlaceDetails node={active} compact={!expanded} />
            </div>
            <div className={`grid gap-1.5 p-3 pt-2 ${calm === false ? "grid-cols-3" : "grid-cols-1"}`}>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpanded((open) => !open)}
                className="min-h-[44px] min-w-0 leading-tight rounded-full border border-[#d8d0bf] bg-white px-1 !text-xs font-semibold text-[#2a332f]"
              >
                {expanded ? "Show less" : "Read more"}
              </button>
              {calm === false && (
                <>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PLACES[active.id].query)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] min-w-0 items-center justify-center text-center leading-tight rounded-full bg-[#efe3c8] px-1 !text-xs font-semibold text-[#2a332f]"
                  >
                    Google Maps ↗
                  </a>
                  <button
                    type="button"
                    onClick={() => setStreet(active.id)}
                    className="min-h-[44px] min-w-0 leading-tight rounded-full border border-[#d8d0bf] bg-white px-1 !text-xs font-semibold text-[#2a332f]"
                  >
                    Street View
                  </button>
                </>
              )}
            </div>
            {active.id === "kerala" && <div className="border-t border-[#ddd4c2] p-3">{choices}</div>}
          </div>

          <div className="absolute inset-x-0 bottom-0 z-10 px-3 pb-4 sm:px-6">
            <div className="mx-auto max-w-[1440px]">
              {active.id === "kerala" && (
                <div className="mx-auto mb-2 hidden max-w-md lg:block">{choices}</div>
              )}
              <div className="flex items-center justify-center gap-2 pl-12 sm:pl-0">
                <button
                  type="button"
                  onClick={() => goTo(index - 1)}
                  disabled={index === 0}
                  className="disabled:opacity-40 min-w-[7rem] min-h-[44px] rounded-full border border-[#d8d0bf] bg-[#fbf8f2]/90 px-4 text-sm text-[#3f4a46]"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => goTo(index + 1)}
                  disabled={index === nodes.length - 1}
                  className="disabled:opacity-40 min-w-[7rem] min-h-[44px] rounded-full border border-[#b89a5b] bg-[#efe3c8] px-4 text-sm font-medium text-[#2a332f]"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        {street && <StreetView id={street} onClose={closeStreet} />}
      </div>
    </section>
  );
}
