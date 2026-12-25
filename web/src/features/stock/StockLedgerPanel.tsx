"use client";

import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { getItemsApi } from "@/features/items/itemsApi";
import { LedgerTable } from "@/features/stock/LedgerTable";
import { SellForm } from "@/features/stock/SellForm";
import { getStockLedgerApi } from "@/features/stock/StockLedgerApi";
import { getErrorMessage } from "@/lib/format";
import { Item } from "@/types/item.types";
import { StockLedgerEntry } from "@/types/stock-ledger.types";

export function StockLedgerPanel() {
  const [items, setItems] = useState<Item[]>([]);
  const [entries, setEntries] = useState<StockLedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getItemsApi(1, 100), getStockLedgerApi()])
      .then(([itemPage, ledger]) => {
        setItems(itemPage.items);
        setEntries(ledger);
      })
      .catch((err) => setError(getErrorMessage(err, "Failed to load stock ledger")))
      .finally(() => setLoading(false));
  }, []);

  function handleRecorded(entry: StockLedgerEntry, updatedQuantity: number) {
    setEntries((prev) => [entry, ...prev]);
    setItems((prev) =>
      prev.map((item) =>
        item.id === entry.itemId ? { ...item, quantity: updatedQuantity } : item,
      ),
    );
  }

  if (loading) return <p className="text-sm text-slate-500">Loading...</p>;

  return (
    <div className="space-y-6">
      <Alert kind="error" message={error} />
      <SellForm items={items} onRecorded={handleRecorded} />
      <LedgerTable entries={entries} />
    </div>
  );
}