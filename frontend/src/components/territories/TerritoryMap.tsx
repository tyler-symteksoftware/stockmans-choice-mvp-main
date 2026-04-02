"use client";

import { useRef, useEffect } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "";
const TILESET_ID = process.env.NEXT_PUBLIC_MAPBOX_TILESET_ID ?? "";

interface TerritoryMapProps {
  className?: string;
}

export function TerritoryMap({ className }: TerritoryMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || !MAPBOX_TOKEN || !TILESET_ID) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/light-v11",
      center: [-98.5, 39.8],
      zoom: 3.5,
    });

    map.addControl(new mapboxgl.NavigationControl(), "top-right");

    map.on("load", () => {
      map.addSource("territories", {
        type: "vector",
        url: `mapbox://${TILESET_ID}`,
      });

      // Get the first layer name from the tileset
      // We add a fill layer and a line layer for the polygons
      map.addLayer({
        id: "territories-fill",
        type: "fill",
        source: "territories",
        "source-layer": TILESET_ID.split(".").pop() ?? TILESET_ID,
        paint: {
          "fill-color": "#3b82f6",
          "fill-opacity": 0.15,
        },
      });

      map.addLayer({
        id: "territories-line",
        type: "line",
        source: "territories",
        "source-layer": TILESET_ID.split(".").pop() ?? TILESET_ID,
        paint: {
          "line-color": "#2563eb",
          "line-width": 1.5,
          "line-opacity": 0.7,
        },
      });
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  if (!MAPBOX_TOKEN || !TILESET_ID) {
    return (
      <div className={className}>
        <p className="text-sm text-[var(--ink-muted)]">
          Map unavailable: missing Mapbox configuration.
        </p>
      </div>
    );
  }

  return <div ref={containerRef} className={className} />;
}
