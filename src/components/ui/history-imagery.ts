/**
 * Sharp imagery needs a free ArcGIS Location Platform key (NEXT_PUBLIC_ARCGIS_KEY).
 * Without one, the 2016 Sentinel-2 cloudless mosaic (CC BY 4.0) is used, which stops at town level.
 */
export const KEY = process.env.NEXT_PUBLIC_ARCGIS_KEY;
export const IMAGERY = KEY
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

