"use client";

import { useEffect, useRef, useState } from "react";
import { getItemsApi } from "@/features/items/itemsApi";

interface LatLngLiteral {
  lat: number;
  lng: number;
}

interface GMap {
  panTo: (pos: LatLngLiteral) => void;
  setZoom: (zoom: number) => void;
}

interface GMarker {
  addListener: (eventName: string, handler: () => void) => void;
}

interface GInfoWindow {
  open: (map: GMap, anchor?: GMarker) => void;
}

interface GGeocoderResult {
  formatted_address?: string;
}

interface GGeocoder {
  geocode: (
    request: { location: LatLngLiteral },
    callback: (results: GGeocoderResult[] | null, status: string) => void,
  ) => void;
}

interface GoogleMapsNamespace {
  Map: new (
    el: HTMLElement,
    options: {
      center: LatLngLiteral;
      zoom: number;
      mapTypeControl?: boolean;
      streetViewControl?: boolean;
      fullscreenControl?: boolean;
    },
  ) => GMap;
  Marker: new (options: {
    position: LatLngLiteral;
    map: GMap;
    title?: string;
  }) => GMarker;
  InfoWindow: new (options: { content: string }) => GInfoWindow;
  Geocoder?: new () => GGeocoder;
}


const RAW_API_KEY = (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "").trim();
const WAREHOUSE_NAME =
  (process.env.NEXT_PUBLIC_WAREHOUSE_NAME ?? "").trim() ||
  "Stockit Main Inventory";
const RAW_LAT = (process.env.NEXT_PUBLIC_WAREHOUSE_LAT ?? "").trim();
const RAW_LNG = (process.env.NEXT_PUBLIC_WAREHOUSE_LNG ?? "").trim();

const PARSED_LAT = Number(RAW_LAT);
const PARSED_LNG = Number(RAW_LNG);

const HAS_KEY = RAW_API_KEY.length > 0;
const HAS_COORDS =
  RAW_LAT.length > 0 &&
  RAW_LNG.length > 0 &&
  Number.isFinite(PARSED_LAT) &&
  Number.isFinite(PARSED_LNG) &&
  PARSED_LAT >= -90 &&
  PARSED_LAT <= 90 &&
  PARSED_LNG >= -180 &&
  PARSED_LNG <= 180;

let mapsLoaderPromise: Promise<GoogleMapsNamespace> | null = null;

function getGoogleMapsNamespace(): GoogleMapsNamespace | undefined {
  if (typeof window === "undefined") return undefined;
  const win = window as unknown as { google?: { maps?: GoogleMapsNamespace } };
  return win.google?.maps;
}

function loadGoogleMaps(apiKey: string): Promise<GoogleMapsNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps can only load in browser."));
  }

  const existingMaps = getGoogleMapsNamespace(); if (existingMaps) { return Promise.resolve(existingMaps); }

  if (mapsLoaderPromise) {
    return mapsLoaderPromise;
  }

  mapsLoaderPromise = new Promise<GoogleMapsNamespace>((resolve, reject) => {
    const existing = document.getElementById(
      "stockit-google-maps-script",
    ) as HTMLScriptElement | null;

    if (existing) {
      existing.addEventListener("load", () => {
        const readyMaps = getGoogleMapsNamespace(); if (readyMaps) resolve(readyMaps);
        else {
          mapsLoaderPromise = null;
          reject(new Error("Google Maps SDK loaded without maps namespace."));
        }
      });
      existing.addEventListener("error", () => {
        mapsLoaderPromise = null;
        reject(new Error("Failed to load Google Maps script."));
      });
      return;
    }

    const script = document.createElement("script");
    script.id = "stockit-google-maps-script";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      const loadedMaps = getGoogleMapsNamespace(); if (loadedMaps) { resolve(loadedMaps);
      } else {
        mapsLoaderPromise = null;
        reject(new Error("Google Maps API initialized without maps object."));
      }
    };

    script.onerror = () => {
      mapsLoaderPromise = null;
      reject(
        new Error(
          "Could not load Google Maps. Check NEXT_PUBLIC_GOOGLE_MAPS_API_KEY and your internet connection.",
        ),
      );
    };

    document.head.appendChild(script);
  });

  return mapsLoaderPromise;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildInfoContent(name: string, lat: number, lng: number): string {
  return `<div style="font-family:Arial,sans-serif;padding:2px 4px;line-height:1.4;">
    <strong style="font-size:13px;color:#0f172a;">${escapeHtml(name)}</strong>
    <div style="font-size:11px;color:#475569;margin-top:2px;">Primary Inventory Hub</div>
    <div style="font-size:11px;color:#64748b;margin-top:2px;">${lat.toFixed(4)}, ${lng.toFixed(4)}</div>
  </div>`;
}

export function WarehouseMap() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<GMap | null>(null);

  const [mapState, setMapState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [mapError, setMapError] = useState("");
  const [addressState, setAddressState] = useState<{
    status: "loading" | "ready" | "error";
    text: string;
  }>({ status: "loading", text: "" });
  const [totalItems, setTotalItems] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    getItemsApi(1, 1)
      .then((data) => {
        if (active) setTotalItems(data.total);
      })
      .catch(() => {
        if (active) setTotalItems(null);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!HAS_KEY || !HAS_COORDS) return;

    let active = true;
    const cacheKey = `stockit_geocode_${PARSED_LAT}_${PARSED_LNG}`;

    loadGoogleMaps(RAW_API_KEY)
      .then((maps) => {
        if (!active || !mapContainerRef.current) return;

        const position: LatLngLiteral = { lat: PARSED_LAT, lng: PARSED_LNG };
        const map = new maps.Map(mapContainerRef.current, {
          center: position,
          zoom: 15,
          mapTypeControl: true,
          streetViewControl: false,
          fullscreenControl: true,
        });
        mapInstanceRef.current = map;

        const marker = new maps.Marker({
          position,
          map,
          title: WAREHOUSE_NAME,
        });

        const infoWindow = new maps.InfoWindow({
          content: buildInfoContent(WAREHOUSE_NAME, PARSED_LAT, PARSED_LNG),
        });

        infoWindow.open(map, marker);
        marker.addListener("click", () => {
          infoWindow.open(map, marker);
        });

        setMapState("ready");

        let cachedAddress = "";
        try {
          cachedAddress = sessionStorage.getItem(cacheKey) ?? "";
        } catch {
          cachedAddress = "";
        }

        if (cachedAddress) {
          setAddressState({ status: "ready", text: cachedAddress });
          return;
        }

        if (!maps.Geocoder) {
          setAddressState({
            status: "error",
            text: "Geocoding API unavailable; showing pinned coordinates.",
          });
          return;
        }

        const geocoder = new maps.Geocoder();
        geocoder.geocode({ location: position }, (results, status) => {
          if (!active) return;

          if (status === "OK" && results && results[0]?.formatted_address) {
            const formatted = results[0].formatted_address;
            try {
              sessionStorage.setItem(cacheKey, formatted);
            } catch {
              // Ignore storage quota errors.
            }
            setAddressState({ status: "ready", text: formatted });
          } else {
            setAddressState({
              status: "error",
              text: `Reverse geocoding returned ${status}. Map marker is active using coordinates.`,
            });
          }
        });
      })
      .catch((err) => {
        if (!active) return;
        setMapState("error");
        setMapError(
          err instanceof Error
            ? err.message
            : "Failed to load Google Maps JavaScript API.",
        );
      });

    return () => {
      active = false;
    };
  }, []);

  function handleRecenter() {
    if (!mapInstanceRef.current || !HAS_COORDS) return;
    mapInstanceRef.current.panTo({ lat: PARSED_LAT, lng: PARSED_LNG });
    mapInstanceRef.current.setZoom(15);
  }

  const externalMapsUrl = HAS_COORDS
    ? `https://www.google.com/maps?q=${PARSED_LAT},${PARSED_LNG}`
    : "https://www.google.com/maps";

  if (!HAS_KEY || !HAS_COORDS) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 shadow-sm">
        <h2 className="text-base font-semibold">
          Google Maps Setup Required in web/.env.local
        </h2>
        <p className="mt-1 text-amber-800">
          Add your Google Maps Demo Key and inventory coordinates to{" "}
          <span className="font-mono font-semibold">web/.env.local</span>, then
          restart <span className="font-mono">npm run dev</span>:
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5 font-mono text-xs text-amber-900">
          <li>
            NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ({HAS_KEY ? "set" : "missing"})
          </li>
          <li>NEXT_PUBLIC_WAREHOUSE_NAME ({WAREHOUSE_NAME})</li>
          <li>
            NEXT_PUBLIC_WAREHOUSE_LAT ({HAS_COORDS ? "set" : "missing/invalid"})
          </li>
          <li>
            NEXT_PUBLIC_WAREHOUSE_LNG ({HAS_COORDS ? "set" : "missing/invalid"})
          </li>
        </ul>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.75fr)_minmax(340px,1fr)]">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3">
          <div>
            <h2 className="text-sm font-semibold text-[#0f3d3e]">
              {WAREHOUSE_NAME}
            </h2>
            <p className="text-xs text-slate-500">
              Live Google Maps JavaScript API marker
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRecenter}
              disabled={mapState !== "ready"}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50"
            >
              Recenter Pin
            </button>
            <a
              href={externalMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-[#0F3D3E] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#0A2E2F]"
            >
              Open in Google Maps
            </a>
          </div>
        </div>

        <div className="relative h-[420px] w-full bg-slate-100">
          <div ref={mapContainerRef} className="h-full w-full" />

          {mapState === "loading" && (
            <div className="absolute inset-0 flex animate-pulse flex-col items-center justify-center bg-slate-100 text-sm text-slate-500">
              <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#0F3D3E] border-t-transparent" />
              <span className="mt-2">Loading Google Maps...</span>
            </div>
          )}

          {mapState === "error" && (
            <div className="absolute inset-0 flex items-center justify-center bg-red-50 p-6 text-center text-sm text-red-700">
              {mapError}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Location Summary
          </h3>
          <p className="mt-2 text-lg font-semibold text-[#0f3d3e]">
            {WAREHOUSE_NAME}
          </p>

          <div className="mt-4 space-y-3 text-sm">
            <div>
              <span className="block text-xs font-medium text-slate-500">
                Reverse-Geocoded Address
              </span>
              {addressState.status === "loading" ? (
                <div className="mt-1 h-4 w-3/4 animate-pulse rounded bg-slate-200" />
              ) : (
                <p className="mt-0.5 text-slate-800">{addressState.text}</p>
              )}
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-500">
                Coordinates
              </span>
              <p className="mt-0.5 font-mono text-xs text-slate-700">
                {PARSED_LAT.toFixed(5)}, {PARSED_LNG.toFixed(5)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Tracked Inventory Snapshot
          </h3>
          <p className="mt-2 text-3xl font-bold text-[#0f3d3e]">
            {totalItems === null ? "-" : totalItems}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Active catalog products managed at this location via FastAPI{" "}
            <span className="font-mono">/items</span>.
          </p>
        </div>
      </div>
    </div>
  );
}