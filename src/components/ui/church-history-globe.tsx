// @ts-nocheck
"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

type NodeId = "jerusalem" | "rome" | "constantinople" | "avignon" | "kerala" | "england";

type NodeInfo = {
  id: NodeId;
  name: string;
  lat: number;
  lon: number;
  era: string;
  title: string;
  body: string;
  next: NodeId[];
};

const NODES: Record<NodeId, NodeInfo> = {
  jerusalem: {
    id: "jerusalem",
    name: "Jerusalem",
    lat: 31.7683,
    lon: 35.2137,
    era: "c. AD 30–100",
    title: "The Church begins",
    body: "Christians believe the Church began with Jesus Christ, his apostles, and the first community of believers in Jerusalem.",
    next: ["rome"],
  },
  rome: {
    id: "rome",
    name: "Rome",
    lat: 41.9028,
    lon: 12.4964,
    era: "1st–5th centuries",
    title: "Rome becomes a major centre",
    body: "Rome became one of the most important centres of early Christianity. Over time, the Bishop of Rome (the Pope) became a central leader in the Western Church.",
    next: ["constantinople", "kerala", "england"],
  },
  constantinople: {
    id: "constantinople",
    name: "Constantinople",
    lat: 41.0082,
    lon: 28.9784,
    era: "1054",
    title: "East and West",
    body: "Differences in theology, culture, and leadership grew between East and West. The Great Schism of 1054 is often used to mark the split between the Eastern Orthodox and Catholic traditions.",
    next: ["kerala"],
  },
  kerala: {
    id: "kerala",
    name: "Kerala, India",
    lat: 9.9312,
    lon: 76.2673,
    era: "Tradition: 1st century",
    title: "Syro-Malabar roots",
    body: "The Syro-Malabar Church traces its origins to St. Thomas the Apostle in India. It is an Eastern Catholic Church in full communion with Rome.",
    next: ["england"],
  },
  england: {
    id: "england",
    name: "Birmingham, England",
    lat: 52.4862,
    lon: -1.8904,
    era: "Today",
    title: "Mission today in England",
    body: "The story continues locally through communities like St. Benedict Mission in Birmingham, where faith, prayer, and parish life continue today.",
    next: [],
  },
  avignon: { id:"avignon", name:"Avignon", lat:43.9493, lon:4.8055, era:"", title:"", body:"", next:[] },
};

const ORDER: NodeId[] = ["jerusalem", "rome", "constantinople", "kerala", "england"];

function latLonToVec3(lat: number, lon: number, radius: number) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

export function ChurchHistoryGlobe() {
  const mountRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const globeCardRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<NodeId>("jerusalem");
  const [zoomed, setZoomed] = useState(false);
  const activeRef = useRef<NodeId>("jerusalem");
  const zoomedRef = useRef(false);
  const scrollProgressRef = useRef(0);
  const lastScrollNodeRef = useRef<NodeId>("jerusalem");
  const apiRef = useRef<{ focus: (id: NodeId, zoom?: boolean) => void } | null>(null);

  useEffect(() => { activeRef.current = active; }, [active]);
  useEffect(() => { zoomedRef.current = zoomed; }, [zoomed]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 4.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xfff6e8, 0.95);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xf2d9a6, 1.1);
    dir.position.set(5, 3, 5);
    scene.add(dir);
    const fill = new THREE.DirectionalLight(0x8fb0c9, 0.35);
    fill.position.set(-4, -2, -3);
    scene.add(fill);

    // subtle stars
    const starGeo = new THREE.BufferGeometry();
    const starCount = 500;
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
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe8dcc4, size: 0.025, transparent: true, opacity: 0.7 })));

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

    const markerGeo = new THREE.SphereGeometry(0.016, 16, 16);
    const markerMat = new THREE.MeshBasicMaterial({ color: 0xd8b46a });
    const markers: { id: NodeId; mesh: THREE.Mesh; halo: THREE.Mesh }[] = [];

    ORDER.forEach((id) => {
      const n = NODES[id];
      const p = latLonToVec3(n.lat, n.lon, 1.01);
      const mesh = new THREE.Mesh(markerGeo, markerMat.clone());
      mesh.position.copy(p);
      mesh.userData.id = id;
      globeGroup.add(mesh);
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.028, 0.04, 32),
        new THREE.MeshBasicMaterial({ color: 0xd8b46a, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
      );
      halo.position.copy(p.clone().multiplyScalar(1.01));
      halo.lookAt(p.clone().multiplyScalar(2));
      globeGroup.add(halo);
      markers.push({ id, mesh, halo });
    });

    // arcs
    function addArc(a: NodeId, b: NodeId) {
      const start = latLonToVec3(NODES[a].lat, NODES[a].lon, 1.01);
      const end = latLonToVec3(NODES[b].lat, NODES[b].lon, 1.01);
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(1.28);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const pts = curve.getPoints(60);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({ color: 0xc9a96a, transparent: true, opacity: 0.35 });
      globeGroup.add(new THREE.Line(geo, mat));
    }
    addArc("jerusalem","rome");
    addArc("rome","constantinople");
    addArc("rome","kerala");
    addArc("rome","england");

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    let targetQuat = new THREE.Quaternion();
    let targetCamZ = 4.2;
    let currentCamZ = 4.2;
    let autoFocus = true;

    function focus(id: NodeId, zoom = true) {
      const n = NODES[id];
      const p = latLonToVec3(n.lat, n.lon, 1).normalize();
      const from = p.clone();
      const to = new THREE.Vector3(0, 0, 1);
      const q = new THREE.Quaternion().setFromUnitVectors(from, to);
      targetQuat.copy(q);
      targetCamZ = zoom ? 2.1 : 4.2;
      velocityX = 0;
      velocityY = 0;
      autoFocus = true;
      setActive(id);
      setZoomed(zoom);
    }

    apiRef.current = { focus };

    function onClick(e: MouseEvent) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(markers.map(m => m.mesh));
      if (hits[0]) {
        const id = hits[0].object.userData.id as NodeId;
        focus(id, true);
      }
    }
    renderer.domElement.addEventListener("click", onClick);

    // scroll to zoom into Rome
    function onWheel(e: WheelEvent) {
      if (!mount) return;
      const rect = mount.getBoundingClientRect();
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      if (!inView) return;
      if (e.deltaY > 10 && !zoomedRef.current) {
        focus("rome", true);
      } else if (e.deltaY < -10 && zoomedRef.current && activeRef.current === "rome") {
        targetCamZ = 4.2;
        setZoomed(false);
      }
    }
    window.addEventListener("wheel", onWheel, { passive: true });

    // drag to rotate with inertia
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velocityX = 0;
    let velocityY = 0;
    const onDown = (e: PointerEvent) => { dragging = true; autoFocus = false; lastX = e.clientX; lastY = e.clientY; velocityX = 0; velocityY = 0; renderer.domElement.style.cursor = "grabbing"; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); };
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
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointermove", onMove);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      const t = clock.getElapsedTime();
      const scrollRotY = scrollProgressRef.current * Math.PI * 2;
      if (!dragging) {
        globeGroup.rotation.y += velocityY;
        globeGroup.rotation.x += velocityX;
        globeGroup.rotation.x = Math.max(-1.2, Math.min(1.2, globeGroup.rotation.x));
        velocityX *= 0.95;
        velocityY *= 0.95;
        if (Math.abs(velocityX) < 0.0001) velocityX = 0;
        if (Math.abs(velocityY) < 0.0001) velocityY = 0;
      }
      if (!dragging && Math.abs(velocityY) < 0.0005 && Math.abs(velocityX) < 0.0005) {
        if (zoomedRef.current && autoFocus) {
          globeGroup.quaternion.slerp(targetQuat, 0.04);
        } else {
          // Scroll-driven rotation (360deg over the 300vh section) with a gentle idle drift.
          globeGroup.rotation.y += (scrollRotY - globeGroup.rotation.y) * 0.08;
          globeGroup.rotation.x += (0 - globeGroup.rotation.x) * 0.06;
        }
      }
      currentCamZ += (targetCamZ - currentCamZ) * 0.06;
      camera.position.z = currentCamZ;
      markers.forEach(m => {
        const isActive = m.id === activeRef.current;
        const s = isActive ? 1.55 + Math.sin(t*2.2)*0.08 : 1;
        m.mesh.scale.setScalar(s);
        (m.mesh.material as THREE.MeshBasicMaterial).color.set(isActive ? 0xf3deb0 : 0xd8b46a);
        m.halo.scale.setScalar(isActive ? 1.35 + Math.sin(t*1.8)*0.06 : 1);
        (m.halo.material as THREE.MeshBasicMaterial).opacity = isActive ? 0.75 : 0.35;
      });
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    animate();

    function onResize() {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    }
    window.addEventListener("resize", onResize);

    function onScrollProgress() {
      const track = trackRef.current;
      const card = globeCardRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = Math.max(rect.height - vh, 1);
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      const p = scrolled / total;
      scrollProgressRef.current = p;
      if (card) {
        const y = p * window.innerHeight * 0.55;
        const x = Math.sin(p * Math.PI) * window.innerWidth * 0.06;
        card.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      // Step through locations as the user scrolls: Jerusalem first.
      const idx = Math.min(ORDER.length - 1, Math.floor(p * ORDER.length + 0.0001));
      const id = ORDER[idx];
      if (id && id !== lastScrollNodeRef.current) {
        lastScrollNodeRef.current = id;
        apiRef.current?.focus(id, true);
      }
    }
    window.addEventListener("scroll", onScrollProgress, { passive: true });
    window.addEventListener("resize", onScrollProgress);
    onScrollProgress();

    // initial focus
    targetQuat.copy(globeGroup.quaternion);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScrollProgress);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("click", onClick);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  const node = NODES[active];

  return (
    <section className="bg-[#f6f2ea] text-[#1f2a2a]">
      <div ref={trackRef} className="relative h-[260vh] lg:h-[320vh]">
        <div className="sticky top-0" style={{ perspective: "1000px" }}>
          <div
            ref={globeCardRef}
            style={{ transformStyle: "preserve-3d", willChange: "transform" }}
            className="relative overflow-hidden bg-[radial-gradient(circle_at_30%_20%,#efe6d2_0%,#ddd3bf_28%,#b9c2b8_58%,#8f9a93_100%)]"
          >
            <div className="absolute left-4 top-4 z-10 rounded-full border border-[#d8ccb0] bg-[#fbf8f2]/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6a5a3a] sm:left-8 sm:top-8">
              Drag to explore · Click a place
            </div>
            <div ref={mountRef} className="h-[100svh] w-full" />
            <p className="pointer-events-none absolute bottom-5 left-4 text-[11px] tracking-[0.08em] text-[#4f5a54]/80 sm:left-8">
              Scroll to turn the globe
            </p>

            <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#f6f2ea] via-[#f6f2ea]/70 to-transparent px-4 pb-6 pt-24 sm:px-8 md:px-10">
              <div className="mx-auto grid max-w-[1440px] gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
                <div className="max-w-xl rounded-[24px] border border-[#ddd4c2]/80 bg-[#fbf8f2]/92 p-6 backdrop-blur md:p-8">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7a6438]">Church history</p>
                  <p className="mt-4 text-sm tracking-[0.02em] text-[#6b726d]">{node.era}</p>
                  <h2 className="mt-2 font-serif text-4xl leading-[0.95] text-[#1f2a2a] md:text-5xl">{node.title}</h2>
                  <p className="mt-5 max-w-xl text-[1rem] leading-8 text-[#4f5855]">{node.body}</p>

                  <div className="mt-6 flex flex-wrap gap-2.5">
                    {ORDER.map((id) => (
                      <button
                        key={id}
                        onClick={() => apiRef.current?.focus(id, true)}
                        className={`rounded-full border px-4 py-2 text-[0.82rem] transition-colors ${
                          active === id
                            ? "border-[#b89a5b] bg-[#efe3c8] text-[#2a332f]"
                            : "border-[#d8d0bf] bg-white/40 text-[#5f6864] hover:border-[#b89a5b] hover:text-[#2a332f]"
                        }`}
                      >
                        {NODES[id].name}
                      </button>
                    ))}
                  </div>

                  {node.next.length > 0 && (
                    <div className="mt-6 border-t border-[#e2d9c7] pt-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7a6438]">Next in the story</p>
                      <div className="mt-3 flex flex-wrap gap-3">
                        {node.next.map((id) => (
                          <button
                            key={id}
                            onClick={() => apiRef.current?.focus(id, true)}
                            className="inline-flex items-center gap-2 border-b border-[#b89a5b] pb-1 text-sm font-medium text-[#3f4a46] transition-colors hover:text-[#1f2a2a]"
                          >
                            {NODES[id].name}
                            <span aria-hidden>→</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}
