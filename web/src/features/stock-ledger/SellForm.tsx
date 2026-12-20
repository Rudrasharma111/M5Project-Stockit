"use client";

import { FormEvent, useMemo, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Field, inputClass } from "@/components/ui/Field";
import { createStockLedgerEntryApi } from "@/features/stock-ledger/stockLedgerApi";
import { trackEvent } from "@/lib/analytics";
import { getErrorMessage } from "@/lib/format";
import { Item } from "@/types/item.types";
import { StockLedgerEntry } from "@/types/stock-ledger.types";

export function SellForm({
  items,
  onRecorded,
}: {
  items: Item[];
  onRecorded: (entry: StockLedgerEntry, updatedQuantity: number) => void;
}) {
  const [itemId, setItemId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const selectedItem = items.find((item) => item.id === Number(itemId));

  const duplicateNames = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const key = item.name.trim().toLowerCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [items]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsedId = Number(itemId);
    const parsedQty = Number(quantity);
    if (!parsedId) return setError("Please select an item.");
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      return setError("Quantity must be a whole number of at least 1.");
    }

    setSubmitting(true);
    try {
      const res = await createStockLedgerEntryApi({
        itemId: parsedId,
        type: "OUT",
        quantity: parsedQty,
      });
      onRecorded(res.entry, res.updatedQuantity);
      trackEvent("stock_out_recorded", { itemId: parsedId, quantity: parsedQty });
      setSuccess(`Recorded -${parsedQty} units. Remaining stock: ${res.updatedQuantity}.`);
      setQuantity("1");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to record stock movement"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div>
        <h2 className="text-base font-semibold text-slate-900">Record Stock Out</h2>
        <p className="text-xs text-slate-500">
          Record outgoing stock and update inventory levels instantly.
        </p>
      </div>

      <Alert kind="error" message={error} />
      <Alert kind="success" message={success} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Field label="Item" htmlFor="sell-item">
          <select
            id="sell-item"
            value={itemId}
            onChange={(e) => setItemId(e.target.value)}
            className={inputClass}
          >
            <option value="">Select item...</option>
            {items.map((item) => {
              const isDup = (duplicateNames.get(item.name.trim().toLowerCase()) ?? 0) > 1;
              return (
                <option key={item.id} value={item.id} disabled={item.quantity <= 0}>
                  {isDup ? `${item.name} — ${item.brand}` : item.name}
                </option>
              );
            })}
          </select>
        </Field>

        <Field label="Category" htmlFor="sell-category">
          <input
            id="sell-category"
            type="text"
            value={selectedItem?.category ?? ""}
            disabled
            placeholder="Select an item"
            className={`${inputClass} bg-slate-50 text-slate-600 cursor-not-allowed`}
          />
        </Field>

        <Field label="Brand" htmlFor="sell-brand">
          <input
            id="sell-brand"
            type="text"
            value={selectedItem?.brand ?? ""}
            disabled
            placeholder="Select an item"
            className={`${inputClass} bg-slate-50 text-slate-600 cursor-not-allowed`}
          />
        </Field>

        <Field label="Current Stock" htmlFor="sell-current-qty">
          <input
            id="sell-current-qty"
            type="text"
            value={selectedItem ? String(selectedItem.quantity) : ""}
            disabled
            placeholder="—"
            className={`${inputClass} bg-slate-50 text-slate-600 cursor-not-allowed`}
          />
        </Field>

        <Field label="Quantity" htmlFor="sell-qty">
          <input
            id="sell-qty"
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className={inputClass}
          />
        </Field>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-[#0F3D3E] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0A2E2F] disabled:opacity-50"
      >
        {submitting ? "Recording..." : "Record Stock Out"}
      </button>
    </form>
  );
}