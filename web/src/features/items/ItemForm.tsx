"use client";

import { FormEvent, useMemo, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Field, inputClass } from "@/components/ui/Field";
import { createItemApi, updateItemApi } from "@/features/items/itemsApi";
import { getErrorMessage } from "@/lib/format";
import { Item } from "@/types/item.types";
import { Button } from "@/components/ui/Button";
import { SurfaceCard } from "@/components/ui/SurfaceCard";

function capFirst(value: string): string {
  const cleaned = value.trim().replace(/\s+/g, " ");
  return cleaned ? cleaned[0].toUpperCase() + cleaned.slice(1) : cleaned;
}

export function ItemForm({
  editingItem,
  existingItems = [],
  canEditQuantity,
  onSaved,
  onCancel,
}: {
  editingItem: Item | null;
  existingItems?: Item[];
  canEditQuantity: boolean;
  onSaved: (message: string) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(editingItem?.name ?? "");
  const [category, setCategory] = useState(editingItem?.category ?? "");
  const [quantity, setQuantity] = useState(String(editingItem?.quantity ?? 1));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isQtyReadOnly = Boolean(editingItem && !canEditQuantity);

  const categorySuggestions = useMemo(() => {
    const dynamic = existingItems.map((i) => i.category.trim()).filter(Boolean);
    return Array.from(new Set(dynamic));
  }, [existingItems]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const parsedQty = isQtyReadOnly ? editingItem!.quantity : Number(quantity);

    if (!name.trim() || !category.trim()) {
      return setError("Name and category are required.");
    }
    const minQty = editingItem ? 0 : 1;
    if (!Number.isInteger(parsedQty) || parsedQty < minQty || parsedQty > 10000) {
      return setError(`Quantity must be a whole number between ${minQty} and 10,000.`);
    }

    const basePayload = {
      name: capFirst(name),
      category: capFirst(category),
    };

    setSaving(true);
    try {
      if (editingItem) {
        const updatePayload =
          !isQtyReadOnly && parsedQty !== editingItem.quantity
            ? { ...basePayload, quantity: parsedQty }
            : basePayload;
        await updateItemApi(editingItem.id, updatePayload);
        onSaved(`Updated "${basePayload.name}".`);
      } else {
        await createItemApi({ ...basePayload, quantity: parsedQty });
        onSaved(`Created "${basePayload.name}".`);
      }
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save item"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <SurfaceCard className="p-5">
      <form
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <h2 className="text-base font-semibold text-slate-900">
        {editingItem ? `Edit Item #${editingItem.id}` : "Add New Item"}
      </h2>

      <Alert kind="error" message={error} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Item Name" htmlFor="item-name">
          <input
            id="item-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Wireless Mouse"
            className={inputClass}
          />
        </Field>

        <Field label="Category" htmlFor="item-category">
          <input
            id="item-category"
            list="category-options"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Select or type new..."
            className={inputClass}
          />
          <datalist id="category-options">
            {categorySuggestions.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </Field>

        <Field label="Quantity" htmlFor="item-qty">
          <input
            id="item-qty"
            type="number"
            min={editingItem ? 0 : 1}
            value={quantity}
            disabled={isQtyReadOnly}
            onChange={(e) => setQuantity(e.target.value)}
            className={`${inputClass} disabled:bg-slate-100 disabled:text-slate-500`}
          />
        </Field>
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit" variant="primary" disabled={saving}>{saving ? "Saving..." : editingItem ? "Save Changes" : "Create Item"}</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
        </SurfaceCard>
    );
}