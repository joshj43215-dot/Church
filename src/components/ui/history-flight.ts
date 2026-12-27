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
  // Phones: the map's clear space is between the top buttons and the text card.
  const PHONE_TOP = 150;
  const cardTop = () => {
    const card = mount.parentElement?.querySelector<HTMLElement>("[data-phone-card]");
    const height = mount.clientHeight;
    return Math.max(card?.offsetTop ?? height * 0.56, PHONE_TOP + 120);
  };
  // The zoom level at which the whole globe just fits that space.
  const globeFits = (lat: number) => {
    const across = Math.min(mount.clientWidth, cardTop() - PHONE_TOP) * 0.7;
    return Math.log2((across * Math.PI * Math.cos((lat * Math.PI) / 180)) / 512);
  };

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
        : { top: PHONE_TOP, bottom: height - cardTop(), left: 0, right: 0 },
    };
  };

  // Long journeys on a phone are steered by hand, so the whole globe is sure to fit the screen:
  // MapLibre's own flight only treats the furthest zoom as a rough guide.
  let frame = 0;
  const smooth = (t: number) => {
    const x = Math.min(Math.max(t, 0), 1);
    return x * x * (3 - 2 * x);
  };
  const flyOverGlobe = (index: number) => {
    const target = view(index);
    const from = map.getCenter();
    const fromZoom = map.getZoom();
    const fromPadding = map.getPadding();
    const [lng, lat] = target.center;
    const east = ((((lng - from.lng) % 360) + 540) % 360) - 180; // the short way round
    const fit = globeFits((from.lat + lat) / 2);
    const mix = (a: number, b: number, t: number) => a + (b - a) * t;
    const began = performance.now();
    const step = (now: number) => {
      const t = Math.min((now - began) / 4500, 1);
      const travel = smooth((t - 0.3) / 0.4); // cross the world while it is small
      const zoom = t < 0.5 ? mix(fromZoom, fit, smooth(t / 0.5)) : mix(fit, target.zoom, smooth((t - 0.5) / 0.5));
      const move = smooth(t / 0.3);
      map.jumpTo({
        center: [from.lng + east * travel, mix(from.lat, lat, travel)],
        zoom,
        padding: {
          top: mix(fromPadding.top ?? 0, target.padding.top, move),
          bottom: mix(fromPadding.bottom ?? 0, target.padding.bottom, move),
          left: 0,
          right: 0,
        },
      });
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };

  // One steady flight per stop: out to the globe, across, and back down.
  const flyTo = (index: number) => {
    // Long journeys pull out to the whole globe; short hops stay closer and load far less.
    const from = map.getCenter();
    const distance = from.distanceTo(new maplibre.LngLat(drawn[index].lng, drawn[index].lat));
    const desktop = window.innerWidth >= 1024;
    shown = index;
    map.stop();
    cancelAnimationFrame(frame);
    if (!desktop && distance > 2_500_000) return flyOverGlobe(index);
    map.flyTo({
      ...view(index),
      minZoom: distance > 2_500_000 ? 2.1 : 5,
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
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      markers.forEach((m) => m.remove());
      map.remove();
      holder.remove();
    },
  };
}
