"use client";

import { FormEvent, useMemo, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Field, inputClass } from "@/components/ui/Field";
import { createItemApi, updateItemApi } from "@/features/items/itemsApi";
import { getErrorMessage } from "@/lib/format";
import { Item } from "@/types/item.types";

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
  const [brand, setBrand] = useState(editingItem?.brand ?? "");
  const [quantity, setQuantity] = useState(String(editingItem?.quantity ?? 1));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isQtyReadOnly = Boolean(editingItem && !canEditQuantity);

  const categorySuggestions = useMemo(() => {
    const dynamic = existingItems.map((i) => i.category.trim()).filter(Boolean);
    return Array.from(new Set(dynamic));
  }, [existingItems]);

  const brandSuggestions = useMemo(() => {
    const dynamic = existingItems.map((i) => i.brand.trim()).filter(Boolean);
    return Array.from(new Set(dynamic));
  }, [existingItems]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const parsedQty = isQtyReadOnly ? editingItem!.quantity : Number(quantity);

    if (!name.trim() || !category.trim() || !brand.trim()) {
      return setError("Name, category, and brand are required.");
    }
    const minQty = editingItem ? 0 : 1;
    if (!Number.isInteger(parsedQty) || parsedQty < minQty || parsedQty > 10000) {
      return setError(`Quantity must be a whole number between ${minQty} and 10,000.`);
    }

    const basePayload = {
      name: name.trim(),
      category: category.trim(),
      brand: brand.trim(),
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
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm animate-fade-up"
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

        <Field label="Brand" htmlFor="item-brand">
          <input
            id="item-brand"
            list="brand-options"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="Select or type new..."
            className={inputClass}
          />
          <datalist id="brand-options">
            {brandSuggestions.map((b) => (
              <option key={b} value={b} />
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
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-[#0F3D3E] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0A2E2F] disabled:opacity-50"
        >
          {saving ? "Saving..." : editingItem ? "Save Changes" : "Create Item"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}