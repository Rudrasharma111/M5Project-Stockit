"use client";
// Stock page: loads items (FastAPI :8000) and history (NestJS :4000).
import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { getAllItemsApi } from "@/features/items/itemsApi";
import { LedgerTable } from "@/features/stock/LedgerTable";
import { SellForm } from "@/features/stock/SellForm";
import { getErrorMessage } from "@/lib/format";
import { Item, StockLedgerEntry } from "@/types/types";
import { getStockLedgerApi } from "./stockLedgerApi";

export function StockLedgerPanel() {
  const [items, setItems] = useState<Item[]>([]);
  const [entries, setEntries] = useState<StockLedgerEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Get fresh items and history from the server
  function loadData() {
    Promise.all([getAllItemsApi(), getStockLedgerApi()])
      .then(([allItems, ledger]) => {setItems(allItems);setEntries(ledger);})
      .catch((err) => setError(getErrorMessage(err, "Failed to load stock ledger")));
  }

  // Load once, when the page opens
  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      <Alert kind="error" message={error} />
      <SellForm items={items} onRecorded={loadData} />
      <LedgerTable entries={entries} />
    </div>
  );
}