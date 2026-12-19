export const instant = false;

import { WarehouseMap } from "@/features/warehouse/WarehouseMap";

export default function WarehousePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0F3D3E]">
          Inventory Location
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Live warehouse location powered by Google Maps JavaScript API and
          Geocoding.
        </p>
      </div>

      <WarehouseMap />
    </div>
  );
}