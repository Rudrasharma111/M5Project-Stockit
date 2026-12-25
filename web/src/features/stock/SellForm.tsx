"use client";

import { type FormEvent, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field, inputClass } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { createStockLedgerEntryApi } from "@/features/stock/StockLedgerApi";
import { getErrorMessage } from "@/lib/format";
import type { Item } from "@/types/item.types";
import type { StockLedgerEntry } from "@/types/stock-ledger.types";

export function SellForm({
  items,
  onRecorded,
}: {
  items: Item[];
  onRecorded: (entry: StockLedgerEntry, updatedQuantity: number) => void;
}) {
  const [category, setCategory] = useState("");
  const [itemId, setItemId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const categories = [...new Set(items.map((item) => item.category))].sort();
  const shownItems = category ? items.filter((item) => item.category === category) : items;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const res = await createStockLedgerEntryApi({ itemId: Number(itemId), type: "OUT", quantity });
      onRecorded(res.entry, res.updatedQuantity);
      setQuantity(1);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to record stock movement"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <SurfaceCard className="p-5">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Record Stock Out</h2>
        <Alert kind="error" message={error} />

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Category" htmlFor="sell-category">
            <Select
              id="sell-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setItemId("");
              }}
              className={inputClass}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </Field>

          <Field label="Item" htmlFor="sell-item">
            <Select
              id="sell-item"
              value={itemId}
              onChange={(e) => setItemId(e.target.value)}
              required
              className={inputClass}
            >
              <option value="">Select item...</option>
              {shownItems.map((item) => (
                <option key={item.id} value={item.id} disabled={item.quantity === 0}>
                  {item.name} ({item.quantity})
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Quantity" htmlFor="sell-qty">
            <input
              id="sell-qty"
              type="number"
              min={1}
              max={10000}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              required
              className={inputClass}
            />
          </Field>
        </div>

        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "Recording..." : "Record Stock Out"}
        </Button>
      </form>
    </SurfaceCard>
  );
}