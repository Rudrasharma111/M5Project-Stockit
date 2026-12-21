"use client";

import { FormEvent, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Field, inputClass } from "@/components/ui/Field";
import { createRestockOrderApi } from "@/features/restock-orders/restockOrdersApi";
import { getErrorMessage } from "@/lib/format";
import { Item } from "@/types/item.types";
import { RestockOrder } from "@/types/restock-order.types";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";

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
          <Select
            id="restock-item"
            value={itemId}
            onChange={(e) => setItemId(e.target.value)}
            className={inputClass}
          >
            <option value="">Select item...</option>
            {items.map((item) => {
              return (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              );
            })}
          </Select>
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

      <Button type="submit" variant="primary" disabled={submitting || items.length === 0}>{submitting ? "Creating..." : "Create Request"}</Button>
    </form>
  );
}