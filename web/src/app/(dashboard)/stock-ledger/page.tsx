export const instant = false;

import { StockLedgerPanel } from "@/features/stock-ledger/StockLedgerPanel";

export default function StockLedgerPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0f3d3e]">Sell &amp; Ledger</h1>
        <p className="mt-1 text-sm text-slate-500">
          Sell or deduct outgoing stock (OUT) and track all incoming Restock
          (IN) and outgoing (OUT) history in one place.
        </p>
      </div>

      <StockLedgerPanel />
    </div>
  );
}