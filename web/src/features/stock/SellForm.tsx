"use client";
// Record Stock Out form. Calls NestJS (:4000) POST /stock-ledger.
import { type FormEvent, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field, inputClass } from "@/components/ui/Field";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { getErrorMessage } from "@/lib/format";
import type { Item } from "@/types/types";
import { createStockLedgerEntryApi } from "./stockLedgerApi";

type Props = { items: Item[]; onRecorded: () => void };

export function SellForm({ items, onRecorded }: Props) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Capital or small letters and extra spaces do not matter
  const clean = (text: string) => text.trim().toLowerCase();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    // Step 1: find the typed item in our list
    const item = items.find((i) => clean(i.name) === clean(name) && clean(i.category) === clean(category));
    if (!item) {
      setError("No item found with this name and category.");
      return;
    }

    // Step 2: check the stock
    if (quantity > item.quantity) {
      setError(`Only ${item.quantity} in stock.`);
      return;
    }

    // Step 3: record the sale (the server checks the stock again)
    setSaving(true);
    try {
      await createStockLedgerEntryApi({ itemId: item.id, type: "OUT", quantity });
      onRecorded(); // tell the panel to load fresh data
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
          <Field label="Item Name" htmlFor="sell-name">
            <input id="sell-name" value={name} onChange={(e) => setName(e.target.value)} required className={inputClass} />
          </Field>

          <Field label="Category" htmlFor="sell-category">
            <input id="sell-category" value={category} onChange={(e) => setCategory(e.target.value)} required className={inputClass} />
          </Field>

          <Field label="Quantity" htmlFor="sell-qty">
            <input id="sell-qty" type="number" min={1} max={10000} required className={inputClass}
              value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
          </Field>
        </div>

        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "Recording..." : "Record Stock Out"}
        </Button>
      </form>
    </SurfaceCard>
  );
}