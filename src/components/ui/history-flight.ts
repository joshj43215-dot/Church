import type { Map as MapLibreMap, Marker, StyleSpecification } from "maplibre-gl";

export type FlightStop = { id: string; name: string; lat: number; lng: number };
export type FlightState = { index: number; arrived: boolean; settled: boolean; pinned: boolean };

/**
 * Sharp imagery needs a free ArcGIS Location Platform key (NEXT_PUBLIC_ARCGIS_KEY).
 * Without one, the 2016 Sentinel-2 cloudless mosaic (CC BY 4.0) is used, which stops at town level.
 */
const KEY = process.env.NEXT_PUBLIC_ARCGIS_KEY;
const IMAGERY = KEY
  ? {
      tiles: `https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token=${KEY}`,
      maxzoom: 19,
      closest: 17.5,
    }
  : {
      tiles: "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg",
      maxzoom: 14,
      closest: 14,
    };

export const CREDIT = KEY
  ? "Powered by Esri · Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community"
  : "Sentinel-2 cloudless by EOX (contains modified Copernicus Sentinel data 2016)";

const STYLE: StyleSpecification = {
  version: 8,
  projection: { type: "globe" },
  sources: { sat: { type: "raster", tiles: [IMAGERY.tiles], tileSize: 256, maxzoom: IMAGERY.maxzoom } },
  layers: [
    { id: "space", type: "background", paint: { "background-color": "#132033" } },
    { id: "sat", type: "raster", source: "sat", paint: { "raster-fade-duration": 150 } },
  ],
  sky: { "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 5, 1, 7, 0] },
};

const clamp = (v: number, min = 0, max = 1) => Math.min(Math.max(v, min), max);
const smooth = (v: number) => v * v * (3 - 2 * v);
const RAD = Math.PI / 180;

/** A point part of the way along the shortest route over the globe. */
function between(a: FlightStop, b: FlightStop, t: number): [number, number] {
  const vec = (p: FlightStop) => [
    Math.cos(p.lat * RAD) * Math.cos(p.lng * RAD),
    Math.cos(p.lat * RAD) * Math.sin(p.lng * RAD),
    Math.sin(p.lat * RAD),
  ];
  const u = vec(a);
  const v = vec(b);
  const angle = Math.acos(clamp(u[0] * v[0] + u[1] * v[1] + u[2] * v[2], -1, 1));
  if (angle < 1e-4) return [a.lng + (b.lng - a.lng) * t, a.lat + (b.lat - a.lat) * t];
  const p = u.map((x, i) => (Math.sin((1 - t) * angle) * x + Math.sin(t * angle) * v[i]) / Math.sin(angle));
  return [Math.atan2(p[1], p[0]) / RAD, Math.atan2(p[2], Math.hypot(p[0], p[1])) / RAD];
}

type Options = {
  mount: HTMLElement;
  track: HTMLElement;
  stops: () => FlightStop[];
  onState: (state: FlightState) => void;
  onPick: (index: number) => void;
};

/** Scroll-driven dive from space down to each place. Returns a cleanup function. */
export async function startFlight({ mount, track, stops, onState, onPick }: Options) {
  const maplibre = (await import("maplibre-gl")).default;
  const holder = document.createElement("div");
  holder.style.cssText = "width:100%;height:100%";
  mount.appendChild(holder);

  let map: MapLibreMap;
  try {
    map = new maplibre.Map({
      container: holder,
      style: STYLE,
      center: [stops()[0].lng, stops()[0].lat],
      zoom: 2,
      interactive: false, // the page scroll drives the camera
      attributionControl: false, // credit is shown by the page
      maxPitch: 60,
    });
  } catch (error) {
    holder.remove();
    throw error;
  }

  const stage = track.firstElementChild as HTMLElement;
  let markers: Marker[] = [];
  let drawn: FlightStop[] = [];
  const drawMarkers = (list: FlightStop[]) => {
    markers.forEach((m) => m.remove());
    drawn = list;
    markers = list.map((stop, index) => {
      const pin = document.createElement("button");
      pin.type = "button";
      pin.setAttribute("aria-label", stop.name);
      pin.style.cssText =
        "width:18px;height:18px;border-radius:50%;background:#efe3c8;border:3px solid #8a6a2f;box-shadow:0 0 0 6px rgba(239,227,200,.35);cursor:pointer";
      pin.onclick = () => onPick(index);
      return new maplibre.Marker({ element: pin }).setLngLat([stop.lng, stop.lat]).addTo(map);
    });
  };

  let current = -1;
  let previous = performance.now();
  let raf = 0;
  let lastKey = "";

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const delta = Math.min((now - previous) / 1000, 0.1);
    previous = now;

    const list = stops();
    if (list !== drawn) drawMarkers(list);
    const rect = track.getBoundingClientRect();
    const range = Math.max(rect.height - stage.offsetHeight, 1);
    const target = clamp(-rect.top / range) * (list.length - 1);
    current = current < 0 ? target : current + (target - current) * (1 - Math.exp(-delta * 3.5));
    current = clamp(current, 0, list.length - 1);

    const from = Math.min(Math.floor(current), list.length - 2);
    const t = clamp((current - from - 0.06) / 0.88);
    const nearest = Math.round(current);
    const pinned = rect.top < window.innerHeight * 0.35 && rect.bottom > window.innerHeight * 0.75;

    // Pull out to space, turn the globe, then dive back in.
    const near = t < 0.5 ? 1 - smooth(clamp(t / 0.46)) : smooth(clamp((t - 0.54) / 0.46));
    const move = smooth(clamp((t - 0.34) / 0.32));
    const swing = Math.sin(t * Math.PI);

    const width = mount.clientWidth;
    const height = mount.clientHeight;
    const desktop = window.innerWidth >= 1024;
    const far = desktop ? 2.1 : 1.1;
    // Keep the place clear of the text: beside it on computers, above the pop-up on phones.
    const sideOf = (i: number) => (i % 2 === 0 ? -1 : 1);
    const side = sideOf(from) + (sideOf(from + 1) - sideOf(from)) * move;
    const shift = width * 0.46 * Math.abs(side);
    const padding = desktop
      ? { top: 80, bottom: 0, left: side > 0 ? shift : 0, right: side < 0 ? shift : 0 }
      : { top: 90, bottom: height * 0.44, left: 0, right: 0 };

    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      map.jumpTo({
        center: between(list[from], list[from + 1], move),
        zoom: far + (IMAGERY.closest - far) * near,
        pitch: 45 * near * near,
        bearing: -sideOf(from + 1) * swing * 18,
        padding,
      });
    }

    const state = {
      index: nearest,
      arrived: Math.abs(current - nearest) < 0.12,
      settled: Math.abs(current - nearest) < 0.06 && Math.abs(target - nearest) < 0.06,
      pinned,
    };
    const key = Object.values(state).join();
    if (key !== lastKey) {
      lastKey = key;
      onState(state);
    }
  };
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    markers.forEach((m) => m.remove());
    map.remove();
    holder.remove();
  };
}
