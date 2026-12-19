export const instant = false;

import { RestockBoard } from "@/features/restock-orders/RestockBoard";

export default function RestockBoardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0f3d3e]">Restock Board</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage incoming restock requests across Kanban stages. Moving an order
          to Received adds stock and logs an IN entry in Sell &amp; Ledger.
        </p>
      </div>

      <RestockBoard />
    </div>
  );
}