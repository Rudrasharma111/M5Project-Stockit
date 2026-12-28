import { Suspense } from "react";
import { ItemsManager } from "@/features/items/ItemsManager";


export default function ItemsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-slate-500">
          Loading inventory...
        </div>
      }
    >
      <ItemsManager />
    </Suspense>
  );
}