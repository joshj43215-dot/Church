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
  const [active, setActive] = useState<NodeId>("jerusalem");
  const [zoomed, setZoomed] = useState(false);
  const activeRef = useRef<NodeId>("jerusalem");
  const zoomedRef = useRef(false);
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

    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight(0x9ecbff, 1.2);
    dir.position.set(5, 3, 5);
    scene.add(dir);

    // stars
    const starGeo = new THREE.BufferGeometry();
    const starCount = 1200;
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
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x9fd3ff, size: 0.03 })));

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const texture = new THREE.TextureLoader().load("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg");
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(1, 64, 64),
      new THREE.MeshPhongMaterial({ map: texture, emissive: new THREE.Color(0x0a1a2a), shininess: 8 })
    );
    globeGroup.add(globe);

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.03, 64, 64),
      new THREE.MeshBasicMaterial({ color: 0x6ecbff, transparent: true, opacity: 0.08, side: THREE.BackSide })
    );
    globeGroup.add(atmosphere);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.45, 0.005, 16, 160),
      new THREE.MeshBasicMaterial({ color: 0x8fd3ff, transparent: true, opacity: 0.35 })
    );
    ring.rotation.x = Math.PI / 2.2;
    ring.rotation.y = 0.3;
    scene.add(ring);

    const markerGeo = new THREE.SphereGeometry(0.018, 16, 16);
    const markerMat = new THREE.MeshBasicMaterial({ color: 0xffd36e });
    const markers: { id: NodeId; mesh: THREE.Mesh; halo: THREE.Mesh }[] = [];

    ORDER.forEach((id) => {
      const n = NODES[id];
      const p = latLonToVec3(n.lat, n.lon, 1.01);
      const mesh = new THREE.Mesh(markerGeo, markerMat.clone());
      mesh.position.copy(p);
      mesh.userData.id = id;
      globeGroup.add(mesh);
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.03, 0.045, 32),
        new THREE.MeshBasicMaterial({ color: 0xffd36e, transparent: true, opacity: 0.7, side: THREE.DoubleSide })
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
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(1.35);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const pts = curve.getPoints(60);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({ color: 0x7fd8ff, transparent: true, opacity: 0.55 });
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
      ring.rotation.z = t * 0.05;
      if (!dragging) {
        globeGroup.rotation.y += velocityY;
        globeGroup.rotation.x += velocityX;
        globeGroup.rotation.x = Math.max(-1.2, Math.min(1.2, globeGroup.rotation.x));
        velocityX *= 0.95;
        velocityY *= 0.95;
        if (Math.abs(velocityX) < 0.0001) velocityX = 0;
        if (Math.abs(velocityY) < 0.0001) velocityY = 0;
      }
      if (!dragging && !zoomedRef.current && Math.abs(velocityY) < 0.0005 && Math.abs(velocityX) < 0.0005) {
        globeGroup.rotation.y += 0.0015;
      }
      if (!dragging && zoomedRef.current && autoFocus && Math.abs(velocityY) < 0.001 && Math.abs(velocityX) < 0.001) {
        globeGroup.quaternion.slerp(targetQuat, 0.04);
      }
      currentCamZ += (targetCamZ - currentCamZ) * 0.06;
      camera.position.z = currentCamZ;
      markers.forEach(m => {
        const isActive = m.id === activeRef.current;
        const s = isActive ? 1.8 + Math.sin(t*3)*0.15 : 1;
        m.mesh.scale.setScalar(s);
        (m.mesh.material as THREE.MeshBasicMaterial).color.set(isActive ? 0xfff0a8 : 0xffd36e);
        m.halo.scale.setScalar(isActive ? 1.6 + Math.sin(t*2)*0.1 : 1);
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

    // initial focus
    targetQuat.copy(globeGroup.quaternion);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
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
    <section className="bg-[#07111d] text-white">
      <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-10 sm:px-6 md:px-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[radial-gradient(circle_at_top,#16304f,transparent_45%),linear-gradient(180deg,#0a1625_0%,#050b12_100%)]">
          <div className="absolute left-4 top-4 z-10 rounded-full border border-cyan-300/20 bg-black/30 px-3 py-2 text-[11px] uppercase tracking-[0.2em] text-cyan-100/90 backdrop-blur">
            Scroll to zoom • Click a marker
          </div>
          <div ref={mountRef} className="h-[420px] w-full sm:h-[560px] lg:h-[700px]" />
        </div>

        <div className="rounded-[28px] border border-white/10 bg-white/5 p-6 backdrop-blur md:p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-cyan-200/90">Church history</p>
          <p className="mt-3 text-sm text-cyan-100/70">{node.era}</p>
          <h2 className="mt-2 font-serif text-4xl leading-none md:text-5xl">{node.title}</h2>
          <p className="mt-5 max-w-xl text-base leading-8 text-white/78">{node.body}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            {ORDER.map((id) => (
              <button key={id} onClick={() => apiRef.current?.focus(id, true)} className={`rounded-full border px-4 py-2 text-sm transition ${active===id ? "border-cyan-300/50 bg-cyan-300/15 text-white" : "border-white/15 text-white/75 hover:border-white/30 hover:text-white"}`}>
                {NODES[id].name}
              </button>
            ))}
          </div>

          {node.next.length > 0 && (
            <div className="mt-8 border-t border-white/10 pt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/85">Next path</p>
              <div className="mt-3 flex flex-wrap gap-3">
                {node.next.map((id) => (
                  <button key={id} onClick={() => apiRef.current?.focus(id, true)} className="rounded-full bg-[#9E7B3E] px-5 py-3 text-sm font-semibold text-white hover:brightness-110">
                    Go to {NODES[id].name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="mt-8 text-[0.85rem] leading-6 text-white/80">Simplified visual overview for learning. Historical details can be expanded.</p>
        </div>
      </div>
    </section>
  );
}
