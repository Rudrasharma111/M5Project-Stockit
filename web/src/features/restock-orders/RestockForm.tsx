"use client";

import { FormEvent, useMemo, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Field, inputClass } from "@/components/ui/Field";
import { createRestockOrderApi } from "@/features/restock-orders/restockOrdersApi";
import { getErrorMessage } from "@/lib/format";
import { Item } from "@/types/item.types";
import { RestockOrder } from "@/types/restock-order.types";

export function RestockForm({
  items,
  onCreated,
}: {
  items: Item[];
  onCreated: (order: RestockOrder) => void;
}) {
  const [itemId, setItemId] = useState("");
  const [requestedQty, setRequestedQty] = useState("10");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

    const parsedId = Number(itemId);
    const parsedQty = Number(requestedQty);
    if (!parsedId) return setError("Please select an item.");
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      return setError("Requested quantity must be a whole number of at least 1.");
    }

    setSubmitting(true);
    try {
      const created = await createRestockOrderApi({
        itemId: parsedId,
        requestedQty: parsedQty,
      });
      onCreated(created);
      setItemId("");
      setRequestedQty("10");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to create restock order"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 className="text-base font-semibold text-slate-900">New Restock Request</h2>
      <Alert kind="error" message={error} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Field label="Item" htmlFor="restock-item">
          <select
            id="restock-item"
            value={itemId}
            onChange={(e) => setItemId(e.target.value)}
            className={inputClass}
          >
            <option value="">Select item...</option>
            {items.map((item) => {
              const isDup = (duplicateNames.get(item.name.trim().toLowerCase()) ?? 0) > 1;
              return (
                <option key={item.id} value={item.id}>
                  {isDup ? `${item.name} — ${item.brand}` : item.name}
                </option>
              );
            })}
          </select>
        </Field>

        <Field label="Category" htmlFor="restock-category">
          <input
            id="restock-category"
            type="text"
            value={selectedItem?.category ?? ""}
            disabled
            placeholder="Select an item"
            className={`${inputClass} bg-slate-50 text-slate-600 cursor-not-allowed`}
          />
        </Field>

        <Field label="Brand" htmlFor="restock-brand">
          <input
            id="restock-brand"
            type="text"
            value={selectedItem?.brand ?? ""}
            disabled
            placeholder="Select an item"
            className={`${inputClass} bg-slate-50 text-slate-600 cursor-not-allowed`}
          />
        </Field>

        <Field label="Current Stock" htmlFor="restock-current-qty">
          <input
            id="restock-current-qty"
            type="text"
            value={selectedItem ? String(selectedItem.quantity) : ""}
            disabled
            placeholder="—"
            className={`${inputClass} bg-slate-50 text-slate-600 cursor-not-allowed`}
          />
        </Field>

        <Field label="Quantity" htmlFor="restock-qty">
          <input
            id="restock-qty"
            type="number"
            min={1}
            value={requestedQty}
            onChange={(e) => setRequestedQty(e.target.value)}
            className={inputClass}
          />
        </Field>
      </div>

      <button
        type="submit"
        disabled={submitting || items.length === 0}
        className="rounded-lg bg-[#0F3D3E] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0A2E2F] disabled:opacity-50"
      >
        {submitting ? "Creating..." : "Create Request"}
      </button>
    </form>
  );
}