"use client";

import { FormEvent, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Field, inputClass } from "@/components/ui/Field";
import { createStockLedgerEntryApi } from "@/features/stock/StockLedgerApi";
import { getErrorMessage } from "@/lib/format";
import { Item } from "@/types/item.types";
import { StockLedgerEntry } from "@/types/stock-ledger.types";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";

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
      window.gtag?.("event", "stock_out_recorded", {
        itemId: parsedId,
        quantity: parsedQty,
      });
      setSuccess(
        `Recorded -${parsedQty} units. Remaining stock: ${res.updatedQuantity}.`,
      );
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
        <h2 className="text-base font-semibold text-slate-900">
          Record Stock Out
        </h2>
        <p className="text-xs text-slate-500">
          Record outgoing stock and update inventory levels instantly.
        </p>
      </div>

      <Alert kind="error" message={error} />
      <Alert kind="success" message={success} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Field label="Item" htmlFor="sell-item">
          <Select
            id="sell-item"
            value={itemId}
            onChange={(e) => setItemId(e.target.value)}
            className={inputClass}
          >
            <option value="">Select item...</option>
            {items.map((item) => {
              return (
                <option
                  key={item.id}
                  value={item.id}
                  disabled={item.quantity <= 0}
                >
                  {item.name}
                </option>
              );
            })}
          </Select>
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

        <Field label="Current Stock" htmlFor="sell-current-qty">
          <input
            id="sell-current-qty"
            type="text"
            value={selectedItem ? String(selectedItem.quantity) : ""}
            disabled
            placeholder="â€”"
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

      <Button type="submit" disabled={submitting}>
        {submitting ? "Recording..." : "Record Stock Out"}
      </Button>
    </form>
  );
}
