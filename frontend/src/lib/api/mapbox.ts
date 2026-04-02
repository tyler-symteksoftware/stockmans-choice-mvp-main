// src/api/mapbox.ts

import Pbf from "pbf";
import { VectorTile } from "@mapbox/vector-tile";

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
const TILESET_ID = process.env.NEXT_PUBLIC_MAPBOX_TILESET_ID;

export interface TerritoryLookupResult {
  territoryId: string;      // human-readable territory_id from tileset
  managerName: string | null;
  managerEmail: string | null;
  managerPhone: string | null;
  managerPhoto: string | null;
  resolvedAddress: string;
  city: string | null;
  stateCode: string | null;
  coordinates: { lng: number; lat: number };
}

async function geocodeAddress(
  address: string
): Promise<{ lng: number; lat: number; placeName: string; city: string | null; stateCode: string | null }> {
  const encoded = encodeURIComponent(address);
  const res = await fetch(
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${encoded}.json?access_token=${MAPBOX_TOKEN}&limit=1`
  );

  if (!res.ok) throw new Error(`Geocoding failed: ${res.status}`);

  const data = await res.json();

  if (!data.features?.length) {
    throw new Error(`No results found for address: "${address}"`);
  }

  const feature = data.features[0];
  const [lng, lat] = feature.center;

  // Parse city and state from context array
  let city: string | null = null;
  let stateCode: string | null = null;
  const context: Array<{ id: string; text: string; short_code?: string }> = feature.context ?? [];
  for (const entry of context) {
    if (!city && entry.id.startsWith("place.")) {
      city = entry.text;
    }
    if (!stateCode && entry.id.startsWith("region.")) {
      // short_code is like "US-TX" — strip the country prefix
      const sc = entry.short_code ?? "";
      stateCode = sc.includes("-") ? sc.split("-").pop()!.toUpperCase() : sc.toUpperCase() || null;
    }
  }

  return { lng, lat, placeName: feature.place_name, city, stateCode };
}

async function queryTileset(
  lng: number,
  lat: number
): Promise<Record<string, string> | null> {
  const res = await fetch(
    `https://api.mapbox.com/v4/${TILESET_ID}/tilequery/${lng},${lat}.json?geometry=polygon&limit=1&access_token=${MAPBOX_TOKEN}`
  );

  if (!res.ok) throw new Error(`Tilequery failed: ${res.status}`);

  const data = await res.json();

  if (!data.features?.length) return null;

  return data.features[0].properties;
}

export async function lookupTerritoryByAddress(
  address: string
): Promise<TerritoryLookupResult> {
  if (!MAPBOX_TOKEN) throw new Error("Missing NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN");
  if (!TILESET_ID) throw new Error("Missing NEXT_PUBLIC_MAPBOX_TILESET_ID");

  const { lng, lat, placeName, city, stateCode } = await geocodeAddress(address);
  const properties = await queryTileset(lng, lat);

  if (!properties) {
    throw new Error(
      `Address is outside all known territories. Resolved to: "${placeName}"`
    );
  }

  return {
    territoryId: String(properties.territory_id ?? ""),
    managerName: properties.manager_name ?? null,
    managerEmail: properties.manager_email ?? null,
    managerPhone: properties.manager_phone ?? null,
    managerPhoto: properties.manager_photo ?? null,
    resolvedAddress: placeName,
    city,
    stateCode,
    coordinates: { lng, lat },
  };
}

/**
 * Sync result: territory data extracted from Mapbox vector tiles.
 */
export interface TerritoryTileSyncResult {
  name: string;
  managerName: string | null;
  managerEmail: string | null;
  managerPhone: string | null;
  managerPhoto: string | null;
}

/**
 * Fetch Mapbox vector tiles at a low zoom level covering the US,
 * decode them, and extract all unique territory features with their properties.
 */
export async function syncTerritoriesFromTileset(): Promise<TerritoryTileSyncResult[]> {
  if (!MAPBOX_TOKEN) throw new Error("Missing NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN");
  if (!TILESET_ID) throw new Error("Missing NEXT_PUBLIC_MAPBOX_TILESET_ID");

  // At zoom 3, these tiles cover the continental US
  const tiles: { z: number; x: number; y: number }[] = [
    { z: 3, x: 1, y: 2 },
    { z: 3, x: 1, y: 3 },
    { z: 3, x: 2, y: 2 },
    { z: 3, x: 2, y: 3 },
  ];

  const seen = new Map<string, TerritoryTileSyncResult>();

  for (const { z, x, y } of tiles) {
    const url = `https://api.mapbox.com/v4/${TILESET_ID}/${z}/${x}/${y}.mvt?access_token=${MAPBOX_TOKEN}`;
    const res = await fetch(url);

    if (!res.ok) {
      // 404 means no data in this tile — skip
      if (res.status === 404) continue;
      throw new Error(`Vector tile fetch failed (${z}/${x}/${y}): ${res.status}`);
    }

    const buffer = await res.arrayBuffer();
    const tile = new VectorTile(new Pbf(buffer));

    // Iterate over all layers in the tile
    for (const layerName of Object.keys(tile.layers)) {
      const layer = tile.layers[layerName];
      for (let i = 0; i < layer.length; i++) {
        const feature = layer.feature(i);
        const props = feature.properties;
        const territoryId = props.territory_id != null ? String(props.territory_id) : null;

        if (!territoryId) continue;
        if (seen.has(territoryId)) continue;

        seen.set(territoryId, {
          name: String(props.name ?? territoryId),
          managerName: props.manager_name != null ? String(props.manager_name) : null,
          managerEmail: props.manager_email != null ? String(props.manager_email) : null,
          managerPhone: props.manager_phone != null ? String(props.manager_phone) : null,
          managerPhoto: props.manager_photo != null ? String(props.manager_photo) : null,
        });
      }
    }
  }

  return Array.from(seen.values());
}
