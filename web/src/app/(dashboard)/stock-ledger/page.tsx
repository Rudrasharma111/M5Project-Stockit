import { StockLedgerPanel } from "@/features/stock-ledger/StockLedgerPanel";

export default function StockLedgerPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Stock Ledger</h1>
        <p className="mt-1 text-sm text-gray-500">
          Track stock IN/OUT adjustments and review incoming restock audit
          entries.
        </p>
      </div>

      <StockLedgerPanel />
    </div>
  );
}