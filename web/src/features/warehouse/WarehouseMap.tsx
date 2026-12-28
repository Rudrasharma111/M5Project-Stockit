"use client";

import { useEffect, useRef } from "react";
import { importLibrary, setOptions } from "@googlemaps/js-api-loader";

const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
const LAT = Number(process.env.NEXT_PUBLIC_WAREHOUSE_LAT);
const LNG = Number(process.env.NEXT_PUBLIC_WAREHOUSE_LNG);

export function WarehouseMap() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!KEY || !ref.current || !Number.isFinite(LAT) || !Number.isFinite(LNG)) return;

    setOptions({ key: KEY, v: "weekly" });
    Promise.all([importLibrary("maps"), importLibrary("marker")]).then(([maps, marker]) => {
      if (!ref.current) return;
      const pos = { lat: LAT, lng: LNG };
      const map = new maps.Map(ref.current, { center: pos, zoom: 15 });
      new marker.Marker({ position: pos, map });
    });
  }, []);

  return <div ref={ref} className="h-[420px] w-full rounded-xl border bg-slate-100" />;
}