"use client";

import { useEffect, useRef, useState } from "react";
import { setOptions, importLibrary } from "@googlemaps/js-api-loader";
import { Alert } from "@/components/ui/Alert";
import { getErrorMessage } from "@/lib/format";

const API_KEY = (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "").trim();
const WAREHOUSE_NAME =
  (process.env.NEXT_PUBLIC_WAREHOUSE_NAME ?? "").trim() || "Stockit Main Warehouse";
const LAT_RAW = (process.env.NEXT_PUBLIC_WAREHOUSE_LAT ?? "").trim();
const LNG_RAW = (process.env.NEXT_PUBLIC_WAREHOUSE_LNG ?? "").trim();
const LAT = Number(LAT_RAW);
const LNG = Number(LNG_RAW);

const HAS_KEY = API_KEY.length > 0;
const HAS_COORDS =
  LAT_RAW !== "" && LNG_RAW !== "" && Number.isFinite(LAT) && Number.isFinite(LNG);

let mapsConfigured = false;

export function WarehouseMap() {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!HAS_KEY || !HAS_COORDS) return;

    let active = true;
    const win = window as Window & { gm_authFailure?: () => void };
    win.gm_authFailure = () => {
      if (!active) return;
      setStatus("error");
      setError(
        "Google Maps authentication failed. Please verify the API key or billing settings.",
      );
    };

    if (!mapsConfigured) {
      setOptions({ key: API_KEY, v: "weekly" });
      mapsConfigured = true;
    }

    Promise.all([importLibrary("maps"), importLibrary("marker")])
      .then(([mapsLib, markerLib]) => {
        if (!active || !mapRef.current) return;

        const position = { lat: LAT, lng: LNG };
        const MapConstructor = mapsLib.Map as new (
          el: HTMLElement,
          opts: Record<string, unknown>,
        ) => unknown;
        const MarkerConstructor = markerLib.Marker as new (
          opts: Record<string, unknown>,
        ) => unknown;

        const map = new MapConstructor(mapRef.current, {
          center: position,
          zoom: 15,
          streetViewControl: false,
        });

        new MarkerConstructor({
          position,
          map,
          title: WAREHOUSE_NAME,
        });

        setStatus("ready");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setStatus("error");
        setError(getErrorMessage(err, "Failed to load Google Maps."));
      });

    return () => {
      active = false;
      delete win.gm_authFailure;
    };
  }, []);

  if (!HAS_KEY || !HAS_COORDS) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 space-y-2">
        <p className="font-semibold">Warehouse map configuration is incomplete.</p>
        <ul className="list-disc pl-5 text-xs space-y-1">
          <li>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ({HAS_KEY ? "set" : "missing"})</li>
          <li>NEXT_PUBLIC_WAREHOUSE_NAME ({WAREHOUSE_NAME})</li>
          <li>NEXT_PUBLIC_WAREHOUSE_LAT ({HAS_COORDS ? "set" : "missing/invalid"})</li>
          <li>NEXT_PUBLIC_WAREHOUSE_LNG ({HAS_COORDS ? "set" : "missing/invalid"})</li>
        </ul>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{WAREHOUSE_NAME}</h2>
          <p className="text-xs text-slate-500">
            Coordinates: {LAT.toFixed(4)}, {LNG.toFixed(4)}
          </p>
        </div>
        <a
          href={`https://www.google.com/maps?q=${LAT},${LNG}`}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Open in Google Maps
        </a>
      </div>

      <Alert kind="error" message={error} />

      <div className="relative h-[420px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm">
        {status === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-slate-500 animate-pulse">
            Loading map...
          </div>
        )}
        <div ref={mapRef} className="h-full w-full" />
      </div>
    </div>
  );
}