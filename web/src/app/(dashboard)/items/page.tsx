import { Suspense } from "react";
import { ItemsTable } from "@/features/items/ItemsTable";

export const instant = false;

export default function ItemsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-gray-500">
          Loading inventory...
        </div>
      }
    >
      <ItemsTable />
    </Suspense>
  );
}