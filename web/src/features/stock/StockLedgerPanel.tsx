"use client";

import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { getItemsApi } from "@/features/items/itemsApi";
import { LedgerTable } from "@/features/stock/LedgerTable";
import { SellForm } from "@/features/stock/SellForm";
import { getStockLedgerApi } from "@/features/stock/StockLedgerApi";
import { getUsersApi } from "@/features/users/usersApi";
import { getErrorMessage } from "@/lib/format";
import { Item } from "@/types/item.types";
import { StockLedgerEntry } from "@/types/stock-ledger.types";

export function StockLedgerPanel() {
  const [items, setItems] = useState<Item[]>([]);
  const [entries, setEntries] = useState<StockLedgerEntry[]>([]);
  const [userNames, setUserNames] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      getItemsApi(1, 100),
      getStockLedgerApi(),
      getUsersApi().catch(() => []),
    ])
      .then(([itemsRes, ledgerRes, usersList]) => {
        if (!active) return;
        setItems(itemsRes.items);
        setEntries(ledgerRes);

        const map: Record<number, string> = {};
        for (const u of usersList) {
          map[u.id] = u.name;
        }
        setUserNames(map);
      })
      .catch((err) => {
        if (active)
          setError(getErrorMessage(err, "Failed to load stock ledger"));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function handleRecorded(entry: StockLedgerEntry, updatedQuantity: number) {
    setEntries((prev) => [entry, ...prev]);
    setItems((prev) =>
      prev.map((item) =>
        item.id === entry.itemId
          ? { ...item, quantity: updatedQuantity }
          : item,
      ),
    );
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 animate-pulse">
        Loading stock ledger...
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <Alert kind="error" message={error} />
      <SellForm items={items} onRecorded={handleRecorded} />
      <LedgerTable entries={entries} items={items} userNames={userNames} />
    </div>
  );
}
