"use client";

import { type FormEvent, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field, inputClass } from "@/components/ui/Field";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { createItemApi, updateItemApi } from "./itemsApi";
import { getErrorMessage } from "@/lib/format";
import { Item } from "@/types/types";

export function ItemForm({
  editingItem,
  canEditQuantity,
  onSaved,
  onCancel,
}: {
  editingItem: Item | null;
  canEditQuantity: boolean;
  onSaved: (message: string) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(editingItem?.name ?? "");
  const [category, setCategory] = useState(editingItem?.category ?? "");
  const [quantity, setQuantity] = useState(editingItem?.quantity ?? 1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault(); // stop page reload
    setError(null);
    setSaving(true);

    const data = { name: name.trim(), category: category.trim() };

    try {
      if (editingItem) {
        // Send quantity only if it changed (undefined is not sent)
        const newQuantity =
          quantity === editingItem.quantity ? undefined : quantity;
        await updateItemApi(editingItem.id, { ...data, quantity: newQuantity });
        onSaved(`Updated "${data.name}".`);
      } else {
        await createItemApi({ ...data, quantity });
        onSaved(`Added "${data.name}".`);
      }
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save item"));
    } finally {
      setSaving(false);
    }
  }
  //
  return (
    <SurfaceCard className="p-5">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          {editingItem ? "Edit Item" : "Add New Item"}
        </h2>

        <Alert kind="error" message={error} />

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Item Name" htmlFor="item-name">
            <input
              id="item-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className={inputClass}
            />
          </Field>

          <Field label="Category" htmlFor="item-category">
            <input
              id="item-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className={inputClass}
            />
          </Field>

          <Field label="Quantity" htmlFor="item-qty">
            <input
              id="item-qty"
              type="number"
              min={editingItem ? 0 : 1}
              max={editingItem ? undefined : 10000}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              disabled={Boolean(editingItem) && !canEditQuantity}
              required
              className={inputClass}
            />
          </Field>
        </div>

        <div className="flex gap-3">
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </SurfaceCard>
  );
}
