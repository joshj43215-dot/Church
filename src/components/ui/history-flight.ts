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

const clamp = (v: number, min = 0, max = 1) => Math.min(Math.max(v, min), max);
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
      pixelRatio: Math.min(window.devicePixelRatio, window.innerWidth >= 1024 ? 1.5 : 1.25), // far less to draw on sharp phone screens
      maxTileCacheSize: 400, // keep visited places ready for the way back
      fadeDuration: 0,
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

  let shown = -1; // the stop the camera is on, or flying to
  let flying = false;
  let pinned = false;
  let timer = 0;
  let raf = 0;

  const report = () => onState({ index: Math.max(shown, 0), arrived: true, settled: true, pinned });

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
    flying = true;
    report();
    map.stop();
    map.flyTo({
      ...view(index),
      minZoom: distance > 2_500_000 ? (desktop ? 2.1 : 1.1) : 5,
      duration: 1400,
      essential: true,
    });
  };
  map.on("moveend", () => {
    if (!flying || map.isMoving()) return;
    flying = false;
    report();
  });

  const read = () => {
    raf = 0;
    const list = stops();
    const rect = track.getBoundingClientRect();
    const range = Math.max(rect.height - stage.offsetHeight, 1);
    const index = Math.round(clamp(-rect.top / range) * (list.length - 1));
    const nowPinned = rect.top < window.innerHeight * 0.35 && rect.bottom > window.innerHeight * 0.75;
    if (list !== drawn) {
      drawMarkers(list);
      shown = -1;
    }
    if (nowPinned !== pinned) {
      pinned = nowPinned;
      if (shown >= 0) report();
    }
    window.clearTimeout(timer);
    if (shown < 0) {
      shown = index;
      map.jumpTo(view(index));
      report();
    } else if (index !== shown) {
      // Wait for a short pause, so a fast scroll makes one flight rather than several.
      timer = window.setTimeout(() => flyTo(index), 40);
    }
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(read);
  };
  const onResize = () => {
    map.resize();
    if (shown >= 0) map.jumpTo(view(shown));
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  read();

  return () => {
    cancelAnimationFrame(raf);
    window.clearTimeout(timer);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    markers.forEach((m) => m.remove());
    map.remove();
    holder.remove();
  };
}
