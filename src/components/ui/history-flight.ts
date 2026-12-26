import type { Map as MapLibreMap, Marker, StyleSpecification } from "maplibre-gl";

export type FlightStop = { id: string; name: string; lat: number; lng: number };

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
      closest: 12.5,
    };

export const CREDIT = KEY
  ? "Powered by Esri · Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community"
  : "Sentinel-2 cloudless by EOX (contains modified Copernicus Sentinel data 2016)";

const STYLE: StyleSpecification = {
  version: 8,
  projection: { type: "globe" },
  sources: {
    // Very coarse copy of the whole Earth: a handful of pictures that fill any gap during a flight.
    base: { type: "raster", tiles: [IMAGERY.tiles], tileSize: 256, maxzoom: 3 },
    sat: { type: "raster", tiles: [IMAGERY.tiles], tileSize: 256, maxzoom: IMAGERY.maxzoom },
  },
  layers: [
    { id: "space", type: "background", paint: { "background-color": "#132033" } },
    { id: "base", type: "raster", source: "base" },
    { id: "sat", type: "raster", source: "sat", paint: { "raster-fade-duration": 100 } },
  ],
  sky: { "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 5, 1, 7, 0] },
};

/**
 * Downloads the map pictures for every stop ahead of time, so the browser already has them
 * when the camera arrives. Returns a function that stops the downloading.
 */
export function preloadImagery(paths: FlightStop[][]): () => void {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return () => {}; // the visitor asked to use less data

  const urls = new Set<string>();
  const add = (z: number, x: number, y: number) => {
    const n = 2 ** z;
    if (y < 0 || y >= n) return;
    urls.add(IMAGERY.tiles.replace("{z}", `${z}`).replace("{x}", `${((x % n) + n) % n}`).replace("{y}", `${y}`));
  };

  // The coarse copy of the whole Earth, seen while travelling.
  for (let z = 0; z <= 3; z++) {
    for (let x = 0; x < 2 ** z; x++) for (let y = 0; y < 2 ** z; y++) add(z, x, y);
  }

  // What the screen shows on landing (first, for every stop), then two wider views passed on the way down.
  const width = window.innerWidth;
  const height = window.innerHeight;
  const desktop = width >= 1024;
  const landing = Math.min(IMAGERY.maxzoom, Math.round(IMAGERY.closest + 1));
  for (const step of [0, 4, 8]) {
    const z = landing - step;
    for (const path of paths) {
      path.forEach((stop, index) => {
        // Same spot on screen as the camera uses (see `view` below).
        const beside = desktop ? width * 0.46 * (index % 2 === 0 ? -1 : 1) : 0;
        const centreX = (width + beside) / 2;
        const centreY = desktop ? (80 + height) / 2 : (90 + height * 0.56) / 2;
        const world = 512 * 2 ** (IMAGERY.closest - step);
        const tile = world / 2 ** z;
        const sin = Math.sin((stop.lat * Math.PI) / 180);
        const x = ((stop.lng + 180) / 360) * world;
        const y = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * world;
        for (let tx = Math.floor((x - centreX) / tile); tx <= Math.floor((x - centreX + width) / tile); tx++) {
          for (let ty = Math.floor((y - centreY) / tile); ty <= Math.floor((y - centreY + height) / tile); ty++) {
            add(z, tx, ty);
          }
        }
      });
    }
  }

  const abort = new AbortController();
  const queue = [...urls];
  let next = 0;
  const worker = async () => {
    while (next < queue.length && !abort.signal.aborted) {
      try {
        const response = await fetch(queue[next++], { signal: abort.signal, priority: "low" } as RequestInit);
        await response.blob();
      } catch {
        // A missed picture is simply loaded later, when the map needs it.
      }
    }
  };
  import("maplibre-gl").catch(() => {}); // the map library too
  for (let i = 0; i < 6; i++) void worker();
  return () => abort.abort();
}

type Options = {
  mount: HTMLElement;
  stops: FlightStop[];
  index: number;
  onPick: (index: number) => void;
};

export type Flight = { show: (stops: FlightStop[], index: number) => void; destroy: () => void };

/** Dive from space down to each place, one flight per button press. */
export async function startFlight({ mount, stops, index: first, onPick }: Options): Promise<Flight> {
  const maplibre = (await import("maplibre-gl")).default;
  const holder = document.createElement("div");
  holder.style.cssText = "width:100%;height:100%";
  mount.appendChild(holder);

  let map: MapLibreMap;
  try {
    map = new maplibre.Map({
      container: holder,
      style: STYLE,
      center: [stops[first].lng, stops[first].lat],
      zoom: 2,
      interactive: false, // only the buttons and pins move the camera
      attributionControl: false, // credit is shown by the page
      pixelRatio: Math.min(window.devicePixelRatio, window.innerWidth >= 1024 ? 1.5 : 1.25), // far less to draw on sharp phone screens
      maxTileCacheSize: 400, // keep visited places ready for the way back
      fadeDuration: 0,
    });
  } catch (error) {
    holder.remove();
    throw error;
  }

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

  let shown = -1; // the stop the camera is on, or flying to

  // Keep the place clear of the text: beside it on computers, above the pop-up on phones.
  const view = (index: number) => {
    const width = mount.clientWidth;
    const height = mount.clientHeight;
    const desktop = window.innerWidth >= 1024;
    const stop = drawn[index];
    const textOnRight = index % 2 === 0;
    return {
      center: [stop.lng, stop.lat] as [number, number],
      zoom: IMAGERY.closest,
      padding: desktop
        ? { top: 80, bottom: 0, left: textOnRight ? 0 : width * 0.46, right: textOnRight ? width * 0.46 : 0 }
        : { top: 90, bottom: height * 0.44, left: 0, right: 0 },
    };
  };

  // One steady flight per stop: out to the globe, across, and back down.
  const flyTo = (index: number) => {
    // Long journeys pull out to the whole globe; short hops stay closer and load far less.
    const from = map.getCenter();
    const distance = from.distanceTo(new maplibre.LngLat(drawn[index].lng, drawn[index].lat));
    const desktop = window.innerWidth >= 1024;
    shown = index;
    map.stop();
    map.flyTo({
      ...view(index),
      minZoom: distance > 2_500_000 ? (desktop ? 2.1 : 1.1) : 5,
      duration: 4500,
      curve: 1.25,
      // Gentle start and gentle landing.
      easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      essential: true,
    });
  };

  const show = (list: FlightStop[], index: number) => {
    const fresh = list !== drawn;
    if (fresh) drawMarkers(list);
    if (shown < 0) {
      shown = index;
      map.jumpTo(view(index));
    } else if (fresh || index !== shown) {
      flyTo(index);
    }
  };
  const onResize = () => {
    map.resize();
    if (shown >= 0) map.jumpTo(view(shown));
  };
  window.addEventListener("resize", onResize);
  show(stops, first);

  return {
    show,
    destroy: () => {
      window.removeEventListener("resize", onResize);
      markers.forEach((m) => m.remove());
      map.remove();
      holder.remove();
    },
  };
}
